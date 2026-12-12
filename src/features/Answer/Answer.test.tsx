import { render, screen } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { END_CHAT } from '../../lib/format';
import { answer, bot } from '../../test/fixtures';
import { AnswerView } from '.';

const setup = (p: Partial<Parameters<typeof AnswerView>[0]> = {}) => {
  const props = { m: bot(), isLast: true, size: 'small' as const, onSend: vi.fn(), onPatch: vi.fn(), ...p };
  const utils = render(<AnswerView {...props} />);
  return { ...props, ...utils };
};

describe('AnswerView', () => {
  it('renders the steps, links, contact and sources', () => {
    setup();
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(answer.steps!.length);
    expect(screen.getByRole('heading', { name: `Step 1: ${answer.steps![0].title}` })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Helpful links' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: answer.contact!.dept })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: `Sources (${answer.sources!.length})` })).toBeInTheDocument();
    expect(screen.getByText(`Confirm the details with ${answer.contact!.dept} before you apply.`)).toBeInTheDocument();
  });

  it('sends a follow-up; the end chip is outlined', async () => {
    const { onSend } = setup();
    expect(screen.getByRole('button', { name: END_CHAT })).toHaveClass('chip--outline');
    await userEvent.click(screen.getByRole('button', { name: answer.followUps![0] }));
    expect(onSend).toHaveBeenCalledWith(answer.followUps![0]);
  });

  it('a citation opens the sources and highlights the cited one', async () => {
    const { container } = setup();
    await userEvent.click(screen.getAllByRole('button', { name: 'source 1' })[0]);
    expect(screen.getByRole('button', { name: /Sources/, expanded: true })).toBeInTheDocument();
    expect(container.querySelector('[data-source="1"]')).toHaveClass('flash');
  });

  it('while streaming: a caret, and no actions or follow-ups', () => {
    const { container } = setup({ m: bot({ status: 'streaming' }) });
    expect(container.querySelector('.caret')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Copy answer' })).toBeNull();
    expect(screen.queryByRole('button', { name: END_CHAT })).toBeNull();
  });

  it('hides follow-ups on older answers', () => {
    setup({ isLast: false });
    expect(screen.getByRole('button', { name: 'Copy answer' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: END_CHAT })).toBeNull();
  });

  it('large: links and contact side by side', () => {
    const { container } = setup({ size: 'large' });
    expect(container.querySelector('.refs')).toHaveClass('large');
    expect(container.querySelector('.link-rows')).toBeInTheDocument();
  });
});
