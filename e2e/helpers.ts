import AxeBuilder from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

export const SANFORD = '/';
const NOW = new Date('2026-12-12T14:29:00'); // fixed, so timestamps and "Retrieved" dates are stable

// Load a demo page with a clean widget: no history, chosen theme, nudge already seen unless asked for.
export async function load(page: Page, { url = SANFORD, theme = 'figma', nudge = false } = {}) {
  await page.clock.setFixedTime(NOW);
  await page.goto(url);
  await page.evaluate(
    ({ theme, nudge }) => {
      localStorage.clear();
      sessionStorage.clear();
      localStorage.setItem('bolt-demo-theme', theme);
      if (!nudge) sessionStorage.setItem('bolt:sanford:nudge-dismissed', '1');
    },
    { theme, nudge },
  );
  await page.reload();
  await page.evaluate(() => document.fonts.ready);
}

export async function open(page: Page, options?: Parameters<typeof load>[1]) {
  await load(page, options);
  await page.locator('.launcher').click();
  await expect(page.locator('#bolt-panel')).toBeVisible();
  await settled(page);
}

// Wait for the panel's open/resize animation to end, so sizes are measured at rest.
export const settled = (page: Page) =>
  page.locator('#bolt-panel').evaluate((el) => Promise.all(el.getAnimations().map((a) => a.finished)));

export const composer = (page: Page) => page.getByRole('textbox', { name: 'Ask Bolt a question' });

// Type a question and wait for the finished answer (the mock takes a few seconds).
export async function ask(page: Page, text: string) {
  await composer(page).fill(text);
  await composer(page).press('Enter');
  await expect(page.locator('.followups').last()).toBeVisible();
}

// What has focus inside the widget's shadow root: its accessible name, id or class. "LOST" when focus left the widget.
export const focused = (page: Page) =>
  page.evaluate(() => {
    const a = document.querySelector('#bolt-widget')?.shadowRoot?.activeElement;
    return a ? a.getAttribute('aria-label') || a.id || a.className : 'LOST';
  });

// Every focusable control in the widget that is smaller than 44×44 (an ::after hit area counts).
// Links inside sentences are allowed: WCAG exempts inline targets.
export const smallTargets = (page: Page) =>
  page.evaluate(() => {
    const root = document.querySelector('#bolt-widget')!.shadowRoot!;
    const inline = (el: Element) => el.matches('p a, li a') && !el.matches('.chip, .link-row');
    return [...root.querySelectorAll('button, a[href], input, textarea')]
      .filter((el) => !inline(el))
      .map((el) => {
        const b = el.getBoundingClientRect();
        const after = getComputedStyle(el, '::after');
        const grow = after.position === 'absolute' && after.content !== 'none' ? -2 * parseFloat(after.top) : 0;
        return { el, w: b.width + grow, h: b.height + grow, visible: b.width > 0 && b.height > 0 };
      })
      .filter((t) => t.visible && (t.w < 44 || t.h < 44))
      .map((t) => `${t.el.getAttribute('aria-label') ?? t.el.textContent?.trim()} (${Math.round(t.w)}×${Math.round(t.h)})`);
  });

// Elements in the widget that scroll sideways.
export const sideways = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelector('#bolt-widget')!.shadowRoot!.querySelectorAll('.panel, .messages, .answer-card, .history-view, .head')]
      .filter((e) => e.scrollWidth > e.clientWidth + 1)
      .map((e) => e.className),
  );

// Wait for every entrance animation in the widget to end (endless ones such as the working shimmer are skipped).
export const animationsDone = (page: Page) =>
  page.evaluate(() => {
    const root = document.querySelector('#bolt-widget')!.shadowRoot!;
    const finite = root.getAnimations().filter((a) => a.effect?.getTiming().iterations !== Infinity);
    return Promise.all(finite.map((a) => a.finished.catch(() => {})));
  });

// WCAG 2.1 A and AA checks (axe-core) on the widget only, not the mock host page. Colours are measured at rest.
export async function expectAccessible(page: Page) {
  await animationsDone(page);
  const { violations } = await new AxeBuilder({ page })
    .include('#bolt-widget')
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  const summary = violations.map((v) => `${v.id}: ${v.help} → ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
  expect(summary, summary.join('\n')).toEqual([]);
}
