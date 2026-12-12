import { render, screen } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Chip, ChipGroup } from '.';

describe('Chip', () => {
  it('is a tint button that handles clicks', async () => {
    const onClick = vi.fn();
    render(<Chip onClick={onClick}>Retail shop</Chip>);
    const chip = screen.getByRole('button', { name: 'Retail shop' });
    expect(chip).toHaveClass('chip');
    expect(chip).not.toHaveClass('chip--outline', 'chip--sm', 'is-selected');
    await userEvent.click(chip);
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('shows a selected choice with aria-pressed and a check', () => {
    render(<Chip selected>Retail shop</Chip>);
    const chip = screen.getByRole('button', { pressed: true });
    expect(chip).toHaveClass('is-selected');
    expect(chip.querySelector('svg')).toBeInTheDocument();
  });

  it('applies the outline and small variants', () => {
    render(
      <Chip variant="outline" size="sm">
        Done
      </Chip>,
    );
    expect(screen.getByRole('button')).toHaveClass('chip--outline', 'chip--sm');
  });

  it('renders an external link chip when given href', () => {
    render(<Chip href="https://example.gov">Permits</Chip>);
    const link = screen.getByRole('link', { name: /Permits/ });
    expect(link).toHaveClass('chip');
    expect(link).toHaveAttribute('target', '_blank');
  });
});

describe('ChipGroup', () => {
  it('wraps chips and passes attributes through', () => {
    render(
      <ChipGroup role="group" aria-label="Options">
        <Chip>A</Chip>
      </ChipGroup>,
    );
    expect(screen.getByRole('group', { name: 'Options' })).toHaveClass('chips');
  });
});
