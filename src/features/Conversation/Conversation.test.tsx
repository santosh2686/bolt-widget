import { render, screen } from '@testing-library/preact';
import { describe, expect, it, vi } from 'vitest';
import { bot, chat, j, user } from '../../test/fixtures';
import { Conversation } from '.';

const cb = { onSend: vi.fn(), onRetry: vi.fn(), onNewChat: vi.fn(), onPatch: vi.fn(), focusComposer: vi.fn() };

describe('Conversation', () => {
  it('shows the welcome screen when there is no chat', () => {
    render(<Conversation j={j} size="small" chat={null} composer={<div>composer</div>} {...cb} />);
    expect(screen.getByRole('heading', { name: 'Hi, I’m Bolt.' })).toBeInTheDocument();
    expect(screen.getByText('composer')).toBeInTheDocument();
  });

  it('renders the thread with the composer docked below', () => {
    const c = chat({ messages: [user('Open a shop'), bot()] });
    const { container } = render(<Conversation j={j} size="large" chat={c} composer={<div>composer</div>} {...cb} />);
    expect(container.querySelector('.thread.large')!.children).toHaveLength(2);
    expect(container.querySelector('.composer-dock.large')).toHaveTextContent('composer');
    expect(screen.queryByRole('heading', { name: 'Hi, I’m Bolt.' })).toBeNull();
  });

  it('only the last message gets follow-ups', () => {
    const c = chat({ messages: [user('a', 'u0'), bot({ id: 'b0' }), user('b'), bot()] });
    render(<Conversation j={j} size="small" chat={c} composer={null} {...cb} />);
    expect(screen.getAllByRole('button', { name: 'Copy answer' })).toHaveLength(2);
    expect(screen.getAllByText(/Did this answer your question/)).toHaveLength(1);
  });
});
