import { expect, test } from '@playwright/test';
import { composer, load } from './helpers';

// The brief's 7-step core flow, end to end.
test('core flow: launcher → clarify → answer → sources → feedback → end → large panel and history', async ({ page }) => {
  // 1. Closed launcher with nudge, then open the small panel
  await load(page, { nudge: true });
  await expect(page.getByRole('note')).toContainText('How can I help you?');
  await page.getByRole('button', { name: /^Open Bolt/ }).click();
  const panel = page.getByRole('dialog', { name: /^Bolt,/ });
  await expect(panel).toHaveClass(/small/);
  await expect(composer(page)).toBeFocused();

  // 2. Pick a starter prompt
  await page.getByRole('button', { name: 'I want to open a business' }).click();
  await expect(page.locator('.bubble')).toHaveText('I want to open a business');
  await expect(page.locator('.working')).toContainText("Looking through City of Sanford's website");

  // 3. Answer the clarifying question with a chip; the others are then used up
  const options = page.getByRole('group', { name: 'What type of business are you opening?' });
  await expect(options.getByRole('button')).toHaveCount(7);
  await options.getByRole('button', { name: 'Retail shop' }).click();
  await expect(options.getByRole('button', { name: 'Retail shop' })).toHaveAttribute('aria-pressed', 'true');
  await expect(options.getByRole('button', { name: 'Contractor' })).toBeDisabled();

  // 4. Working state, then the streaming answer, then the finished one
  await expect(page.locator('.caret')).toBeVisible();
  await expect(page.locator('.followups')).toBeVisible();
  await expect(page.locator('.caret')).toHaveCount(0);
  await expect(page.locator('.step')).toHaveCount(5);

  // 5. A citation opens the sources and highlights its card; source links open in a new tab
  await page.getByRole('button', { name: 'source 2' }).first().click();
  await expect(page.getByRole('button', { name: 'Sources (12)' })).toHaveAttribute('aria-expanded', 'true');
  await expect(page.locator('[data-source="2"]')).toHaveClass(/flash/);
  await expect(page.locator('[data-source="2"] a')).toHaveAttribute('target', '_blank');

  // 6. Rate the answer, then "That's all, thanks"
  await page.getByRole('button', { name: 'Helpful', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Helpful', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByText('Thanks for your feedback.')).toBeVisible();
  await page.getByRole('button', { name: "That's all, thanks" }).click();
  await expect(page.getByText(/Glad I could help/)).toBeVisible();

  // 7. Expand to the large panel, open the chat from history and start a new chat
  await page.getByRole('button', { name: 'Expand' }).click();
  await expect(panel).toHaveClass(/large/);
  const sidebar = page.getByRole('complementary', { name: 'Chats' });
  await expect(sidebar.getByRole('button', { name: 'I want to open a business', exact: true })).toHaveAttribute('aria-current', 'true');
  await sidebar.getByRole('button', { name: 'New chat' }).click();
  await expect(page.getByRole('heading', { name: 'Hi, I’m Bolt.' })).toBeVisible();
  await expect(composer(page)).toBeFocused();
});

test('minimise keeps the conversation; close saves it to history and starts fresh', async ({ page }) => {
  await load(page);
  await page.locator('.launcher').click();
  await composer(page).fill('fence');
  await composer(page).press('Enter');
  await composer(page).focus();
  await page.keyboard.press('Escape'); // minimise while the answer is on its way
  await expect(page.locator('.unread')).toBeVisible();
  await page.locator('.launcher').click();
  await expect(page.locator('.bubble')).toHaveText('fence');
  await page.getByRole('button', { name: 'Close' }).click();
  await page.locator('.launcher').click();
  await expect(page.getByRole('heading', { name: 'Hi, I’m Bolt.' })).toBeVisible();
  await page.getByRole('button', { name: 'Chats', exact: true }).click();
  await expect(page.getByRole('button', { name: 'fence', exact: true })).toBeVisible();
});

test('edge cases: error, busy, out of scope, not found, offline, stop', async ({ page, context }) => {
  await load(page);
  await page.locator('.launcher').click();
  const newChat = async () => {
    await page.getByRole('button', { name: 'Chats', exact: true }).click();
    await page.getByRole('button', { name: 'New chat' }).click();
  };
  for (const [q, text] of [
    ['show error', "Something went wrong and I couldn't get an answer."],
    ['are you busy', 'Bolt is busy right now.'],
  ]) {
    await composer(page).fill(q);
    await composer(page).press('Enter');
    await expect(page.getByRole('alert')).toContainText(text);
    await expect(page.getByRole('button', { name: 'Try again' })).toBeEnabled();
    await newChat();
  }
  await composer(page).fill('what is the weather');
  await composer(page).press('Enter');
  await expect(page.getByText(/I can only help with City of Sanford services/)).toBeVisible();
  await newChat();
  await composer(page).fill('dog licence');
  await composer(page).press('Enter');
  await expect(page.getByText(/couldn't find this on the City of Sanford website/).first()).toBeVisible();
  await newChat();

  await context.setOffline(true);
  await composer(page).fill('fence');
  await composer(page).press('Enter');
  await expect(page.getByRole('alert')).toContainText("You're offline");
  await context.setOffline(false);
  await newChat();

  await composer(page).fill('fence');
  await composer(page).press('Enter');
  await expect(page.locator('.caret')).toBeVisible();
  await page.getByRole('button', { name: 'Stop answer' }).click();
  await expect(page.getByText('You stopped this answer.')).toBeVisible();
});
