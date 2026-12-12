import { render } from '@testing-library/preact';
import { describe, expect, it } from 'vitest';
import { Icon } from '.';

describe('Icon', () => {
  it('renders a decorative svg with the icon class', () => {
    const { container } = render(<Icon name="bolt" className="extra" />);
    const svg = container.querySelector('svg')!;
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveClass('icon', 'extra');
    expect(svg.querySelector('path')).toBeInTheDocument();
  });
});
