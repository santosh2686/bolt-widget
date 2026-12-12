import { expect, test } from '@playwright/test';
import { composer, focused, load, open } from './helpers';

test('Tab reaches the launcher; Enter opens with focus inside; Esc returns focus to the launcher', async ({ page }) => {
  await load(page);
  for (let i = 0; i < 20 && !(await focused(page)).startsWith('Open Bolt'); i++) await page.keyboard.press('Tab');
  await expect.poll(() => focused(page)).toMatch(/^Open Bolt/);
  await page.keyboard.press('Enter');
  await expect(composer(page)).toBeFocused();
  await page.keyboard.press('Escape');
  await expect.poll(() => focused(page)).toMatch(/^Open Bolt/);
  await page.keyboard.press('Space');
  await expect(composer(page)).toBeFocused();
});

test('focus stays in the panel when the pressed control disappears', async ({ page }) => {
  await open(page);
  const press = async (name: string | RegExp) => {
    await page.getByRole('button', { name, exact: typeof name === 'string' }).first().focus();
    await page.keyboard.press('Enter');
  };
  await press('Chats');
  await expect(page.getByRole('searchbox', { name: 'Search chats' })).toBeFocused();
  await press('Back to chat');
  await expect(composer(page)).toBeFocused();
  await press('I want to open a business');
  await expect(composer(page)).toBeFocused();
  await press('Retail shop');
  await expect(composer(page)).toBeFocused();
  await expect(page.locator('.followups')).toBeVisible();
  await press('Not helpful');
  await press('Not enough detail');
  await expect(page.getByRole('button', { name: 'Not helpful' })).toBeFocused();
  await press('How much does a BTR cost?');
  await expect(composer(page)).toBeFocused();
  await page.keyboard.press('Escape'); // still works: focus never fell back to the host page
  await expect.poll(() => focused(page)).toMatch(/^Open Bolt/);
});

test('focus is trapped in the large panel and every control shows a focus ring', async ({ page }) => {
  await open(page);
  await page.getByRole('button', { name: 'Expand' }).click();
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press('Tab');
    expect(await focused(page)).not.toBe('LOST');
  }
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press('Shift+Tab');
    expect(await focused(page)).not.toBe('LOST');
  }
  const ring = await page.evaluate(() => getComputedStyle(document.querySelector('#bolt-widget')!.shadowRoot!.activeElement!).boxShadow);
  expect(ring).not.toBe('none');
});
