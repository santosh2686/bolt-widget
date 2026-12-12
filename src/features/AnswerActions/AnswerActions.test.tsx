import { render, screen } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { answer, bot } from '../../test/fixtures';
import { AnswerActions, REASONS, toText } from '.';

describe('AnswerActions', () => {
  it('copies the answer as plain text', async () => {
    const u = userEvent.setup();
    render(<AnswerActions m={bot()} onPatch={vi.fn()} />);
    await u.click(screen.getByRole('button', { name: 'Copy answer' }));
    expect(await navigator.clipboard.readText()).toBe(toText(answer));
    expect(screen.getByRole('button', { name: 'Copied' })).toHaveClass('is-on');
    expect(screen.getByText('Answer copied')).toBeInTheDocument();
  });

  it('votes, and a second click on the same vote clears it', async () => {
    const onPatch = vi.fn();
    const { rerender } = render(<AnswerActions m={bot()} onPatch={onPatch} />);
    await userEvent.click(screen.getByRole('button', { name: 'Helpful' }));
    expect(onPatch).toHaveBeenLastCalledWith('b1', { feedback: 'up', reason: undefined });
    rerender(<AnswerActions m={bot({ feedback: 'up' })} onPatch={onPatch} />);
    expect(screen.getByRole('button', { name: 'Helpful', pressed: true })).toBeInTheDocument();
    expect(screen.getByText('Thanks for your feedback.')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Helpful' }));
    expect(onPatch).toHaveBeenLastCalledWith('b1', { feedback: undefined, reason: undefined });
  });

  it('asks what went wrong after a thumbs down, then thanks', async () => {
    const onPatch = vi.fn();
    const { rerender } = render(<AnswerActions m={bot({ feedback: 'down' })} onPatch={onPatch} />);
    expect(screen.getByText('What went wrong? (optional)')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: REASONS[1] }));
    expect(onPatch).toHaveBeenCalledWith('b1', { reason: REASONS[1] });
    expect(screen.getByRole('button', { name: 'Not helpful' })).toHaveFocus(); // the reason chips are about to go
    rerender(<AnswerActions m={bot({ feedback: 'down', reason: REASONS[1] })} onPatch={onPatch} />);
    expect(screen.getByText('Thanks, this helps us improve Bolt.')).toBeInTheDocument();
  });

  it('toText drops markup and lists steps and sources', () => {
    const text = toText(answer);
    expect(text).not.toMatch(/\[\^\d+\]|\*\*/);
    expect(text).toContain(`1. ${answer.steps![0].title}`);
    expect(text).toContain(`[1] ${answer.sources![0].title}`);
  });
});
