import { render, screen } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { j } from '../../test/fixtures';
import { Welcome } from '.';

describe('Welcome', () => {
  it('greets and sends a starter prompt', async () => {
    const onSend = vi.fn();
    render(<Welcome j={j} size="small" composer={<div>composer</div>} onSend={onSend} />);
    expect(screen.getByRole('heading', { name: 'Hi, I’m Bolt.' })).toHaveClass('text--section');
    const starters = screen.getAllByRole('button');
    expect(starters).toHaveLength(j.starters.length);
    await userEvent.click(screen.getByRole('button', { name: j.starters[0].label }));
    expect(onSend).toHaveBeenCalledWith(j.starters[0].label);
  });

  it('large: bigger greeting with the mark and the composer above the starters', () => {
    const { container } = render(<Welcome j={j} size="large" composer={<div>composer</div>} onSend={vi.fn()} />);
    expect(screen.getByRole('heading', { name: 'Hi, I’m Bolt.' })).toHaveClass('text--page-title');
    expect(container.querySelector('.mark--lg')).toBeInTheDocument();
    expect(container.querySelector('.welcome-body')).toHaveTextContent('composer');
  });

  it('small: the composer is docked after the body', () => {
    const { container } = render(<Welcome j={j} size="small" composer={<div>composer</div>} onSend={vi.fn()} />);
    expect(container.querySelector('.welcome-body')).not.toHaveTextContent('composer');
    expect(container.querySelector('.welcome')!.lastElementChild).toHaveTextContent('composer');
  });
});
