import { render, screen, waitFor, within } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { chat, user } from '../../test/fixtures';
import { History } from '.';

const chats = [chat(), chat({ id: 'c2', title: 'Fence rules', messages: [user('How tall can my fence be?')] })];

const setup = (p: Partial<Parameters<typeof History>[0]> = {}) => {
  const props = { chats, activeId: 'c1', onSelect: vi.fn(), onDelete: vi.fn(), onNew: vi.fn(), large: false, ...p };
  render(<History {...props} />);
  return props;
};

describe('History', () => {
  it('lists chats grouped by day, marks the active one and opens a chat', async () => {
    const p = setup();
    expect(screen.getByRole('heading', { name: 'Today' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open a shop' })).toHaveAttribute('aria-current', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'Fence rules' }));
    expect(p.onSelect).toHaveBeenCalledWith('c2');
  });

  it('starts a new chat from the small panel only', async () => {
    const p = setup();
    await userEvent.click(screen.getByRole('button', { name: 'New chat' }));
    expect(p.onNew).toHaveBeenCalledOnce();
  });

  it('shows one "Previous chats" list in the large sidebar', () => {
    setup({ large: true });
    expect(screen.getByRole('heading', { name: 'Previous chats' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'New chat' })).toBeNull();
  });

  it('searches titles and questions', async () => {
    setup();
    const search = screen.getByRole('searchbox', { name: 'Search chats' });
    await userEvent.type(search, 'tall');
    expect(screen.getByRole('button', { name: 'Fence rules' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Open a shop' })).toBeNull();
    await userEvent.clear(search);
    await userEvent.type(search, 'zzz');
    expect(screen.getByRole('status')).toHaveTextContent('No chats match "zzz".');
  });

  it('asks before deleting, and can cancel', async () => {
    const p = setup();
    await userEvent.click(screen.getByRole('button', { name: 'Delete chat: Fence rules' }));
    const confirm = screen.getByRole('group', { name: 'Delete chat' });
    await userEvent.click(within(confirm).getByRole('button', { name: 'Cancel' }));
    expect(p.onDelete).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole('button', { name: 'Delete chat: Fence rules' }));
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    expect(p.onDelete).toHaveBeenCalledWith('c2');
  });

  it('moves focus to Delete when the confirm row opens, and back after it closes', async () => {
    setup();
    await userEvent.click(screen.getByRole('button', { name: 'Delete chat: Fence rules' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Delete' })).toHaveFocus());
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await waitFor(() => expect(screen.getByRole('button', { name: 'Delete chat: Fence rules' })).toHaveFocus());
    await userEvent.click(screen.getByRole('button', { name: 'Delete chat: Fence rules' }));
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    await waitFor(() => expect(screen.getByRole('searchbox', { name: 'Search chats' })).toHaveFocus());
  });

  it('explains when there are no chats yet', () => {
    setup({ chats: [] });
    expect(screen.getByText(/No chats yet/)).toBeInTheDocument();
  });
});
