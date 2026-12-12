import { expect, test } from '@playwright/test';
import { load, open } from './helpers';

const root = (page: import('@playwright/test').Page) => page.locator('.bolt');

test('the demo switcher re-themes the open widget and remembers the choice', async ({ page }) => {
  await open(page);
  await expect(root(page)).not.toHaveClass(/theme-/);
  const accent = () => root(page).evaluate((el) => getComputedStyle(el).getPropertyValue('--accent').trim());
  expect(await accent()).toBe('#543da3');

  await page.getByRole('radio', { name: 'My version' }).check();
  await expect(root(page)).toHaveClass(/theme-custom/);
  expect(await accent()).toBe('#204060');
  await expect(page.locator('#bolt-panel')).toBeVisible(); // switching doesn't close the panel
  const bolt = () => page.locator('.mark').first().evaluate((el) => getComputedStyle(el).color);
  expect(await bolt()).toBe('rgb(255, 255, 255)'); // white bolt in My version

  await page.reload();
  await expect(page.getByRole('radio', { name: 'My version' })).toBeChecked();
  await expect(root(page)).toHaveClass(/theme-custom/);
});

test('the widget uses Montserrat', async ({ page }) => {
  await load(page);
  expect(await page.evaluate(async () => (await document.fonts.load('500 14px Montserrat')).length)).toBeGreaterThan(0);
  expect(await root(page).evaluate((el) => getComputedStyle(el).fontFamily)).toMatch(/^Montserrat/);
});
