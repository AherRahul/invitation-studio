import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { defineConfig } from '@playwright/test';

/**
 * Runs against the production build on its own port: the dev server recompiles while tests start and
 * can leave a page request unanswered.
 *
 * Uses installed Chrome: Playwright's own Chromium has no H.264 encoder, so it cannot make the MP4.
 *
 * Two browsers at a time, and patient: each draws every card without a graphics card, and four at once can freeze
 * the whole computer for 20 seconds.
 *
 * Accounts and guest lists go to a throwaway database, never to ./data. AI keys are blanked, so a test can never spend money.
 */
const DATABASE_URL = `file:${path.join(mkdtempSync(path.join(tmpdir(), 'invitations-')), 'e2e.db').replace(/\\/g, '/')}`;
export default defineConfig({
  testDir: 'e2e', fullyParallel: true, workers: 2, timeout: 60_000, expect: { timeout: 15_000 }, reporter: 'list',
  use: { baseURL: 'http://localhost:3401', channel: 'chrome', viewport: { width: 1440, height: 900 } },
  webServer: { command: 'npm run build && npx next start -p 3401', url: 'http://localhost:3401/api/status', reuseExistingServer: true, timeout: 180_000, env: { DATABASE_URL, ANTHROPIC_API_KEY: '', ANTHROPIC_AUTH_TOKEN: '', GEMINI_API_KEY: '' } },
});
