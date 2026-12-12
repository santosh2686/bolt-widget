import { render, screen } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Sidebar } from '.';

describe('Sidebar', () => {
  it('shows the brand, a New chat button and its children', async () => {
    const onNewChat = vi.fn();
    render(
      <Sidebar subtitle="City of Sanford assistant" onNewChat={onNewChat}>
        <p>chat list</p>
      </Sidebar>,
    );
    expect(screen.getByRole('complementary', { name: 'Chats' })).toBeInTheDocument();
    expect(screen.getByText('chat list')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'New chat' }));
    expect(onNewChat).toHaveBeenCalledOnce();
  });
});
