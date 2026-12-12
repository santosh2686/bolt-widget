import { render, screen } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { Msg } from '../../types';
import { bot, j, user } from '../../test/fixtures';
import { Message } from '.';

const setup = (m: Msg, isLast = true) => {
  const cb = { onSend: vi.fn(), onRetry: vi.fn(), onNewChat: vi.fn(), onPatch: vi.fn(), focusComposer: vi.fn() };
  const utils = render(<Message m={m} j={j} size="small" isLast={isLast} {...cb} />);
  return { ...cb, ...utils };
};

const clarify = bot({ kind: 'clarify', answer: undefined, question: 'What type of business?', options: ['Retail shop', 'Contractor'] });

describe('Message', () => {
  it('a resident question: bubble and time', () => {
    const { container } = setup(user('Can I build a fence?'));
    expect(screen.getByText('Can I build a fence?')).toHaveClass('bubble');
    expect(container.querySelector('time')).toBeInTheDocument();
  });

  it('working: "Looking through" the jurisdiction website', () => {
    setup(bot({ status: 'working', answer: undefined }));
    expect(screen.getByText(new RegExp(`Looking through ${j.name}'s website`))).toBeInTheDocument();
  });

  it('clarify: picking an option marks it and sends it', async () => {
    const { onPatch, onSend, focusComposer } = setup(clarify);
    const group = screen.getByRole('group', { name: 'What type of business?' });
    expect(group).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Contractor' }));
    expect(onPatch).toHaveBeenCalledWith('b1', { picked: 'Contractor' });
    expect(onSend).toHaveBeenCalledWith('Contractor');
    await userEvent.click(screen.getByRole('button', { name: 'Or type your own answer' }));
    expect(focusComposer).toHaveBeenCalledOnce();
  });

  it('clarify: once answered the options are disabled', () => {
    setup({ ...clarify, picked: 'Contractor' });
    expect(screen.getByRole('button', { name: 'Contractor', pressed: true })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Retail shop' })).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Or type your own answer' })).toBeNull();
  });

  it.each([
    ['error', "Something went wrong and I couldn't get an answer."],
    ['busy', 'Bolt is busy right now. Please try again in a moment.'],
    ['offline', "You're offline. Check your connection and try again."],
  ] as const)('%s: an alert with Try again', async (kind, text) => {
    const { onRetry } = setup(bot({ kind, answer: undefined, retry: 'fence' }));
    expect(screen.getByRole('alert')).toHaveTextContent(text);
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledWith('b1', 'fence');
  });

  it('retry is disabled on an older message', () => {
    setup(bot({ kind: 'error', answer: undefined, retry: 'fence' }), false);
    expect(screen.getByRole('button', { name: 'Try again' })).toBeDisabled();
  });

  it('end: contact card and New chat', async () => {
    const { onNewChat } = setup(bot({ kind: 'end', answer: undefined }));
    expect(screen.getByText(/Glad I could help/)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: j.defaultContact.dept })).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'New chat' }));
    expect(onNewChat).toHaveBeenCalledOnce();
  });

  it('stopped: says so and offers a retry', () => {
    setup(bot({ status: 'stopped', retry: 'fence' }));
    expect(screen.getByText('You stopped this answer.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeEnabled();
  });

  it('only a message that just arrived gets the entrance class, and only the first time it is shown', () => {
    const fresh = user('Just asked', 'u-new');
    fresh.time = Date.now();
    const first = setup(fresh);
    expect(first.container.querySelector('.row')).toHaveClass('live');
    first.unmount();
    expect(setup(fresh).container.querySelector('.row')).not.toHaveClass('live'); // remounted: e.g. back from Chats
  });

  it('a message from before the page loaded shows still', () => {
    const { container } = setup(user('From history', 'u-old'));
    expect(container.querySelector('.row')).not.toHaveClass('live');
  });
});
