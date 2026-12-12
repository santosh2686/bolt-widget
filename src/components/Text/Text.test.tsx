import { render, screen } from '@testing-library/preact';
import { describe, expect, it } from 'vitest';
import { Text } from '.';

describe('Text', () => {
  it('renders a body paragraph by default', () => {
    render(<Text>Hello</Text>);
    const el = screen.getByText('Hello');
    expect(el.tagName).toBe('P');
    expect(el).toHaveClass('text', 'text--body');
    expect(el).not.toHaveClass('text--default');
  });

  it('applies the element, variant, tone and truncation', () => {
    render(
      <Text as="h2" variant="subheading" tone="muted" truncate className="x">
        Title
      </Text>,
    );
    const el = screen.getByRole('heading', { level: 2, name: 'Title' });
    expect(el).toHaveClass('text--subheading', 'text--muted', 'text--truncate', 'x');
  });

  it('passes element attributes through', () => {
    render(
      <Text as="time" dateTime="2026-12-12">
        Today
      </Text>,
    );
    expect(screen.getByText('Today')).toHaveAttribute('datetime', '2026-12-12');
  });
});
