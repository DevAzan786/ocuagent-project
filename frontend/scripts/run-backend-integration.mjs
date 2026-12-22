import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const currentDirectory = dirname(fileURLToPath(import.meta.url));
const frontendDirectory = resolve(currentDirectory, '..');
const repositoryRoot = resolve(frontendDirectory, '..');
const backendDirectory = join(repositoryRoot, 'backend');
const python = process.env.PYTHON_EXECUTABLE || join(backendDirectory, '.venv', 'Scripts', 'python.exe');
const backendPort = process.env.BROWSER_BACKEND_PORT || '8011';
const backendUrl = `http://127.0.0.1:${backendPort}`;
const temporaryRoot = resolve(tmpdir());
const sandbox = await mkdtemp(join(temporaryRoot, 'ocuagent-browser-'));
const databasePath = join(sandbox, 'acceptance.db');
const staffEmail = `browser-${randomUUID()}@ocuagent.example`;
const staffPassword = `${randomUUID()}Aa1!`;
const databaseUrl = `sqlite+aiosqlite:///${databasePath.replaceAll('\\', '/')}`;
const backendEnvironment = {
  ...process.env,
  ENV: 'development',
  DEBUG: 'false',
  DATABASE_URL: databaseUrl,
  STORAGE_DIR: join(sandbox, 'storage'),
  PYTHONPATH: backendDirectory,
  SECRET_KEY: randomUUID() + randomUUID(),
  DEV_AUTH_ENABLED: 'false',
  PATIENT_OTP_TEST_MODE: 'true',
  REPORT_ASSISTANT_ALLOW_LOCAL_CONTEXT: 'false',
  LLM_MODEL: '',
  REPORT_ASSISTANT_MODEL: '',
  BROWSER_ACCEPTANCE_EMAIL: staffEmail,
  BROWSER_ACCEPTANCE_PASSWORD: staffPassword,
};

let backend;
let browserRunner;
let interrupted = false;
const stop = child => { if (child && child.exitCode === null && child.signalCode === null) child.kill(); };

function launch(command, args, options) {
  const child = spawn(command, args, { ...options, stdio: ['ignore', 'pipe', 'pipe'] });
  child.stdout.pipe(process.stdout);
  child.stderr.pipe(process.stderr);
  return child;
}

const interrupt = () => {
  interrupted = true;
  stop(browserRunner);
  stop(backend);
};
process.once('SIGINT', interrupt);
process.once('SIGTERM', interrupt);

try {
  if (!existsSync(python)) throw new Error(`Python environment not found: ${python}`);
  const seed = await new Promise((resolveSeed, rejectSeed) => {
    const child = spawn(python, ['tests/seed_browser_acceptance.py'], {
      cwd: backendDirectory,
      env: backendEnvironment,
      stdio: 'inherit',
    });
    child.once('error', rejectSeed);
    child.once('exit', code => resolveSeed(code ?? 1));
  });
  if (seed !== 0) throw new Error(`Temporary browser database seeding failed with code ${seed}.`);

  backend = launch(python, [
    '-m', 'uvicorn', 'app.main:app', '--host', '127.0.0.1', '--port', backendPort,
    '--workers', '1', '--no-access-log', '--log-config',
    join(repositoryRoot, 'deploy', 'uvicorn-logging.json'),
  ], {
    cwd: backendDirectory,
    env: backendEnvironment,
  });
  let backendFailure;
  backend.once('error', error => { backendFailure = error; });
  backend.once('exit', (code, signal) => {
    if (code !== 0 && !interrupted) backendFailure = new Error(`Acceptance backend exited (${signal || code}).`);
  });

  const startupDeadline = Date.now() + 60_000;
  let ready = false;
  while (Date.now() < startupDeadline && !interrupted) {
    if (backendFailure) throw backendFailure;
    try {
      const response = await fetch(`${backendUrl}/healthz`);
      if (response.ok) { ready = true; break; }
    } catch {
      // The API is still starting; retry until it responds or the startup deadline passes.
    }
    await delay(250);
  }
  if (interrupted) process.exitCode = 130;
  else if (!ready) throw backendFailure || new Error(`Acceptance backend did not become ready at ${backendUrl}.`);
  else {
    browserRunner = launch(process.execPath, [join(frontendDirectory, 'scripts', 'run-playwright.mjs')], {
      cwd: frontendDirectory,
      env: {
        ...backendEnvironment,
        VITE_DATA_ADAPTER: 'http',
        VITE_API_PROXY_TARGET: backendUrl,
        PLAYWRIGHT_TEST_DIR: './integration-tests',
        BROWSER_ACCEPTANCE_EMAIL: staffEmail,
        BROWSER_ACCEPTANCE_PASSWORD: staffPassword,
      },
    });
    process.exitCode = await new Promise((resolveCode, rejectCode) => {
      browserRunner.once('error', rejectCode);
      browserRunner.once('exit', code => resolveCode(code ?? 1));
    });
  }
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
} finally {
  stop(browserRunner);
  stop(backend);
  await Promise.all([backend, browserRunner].filter(Boolean).map(child => new Promise(resolveExit => {
    if (child.exitCode !== null || child.signalCode !== null) resolveExit();
    else {
      child.once('exit', resolveExit);
      setTimeout(resolveExit, 5_000).unref();
    }
  })));
  const sandboxPath = resolve(sandbox);
  if (dirname(sandboxPath) === temporaryRoot && basename(sandboxPath).startsWith('ocuagent-browser-')) {
    await rm(sandboxPath, { recursive: true, force: true });
  }
}
