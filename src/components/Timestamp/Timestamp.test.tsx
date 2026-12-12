import { render, screen } from '@testing-library/preact';
import { describe, expect, it } from 'vitest';
import { fmtTime } from '../../lib/format';
import { TIME } from '../../test/fixtures';
import { Timestamp } from '.';

describe('Timestamp', () => {
  it('shows the short time in a machine-readable time element', () => {
    render(<Timestamp time={TIME} className="x" />);
    const el = screen.getByText(fmtTime(TIME));
    expect(el.tagName).toBe('TIME');
    expect(el).toHaveAttribute('datetime', new Date(TIME).toISOString());
    expect(el).toHaveClass('timestamp', 'text--caption', 'text--muted', 'x');
  });
});
