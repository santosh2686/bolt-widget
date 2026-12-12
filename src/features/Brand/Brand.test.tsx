import { render, screen } from '@testing-library/preact';
import { describe, expect, it } from 'vitest';
import { Brand } from '.';

describe('Brand', () => {
  it('shows the Bolt name and the subtitle beside the mark', () => {
    const { container } = render(<Brand subtitle="City of Sanford assistant" size="md" />);
    expect(screen.getByRole('heading', { level: 2, name: 'Bolt' })).toBeInTheDocument();
    expect(screen.getByText('City of Sanford assistant')).toHaveClass('text--truncate');
    expect(container.querySelector('.mark')).toHaveClass('mark--md');
  });
});
