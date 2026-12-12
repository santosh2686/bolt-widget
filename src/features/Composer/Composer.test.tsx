import { render, screen } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Composer, MAX } from '.';

const setup = (busy = false) => {
  const cb = { onSend: vi.fn(), onStop: vi.fn() };
  render(<Composer placeholder="Ask about a permit" busy={busy} {...cb} />);
  return { ...cb, box: screen.getByRole('textbox', { name: 'Ask Bolt a question' }) };
};

describe('Composer', () => {
  it('sends on Enter and clears', async () => {
    const { onSend, box } = setup();
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
    await userEvent.type(box, 'Fence height{Enter}');
    expect(onSend).toHaveBeenCalledWith('Fence height');
    expect(box).toHaveValue('');
  });

  it('Shift+Enter adds a new line instead of sending', async () => {
    const { onSend, box } = setup();
    await userEvent.type(box, 'a{Shift>}{Enter}{/Shift}b');
    expect(box).toHaveValue('a\nb');
    expect(onSend).not.toHaveBeenCalled();
  });

  it('sends with the Send button, but not blank text', async () => {
    const { onSend, box } = setup();
    await userEvent.type(box, '   ');
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();
    await userEvent.type(box, 'hi');
    await userEvent.click(screen.getByRole('button', { name: 'Send' }));
    expect(onSend).toHaveBeenCalledWith('   hi');
  });

  it('while busy: Stop replaces Send', async () => {
    const { onStop, onSend, box } = setup(true);
    expect(screen.queryByRole('button', { name: 'Send' })).toBeNull();
    await userEvent.type(box, 'next{Enter}');
    expect(onSend).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Stop answer' }));
    expect(onStop).toHaveBeenCalledOnce();
  });

  it('counts down near the limit', async () => {
    const { box } = setup();
    await userEvent.click(box);
    await userEvent.paste('x'.repeat(MAX - 10));
    expect(screen.getByText(`${MAX - 10}/${MAX}`)).toBeInTheDocument();
    expect(box).toHaveAttribute('aria-describedby', 'bolt-count');
    await userEvent.paste('x'.repeat(20));
    expect(screen.getByText(`Limit reached: ${MAX} characters`)).toHaveClass('max');
  });

  it('hides the mic where speech recognition is unsupported', () => {
    setup();
    expect(screen.queryByRole('button', { name: 'Ask by voice' })).toBeNull();
  });
});
