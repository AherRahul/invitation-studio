import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { sample } from '../tests/ai-sample';
import { changed, customize, look, probe, same, stage, status } from './helpers';

const BRIEF = 'Wedding of Priya and Arjun on February 14, 2027 at 7 pm at Royal Gardens, Pune';

test('browse, narrow down, pick a color and customize', async ({ page }) => {
  await status(page);
  await page.goto('/'); await page.getByRole('link', { name: 'Browse all designs' }).first().click();
  await expect(page).toHaveURL(/\/invitations/);
  await page.goto('/invitations/birthdays?hue=purple');
  await page.getByRole('link', { name: /Rocket Day/ }).first().click();
  await expect(page.getByRole('heading', { name: 'Rocket Day' })).toBeVisible();
  const color = page.getByRole('group', { name: /Color/ }).getByRole('button');
  await color.nth(2).click(); await expect(page).toHaveURL(/way=3/);
  await page.getByRole('button', { name: 'Customize this card' }).click(); await stage(page).waitFor(); await page.waitForTimeout(600);
  const before = await look(page);
  await page.getByLabel('Names').fill('Priyanka'); await page.waitForTimeout(200);
  changed(await look(page), before);
  await page.waitForTimeout(700); await page.reload();
  await expect(page.getByLabel('Names')).toHaveValue('Priyanka');
});

test('search finds designs by everyday words, and says so when there are none', async ({ page }) => {
  await page.goto('/invitations?q=dinosaur'); await expect(page.getByRole('link', { name: /Dino Stomp/ }).first()).toBeVisible();
  await page.goto('/invitations?q=zzzz'); await expect(page.getByText(/nothing|no designs/i).first()).toBeVisible();
});

test('drag, resize, type on the card, undo and redo', async ({ page }) => {
  await customize(page, 'evening-garden');
  const before = await look(page), box = (await stage(page).boundingBox())!, x = box.x + box.width / 2, y = box.y + box.height * 0.445;
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 40, y + 70, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(150);
  const moved = await look(page);
  changed(moved, before);
  // Shortcuts work while the card is in use, and a whole drag is one step.
  await page.keyboard.press('Control+z'); await page.keyboard.press('Escape'); await page.waitForTimeout(150);
  same(await look(page), before);
  await page.keyboard.press('Control+y'); await page.waitForTimeout(150);
  same(await look(page), moved);
  await page.keyboard.press('Control+z'); await page.waitForTimeout(500);

  await page.mouse.click(x, y); await page.waitForTimeout(80);
  const h = (await page.locator('[data-handle=se]').boundingBox())!;
  await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2); await page.mouse.down(); await page.mouse.move(h.x - 90, h.y - 30, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(150);
  changed(await look(page), before);

  await page.waitForTimeout(450); await page.mouse.dblclick(x - 40, y - 10);
  const field = page.getByLabel('Edit text');
  await field.fill('Meera & Rohan'); await page.keyboard.press('Escape'); await expect(field).toBeHidden();
  await page.getByRole('button', { name: 'Details' }).click();
  await expect(page.getByLabel('Names')).toHaveValue('Meera & Rohan');
});

test('a tap on the photo space adds a photo', async ({ page }, info) => {
  const photo = info.outputPath('photo.jpg');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'color=red:s=1600x1067', '-frames:v', '1', photo]);
  page.on('filechooser', () => {}); // listening has to begin well before the tap, or a slow browser misses it
  const id = await customize(page, 'under-the-arch'), before = await look(page), box = (await stage(page).boundingBox())!;
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.4)]);
  await chooser.setFiles(photo); await page.waitForTimeout(700);
  changed(await look(page), before);
  await page.waitForTimeout(600); await page.goto(`/finish/${id}`);
  await expect(page.getByText('Our sample text is still there')).toBeVisible();
  await expect(page.getByText('The photo space still shows our drawing')).toBeHidden();
});

test('a picture made elsewhere becomes a card of its own shape', async ({ page }, info) => {
  const art = info.outputPath('mine.png');
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'testsrc=s=1501x1001', '-frames:v', '1', art]);
  await page.goto('/upload'); await page.setInputFiles('input[type=file]', art);
  await stage(page).waitFor(); await page.waitForTimeout(500);
  const b = (await stage(page).boundingBox())!;
  expect(b.width / b.height).toBeCloseTo(1.5, 1);
});

test('picture and PDF come out at print size', async ({ page }, info) => {
  const id = await customize(page, 'evening-garden');
  await page.getByLabel('Names').fill('Priya & Sam'); await page.waitForTimeout(700); await page.goto(`/finish/${id}`);
  const [png] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download Sharp picture' }).click()]);
  expect(png.suggestedFilename()).toBe('Priya-Sam.png');
  const file = info.outputPath('card.png'); await png.saveAs(file); const bytes = readFileSync(file);
  expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([1800, 2520]); // 5 x 7 inches at 360 dots per inch
  await page.getByRole('button', { name: 'Two', exact: true }).click();
  const [pdf] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Download PDF' }).click()]);
  const sheet = info.outputPath('sheet.pdf'); await pdf.saveAs(sheet);
  expect(readFileSync(sheet).subarray(0, 5).toString()).toBe('%PDF-');
});

test('a moving card downloads as a GIF and as a clip phones can play', async ({ page }, info) => {
  const id = await customize(page, 'rocket-day'); await page.waitForTimeout(600); await page.goto(`/finish/${id}`);
  const gif = info.outputPath('card.gif'), mp4 = info.outputPath('card.mp4');
  for (const [name, file] of [['Moving picture', gif], ['Short clip', mp4]] as const) {
    const [d] = await Promise.all([page.waitForEvent('download', { timeout: 40_000 }), page.getByRole('button', { name: `Download ${name}` }).click()]); await d.saveAs(file);
  }
  expect(readFileSync(gif).subarray(0, 6).toString()).toBe('GIF89a');
  const { streams, format } = probe(mp4);
  expect(streams[0]).toMatchObject({ codec_name: 'h264', width: 1080, height: 1512, pix_fmt: 'yuv420p', color_range: 'tv' });
  expect(Number(format.duration)).toBeCloseTo(6, 0);
  // Players can start before the whole file arrives only when the index comes first.
  const head = readFileSync(mp4); expect(head.indexOf('moov')).toBeLessThan(head.indexOf('mdat'));
});

test('a sentence becomes three cards with the details filled in', async ({ page }) => {
  await status(page);
  await page.goto(`/magic?brief=${encodeURIComponent('Zoe turns 7 on May 9, 2027 at 2 pm at Elm Park Pavilion. She loves dinosaurs.')}`);
  await expect(page.getByTestId('design')).toHaveCount(3);
  await page.getByTestId('design').first().click(); await stage(page).waitFor();
  await expect(page.getByLabel('Date')).toHaveValue('Sunday, May 9, 2027'); await expect(page.getByLabel('Venue')).toHaveValue('Elm Park Pavilion');
});

test('designs from Claude open as editable layers, and one failure costs one slot', async ({ page }) => {
  await status(page, { design: true });
  await page.route('**/api/design', async (r) => { const { variant } = r.request().postDataJSON(); await (variant === 1 ? r.fulfill({ status: 502, json: { error: 'The design came back incomplete. Please try again.' } }) : r.fulfill({ json: sample })); });
  await page.route('**/api/revise', (r) => r.fulfill({ json: { summary: 'Made the page darker.', facts: { ...sample.facts, time: '8 PM' }, scenes: [{ ...sample.scenes[0], background: { ...sample.scenes[0].background, colors: ['#103020', '#103020'] } }] } }));
  await page.goto('/magic'); await page.fill('#brief', BRIEF); await page.getByRole('button', { name: 'Show me three cards' }).click();
  await expect(page.getByTestId('design')).toHaveCount(2);
  await expect(page.getByText('The design came back incomplete')).toBeVisible();
  // Our own design takes the empty place only: the two that arrived stay.
  await page.getByRole('button', { name: 'Match with our designs' }).click();
  await expect(page.getByTestId('design')).toHaveCount(3); await expect(page.getByTestId('design').filter({ hasText: sample.name })).toHaveCount(2);
  await page.getByTestId('design').first().click(); await stage(page).waitFor(); await page.waitForTimeout(500);
  await page.getByRole('button', { name: 'Layers' }).click();
  await expect(page.getByRole('button', { name: 'Priya & Arjun', exact: true })).toBeVisible();
  const before = await look(page);
  await page.getByRole('button', { name: 'Ask AI' }).click(); await page.getByLabel('What should be different?').fill('darker'); await page.getByRole('button', { name: 'Change it' }).click();
  await expect(page.getByText('Made the page darker.')).toBeVisible(); await page.waitForTimeout(150);
  changed(await look(page), before);
  await page.getByRole('status').getByRole('button', { name: 'Undo' }).click(); await page.waitForTimeout(150);
  same(await look(page), before);
});

test('the drafts desk, which spends the API key, is not on the public site', async ({ page }) => {
  expect((await page.goto('/drafts'))!.status()).toBe(404);
  expect((await page.request.get('/api/drafts')).status()).toBe(404);
  expect((await page.request.post('/api/drafts/shelf', { data: {} })).status()).toBe(404);
  await page.goto('/'); await expect(page.getByRole('link', { name: /Drafts desk/ })).toHaveCount(0);
});
