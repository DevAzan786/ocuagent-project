import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const require = createRequire(import.meta.url);
const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const frontendDirectory = resolve(scriptDirectory, '..');
const playwrightCli = require.resolve('@playwright/test/cli');
const viteCli = join(dirname(require.resolve('vite/package.json')), 'bin', 'vite.js');
const port = process.env.PLAYWRIGHT_PORT || '4174';
const serverUrl = `http://127.0.0.1:${port}/`;
const completionSignal = join(tmpdir(), `ocuagent-playwright-${process.pid}.complete`);

let server;
let runner;
let interrupted = false;

const stop = child => {
  if (child && child.exitCode === null && child.signalCode === null) child.kill();
};

const handleInterrupt = () => {
  interrupted = true;
  stop(runner);
  stop(server);
};
process.once('SIGINT', handleInterrupt);
process.once('SIGTERM', handleInterrupt);

try {
  server = spawn(process.execPath, [viteCli, '--host', '127.0.0.1', '--port', port, '--strictPort'], {
    cwd: frontendDirectory,
    env: { ...process.env, VITE_DATA_ADAPTER: process.env.VITE_DATA_ADAPTER || 'demo' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  server.stdout.pipe(process.stdout);
  server.stderr.pipe(process.stderr);
  let serverFailure;
  server.once('error', error => { serverFailure = error; });
  server.once('exit', (code, signal) => {
    if (code !== 0 && !interrupted) serverFailure = new Error(`Vite exited before tests completed (${signal || code}).`);
  });

  const deadline = Date.now() + 60_000;
  let ready = false;
  while (Date.now() < deadline && !interrupted) {
    if (serverFailure) throw serverFailure;
    try {
      const response = await fetch(serverUrl);
      if (response.ok) { ready = true; break; }
    } catch {
      // Vite is still starting; retry until it responds or the startup deadline passes.
    }
    await delay(250);
  }
  if (interrupted) process.exitCode = 130;
  else if (!ready) throw serverFailure || new Error(`Vite did not become ready at ${serverUrl}.`);
  else {
    await rm(completionSignal, { force: true });
    runner = spawn(process.execPath, [playwrightCli, 'test', ...process.argv.slice(2)], {
      cwd: frontendDirectory,
      env: {
        ...process.env,
        PLAYWRIGHT_EXTERNAL_SERVER: 'true',
        PLAYWRIGHT_BASE_URL: serverUrl,
        PLAYWRIGHT_COMPLETION_FILE: completionSignal,
      },
      stdio: ['inherit', 'inherit', 'inherit'],
    });
    let runnerFinished = false;
    const runnerExit = new Promise((resolveExit, reject) => {
      runner.once('error', error => { runnerFinished = true; reject(error); });
      runner.once('exit', code => { runnerFinished = true; resolveExit(code ?? 1); });
    });
    const completionMonitor = (async () => {
      while (!runnerFinished) {
        if (existsSync(completionSignal)) {
          stop(server);
          return;
        }
        await delay(100);
      }
    })();
    const runnerExitCode = await runnerExit;
    await completionMonitor;
    process.exitCode = interrupted ? 130 : runnerExitCode;
  }
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  process.exitCode = 1;
} finally {
  stop(runner);
  stop(server);
  if (server && server.exitCode === null && server.signalCode === null) {
    await Promise.race([
      new Promise(resolveExit => server.once('exit', resolveExit)),
      delay(5_000),
    ]);
  }
  await rm(completionSignal, { force: true });
}
