import { expect, test } from '@playwright/test';

test('real staff registration, intake persistence, repeat visit and server logout', async ({ page }) => {
  await page.goto('/login');
  await page.getByRole('tab', { name: 'Reception / Intake Desk' }).click();
  await page.getByLabel('Hospital Staff ID / Email').fill(process.env.BROWSER_ACCEPTANCE_EMAIL!);
  await page.getByLabel('Password', { exact: true }).fill(process.env.BROWSER_ACCEPTANCE_PASSWORD!);
  await page.getByRole('button', { name: 'Access Workstation' }).click();
  await expect(page).toHaveURL(/\/reception$/);
  await expect(page.locator('#main-content')).toBeVisible();
  const overdueCard = page.getByRole('article', { name: 'Overdue Appointments' });
  await expect(overdueCard.getByText('0', { exact: true })).toBeVisible();

  await page.goto('/reception/new-patient');
  await page.getByRole('button', { name: 'Start Interview' }).first().click();
  await page.locator('#reg-fullname').fill('Browser Integration Patient');
  await page.locator('#reg-age').fill('41');
  await page.locator('#reg-gender').selectOption('Other');
  await page.locator('#reg-phone').fill('+923001112233');
  await page.locator('#reg-symptoms').fill('Synthetic integration test symptoms');
  await page.getByRole('button', { name: 'Start Interview' }).last().click();
  await expect(page).toHaveURL(/\/reception\/intake\/[0-9a-f-]+$/i);
  const firstEncounterId = await page.evaluate(async () => {
    const { clinicalService } = await import('/src/services/clinicalService.ts');
    return clinicalService.getPatient(location.pathname.split('/').at(-1)!).encounterId;
  });
  await expect(page.getByText('Browser Integration Patient', { exact: true })).toBeVisible();
  await expect(page.getByText('Automated intake summary is unavailable. No clinical facts were inferred.')).toBeVisible();

  const note = 'Persisted through the real staff API.';
  const input = page.getByLabel('Facilitator notes or patient response');
  await input.fill(note);
  const saveResponsePromise = page.waitForResponse(response =>
    response.url().includes('/intake/draft') && response.request().method() === 'PUT',
  );
  await page.getByRole('button', { name: 'Save Draft', exact: true }).click();
  const saveResponse = await saveResponsePromise;
  expect((await saveResponse.json()).text).toContain(note);
  await expect(page.getByText('Conversation draft saved.')).toBeVisible();
  const reloadResponsePromise = page.waitForResponse(response =>
    response.url().includes('/intake/draft') && response.request().method() === 'GET',
  );
  await page.reload();
  const reloadedDraft = await (await reloadResponsePromise).json() as { text: string };
  expect(reloadedDraft.text).toContain(note);
  const clientDraft = await page.evaluate(async () => {
    const { clinicalService } = await import('/src/services/clinicalService.ts');
    return clinicalService.getIntakeDraft(location.pathname.split('/').at(-1)!);
  });
  expect(clientDraft).toContain(note);
  await expect(input).toHaveValue(note);
  await expect(page.getByText('Browser Integration Patient', { exact: true })).toBeVisible();

  await page.goto('/reception');
  const patientRow = page.locator('tr').filter({ hasText: 'Browser Integration Patient' });
  const createEncounterResponse = page.waitForResponse(response =>
    response.url().includes('/encounters') &&
    response.url().includes('/patients/') &&
    response.request().method() === 'POST',
  );
  await patientRow.getByRole('button', { name: 'New visit' }).click();
  const encounterResponse = await createEncounterResponse;
  expect(encounterResponse.status()).toBe(201);
  const newEncounter = await encounterResponse.json() as { encounter_id: string; patient_id: string };
  expect(newEncounter.encounter_id).not.toBe(firstEncounterId);
  expect(newEncounter.patient_id).toBe(await page.evaluate(async () => {
    const { clinicalService } = await import('/src/services/clinicalService.ts');
    return clinicalService.getPatient(location.pathname.split('/').at(-1)!).id;
  }));
  await expect(page).toHaveURL(new RegExp(`/reception/intake/${newEncounter.encounter_id}$`, 'i'));
  await expect(page.getByText('Browser Integration Patient', { exact: true })).toBeVisible();
  await expect(page.getByLabel('Facilitator notes or patient response')).toHaveValue('');

  const oldEncounterDraft = await page.request.get(`/api/v1/encounters/${firstEncounterId}/intake/draft`);
  expect(oldEncounterDraft.status()).toBe(200);
  expect((await oldEncounterDraft.json() as { text: string }).text).toContain(note);
  const refreshedPatients = await page.request.get('/api/v1/patients');
  expect(refreshedPatients.status()).toBe(200);
  const patientRows = await refreshedPatients.json() as Array<{ id: string; encounterId: string }>;
  expect(patientRows.filter(row => row.id === newEncounter.patient_id)).toHaveLength(1);
  expect(patientRows.find(row => row.id === newEncounter.patient_id)?.encounterId).toBe(newEncounter.encounter_id);
  await page.reload();
  await expect(page.getByText('Browser Integration Patient', { exact: true })).toBeVisible();
  const previousVisitIdentity = await page.evaluate(async (previousEncounterId) => {
    const { clinicalService } = await import('/src/services/clinicalService.ts');
    const identity = clinicalService.getPatient(previousEncounterId);
    return { id: identity.id, encounterId: identity.encounterId };
  }, firstEncounterId);
  expect(previousVisitIdentity).toEqual({ id: newEncounter.patient_id, encounterId: firstEncounterId });

  const overdueAppointment = await page.evaluate(async (patientId) => {
    const { api } = await import('/src/services/api/endpoints.ts');
    const end = Date.now() - 30 * 60_000;
    return api.createAppointment(
      patientId, new Date(end - 30 * 60_000).toISOString(), new Date(end).toISOString(), 'Test clinic',
    );
  }, newEncounter.patient_id);
  await page.goto('/reception');
  await expect(overdueCard.getByText('1', { exact: true })).toBeVisible();
  await page.evaluate(async ({ id, version }) => {
    const { api } = await import('/src/services/api/endpoints.ts');
    await api.updateAppointment(id, version, 'completed');
  }, overdueAppointment);
  await page.reload();
  await expect(overdueCard.getByText('0', { exact: true })).toBeVisible();

  await page.goto(`/reception/fundus?patient=${newEncounter.patient_id}`);
  await expect(page.getByRole('heading', { name: 'Retinal fundus images' })).toBeVisible();
  const jpegBase64 = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 32;
    canvas.height = 24;
    const context = canvas.getContext('2d')!;
    context.fillStyle = '#824ac7';
    context.fillRect(0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/jpeg', 0.85).split(',')[1];
  });
  const jpegBytes = Buffer.from(jpegBase64, 'base64');
  for (const eye of ['OD', 'OS']) {
    await page.locator(`#upload-${eye}`).setInputFiles({
      name: `synthetic-${eye.toLowerCase()}.jpg`,
      mimeType: 'image/jpeg',
      buffer: jpegBytes,
    });
  }
  await expect(page.getByText('Image selected. Preview available.')).toHaveCount(2);
  let uploadIntentAttempts = 0;
  await page.route('**/api/v1/encounters/*/uploads', route => {
    if (route.request().method() === 'POST' && ++uploadIntentAttempts === 2) {
      return route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({ title: 'Upload unavailable', detail: 'Temporary upload service unavailable.', code: 'UNAVAILABLE', status: 503 }),
      });
    }
    return route.continue();
  });
  await page.route('**/api/v1/encounters/*/analysis', route => {
    if (route.request().method() === 'POST') {
      return route.fulfill({
        status: 503,
        contentType: 'application/problem+json',
        body: JSON.stringify({ title: 'Analysis unavailable', code: 'UNAVAILABLE', status: 503 }),
      });
    }
    return route.continue();
  });
  await page.getByRole('button', { name: 'Upload images and continue' }).click();
  await expect(page.getByRole('alert')).toContainText('Temporary upload service unavailable.');
  await expect(page.getByText('Stored against this encounter.')).toHaveCount(1);
  await page.getByRole('button', { name: 'Retry remaining upload' }).click();
  await expect(page).toHaveURL(new RegExp(`/pipeline\\?patient=${newEncounter.patient_id}$`));
  expect(uploadIntentAttempts).toBe(3);
  const uploadedImagesResponse = await page.request.get(`/api/v1/encounters/${newEncounter.encounter_id}/images`);
  expect(uploadedImagesResponse.status()).toBe(200);
  const uploadedImages = await uploadedImagesResponse.json() as Array<{ id: string; laterality: string; status: string }>;
  expect(uploadedImages.map(image => [image.laterality, image.status]).sort()).toEqual([
    ['OD', 'valid'], ['OS', 'valid'],
  ]);
  for (const image of uploadedImages) {
    const content = await page.request.get(`/api/v1/images/${image.id}/content`);
    expect(content.status()).toBe(200);
    expect((await content.body()).equals(jpegBytes)).toBe(true);
  }

  const signInRedirect = page.waitForURL(/\/login\?returnTo=/);
  await page.evaluate(async () => {
    const auth = await import('/src/features/auth/authStore.ts');
    void auth.clearStoredSession();
  });
  await signInRedirect;
  const sessionResponse = await page.request.get('/api/v1/session');
  expect(sessionResponse.status()).toBe(401);
});
