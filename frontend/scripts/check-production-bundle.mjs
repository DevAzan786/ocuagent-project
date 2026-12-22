import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';

const distDirectory = join(process.cwd(), 'dist');
const assetsDirectory = join(process.cwd(), 'dist', 'assets');
const forbiddenMarkers = [
  'Ayesha Malik',
  'MRN-8841',
  'Tariq Mansoor',
  'desk-admissions@hospital.org',
  'rehan.ahmed@hospital.org',
];
const files = [
  join(distDirectory, 'index.html'),
  ...(await readdir(assetsDirectory))
    .filter(file => /\.(js|html)$/i.test(file))
    .map(file => join(assetsDirectory, file)),
];
const leaks = [];

for (const file of files) {
  const content = await readFile(file, 'utf8');
  for (const marker of forbiddenMarkers) {
    if (content.includes(marker)) leaks.push(`${file.slice(distDirectory.length + 1)} contains ${JSON.stringify(marker)}`);
  }
}

if (leaks.length) {
  process.stderr.write(`Production bundle check failed:\n${leaks.map(leak => `- ${leak}`).join('\n')}\n`);
  process.exitCode = 1;
} else {
  process.stdout.write(`Production bundle check passed (${files.length} HTML/JavaScript files scanned).\n`);
}
