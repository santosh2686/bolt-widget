import { render, screen } from '@testing-library/preact';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { PanelHeader, type Layout } from '.';

const setup = (layout: Layout, p: { view?: 'chat' | 'history'; title?: string } = {}) => {
  const cb = { onBack: vi.fn(), onChats: vi.fn(), onToggleSize: vi.fn(), onMinimise: vi.fn(), onClose: vi.fn() };
  const { container } = render(<PanelHeader layout={layout} view={p.view ?? 'chat'} title={p.title} subtitle="City of Sanford assistant" {...cb} />);
  const names = screen.getAllByRole('button').map((b) => b.getAttribute('aria-label'));
  return { cb, names, header: container.querySelector('header')! };
};

describe('PanelHeader', () => {
  it('small: brand with Chats, Expand and Close', async () => {
    const { cb, names } = setup('small');
    expect(screen.getByRole('heading', { name: 'Bolt' })).toBeInTheDocument();
    expect(names).toEqual(['Chats', 'Expand', 'Close']);
    await userEvent.click(screen.getByRole('button', { name: 'Chats' }));
    await userEvent.click(screen.getByRole('button', { name: 'Expand' }));
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect([cb.onChats, cb.onToggleSize, cb.onClose].every((f) => f.mock.calls.length === 1)).toBe(true);
  });

  it('large: the chat title with Collapse, Minimise and Close', async () => {
    const { cb, names, header } = setup('large', { title: 'Open a shop' });
    expect(screen.getByRole('heading', { name: 'Open a shop' })).toBeInTheDocument();
    expect(names).toEqual(['Collapse', 'Minimise', 'Close']);
    expect(header).not.toHaveClass('bare');
    await userEvent.click(screen.getByRole('button', { name: 'Minimise' }));
    expect(cb.onMinimise).toHaveBeenCalledOnce();
  });

  it('large without a chat: bare header, no title', () => {
    const { header } = setup('large');
    expect(header).toHaveClass('bare');
    expect(screen.queryByRole('heading')).toBeNull();
  });

  it('mobile: Chats, Minimise and Close', () => {
    expect(setup('mobile').names).toEqual(['Chats', 'Minimise', 'Close']);
  });

  it('history view: back button and "Chats" heading', async () => {
    const { cb, names } = setup('small', { view: 'history' });
    expect(screen.getByRole('heading', { name: 'Chats' })).toBeInTheDocument();
    expect(names).toEqual(['Back to chat', 'Expand', 'Close']);
    await userEvent.click(screen.getByRole('button', { name: 'Back to chat' }));
    expect(cb.onBack).toHaveBeenCalledOnce();
  });
});
