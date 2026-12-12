import { expect, test } from '@playwright/test';
import { ask, load, open, settled } from './helpers';

// Screenshot comparisons against committed baselines (e2e/visual.spec.ts-snapshots/).
// After an intended visual change, review the diff in the HTML report, then run `npm run test:e2e:update`.
const panel = (page: import('@playwright/test').Page) => page.locator('#bolt-panel');

for (const theme of ['figma', 'custom']) {
  test.describe(theme, () => {
    test('launcher with nudge', async ({ page }) => {
      await load(page, { theme, nudge: true });
      await expect(page.getByRole('note')).toBeVisible();
      await expect(page.locator('.launcher-wrap')).toHaveScreenshot(`${theme}-launcher.png`);
    });

    test('small panel states', async ({ page }) => {
      await open(page, { theme });
      await expect(panel(page)).toHaveScreenshot(`${theme}-welcome.png`);
      await page.getByRole('button', { name: 'I want to open a business' }).click();
      await expect(page.getByRole('group', { name: /type of business/ })).toBeVisible();
      await page.mouse.move(0, 0);
      await expect(panel(page)).toHaveScreenshot(`${theme}-clarify.png`);
      await page.getByRole('button', { name: 'Retail shop' }).click();
      await expect(page.locator('.followups')).toBeVisible();
      await page.mouse.move(0, 0);
      await expect(panel(page)).toHaveScreenshot(`${theme}-answer-top.png`);
      await page.locator('.messages').evaluate((el) => (el.scrollTop = el.scrollHeight));
      await expect(panel(page)).toHaveScreenshot(`${theme}-answer-bottom.png`);
      await page.getByRole('button', { name: 'Chats', exact: true }).click();
      await page.mouse.move(0, 0);
      await expect(panel(page)).toHaveScreenshot(`${theme}-history.png`);
    });

    test('large panel', async ({ page }) => {
      await open(page, { theme });
      await page.getByRole('button', { name: 'Expand' }).click();
      await settled(page);
      await page.mouse.move(0, 0);
      await expect(panel(page)).toHaveScreenshot(`${theme}-large-welcome.png`);
      await ask(page, 'fence');
      await page.mouse.move(0, 0);
      await expect(panel(page)).toHaveScreenshot(`${theme}-large-answer.png`);
    });
  });
}

test.describe('phone', () => {
  test.use({ viewport: { width: 375, height: 760 } });
  test('welcome and answer', async ({ page }) => {
    await open(page);
    await expect(page).toHaveScreenshot('phone-welcome.png');
    await ask(page, 'fence');
    await page.mouse.move(0, 0);
    await expect(page).toHaveScreenshot('phone-answer.png');
  });
});
