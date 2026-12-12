import { render, screen } from '@testing-library/preact';
import { describe, expect, it } from 'vitest';
import { ContactCard } from '.';

describe('ContactCard', () => {
  it('shows the department with phone, email and hours', () => {
    render(<ContactCard c={{ dept: 'Building Division', phone: '407-555-0110', email: 'b@example.gov', hours: 'Mon–Fri' }} />);
    expect(screen.getByRole('heading', { level: 4, name: 'Building Division' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '407-555-0110' })).toHaveAttribute('href', 'tel:4075550110');
    expect(screen.getByRole('link', { name: 'b@example.gov' })).toHaveAttribute('href', 'mailto:b@example.gov');
    expect(screen.getByText('Mon–Fri')).toBeInTheDocument();
  });

  it('leaves out missing details', () => {
    render(<ContactCard c={{ dept: 'Building Division' }} />);
    expect(screen.queryByRole('link')).toBeNull();
  });
});
