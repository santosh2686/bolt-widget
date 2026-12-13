import { expect, test } from '@playwright/test';
import { ask, expectAccessible, load, open } from './helpers';

// axe-core WCAG 2.1 AA scans of each main state, in both themes and both colour modes.
// The demo page starts from the device setting, so the browser's colour scheme picks the mode.
for (const [theme, colorScheme] of [['figma', 'light'], ['custom', 'light'], ['figma', 'dark'], ['custom', 'dark']] as const) {
  test.describe(`theme: ${theme}, ${colorScheme}`, () => {
    test.use({ colorScheme });

    test('launcher and nudge', async ({ page }) => {
      await load(page, { theme, nudge: true });
      await expect(page.getByRole('note')).toBeVisible();
      await expectAccessible(page);
    });

    test('small panel: welcome, clarify, answer with sources and feedback, history', async ({ page }) => {
      await open(page, { theme });
      await expectAccessible(page);
      await page.getByRole('button', { name: 'I want to open a business' }).click();
      await expect(page.getByRole('group', { name: /type of business/ })).toBeVisible();
      await expectAccessible(page);
      await page.getByRole('button', { name: 'Retail shop' }).click();
      await expect(page.locator('.followups')).toBeVisible();
      await page.getByRole('button', { name: 'Sources (12)' }).click();
      await page.getByRole('button', { name: 'Not helpful' }).click();
      await expectAccessible(page);
      await page.getByRole('button', { name: 'Chats', exact: true }).click();
      await page.getByRole('button', { name: /^Delete chat/ }).click();
      await expectAccessible(page);
    });

    test('large panel with an answer', async ({ page }) => {
      await open(page, { theme });
      await page.getByRole('button', { name: 'Expand' }).click();
      await expectAccessible(page);
      await ask(page, 'fence');
      await expectAccessible(page);
    });

    test('edge-case notices', async ({ page }) => {
      await open(page, { theme });
      await page.getByRole('textbox', { name: 'Ask Bolt a question' }).fill('show error');
      await page.getByRole('textbox', { name: 'Ask Bolt a question' }).press('Enter');
      await expect(page.getByRole('alert')).toBeVisible();
      await expectAccessible(page);
    });
  });
}

test.describe('phone', () => {
  test.use({ viewport: { width: 375, height: 760 } });
  test('full-screen panel with an answer', async ({ page }) => {
    await open(page);
    await ask(page, 'fence');
    await expectAccessible(page);
  });
});
