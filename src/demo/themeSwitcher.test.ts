import { screen } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { themes } from '../lib/config';
import { mountThemeSwitcher } from './themeSwitcher';

const setup = () => {
  const config = document.createElement('div');
  document.body.append(config);
  const box = mountThemeSwitcher(config);
  return { config, cleanup: () => (box.remove(), config.remove()) };
};

describe('theme switcher (demo page)', () => {
  it('offers every theme and starts on Figma', () => {
    const { config, cleanup } = setup();
    expect(screen.getByRole('radiogroup', { name: 'Widget theme' })).toBeInTheDocument();
    expect(screen.getAllByRole('radio')).toHaveLength(Object.keys(themes).length);
    expect(screen.getByRole('radio', { name: 'Figma' })).toBeChecked();
    expect(config.dataset.boltTheme).toBe('figma');
    cleanup();
  });

  it('sets the widget theme and remembers it', async () => {
    const first = setup();
    await userEvent.click(screen.getByRole('radio', { name: 'My version' }));
    expect(first.config.dataset.boltTheme).toBe('custom');
    expect(screen.getByRole('radiogroup').style.getPropertyValue('--i')).toBe('1'); // the thumb slides to it
    first.cleanup();

    const next = setup(); // next visit
    expect(next.config.dataset.boltTheme).toBe('custom');
    expect(screen.getByRole('radio', { name: 'My version' })).toBeChecked();
    next.cleanup();
  });
});
