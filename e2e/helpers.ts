import { execFileSync } from 'node:child_process';
import { expect, type Page } from '@playwright/test';

/** What the browser tests share. */
export const status = (page: Page, on: object = {}) => page.route('**/api/status', (r) => r.fulfill({ json: { design: false, art: false, needsCode: false, ...on } }));
export const stage = (page: Page) => page.getByTestId('stage');
/** A small copy of what is drawn. Chrome changes its edge smoothing once pixels are read, so exact pixels never match. */
export const look = (page: Page) => stage(page).evaluate((c: HTMLCanvasElement) => { const s = document.createElement('canvas'); s.width = 45; s.height = 60; const x = s.getContext('2d', { willReadFrequently: true })!; x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, 45, 60); return [...x.getImageData(0, 0, 45, 60).data]; });
type Look = Awaited<ReturnType<typeof look>>;
const gap = (a: Look, b: Look) => a.reduce((m, v, i) => Math.max(m, Math.abs(v - b[i])), 0);
export const same = (a: Look, b: Look) => expect(gap(a, b)).toBeLessThan(14);
export const changed = (a: Look, b: Look) => expect(gap(a, b)).toBeGreaterThan(28);
export const probe = (file: string) => JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-show_streams', '-show_format', '-of', 'json', file], { encoding: 'utf8' }));

/** Opens a catalogue design in the editor and returns the card's id. */
export async function customize(page: Page, slug: string) {
  page.on('pageerror', (e) => { throw e; });
  await status(page);
  await page.goto(`/card/${slug}`);
  await page.getByRole('button', { name: 'Customize this card' }).click();
  await stage(page).waitFor(); await page.waitForTimeout(700);
  return page.url().split('/').pop()!;
}
/** A new account for this browser, without going through the form. */
export async function signUp(page: Page, name: string) {
  const email = `${name.toLowerCase()}-${Date.now()}@example.com`, res = await page.request.post('/api/auth/up', { data: { name, email, password: 'correct horse' } });
  expect(res.ok()).toBe(true);
  return email;
}
