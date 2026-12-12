import { expect, test, type Page } from '@playwright/test';
import { animationsDone, ask, composer, focused, open, settled } from './helpers';

// Every running animation in the widget: CSS ones and the resize animation (Web Animations API).
const running = (page: Page) =>
  page.evaluate(() =>
    document
      .querySelector('#bolt-widget')!
      .shadowRoot!.getAnimations()
      .map((a) => {
        const t = a.effect!.getTiming();
        return { name: (a as CSSAnimation).animationName ?? 'script', duration: Number(t.duration), endless: t.iterations === Infinity };
      }),
  );

for (const theme of ['figma', 'custom']) {
  test.describe(theme, () => {
    test('close and minimise animate out, then hide the panel and return focus to the launcher', async ({ page }) => {
      await open(page, { theme });
      await page.keyboard.press('Escape');
      await expect(page.locator('#bolt-panel')).toHaveClass(/leaving/);
      await expect(page.locator('#bolt-panel')).toBeHidden();
      await expect(page.locator('#bolt-panel')).not.toHaveClass(/leaving/);
      await expect.poll(() => focused(page)).toMatch(/^Open Bolt/);

      await page.locator('.launcher').click();
      await settled(page);
      await page.getByRole('button', { name: 'Close' }).click();
      await expect(page.locator('#bolt-panel')).toBeHidden();
    });

    test('small ↔ large animates and lands on the exact sizes', async ({ page }) => {
      await open(page, { theme });
      await page.getByRole('button', { name: 'Expand' }).click();
      expect((await running(page)).some((a) => a.name === 'script')).toBe(true);
      await settled(page);
      expect(await page.locator('#bolt-panel').boundingBox()).toMatchObject({ width: 960, height: 740 });
      await page.getByRole('button', { name: /^Collapse|^Exit/ }).first().click();
      await settled(page);
      expect(await page.locator('#bolt-panel').boundingBox()).toMatchObject({ width: 400, height: 640 });
    });
  });
}

test('My version: no entrance animation runs longer than 500 ms; only working indicators loop', async ({ page }) => {
  await open(page, { theme: 'custom' });
  await composer(page).fill('I want to open a business');
  await composer(page).press('Enter');
  const seen = await running(page);
  await page.getByRole('button', { name: 'Retail shop' }).click();
  await expect(page.locator('.followups')).toBeVisible();
  seen.push(...(await running(page)));
  expect(seen.length).toBeGreaterThan(0);
  expect(seen.filter((a) => !a.endless && a.duration > 500)).toEqual([]);
  expect([...new Set(seen.filter((a) => a.endless).map((a) => a.name))].every((n) => /ripple|shimmer|spin-pulse|pulse|dots|blink/.test(n))).toBe(true);
});

test('My version: an old chat opened from history shows still', async ({ page }) => {
  await open(page, { theme: 'custom' });
  await ask(page, 'fence');
  await page.clock.setFixedTime(new Date('2026-12-12T14:35:00')); // the tests freeze the clock: move it past the chat
  await page.reload(); // the chat is now from before this page load
  await page.locator('.launcher').click();
  await page.getByRole('button', { name: 'Chats', exact: true }).click();
  await page.getByRole('button', { name: 'fence', exact: true }).click();
  await expect(page.locator('.answer-card')).toBeVisible();
  await expect(page.locator('.row.live')).toHaveCount(0);
});

test('reduced motion: nothing animates in either theme', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const theme of ['figma', 'custom']) {
    await open(page, { theme });
    await page.getByRole('button', { name: 'I want to open a business' }).click();
    await page.getByRole('button', { name: 'Expand' }).click();
    expect(await running(page)).toEqual([]);
    await page.keyboard.press('Escape');
    await expect(page.locator('#bolt-panel')).toBeHidden(); // closes at once: no exit animation to wait for
    await animationsDone(page);
  }
});
