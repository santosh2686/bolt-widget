import { useLayoutEffect, useRef, type ReactNode } from 'react';
import type { BotMsg, Chat, Jurisdiction, Msg } from './types';
import { fmtTime } from './store';
import { Icon } from './icons';
import { AnswerView, ContactCard } from './Answer';

interface Props {
  j: Jurisdiction;
  chat: Chat | null;
  size: 'small' | 'large';
  composer: ReactNode;
  onSend: (text: string) => void;
  onRetry: (botId: string, text: string) => void;
  onNewChat: () => void;
  onPatch: (botId: string, p: Partial<BotMsg>) => void;
  focusComposer: () => void;
}

export function Conversation(p: Props) {
  const { chat, size } = p;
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

  if (!chat || chat.messages.length === 0)
    return (
      <div className={`welcome ${size}`}>
        <div className="welcome-body">
          <span className="mark big">
            <Icon name="bolt" />
          </span>
          <h3 className="greeting">Hi, I'm Bolt</h3>
          <p className="greeting-sub">
            Ask me about {p.j.name} permits, zoning, business tax receipts and inspections. I'll show you the next step, the right department
            and the page it came from.
          </p>
          {size === 'large' && <div className="welcome-composer">{p.composer}</div>}
          <ul className="starters" aria-label="Suggested questions">
            {p.j.starters.map((s) => (
              <li key={s.label}>
                <button type="button" className="starter" onClick={() => p.onSend(s.label)}>
                  <span className="starter-icon">
                    <Icon name={s.icon} />
                  </span>
                  {s.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
        {size === 'small' && p.composer}
      </div>
    );

  return (
    <>
      <div className="messages" ref={scroller} onScroll={onScroll}>
        <div className={`thread ${size}`}>
          {chat.messages.map((m, i) => (
            <Message key={m.id} m={m} isLast={i === chat.messages.length - 1} {...p} />
          ))}
        </div>
      </div>
      <div className={`composer-dock ${size}`}>{p.composer}</div>
    </>
  );
}

function Message({ m, isLast, ...p }: { m: Msg; isLast: boolean } & Props) {
  if (m.role === 'user')
    return (
      <div className="row user" data-msg={m.id}>
        <div className="bubble">{m.text}</div>
        <time className="time" dateTime={new Date(m.time).toISOString()}>
          {fmtTime(m.time)}
        </time>
      </div>
    );

  return (
    <div className={'row bot' + (m.status === 'working' ? '' : ' settled')} data-msg={m.id}>
      <span className="mark small" aria-hidden="true">
        <Icon name="bolt" />
      </span>
      <div className="bot-body">
        <BotContent m={m} isLast={isLast} {...p} />
      </div>
    </div>
  );
}

function BotContent({ m, isLast, j, size, onSend, onRetry, onNewChat, onPatch, focusComposer }: { m: BotMsg; isLast: boolean } & Props) {
  if (m.status === 'working')
    return (
      <div className="working" aria-hidden="true">
        <span className="working-icon">
          <Icon name="bolt" />
        </span>
        Looking through {j.name}'s website<span className="dots" />
      </div>
    );

  const retryBtn = m.retry && (
    <button type="button" className="btn-secondary" onClick={() => onRetry(m.id, m.retry!)} disabled={!isLast}>
      Try again
    </button>
  );

  switch (m.kind) {
    case 'clarify': {
      const used = !isLast || !!m.picked;
      return (
        <div className="clarify">
          <p className="summary">{m.question}</p>
          <div className="chips" role="group" aria-label={m.question}>
            {m.options!.map((o) => (
              <button
                key={o}
                type="button"
                className={'chip' + (m.picked === o ? ' selected' : '')}
                aria-pressed={m.picked === o}
                disabled={used}
                onClick={() => (onPatch(m.id, { picked: o }), onSend(o))}
              >
                {m.picked === o && <Icon name="check" />}
                {o}
              </button>
            ))}
          </div>
          {!used && (
            <button type="button" className="link-btn" onClick={focusComposer}>
              Or type your own answer
            </button>
          )}
          <time className="time">{fmtTime(m.time)}</time>
        </div>
      );
    }
    case 'error':
    case 'busy':
    case 'offline':
      return (
        <div className="notice" role="alert">
          <Icon name={m.kind === 'offline' ? 'offline' : m.kind === 'busy' ? 'clock' : 'alert'} />
          <div>
            <p>
              {m.kind === 'offline'
                ? "You're offline. Check your connection and try again."
                : m.kind === 'busy'
                  ? 'Bolt is busy right now. Please try again in a moment.'
                  : "Something went wrong and I couldn't get an answer."}
            </p>
            {retryBtn}
          </div>
        </div>
      );
    case 'end':
      return (
        <div className="end">
          <p className="summary">Glad I could help. If anything else comes up, start a new chat any time.</p>
          <ContactCard c={j.defaultContact} />
          <button type="button" className="btn-primary" onClick={onNewChat}>
            <Icon name="plus" /> New chat
          </button>
        </div>
      );
    default:
      return (
        <>
          {m.answer && <AnswerView m={m} isLast={isLast} size={size} onSend={onSend} onPatch={onPatch} />}
          {m.status === 'stopped' && (
            <div className="stopped">
              <span>You stopped this answer.</span>
              {retryBtn}
            </div>
          )}
        </>
      );
  }
}
