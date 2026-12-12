import { render, screen } from '@testing-library/preact';
import { describe, expect, it } from 'vitest';
import { LinkList } from '.';

const links = [
  { label: 'Zoning map', url: 'https://example.gov/zoning' },
  { label: 'Permit portal', url: 'https://example.gov/permits' },
];

describe('LinkList', () => {
  it('small: link chips under "Helpful links"', () => {
    const { container } = render(<LinkList links={links} size="small" />);
    expect(screen.getByRole('heading', { name: 'Helpful links' })).toBeInTheDocument();
    expect(screen.getAllByRole('link')).toHaveLength(2);
    expect(container.querySelectorAll('.link-chips a.chip')).toHaveLength(2);
  });

  it('large: full-width rows that open in a new tab', () => {
    const { container } = render(<LinkList links={links} size="large" />);
    const link = screen.getByRole('link', { name: /Zoning map/ });
    expect(link).toHaveClass('link-row');
    expect(link).toHaveAttribute('href', 'https://example.gov/zoning');
    expect(link).toHaveAttribute('target', '_blank');
    expect(container.querySelector('.link-chips')).toBeNull();
  });
});
