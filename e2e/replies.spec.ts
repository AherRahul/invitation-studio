import { devices, expect, test, type Browser } from '@playwright/test';
import { customize, signUp } from './helpers';

const phone = async (browser: Browser) => { const { defaultBrowserType: _, ...pixel } = devices['Pixel 7']; return (await browser.newContext({ ...pixel, baseURL: 'http://localhost:3401' })).newPage(); };

test('from card to counted replies', async ({ page, browser }) => {
  const id = await customize(page, 'evening-garden'); await page.waitForTimeout(600);
  // Asked to sign up only now, and brought back to the same card.
  await page.goto(`/finish/${id}`); await page.getByRole('link', { name: 'Invite people online' }).click();
  await page.getByLabel('Your name').fill('Test Host'); await page.getByLabel('Email').fill(`flow-${Date.now()}@example.com`); await page.getByLabel('Password').fill('correct horse'); await page.getByRole('button', { name: 'Create account' }).click();
  await expect(page.getByLabel('Starts')).toHaveValue('2027-07-10T19:00');
  await page.getByText('Show guests who else').click(); await page.getByRole('button', { name: 'Create my page' }).click();
  await page.getByRole('button', { name: 'Add guests' }).click(); await page.getByLabel('One person per line').fill('Maria Lopez, maria@example.com\nGrandpa Joe'); await page.getByRole('button', { name: 'Add 2 guests' }).click();
  await expect(page.getByText('2 added.')).toBeVisible();
  const shared = await page.getByLabel('Invitation link').inputValue(), list = await (await page.request.get(page.url().replace('/host/', '/api/events/') + '/guests')).json();

  const guest = await phone(browser);
  await guest.goto(`${shared}?g=${list.guests[0].token}`); await guest.getByRole('button', { name: 'Open it' }).click();
  await guest.getByRole('radio', { name: /Yes/ }).click(); await guest.getByRole('button', { name: 'More children' }).click(); await guest.getByRole('button', { name: 'Send my reply' }).click();
  await expect(guest.getByText('Thank you, Maria. We have you down for 1 adult and 1 child.')).toBeVisible();
  await guest.reload(); await expect(guest.getByRole('heading', { name: 'You are coming' })).toBeVisible(); // no envelope the second time

  const other = await phone(browser);
  await other.goto(shared); await other.getByRole('button', { name: 'Open it' }).click();
  await expect(other.getByText('Who is coming')).toBeVisible();
  await other.getByRole('radio', { name: /Sorry/ }).click(); await other.getByLabel('Your name').fill('Ines Moreau'); await other.getByRole('button', { name: 'Send my reply' }).click();
  await expect(other.getByRole('heading', { name: 'You cannot make it' })).toBeVisible();

  await page.reload();
  await expect(page.getByTestId('count-yes')).toHaveText('2'); await expect(page.getByTestId('count-no')).toHaveText('1'); await expect(page.getByTestId('count-waiting')).toHaveText('1');
  // Nothing was edited, so the page must not claim the card was.
  await page.getByRole('link', { name: 'Edit details' }).first().click(); await expect(page.getByLabel('Event name')).toBeVisible();
  await expect(page.getByText('You have edited this card since')).toBeHidden();
});

test('a card follows its owner to another device and is cleared on the way out', async ({ page, browser }) => {
  const email = await signUp(page, 'Mover'), id = await customize(page, 'rocket-day');
  await page.getByLabel('Names').fill('Max the Second'); await expect(page.getByText('Saved to your account')).toBeVisible({ timeout: 12_000 });
  const second = await (await browser.newContext({ baseURL: 'http://localhost:3401' })).newPage();
  await second.goto(`/login?next=/studio/${id}`); await second.getByLabel('Email').fill(email); await second.getByLabel('Password').fill('correct horse'); await second.getByRole('button', { name: 'Log in', exact: true }).last().click();
  await expect(second.getByLabel('Names')).toHaveValue('Max the Second');
  await page.goto('/my?tab=account'); await page.getByRole('button', { name: 'Log out' }).click(); await page.waitForURL('/');
  await page.goto('/my'); await expect(page.getByText('No cards yet')).toBeVisible();
});

test('the tabs under My invitations do not scroll up and down', async ({ page }) => {
  await page.goto('/my');
  expect(await page.getByRole('navigation', { name: 'My invitations' }).evaluate((n) => n.scrollHeight - n.clientHeight)).toBe(0);
});

test('no page scrolls sideways on a phone', async ({ browser }) => {
  const page = await phone(browser); await signUp(page, 'Phone'); const id = await customize(page, 'evening-garden'); await page.waitForTimeout(600);
  for (const path of ['/', '/invitations', '/invitations/weddings', '/card/evening-garden', '/magic', '/upload', '/login', '/my', '/my?tab=account', `/studio/${id}`, `/finish/${id}`, `/host/new?card=${id}`]) {
    await page.goto(path); await page.waitForTimeout(250);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0);
  }
});
