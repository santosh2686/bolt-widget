import { render } from '@testing-library/preact';
import { describe, expect, it } from 'vitest';
import { Mark } from '.';

describe('Mark', () => {
  it('is decorative and small by default', () => {
    const { container } = render(<Mark />);
    const mark = container.firstElementChild!;
    expect(mark).toHaveAttribute('aria-hidden', 'true');
    expect(mark.className).toBe('mark');
  });

  it.each(['md', 'lg'] as const)('applies the %s size', (size) => {
    const { container } = render(<Mark size={size} />);
    expect(container.firstElementChild).toHaveClass('mark', `mark--${size}`);
  });
});
