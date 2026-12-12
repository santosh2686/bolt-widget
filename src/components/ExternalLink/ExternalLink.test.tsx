import { render, screen } from '@testing-library/preact';
import { describe, expect, it } from 'vitest';
import { ExternalLink } from '.';

describe('ExternalLink', () => {
  it('opens safely in a new tab and says so', () => {
    render(<ExternalLink href="https://example.gov">City site</ExternalLink>);
    const link = screen.getByRole('link', { name: 'City site (opens in a new tab)' });
    expect(link).toHaveAttribute('href', 'https://example.gov');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    expect(link.querySelector('svg.ext')).toBeInTheDocument();
  });

  it('can hide the external icon', () => {
    render(
      <ExternalLink href="https://example.gov" showIcon={false}>
        City site
      </ExternalLink>,
    );
    expect(screen.getByRole('link').querySelector('svg')).toBeNull();
  });
});
