import { render, screen } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Launcher } from '.';

const setup = (p: Partial<Parameters<typeof Launcher>[0]> = {}) => {
  const props = { label: 'Open Bolt', nudge: null, unread: false, onOpen: vi.fn(), onDismissNudge: vi.fn(), ...p };
  render(<Launcher {...props} />);
  return props;
};

describe('Launcher', () => {
  it('opens the panel', async () => {
    const p = setup();
    const btn = screen.getByRole('button', { name: 'Open Bolt' });
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('note')).toBeNull();
    await userEvent.click(btn);
    expect(p.onOpen).toHaveBeenCalledOnce();
  });

  it('shows a nudge that opens or dismisses', async () => {
    const p = setup({ nudge: 'Need help with a permit?' });
    await userEvent.click(screen.getByRole('button', { name: 'Need help with a permit?' }));
    expect(p.onOpen).toHaveBeenCalledOnce();
    await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
    expect(p.onDismissNudge).toHaveBeenCalledOnce();
  });

  it('flags an unread answer', () => {
    setup({ unread: true });
    expect(screen.getByLabelText('New answer')).toBeInTheDocument();
  });
});
