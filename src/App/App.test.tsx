import { render, screen, waitFor } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { j } from '../test/fixtures';
import { App } from '.';

const open = async () => {
  render(<App j={j} />);
  await userEvent.click(screen.getByRole('button', { name: `Open Bolt, the ${j.subtitle}` }));
  return screen.getByRole('dialog', { name: `Bolt, ${j.subtitle}` });
};

describe('App', () => {
  it('opens the small panel on the welcome screen', async () => {
    const dialog = await open();
    expect(dialog).toHaveClass('panel', 'small');
    expect(screen.getByRole('heading', { name: 'Hi, I’m Bolt.' })).toBeInTheDocument();
    expect(screen.getByText(j.disclaimer)).toBeInTheDocument();
  });

  it('asks a question and shows the clarifying options', async () => {
    await open();
    await userEvent.click(screen.getByRole('button', { name: j.starters[0].label }));
    expect(screen.getByText(j.starters[0].label)).toHaveClass('bubble');
    expect(await screen.findByRole('group', { name: 'What type of business are you opening?' }, { timeout: 3000 })).toBeInTheDocument();
  });

  it('ends the chat on "That\'s all, thanks" without calling the API', async () => {
    await open();
    await userEvent.type(screen.getByRole('textbox', { name: 'Ask Bolt a question' }), "That's all, thanks{Enter}");
    expect(screen.getByText(/Glad I could help/)).toBeInTheDocument();
  });

  it('expands to the large panel with the sidebar, and collapses back', async () => {
    const dialog = await open();
    await userEvent.click(screen.getByRole('button', { name: 'Expand' }));
    expect(dialog).toHaveClass('large');
    expect(screen.getByRole('complementary', { name: 'Chats' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Collapse' }));
    expect(dialog).toHaveClass('small');
  });

  it('switches to the chat list and back', async () => {
    await open();
    await userEvent.click(screen.getByRole('button', { name: 'Chats' }));
    expect(screen.getByRole('searchbox', { name: 'Search chats' })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Back to chat' }));
    expect(screen.getByRole('heading', { name: 'Hi, I’m Bolt.' })).toBeInTheDocument();
  });

  it('keeps focus in the panel when the pressed control disappears', async () => {
    await open();
    const composer = () => screen.getByRole('textbox', { name: 'Ask Bolt a question' });
    await userEvent.click(screen.getByRole('button', { name: j.starters[0].label })); // the starter list unmounts
    await waitFor(() => expect(composer()).toHaveFocus());
    await userEvent.click(screen.getByRole('button', { name: 'Chats' }));
    await waitFor(() => expect(screen.getByRole('searchbox', { name: 'Search chats' })).toHaveFocus());
    await userEvent.click(screen.getByRole('button', { name: 'Back to chat' }));
    await waitFor(() => expect(composer()).toHaveFocus());
  });

  it('applies a theme class; Figma is the default with no class', () => {
    const { container, rerender } = render(<App j={j} />);
    expect(container.querySelector('.bolt')!.className).not.toMatch(/theme-/);
    rerender(<App j={j} theme="custom" />);
    expect(container.querySelector('.bolt')).toHaveClass('theme-custom');
  });

  it('uses the host colour mode, else the device setting (light here)', () => {
    const { container, rerender } = render(<App j={j} />);
    expect(container.querySelector('.bolt')).not.toHaveClass('mode-dark');
    rerender(<App j={j} mode="dark" />);
    expect(container.querySelector('.bolt')).toHaveClass('mode-dark');
    rerender(<App j={j} mode="light" />);
    expect(container.querySelector('.bolt')).not.toHaveClass('mode-dark');
  });

  it('Escape minimises and brings back the launcher', async () => {
    const dialog = await open();
    await userEvent.click(screen.getByRole('textbox', { name: 'Ask Bolt a question' }));
    await userEvent.keyboard('{Escape}');
    expect(dialog).not.toBeVisible();
    expect(screen.getByRole('button', { name: `Open Bolt, the ${j.subtitle}` })).toBeInTheDocument();
  });

  it('opening the widget hides the nudge on this page only; the × hides it for the session', async () => {
    const nudge = () => screen.queryByRole('note');
    const first = render(<App j={j} />);
    expect(await screen.findByRole('note', {}, { timeout: 3000 })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: `Open Bolt, the ${j.subtitle}` }));
    expect(nudge()).not.toBeInTheDocument();
    first.unmount();

    const second = render(<App j={j} />); // next page load
    await userEvent.click(await screen.findByRole('button', { name: 'Dismiss' }, { timeout: 3000 }));
    expect(nudge()).not.toBeInTheDocument();
    second.unmount();

    render(<App j={j} />);
    await new Promise((r) => setTimeout(r, 1700));
    expect(nudge()).not.toBeInTheDocument();
  });
});
