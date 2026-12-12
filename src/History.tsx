import { useState } from 'react';
import type { Chat } from './types';
import { groupChats } from './store';
import { Icon } from './icons';

interface Props {
  chats: Chat[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onNew: () => void;
  showNew: boolean;
}

export function History({ chats, activeId, onSelect, onDelete, onNew, showNew }: Props) {
  const [q, setQ] = useState('');
  const [confirm, setConfirm] = useState<string | null>(null);
  const needle = q.trim().toLowerCase();
  const found = needle
    ? chats.filter((c) => c.title.toLowerCase().includes(needle) || c.messages.some((m) => m.role === 'user' && m.text.toLowerCase().includes(needle)))
    : chats;

  return (
    <div className="history">
      {showNew && (
        <button type="button" className="btn-primary new-chat" onClick={onNew}>
          <Icon name="plus" /> New chat
        </button>
      )}
      <div className="search">
        <Icon name="search" />
        <label className="sr" htmlFor="bolt-search">
          Search chats
        </label>
        <input id="bolt-search" type="search" placeholder="Search chats" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>

      {chats.length === 0 ? (
        <p className="empty">No chats yet. Your conversations with Bolt will appear here.</p>
      ) : found.length === 0 ? (
        <p className="empty" role="status">
          No chats match "{q.trim()}".
        </p>
      ) : (
        groupChats(found).map(([label, list]) => (
          <section key={label} className="group">
            <h3 className="group-label">{label}</h3>
            <ul>
              {list.map((c) =>
                confirm === c.id ? (
                  <li key={c.id} className="hrow confirm" role="group" aria-label="Delete chat">
                    <span>Delete this chat?</span>
                    <button type="button" className="btn-secondary small" onClick={() => setConfirm(null)}>
                      Cancel
                    </button>
                    <button type="button" className="btn-danger small" onClick={() => (onDelete(c.id), setConfirm(null))} autoFocus>
                      Delete
                    </button>
                  </li>
                ) : (
                  <li key={c.id} className={'hrow' + (c.id === activeId ? ' active' : '')}>
                    <button type="button" className="hrow-main" aria-current={c.id === activeId ? 'true' : undefined} onClick={() => onSelect(c.id)}>
                      <Icon name="chats" />
                      <span className="hrow-title">{c.title}</span>
                    </button>
                    <button type="button" className="icon-btn hrow-del" aria-label={`Delete chat: ${c.title}`} onClick={() => setConfirm(c.id)}>
                      <Icon name="trash" />
                    </button>
                  </li>
                ),
              )}
            </ul>
          </section>
        ))
      )}
    </div>
  );
}
