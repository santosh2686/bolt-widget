import { render, screen } from '@testing-library/preact';
import { describe, expect, it } from 'vitest';
import { Card } from '.';

describe('Card', () => {
  it('renders its children with the card class plus any extra', () => {
    render(
      <Card className="end" data-testid="card">
        Body
      </Card>,
    );
    const card = screen.getByTestId('card');
    expect(card).toHaveClass('card', 'end');
    expect(card).toHaveTextContent('Body');
  });
});
