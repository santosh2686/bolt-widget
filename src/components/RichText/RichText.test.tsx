import { render, screen } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { RichText } from '.';

describe('RichText', () => {
  it('renders bold text, links, phone numbers and emails', () => {
    render(
      <p>
        <RichText text="Call **today**: {tel:407-555-0100}, email {mail:help@example.gov} or see the [portal](https://example.gov)." />
      </p>,
    );
    expect(screen.getByText('today').tagName).toBe('STRONG');
    expect(screen.getByRole('link', { name: '407-555-0100' })).toHaveAttribute('href', 'tel:4075550100');
    expect(screen.getByRole('link', { name: 'help@example.gov' })).toHaveAttribute('href', 'mailto:help@example.gov');
    expect(screen.getByRole('link', { name: /portal/ })).toHaveAttribute('href', 'https://example.gov');
  });

  it('turns citations into buttons that report their source number', async () => {
    const onCite = vi.fn();
    render(<RichText text="Zoning comes first.[^2]" onCite={onCite} />);
    await userEvent.click(screen.getByRole('button', { name: 'source 2' }));
    expect(onCite).toHaveBeenCalledWith(2);
  });
});
