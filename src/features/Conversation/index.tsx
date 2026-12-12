import { useLayoutEffect, useRef, type ReactNode } from 'react';
import type { Chat } from '../../types';
import { cx } from '../../lib/cx';
import { Message, type MessageProps } from '../Message';
import { Welcome } from '../Welcome';

interface Props extends Omit<MessageProps, 'isLast'> {
  chat: Chat | null;
  composer: ReactNode;
}

// The open chat: the welcome screen while empty, otherwise the scrolling thread with the composer docked below.
export function Conversation({ chat, composer, ...p }: Props) {
  const { size } = p;
  const scroller = useRef<HTMLDivElement>(null);
  const anchor = useRef<{ id: string; offset: number } | null>(null);
  const last = chat?.messages.at(-1);

  // Remember the first visible message so switching small <-> large keeps the reading position.
  function onScroll() {
    const el = scroller.current;
    if (!el) return;
    const rows = [...el.querySelectorAll<HTMLElement>('[data-msg]')];
    const row = rows.find((r) => r.offsetTop + r.offsetHeight > el.scrollTop);
    anchor.current = row ? { id: row.dataset.msg!, offset: row.offsetTop - el.scrollTop } : null;
  }
  useLayoutEffect(() => {
    const el = scroller.current;
    const a = anchor.current;
    const row = a && el?.querySelector<HTMLElement>(`[data-msg="${a.id}"]`);
    if (el && row) el.scrollTop = row.offsetTop - a!.offset;
  }, [size]);

  // New question: show it with the working state. New answer: put its first line at the top of the view.
  const step = last ? `${last.id}:${last.role === 'bot' ? (last.status === 'working' ? 'w' : 'a') : 'u'}` : '';
  useLayoutEffect(() => {
    const el = scroller.current;
    if (!el || !last) return;
    el.style.setProperty('--view-h', `${el.clientHeight - 28}px`);
    if (last.role === 'bot' && last.status !== 'working') {
      const row = el.querySelector<HTMLElement>(`[data-msg="${last.id}"]`);
      if (row) el.scrollTop = row.offsetTop - 12;
    } else el.scrollTop = el.scrollHeight;
    onScroll();
  }, [step]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!chat || chat.messages.length === 0) return <Welcome j={p.j} size={size} composer={composer} onSend={p.onSend} />;

  return (
    <>
      <div className="messages" ref={scroller} onScroll={onScroll}>
        <div className={cx('thread', size)}>
          {chat.messages.map((m, i) => (
            <Message key={m.id} m={m} isLast={i === chat.messages.length - 1} {...p} />
          ))}
        </div>
      </div>
      <div className={cx('composer-dock', size)}>{composer}</div>
    </>
  );
}
