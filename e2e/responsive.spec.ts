import { expect, test } from '@playwright/test';
import { ask, load, open, sideways, smallTargets } from './helpers';

for (const width of [375, 320]) {
  test.describe(`phone ${width}px`, () => {
    test.use({ viewport: { width, height: 760 } });

    test('full-screen panel, nothing scrolls sideways, every target is at least 44×44', async ({ page }) => {
      await open(page);
      await expect(page.locator('#bolt-panel')).toHaveClass(/mobile/);
      expect(await smallTargets(page)).toEqual([]);
      await page.getByRole('button', { name: 'I want to open a business' }).click();
      await expect(page.getByRole('group', { name: /type of business/ })).toBeVisible();
      expect(await smallTargets(page)).toEqual([]);
      await page.getByRole('button', { name: 'Retail shop' }).click();
      await expect(page.locator('.followups')).toBeVisible();
      await page.getByRole('button', { name: 'Sources (12)' }).click();
      await page.getByRole('button', { name: 'Not helpful' }).click();
      expect(await sideways(page)).toEqual([]);
      expect(await smallTargets(page)).toEqual([]);
      await page.getByRole('button', { name: 'Chats', exact: true }).click();
      expect(await smallTargets(page)).toEqual([]);
    });
  });
}

test.describe('short windows (200% zoom, phone in landscape)', () => {
  for (const [width, height] of [
    [640, 360],
    [844, 390],
  ]) {
    test(`${width}×${height} opens full screen`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await open(page);
      await expect(page.locator('#bolt-panel')).toHaveClass(/mobile/);
      await ask(page, 'fence');
      expect(await sideways(page)).toEqual([]);
    });
  }
});

test('a normal laptop window keeps the small panel', async ({ page }) => {
  await open(page);
  await expect(page.locator('#bolt-panel')).toHaveClass(/small/);
  const box = (await page.locator('#bolt-panel').boundingBox())!;
  expect([box.width, box.height]).toEqual([400, 640]);
});

test.describe('host page on a phone', () => {
  test.use({ viewport: { width: 375, height: 700 } });
  test('the nav folds behind a Menu button that opens, and closes with Esc', async ({ page }) => {
    await load(page);
    const menu = page.getByRole('button', { name: 'Menu' });
    await expect(page.getByText('Departments')).toBeHidden();
    await menu.click();
    await expect(menu).toHaveAttribute('aria-expanded', 'true');
    await expect(page.getByText('Departments')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(menu).toHaveAttribute('aria-expanded', 'false');
    await expect(menu).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  });
});
