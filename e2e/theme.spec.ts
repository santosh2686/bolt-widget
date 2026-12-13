import { expect, test } from '@playwright/test';
import { load, open } from './helpers';

const root = (page: import('@playwright/test').Page) => page.locator('.bolt');

test('the demo switcher re-themes the open widget and remembers the choice', async ({ page }) => {
  await open(page);
  await expect(root(page)).not.toHaveClass(/theme-/);
  const accent = () => root(page).evaluate((el) => getComputedStyle(el).getPropertyValue('--accent').trim());
  expect(await accent()).toBe('#543da3');
  const font = () => root(page).evaluate((el) => getComputedStyle(el).fontFamily);
  expect(await font()).toMatch(/^Montserrat/);

  await page.getByRole('radio', { name: 'My version' }).check();
  await expect(root(page)).toHaveClass(/theme-custom/);
  expect(await font()).toMatch(/^Outfit/); // the blitzpermits.ai look
  await expect(page.locator('#bolt-panel')).toBeVisible(); // switching doesn't close the panel
  const mark = page.locator('.mark').first();
  expect(await mark.evaluate((el) => getComputedStyle(el).backgroundImage)).toContain('linear-gradient'); // lime gradient
  expect(await mark.evaluate((el) => getComputedStyle(el).color)).toBe('rgb(20, 21, 43)'); // dark bolt
  expect(await page.locator('.head').evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(8, 2, 20)'); // night header

  await page.reload();
  await expect(page.getByRole('radio', { name: 'My version' })).toBeChecked();
  await expect(root(page)).toHaveClass(/theme-custom/);
});

test('the widget uses Montserrat', async ({ page }) => {
  await load(page);
  expect(await page.evaluate(async () => (await document.fonts.load('500 14px Montserrat')).length)).toBeGreaterThan(0);
  expect(await root(page).evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/^Montserrat/);
});

test('dark mode follows the device, and the header button switches it', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await open(page);
  await expect(root(page)).toHaveClass(/mode-dark/);
  const surface = () => page.locator('#bolt-panel').evaluate((el) => getComputedStyle(el).backgroundColor);
  expect(await surface()).toBe('rgb(26, 23, 34)');
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).toBe('rgb(10, 18, 32)'); // the page darkens too

  const button = page.getByRole('button', { name: 'Dark mode' });
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await button.click();
  await expect(root(page)).not.toHaveClass(/mode-dark/);
  expect(await surface()).toBe('rgb(255, 255, 255)');
  await page.reload(); // the choice beats the device setting
  await expect(root(page)).not.toHaveClass(/mode-dark/);
});
