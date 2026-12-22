import { test, expect, Page } from '@playwright/test';
import { fileURLToPath } from 'node:url';

async function login(page: Page, role: 'reception' | 'ophthalmologist' = 'ophthalmologist') {
  await page.goto('/login');
  if (role === 'reception') await page.getByRole('tab', { name: 'Reception / Intake Desk' }).click();
  await page.getByLabel('Hospital Staff ID / Email').fill('readiness@example.test');
  await page.getByLabel('Password', { exact: true }).fill('synthetic-demo-password');
  await page.getByRole('button', { name: 'Access Workstation' }).click();
  await expect(page).toHaveURL(role === 'reception' ? /\/reception$/ : /\/doctor$/);
  await expect(page.locator('#main-content')).toBeVisible();
}

test('workstation sign out clears the local session before returning to login', async ({ page }) => {
  await login(page);
  const signedOut = await page.evaluate(async () => {
    const auth = await import('/src/features/auth/authStore.ts');
    return auth.clearStoredSession();
  });
  expect(signedOut).toBe(true);
  await expect(page).toHaveURL(/\/login\?returnTo=/);
  expect(await page.evaluate(() => sessionStorage.getItem('ocuagent_user_session'))).toBeNull();
});

test('expired API sessions clear the workstation view and require reauthentication', async ({ page }) => {
  await login(page);
  await page.route('**/api/v1/test-auth-expiry', route => route.fulfill({
    status: 401,
    contentType: 'application/json',
    body: JSON.stringify({ code: 'UNAUTHORIZED', title: 'Session expired', status: 401 }),
  }));
  await page.evaluate(async () => {
    const { apiClient } = await import('/src/services/api/client.ts');
    try { await apiClient('/test-auth-expiry'); } catch { /* The guard handles the expired session. */ }
  });
  await expect(page).toHaveURL(/\/login\?returnTo=/);
  expect(await page.evaluate(() => sessionStorage.getItem('ocuagent_user_session'))).toBeNull();
});

test('staff CSRF token survives profile storage and page reload', async ({ page }) => {
  let csrfOnMutation: string | undefined;
  await page.route('**/api/v1/login', route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify({ access_token: 'synthetic-session-token', token_type: 'bearer', csrf_token: 'synthetic-csrf-token' }),
  }));
  await page.route('**/api/v1/test-csrf', async route => {
    csrfOnMutation = route.request().headers()['x-csrf-token'];
    await route.fulfill({ status: 204, body: '' });
  });
  await page.goto('/login');
  await page.evaluate(async () => {
    const [{ api }, auth] = await Promise.all([
      import('/src/services/api/endpoints.ts'),
      import('/src/features/auth/authStore.ts'),
    ]);
    await api.login('staff@example.test', 'synthetic-password');
    auth.setStoredSession('ophthalmologist', 'staff@example.test');
  });
  await page.reload();
  await page.evaluate(async () => {
    const { apiClient } = await import('/src/services/api/client.ts');
    await apiClient('/test-csrf', { method: 'POST', body: '{}' });
  });
  expect(csrfOnMutation).toBe('synthetic-csrf-token');
});

test('clinical requests stay at the configured API', async ({ page }) => {
  await page.goto('/login');
  const rejected = await page.evaluate(async () => {
    const { apiClient } = await import('/src/services/api/client.ts');
    const routes = ['https://example.invalid/upload', '//example.invalid/upload', '/../outside-api'];
    return Promise.all(routes.map(async route => {
      try {
        await apiClient(route, { method: 'PUT', body: 'synthetic content' });
        return false;
      } catch (error) {
        return error instanceof Error && error.message === 'Invalid API route.';
      }
    }));
  });
  expect(rejected).toEqual([true, true, true]);
});

test('missing, invalid and expired sessions require login; reception role cannot open doctor routes', async ({ page }) => {
  await page.goto('/doctor/signoff?mrn=MRN-8841');
  await expect(page).toHaveURL(/login\?returnTo=/);
  await page.getByLabel('Hospital Staff ID / Email').fill('readiness@example.test');
  await page.getByLabel('Password', { exact: true }).fill('synthetic-demo-password');
  await page.getByRole('button', { name: 'Access Workstation' }).click();
  await expect(page).toHaveURL(/signoff\?mrn=MRN-8841/);
  await page.evaluate(() => {
    const session = JSON.parse(sessionStorage.getItem('ocuagent_user_session')!);
    session.expiresAt = '2000-01-01T00:00:00Z';
    sessionStorage.setItem('ocuagent_user_session', JSON.stringify(session));
    window.dispatchEvent(new Event('ocuagent-auth-change'));
  });
  await expect(page).toHaveURL(/login/);
  await page.getByRole('tab', { name: 'Reception / Intake Desk' }).click();
  await page.getByLabel('Hospital Staff ID / Email').fill('readiness@example.test');
  await page.getByLabel('Password', { exact: true }).fill('synthetic-demo-password');
  await page.getByRole('button', { name: 'Access Workstation' }).click();
  await expect(page.getByText(/Access Restricted|Access Denied|Clinician Access|Restricted Access/i).first()).toBeVisible();
});

test('canonical identity, unknown identifiers, shared state and stale review writes', async ({ page }) => {
  await login(page);
  const result = await page.evaluate(async () => {
    const path = '/src/services/clinicalService.ts';
    const { clinicalService: service } = await import(path);
    const patient = service.getPatient('MRN-8841');
    const projection = [service.listReception(), service.listTracking(), service.listDocuments(), service.listSchedule()];
    const identitiesMatch = projection.every(rows => rows.filter((p: { name?: string; patientName?: string }) => (p.name || p.patientName) === patient.name).every((p: { mrn: string; age: number | string }) => p.mrn === patient.mrn && Number(p.age) === patient.age));
    const old = service.getReview(patient.id);
    await service.saveReview(patient.id, 'Shared draft test', 'MODERATE', old.version);
    let conflict = '';
    try { await service.saveReview(patient.id, 'Overwritten', 'URGENT', old.version); } catch (e) { conflict = (e as { code: string }).code; }
    const scheduleConfidenceMatches = service.listSchedule().find((p: { mrn: string }) => p.mrn === patient.mrn).aiFlag === `${service.listWorklist().find((p: { mrn: string }) => p.mrn === patient.mrn).aiConfidence}%`;
    return { identitiesMatch, scheduleConfidenceMatches, conflict, notes: service.getReview(patient.encounterId).notes, priority: service.listWorklist().find((p: { mrn: string }) => p.mrn === patient.mrn).priority };
  });
  expect(result).toEqual({ identitiesMatch: true, scheduleConfidenceMatches: true, conflict: 'CONFLICT', notes: 'Shared draft test', priority: 'MODERATE' });
  for (const route of ['/doctor/signoff?mrn=UNKNOWN', '/doctor/document?mrn=UNKNOWN', '/doctor/patients?mrn=UNKNOWN', '/reception/intake/UNKNOWN', '/reception/fundus?patient=UNKNOWN']) {
    await page.goto(route);
    await expect(page.getByText(/No other patient|No default patient|never assigned to a default patient|no longitudinal record/).first()).toBeVisible();
    await expect(page.getByText('Ayesha Malik', { exact: true })).toHaveCount(0);
  }
});

test('registration, saved notes and imaging retain the new patient identity after refresh', async ({ page }) => {
  await login(page, 'reception');
  await page.goto('/reception/new-patient');
  await page.getByRole('button', { name: 'Start Interview' }).click();
  await expect(page.locator('#reg-fullname')).toBeFocused();
  await page.locator('#reg-fullname').fill('Readiness Demo Patient');
  await page.locator('#reg-age').fill('42');
  await page.locator('#reg-gender').selectOption('Other');
  await page.locator('#reg-phone').fill('00000000000');
  await page.locator('#reg-symptoms').fill('Fictional demonstration symptoms');
  await page.getByRole('button', { name: 'Start Interview' }).click();
  await expect(page).toHaveURL(/\/reception\/intake\/patient-/);
  const intakeUrl = page.url();
  await expect(page.getByText('Readiness Demo Patient', { exact: true })).toBeVisible();
  await expect(page.getByText(/Other, 42 years/)).toBeVisible();
  await page.getByLabel('Facilitator notes or patient response').fill('A saved fictional note');
  await page.getByRole('button', { name: 'Send Message' }).click();
  await page.reload();
  await expect(page.getByText('A saved fictional note', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Fundus Capture' }).click();
  await expect(page).toHaveURL(/fundus\?patient=/);
  await page.reload();
  await expect(page.getByText('Readiness Demo Patient', { exact: true })).toBeVisible();
  await page.goto(intakeUrl);
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export', exact: true }).click();
  expect((await download).suggestedFilename()).toBe('intake-transcript.json');
});

test('draft protection covers programmatic navigation, cancellation, save and closed review', async ({ page }) => {
  await login(page);
  await page.goto('/doctor/signoff?mrn=MRN-8841');
  await page.locator('#attending_notes').fill('Unsaved review notes');
  page.once('dialog', dialog => dialog.dismiss());
  await page.getByRole('button', { name: 'Back to Signoff Queue', exact: false }).click();
  await expect(page.locator('#attending_notes')).toHaveValue('Unsaved review notes');
  await page.getByRole('button', { name: 'Save Draft', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('Review draft saved to the clinic server.');
  await page.reload();
  await expect(page.locator('#attending_notes')).toHaveValue('Unsaved review notes');
  page.on('dialog', dialog => {
    if (dialog.type() === 'confirm') void dialog.accept();
    else void dialog.accept('The recorded findings do not support this encounter.');
  });
  await page.getByRole('button', { name: 'Reject Case' }).click();
  await expect(page.getByRole('button', { name: 'Save Draft', exact: true })).toBeDisabled();
  await expect(page.getByText('Rejected', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Back to Signoff Queue', exact: false }).click();
  await expect(page).toHaveURL(/\/doctor\/signoff$/);
  await expect(page.getByText('Ayesha Malik', { exact: true })).toHaveCount(0);
});

test('restored intake chat retains its summary, inquiry chips and unsent drafts', async ({ page }) => {
  await login(page, 'reception');
  await page.goto('/reception/intake/MRN-8841');
  await expect(page.getByRole('heading', { name: 'Intake Agent', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Patient Intake Summary' })).toBeVisible();
  await expect(page.getByText(/Assalam-o-Alaikum Ayesha/)).toHaveCount(1);
  await page.getByRole('button', { name: 'Blood glucose levels', exact: true }).click();
  const input = page.getByLabel('Facilitator notes or patient response');
  await expect(input).toHaveValue('Check blood glucose levels and fasting status');
  await page.getByRole('button', { name: 'Save Draft', exact: true }).click();
  await expect(page.getByText('Conversation draft saved.')).toBeVisible();
  await page.reload();
  await expect(input).toHaveValue('Check blood glucose levels and fasting status');
  await page.getByRole('button', { name: 'Send Message', exact: true }).click();
  await expect(input).toHaveValue('');
  await page.reload();
  await expect(page.getByText('Check blood glucose levels and fasting status', { exact: true })).toBeVisible();
  await expect(input).toHaveValue('');
});

test('priority and directives persist and the dossier supports keyboard dismissal', async ({ page }) => {
  await login(page);
  await page.goto('/doctor/signoff?mrn=MRN-8841');
  await page.getByRole('button', { name: 'Routine Policy pending', exact: true }).click();
  const directive = page.getByRole('checkbox').first();
  await directive.uncheck();
  page.once('dialog', dialog => dialog.accept('The reviewed findings support routine follow-up.'));
  await page.getByRole('button', { name: 'Save Draft', exact: true }).click();
  await expect(page.getByRole('status')).toContainText('Review draft saved to the clinic server.');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Routine Policy pending', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(directive).not.toBeChecked();
  await page.getByRole('button', { name: 'Dossier', exact: true }).click();
  const dossier = page.getByRole('dialog', { name: 'Patient Dossier' });
  await expect(dossier).toBeVisible();
  await expect(dossier.getByText('MRN-8841', { exact: true })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(dossier).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Dossier', exact: true })).toBeFocused();
});

test('per eye files reject invalid content, preview valid content, remove and block false inference', async ({ page }) => {
  await login(page, 'reception');
  await page.goto('/reception/fundus?patient=MRN-8841');
  await expect(page.getByRole('button', { name: 'View pipeline preview' })).toBeDisabled();
  await page.locator('#upload-OD').setInputFiles({ name: 'invalid.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('not an image') });
  await expect(page.getByText('The file contents are not a supported JPEG, PNG or TIFF image.')).toBeVisible();
  await page.getByRole('button', { name: 'Retry', exact: true }).click();
  await expect(page.getByText('The file contents are not a supported JPEG, PNG or TIFF image.')).toBeVisible();
  await page.locator('#upload-OD').setInputFiles('public/images/hero-fundus.jpg');
  await expect(page.getByRole('img', { name: 'OD selected fundus preview' })).toBeVisible();
  await page.locator('#upload-OS').setInputFiles('public/images/hero-fundus.jpg');
  await expect(page.getByRole('button', { name: 'View pipeline preview' })).toBeEnabled();
  await page.getByRole('button', { name: 'Remove OD image' }).click();
  await expect(page.getByRole('button', { name: 'View pipeline preview' })).toBeDisabled();
  await page.locator('#upload-OD').setInputFiles('public/images/hero-fundus.jpg');
  page.once('dialog', dialog => dialog.accept());
  await page.getByRole('button', { name: 'View pipeline preview' }).click();
  await expect(page).toHaveURL(/pipeline\?patient=/);
  await expect(page.getByText(/not connected|unavailable/i).first()).toBeVisible();
  await expect(page.getByText(/Analysis complete/i)).toHaveCount(0);
});

test('fundus drop zones preserve eye identity and enlarged preview keyboard navigation', async ({ page }) => {
  await login(page, 'reception');
  await page.goto('/reception/fundus?patient=MRN-8841');
  await expect(page.getByText('0 of 2 images selected')).toBeVisible();
  const droppedFile = await page.evaluateHandle(async () => {
    const blob = await (await fetch('/images/hero-fundus.jpg')).blob();
    const transfer = new DataTransfer();
    transfer.items.add(new File([blob], 'right-eye.jpg', { type: 'image/jpeg' }));
    return transfer;
  });
  await page.locator('.fundus-dropzone').first().dispatchEvent('drop', { dataTransfer: droppedFile });
  await droppedFile.dispose();
  await expect(page.getByText('1 of 2 images selected')).toBeVisible();
  await expect(page.getByText('Add the left eye image to continue.')).toBeVisible();
  const zoom = page.getByRole('button', { name: 'Toggle OD image zoom' });
  await zoom.click();
  await expect(page.getByRole('dialog', { name: 'Right eye image preview' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Close image preview' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Close image preview' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(zoom).toBeFocused();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.locator('#upload-OS').setInputFiles('public/images/hero-fundus.jpg');
  await expect(page.getByText('2 of 2 images selected')).toBeVisible();
  const chooser = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Replace OD image' }).click();
  await (await chooser).setFiles('public/images/clean_retina_fundus.jpg');
  await expect(page.getByText('clean_retina_fundus.jpg')).toBeVisible();
  await expect(page.getByRole('img', { name: 'OS selected fundus preview' })).toBeVisible();
  await page.getByRole('button', { name: 'Remove OD image' }).click();
  await expect(page.getByText('1 of 2 images selected')).toBeVisible();
  await expect(page.getByText('Add the right eye image to continue.')).toBeVisible();
  await expect(page.getByRole('button', { name: 'View pipeline preview' })).toBeDisabled();
});

test('offline failure preserves notes and retry succeeds when online', async ({ page, context }) => {
  await login(page, 'reception');
  await page.goto('/reception/intake/MRN-8841');
  await page.getByLabel('Facilitator notes or patient response').fill('Keep this draft offline');
  await context.setOffline(true);
  await page.getByRole('button', { name: 'Send Message' }).click();
  await expect(page.getByRole('alert')).toContainText('offline');
  await expect(page.getByLabel('Facilitator notes or patient response')).toHaveValue('Keep this draft offline');
  await context.setOffline(false);
  await page.getByRole('button', { name: 'Send Message' }).click();
  await expect(page.getByLabel('Facilitator notes or patient response')).toHaveValue('');
  await expect(page.getByText('Keep this draft offline', { exact: true })).toBeVisible();
});

test('loading failure offers retry and does not substitute a patient', async ({ page }) => {
  await login(page);
  await page.addInitScript(() => Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => false }));
  await page.goto('/doctor/worklist');
  await expect(page.getByRole('heading', { name: 'Records unavailable' })).toBeVisible();
  await expect(page.getByText('Ayesha Malik', { exact: true })).toHaveCount(0);
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'onLine', { configurable: true, get: () => true });
    dispatchEvent(new Event('online'));
  });
  await page.getByRole('button', { name: /retry/i }).click();
  await expect(page.getByRole('heading', { name: 'Clinical Worklist', exact: false }).first()).toBeVisible();
});

test('stale review conflicts keep edits and allow an explicit reload', async ({ page }) => {
  await login(page);
  await page.goto('/doctor/signoff?mrn=MRN-8841');
  await page.locator('#attending_notes').fill('Unsaved local revision');
  await page.evaluate(async () => {
    const path = '/src/services/clinicalService.ts';
    const { clinicalService: service } = await import(path);
    const draft = service.getReview('MRN-8841');
    await service.saveReview('MRN-8841', 'Newer stored revision', draft.priority, draft.version);
  });
  await page.getByRole('button', { name: 'Save Draft', exact: true }).click();
  await expect(page.getByText(/This review changed/)).toBeVisible();
  await expect(page.locator('#attending_notes')).toHaveValue('Unsaved local revision');
  page.once('dialog', dialog => dialog.accept());
  await page.getByRole('button', { name: 'Reload latest review' }).click();
  await expect(page.locator('#attending_notes')).toHaveValue('Newer stored revision');
});

test('bookings validate patient identity, detect overlaps and persist across reload', async ({ page }) => {
  await login(page);
  await page.goto('/doctor/schedule');
  await page.getByRole('button', { name: 'Next Day' }).click();
  await page.getByRole('button', { name: 'Add slot', exact: false }).click();
  const modal = page.getByRole('dialog', { name: 'Publish appointment availability' });
  await modal.getByRole('button', { name: 'Publish availability', exact: true }).click();
  await expect(modal).toHaveCount(0);
  await page.getByRole('button', { name: 'Add slot', exact: false }).click();
  const duplicate = page.getByRole('dialog', { name: 'Publish appointment availability' });
  await duplicate.getByRole('button', { name: 'Publish availability', exact: true }).click();
  await expect(duplicate.getByRole('alert')).toContainText('overlaps');
  await duplicate.getByLabel('Starts').fill(`${await page.evaluate(() => new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10))}T10:00`);
  await duplicate.getByLabel('Ends').fill(`${await page.evaluate(() => new Date(Date.now() + 2 * 86400000).toISOString().slice(0, 10))}T10:20`);
  await duplicate.getByRole('button', { name: 'Publish availability', exact: true }).click();
  await expect(duplicate).toHaveCount(0);
  await page.reload();
  await page.getByRole('button', { name: 'Next Day' }).click();
  await expect(page.getByRole('row').filter({ hasText: 'Published appointment availability' })).toContainText('09:00');
});

test('image preparation rejects empty, oversized and malformed TIFF files and honours cancellation', async ({ page }) => {
  await login(page);
  const errors = await page.evaluate(async () => {
    const path = '/src/services/imageService.ts';
    const { prepareImage } = await import(path);
    const results: string[] = [];
    const files = [new File([], 'empty.jpg'), new File([new Uint8Array(26 * 1024 * 1024)], 'large.jpg'), new File([new Uint8Array([73, 73, 42, 0])], 'broken.tiff')];
    for (const file of files) {
      try { await prepareImage(file, new AbortController().signal, () => {}); } catch (error) { results.push((error as { code: string }).code); }
    }
    const controller = new AbortController(); controller.abort();
    try { await prepareImage(new File(['data'], 'cancelled.jpg'), controller.signal, () => {}); } catch (error) { results.push((error as Error).name); }
    return results;
  });
  expect(errors).toEqual(['VALIDATION', 'VALIDATION', 'VALIDATION', 'AbortError']);
});

for (const width of [1440, 768, 390]) {
  test(`main routes render without page errors or horizontal overflow at ${width}px`, async ({ page }) => {
    test.setTimeout(90000);
    await page.setViewportSize({ width, height: 1000 });
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await login(page);
    const routes = ['/', '/login', '/doctor', '/doctor/worklist', '/doctor/signoff', '/doctor/signoff?mrn=MRN-8841', '/doctor/patients?mrn=MRN-8841', '/doctor/schedule', '/doctor/document', '/doctor/document?mrn=MRN-8841', '/reception', '/reception/new-patient', '/reception/intake/MRN-8841', '/reception/fundus?patient=MRN-8841', '/pipeline?patient=MRN-8841'];
    for (const [index, route] of routes.entries()) {
      await page.goto(route);
      await expect(page.locator('#main-content')).toBeVisible();
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1);
      expect(overflow, route).toBe(false);
      if (route !== '/login') await expect(page.locator('body')).not.toContainText(/\b(?:demo|dummy|fictional)\b/i);
      const screenshotPath = fileURLToPath(new URL(`../../docs/audits/readiness/${width}-${index}.png`, import.meta.url));
      await page.screenshot({ path: screenshotPath, fullPage: true });
    }
    expect(errors).toEqual([]);
  });
}
