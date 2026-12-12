import { render } from '@testing-library/preact';
import { describe, expect, it } from 'vitest';
import { Tile } from '.';

describe('Tile', () => {
  it('is a decorative tile holding its icon', () => {
    const { container } = render(<Tile icon="phone" />);
    const tile = container.firstElementChild!;
    expect(tile).toHaveClass('tile');
    expect(tile).toHaveAttribute('aria-hidden', 'true');
    expect(tile.querySelector('svg.icon')).toBeInTheDocument();
  });
});
