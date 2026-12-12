import { createRef } from 'react';
import { render, screen } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { IconButton } from '.';

describe('IconButton', () => {
  it('is named by its label and uses the ghost variant by default', async () => {
    const onClick = vi.fn();
    render(<IconButton icon="close" label="Close" onClick={onClick} />);
    const btn = screen.getByRole('button', { name: 'Close' });
    expect(btn).toHaveClass('icon-btn', 'icon-btn--ghost');
    expect(btn).not.toHaveAttribute('aria-pressed');
    await userEvent.click(btn);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('exposes the pressed state of a toggle', () => {
    render(<IconButton icon="up" label="Helpful" variant="subtle" pressed />);
    const btn = screen.getByRole('button', { name: 'Helpful', pressed: true });
    expect(btn).toHaveClass('icon-btn--subtle', 'is-on');
  });

  it('shows the on look without toggle semantics, and a visible label', () => {
    render(
      <IconButton icon="check" label="Copied" active>
        Copied
      </IconButton>,
    );
    const btn = screen.getByRole('button', { name: 'Copied' });
    expect(btn).toHaveClass('is-on');
    expect(btn).not.toHaveAttribute('aria-pressed');
    expect(btn.querySelector('.icon-btn__label')).toHaveTextContent('Copied');
  });

  it('forwards its ref', () => {
    const ref = createRef<HTMLButtonElement>();
    render(<IconButton ref={ref} icon="send" label="Send" />);
    expect(ref.current).toBe(screen.getByRole('button', { name: 'Send' }));
  });
});
