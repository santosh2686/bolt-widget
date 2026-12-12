import { render, screen } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { answer } from '../../test/fixtures';
import { Sources } from '.';

const sources = answer.sources!;

describe('Sources', () => {
  it('collapsed: a toggle with the count', async () => {
    const onToggle = vi.fn();
    render(<Sources sources={sources} open={false} onToggle={onToggle} flash={null} />);
    const toggle = screen.getByRole('button', { name: `Sources (${sources.length})` });
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('list')).toBeNull();
    await userEvent.click(toggle);
    expect(onToggle).toHaveBeenCalledOnce();
  });

  it('open: lists every source and highlights the flashed one', () => {
    const { container } = render(<Sources sources={sources} open onToggle={vi.fn()} flash={2} />);
    expect(screen.getByRole('button', { expanded: true })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem')).toHaveLength(sources.length);
    expect(container.querySelector('[data-source="2"]')).toHaveClass('flash');
    expect(container.querySelector('[data-source="1"]')).not.toHaveClass('flash');
    expect(screen.getByRole('link', { name: `${sources[0].title} (opens in a new tab)` })).toHaveAttribute('href', sources[0].url);
  });
});
