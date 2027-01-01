import { execFileSync, spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { expect, test, type Page } from '@playwright/test';
import { changed, look, probe, stage, status } from './helpers';

/**
 * Video, Hindi and Marathi are switched off (src/features/studio/scope.ts). To check them, build and
 * test with both switches on: NEXT_PUBLIC_WITH_VIDEO=1 NEXT_PUBLIC_WITH_INDIC=1 npm run test:e2e
 */
test.skip(process.env.NEXT_PUBLIC_WITH_VIDEO !== '1' || process.env.NEXT_PUBLIC_WITH_INDIC !== '1', 'switched off');

const BRIEF = 'Wedding of Priya and Arjun on 14 February 2027 at 7 pm at Royal Gardens, Pune';
async function openFirst(page: Page, brief = BRIEF) {
  page.on('pageerror', (e) => { throw e; });
  await page.goto('/magic');
  await page.fill('#brief', brief);
  await page.getByRole('button', { name: 'Show me three cards' }).click();
  await page.getByTestId('design').first().click();
  await stage(page).waitFor();
  await page.waitForTimeout(600);
}
async function makeVideo(page: Page, path: string) {
  await page.getByRole('button', { name: 'Send' }).click();
  await page.getByRole('button', { name: 'Make the video' }).click();
  await page.getByTestId('result').waitFor({ timeout: 50_000 });
  const [d] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download' }).click()]);
  await d.saveAs(path);
  return d.suggestedFilename();
}

test('a detail corrected once changes the card and the video, and survives a reload', async ({ page }) => {
  await status(page, {}); await openFirst(page);
  const card = await look(page);
  await page.getByRole('button', { name: 'Video', exact: true }).click();
  await page.getByRole('button', { name: /Scene 3/ }).click(); await page.waitForTimeout(200);
  const scene = await look(page);
  await page.getByLabel('Venue').fill('Lotus Lawns, Nashik'); await page.waitForTimeout(200);
  changed(await look(page), scene);
  await page.getByRole('button', { name: 'Card', exact: true }).click(); await page.waitForTimeout(200);
  changed(await look(page), card);
  await page.waitForTimeout(700); await page.reload();
  await expect(page.getByLabel('Venue')).toHaveValue('Lotus Lawns, Nashik');
});

test('the video is a WhatsApp-ready MP4 with music', async ({ page }, info) => {
  await status(page, {}); await openFirst(page);
  await page.getByRole('button', { name: 'Video', exact: true }).click();
  const file = info.outputPath('invite.mp4'); await makeVideo(page, file);
  const { streams, format } = probe(file), v = streams.find((s: any) => s.codec_type === 'video'), a = streams.find((s: any) => s.codec_type === 'audio');
  expect(v).toMatchObject({ codec_name: 'h264', width: 1080, height: 1920, pix_fmt: 'yuv420p', color_range: 'tv' });
  expect(a.codec_name).toBe('aac');
  expect(Number(format.duration)).toBeCloseTo(18, 0);
  expect(Number(format.size)).toBeLessThan(16e6);
  // Players can start before the whole file arrives only when the index comes first.
  const head = readFileSync(file); expect(head.indexOf('moov')).toBeLessThan(head.indexOf('mdat'));
  const sound = spawnSync('ffmpeg', ['-hide_banner', '-i', file, '-af', 'volumedetect', '-vn', '-f', 'null', '-'], { encoding: 'utf8' }).stderr;
  const level = (k: string) => Number(sound.match(new RegExp(`${k}: (-?[\\d.]+) dB`))?.[1]);
  expect(level('mean_volume')).toBeGreaterThan(-35); // clearly audible
  expect(level('max_volume')).toBeLessThan(0); // and not distorted
});

test('an uploaded clip plays behind the words in the finished video', async ({ page }, info) => {
  const clip = info.outputPath('clip.mp4'), file = info.outputPath('withclip.mp4');
  // Red for the first second, blue after: easy to recognise in the export.
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'color=red:s=360x640:d=1:r=30', '-f', 'lavfi', '-i', 'color=blue:s=360x640:d=3:r=30', '-filter_complex', '[0][1]concat=n=2', '-pix_fmt', 'yuv420p', clip]);
  await status(page, {}); await openFirst(page);
  await page.getByRole('button', { name: 'Video', exact: true }).click(); await page.getByRole('button', { name: 'Page', exact: true }).click();
  await page.setInputFiles('input[type=file]', clip);
  await expect(page.getByText('Soften the picture')).toBeVisible();
  for (let i = 0; i < 3; i++) { await page.getByRole('button', { name: 'Scene 2: Message' }).or(page.getByRole('button', { name: /^Scene 2/ })).first().click(); await page.getByRole('button', { name: 'Delete scene' }).click(); }
  await makeVideo(page, file);
  const pixel = (t: number) => [...execFileSync('ffmpeg', ['-v', 'error', '-ss', String(t), '-i', file, '-frames:v', '1', '-vf', 'crop=8:8:6:1500,scale=1:1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'])];
  const early = pixel(0.5), late = pixel(2.5);
  expect(early[0]).toBeGreaterThan(early[2] + 80);
  expect(late[2]).toBeGreaterThan(late[0] + 40);
});

test('playback runs to the end and stops by itself', async ({ page }) => {
  await status(page, {}); await openFirst(page);
  await page.getByRole('button', { name: 'Video', exact: true }).click();
  for (let i = 0; i < 3; i++) { await page.getByRole('button', { name: /^Scene 2/ }).click(); await page.getByRole('button', { name: 'Delete scene' }).click(); if (i === 1) break; }
  await page.getByRole('button', { name: 'Play from this scene' }).click();
  await page.waitForTimeout(1200); const one = await look(page); await page.waitForTimeout(900);
  changed(await look(page), one);
  await expect(page.getByRole('button', { name: 'Play from this scene' })).toBeVisible({ timeout: 14_000 });
});

test('a Marathi description becomes a complete Marathi card', async ({ page }) => {
  const missing: string[] = [];
  page.on('response', (r) => { if (r.status() >= 400) missing.push(r.url()); });
  await status(page, {});
  await page.goto('/magic'); await page.getByText('मराठी', { exact: true }).click();
  await page.fill('#brief', 'मीरा आणि रोहनचा साखरपुडा २१ मार्च २०२७ रोजी सकाळी ११ वाजता शुभम हॉल, पुणे येथे');
  await page.getByRole('button', { name: 'Show me three cards' }).click();
  await page.getByTestId('design').nth(1).click(); await stage(page).waitFor();
  await expect(page.getByLabel('Names')).toHaveValue('मीरा & रोहन');
  await expect(page.getByLabel('Date')).toHaveValue(/२१ मार्च/);
  await expect(page.getByLabel('Time')).toHaveValue('सकाळी ११ वाजता');
  await expect(page.getByLabel('Venue')).toHaveValue('शुभम हॉल, पुणे');
  expect(missing).toEqual([]);
});
