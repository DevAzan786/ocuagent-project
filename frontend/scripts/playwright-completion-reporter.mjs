import { writeFileSync } from 'node:fs';

export default class PlaywrightCompletionReporter {
  onEnd() {
    const completionFile = process.env.PLAYWRIGHT_COMPLETION_FILE;
    if (completionFile) writeFileSync(completionFile, 'complete', 'utf8');
  }
}
