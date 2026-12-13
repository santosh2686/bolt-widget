import { screen } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { mountModeSwitcher } from './modeSwitcher';

const setup = () => {
  const config = document.createElement('div');
  document.body.append(config);
  const button = mountModeSwitcher(config);
  return { config, cleanup: () => (button.remove(), config.remove()) };
};

describe('mode switcher (demo page)', () => {
  it('starts light, switches to dark and remembers it', async () => {
    localStorage.clear();
    const first = setup();
    const button = screen.getByRole('button', { name: 'Dark mode' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    expect(first.config.dataset.boltMode).toBe('light');

    await userEvent.click(button);
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(first.config.dataset.boltMode).toBe('dark');
    first.cleanup();

    const next = setup(); // next visit
    expect(next.config.dataset.boltMode).toBe('dark');
    expect(screen.getByRole('button', { name: 'Dark mode' })).toHaveAttribute('aria-pressed', 'true');
    next.cleanup();
  });
});
