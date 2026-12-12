import { useRef, useState } from 'react';
import type { Chat } from '../../types';
import { groupChats } from '../../lib/store';
import { cx } from '../../lib/cx';
import { Button } from '../../components/Button';
import { Icon } from '../../components/Icon';
import { IconButton } from '../../components/IconButton';
import { Text } from '../../components/Text';
import { TextField, type FieldElement } from '../../components/TextField';

interface Props {
  chats: Chat[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onNew: () => void;
  large: boolean; // sidebar: one "Previous chats" list (Figma 3a/3b); small panel: grouped by day and its own New chat button
}

export function History({ chats, activeId, onSelect, onDelete, onNew, large }: Props) {
  const [q, setQ] = useState('');
  const [confirm, setConfirm] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const search = useRef<FieldElement>(null);
  // The confirm row replaces the row's buttons: focus its Delete when it opens, and somewhere sensible once it closes.
  const ask = (id: string) => {
    setConfirm(id);
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>('.hrow.confirm .btn--danger')?.focus());
  };
  const cancel = (id: string) => {
    setConfirm(null);
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(`[data-chat="${id}"] .hrow-del`)?.focus());
  };
  const remove = (id: string) => {
    onDelete(id);
    setConfirm(null);
    requestAnimationFrame(() => search.current?.focus());
  };
  const needle = q.trim().toLowerCase();
  const found = needle
    ? chats.filter((c) => c.title.toLowerCase().includes(needle) || c.messages.some((m) => m.role === 'user' && m.text.toLowerCase().includes(needle)))
    : chats;
  const groups = large ? [['Previous chats', [...found].sort((a, b) => b.updated - a.updated)] as const] : groupChats(found);

  return (
    <div className="history" ref={root}>
      {!large && (
        <Button icon="plus" block onClick={onNew}>
          New chat
        </Button>
      )}
      <TextField ref={search} id="bolt-search" type="search" label="Search chats" placeholder="Search chats" icon="search" value={q} onValueChange={setQ} />

      {chats.length === 0 ? (
        <Text tone="muted" className="empty">
          No chats yet. Your conversations with Bolt will appear here.
        </Text>
      ) : found.length === 0 ? (
        <Text tone="muted" className="empty" role="status">
          No chats match "{q.trim()}".
        </Text>
      ) : (
        groups.map(([label, list]) => (
          <section key={label} className="group">
            <Text as="h3" variant="label" tone="muted" className="group-label">
              {label}
            </Text>
            <ul>
              {list.map((c) =>
                confirm === c.id ? (
                  <li key={c.id}>
                    <div className="hrow confirm" role="group" aria-label="Delete chat">
                      <Text as="span" variant="button">
                        Delete this chat?
                      </Text>
                      <div className="confirm-actions">
                        <Button variant="secondary" size="sm" onClick={() => cancel(c.id)}>
                          Cancel
                        </Button>
                        <Button variant="danger" size="sm" onClick={() => remove(c.id)}>
                          Delete
                        </Button>
                      </div>
                    </div>
                  </li>
                ) : (
                  <li key={c.id} className={cx('hrow', c.id === activeId && 'active')} data-chat={c.id}>
                    <button type="button" className="hrow-main" aria-current={c.id === activeId ? 'true' : undefined} onClick={() => onSelect(c.id)}>
                      <Icon name="chat" />
                      <Text as="span" variant="label" className="hrow-title">
                        {c.title}
                      </Text>
                    </button>
                    <IconButton icon="trash" label={`Delete chat: ${c.title}`} className="hrow-del" onClick={() => ask(c.id)} />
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
