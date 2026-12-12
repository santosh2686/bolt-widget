import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import type { BotMsg, Jurisdiction, UserMsg } from './types';
import { load, reducer, save, uid } from './store';
import { ask } from './mockApi';
import { plainInline } from './inline';
import { Icon } from './icons';
import { Conversation } from './Conversation';
import { Composer } from './Composer';
import { History } from './History';

type Size = 'small' | 'large';
const END = "That's all, thanks";

function useMedia(q: string) {
  const [m, setM] = useState(() => matchMedia(q).matches);
  useEffect(() => {
    const mq = matchMedia(q);
    const on = () => setM(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [q]);
  return m;
}

const FOCUSABLE = 'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),[tabindex]:not([tabindex="-1"])';

export function App({ j }: { j: Jurisdiction }) {
  const [state, dispatch] = useReducer(reducer, j.id, load);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false); // panel stays mounted after first open, so minimise keeps scroll
  const [size, setSize] = useState<Size>('small');
  const [view, setView] = useState<'chat' | 'history'>('chat'); // small panel and mobile only
  const [nudge, setNudge] = useState(false);
  const [unread, setUnread] = useState(false);
  const [announce, setAnnounce] = useState('');
  const mobile = useMedia('(max-width: 480px)');
  const ctrl = useRef<AbortController | null>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const openRef = useRef(open);
  openRef.current = open;

  const chat = state.chats.find((c) => c.id === state.activeId) ?? null;
  const last = chat?.messages.at(-1);
  const busy = last?.role === 'bot' && (last.status === 'working' || last.status === 'streaming');
  const large = size === 'large' && !mobile;
  const modal = large || mobile; // focus is trapped in these layouts

  useEffect(() => save(j.id, state), [j.id, state]);

  // Nudge bubble: once per browser session, after a short delay.
  useEffect(() => {
    const k = `bolt:${j.id}:nudged`;
    if (sessionStorage.getItem(k)) return;
    const t = setTimeout(() => setNudge(true), 1500);
    return () => clearTimeout(t);
  }, [j.id]);
  const dismissNudge = () => {
    setNudge(false);
    sessionStorage.setItem(`bolt:${j.id}:nudged`, '1');
  };

  // Focus: into the composer on open, back to the launcher on close.
  const wasOpen = useRef(false);
  useEffect(() => {
    if (open) requestAnimationFrame(() => composerRef.current?.focus());
    else if (wasOpen.current) launcherRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  // Mobile: follow the visual viewport so the composer stays above the keyboard.
  useEffect(() => {
    const vv = window.visualViewport;
    if (!mobile || !vv || !panelRef.current) return;
    const el = panelRef.current;
    const fit = () => {
      el.style.height = `${vv.height}px`;
    };
    fit();
    vv.addEventListener('resize', fit);
    return () => {
      vv.removeEventListener('resize', fit);
      el.style.height = '';
    };
  }, [mobile, mounted]);

  function openPanel() {
    dismissNudge();
    setMounted(true);
    setOpen(true);
    setUnread(false);
  }
  const minimise = () => setOpen(false); // keeps the current conversation on screen
  function close() {
    setOpen(false); // the conversation is kept in history; next open starts on the welcome screen
    dispatch({ type: 'new' });
    setView('chat');
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Escape') {
      e.stopPropagation();
      minimise();
    }
    if (e.key === 'Tab' && modal && panelRef.current) {
      const els = [...panelRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((x) => x.offsetParent !== null);
      const root = panelRef.current.getRootNode() as ShadowRoot;
      const first = els[0];
      const lastEl = els[els.length - 1];
      if (e.shiftKey && root.activeElement === first) (e.preventDefault(), lastEl.focus());
      else if (!e.shiftKey && root.activeElement === lastEl) (e.preventDefault(), first.focus());
    }
  }

  const run = useCallback(
    async (chatId: string, botId: string, text: string) => {
      const patch = (p: Partial<BotMsg> | ((m: BotMsg) => Partial<BotMsg>)) =>
        dispatch({ type: 'bot', chatId, botId, patch: typeof p === 'function' ? p : () => p });
      if (!navigator.onLine) return patch({ kind: 'offline', status: 'done', retry: text });

      const c = new AbortController();
      ctrl.current = c;
      const timer = setTimeout(() => c.abort('timeout'), 30_000);
      let summary = '';
      setAnnounce(`Bolt is looking through the ${j.name} website`);
      try {
        for await (const ev of ask(text, j, c.signal)) {
          if (ev.type === 'clarify') {
            patch({ kind: 'clarify', status: 'done', question: ev.question, options: ev.options });
            setAnnounce(`${ev.question} ${ev.options.length} options.`);
          } else if (ev.type === 'start') patch({ kind: ev.kind, status: 'streaming', answer: { summary: '' } });
          else if (ev.type === 'summary') {
            summary += ev.text;
            patch((m) => ({ answer: { ...m.answer!, summary: m.answer!.summary + ev.text } }));
          } else if (ev.type === 'patch') patch((m) => ({ answer: { ...m.answer!, ...ev.answer } }));
          else if (ev.type === 'fail') {
            patch({ kind: ev.kind, status: 'done', retry: text });
            setAnnounce(ev.kind === 'busy' ? 'Bolt is busy. Try again in a moment.' : 'Something went wrong.');
          } else if (ev.type === 'done') {
            patch({ status: 'done' });
            setAnnounce(`Bolt answered: ${plainInline(summary)}`); // once, not word by word
            if (!openRef.current) setUnread(true);
          }
        }
      } catch {
        if (c.signal.reason === 'timeout') patch({ kind: 'error', status: 'done', retry: text });
        else patch({ status: 'stopped', retry: text });
      } finally {
        clearTimeout(timer);
        ctrl.current = null;
      }
    },
    [j],
  );

  function send(raw: string) {
    const text = raw.trim();
    if (!text || busy) return;
    const chatId = state.activeId ?? uid();
    const now = Date.now();
    const user: UserMsg = { id: uid(), role: 'user', text, time: now };
    setView('chat');
    if (text === END) {
      const end: BotMsg = { id: uid(), role: 'bot', time: now, kind: 'end', status: 'done' };
      return dispatch({ type: 'append', chatId, msgs: [user, end] });
    }
    const bot: BotMsg = { id: uid(), role: 'bot', time: now, kind: 'answer', status: 'working' };
    dispatch({ type: 'append', chatId, msgs: [user, bot], title: text.slice(0, 60) });
    run(chatId, bot.id, text);
  }

  function retry(botId: string, text: string) {
    if (!chat || busy) return;
    dispatch({ type: 'bot', chatId: chat.id, botId, patch: () => ({ kind: 'answer', status: 'working', answer: undefined, retry: undefined }) });
    run(chat.id, botId, text);
  }

  function newChat() {
    ctrl.current?.abort();
    dispatch({ type: 'new' });
    setView('chat');
    requestAnimationFrame(() => composerRef.current?.focus());
  }

  const history = (
    <History
      chats={state.chats}
      activeId={state.activeId}
      onSelect={(id) => (dispatch({ type: 'select', id }), setView('chat'))}
      onDelete={(id) => dispatch({ type: 'delete', id })}
      onNew={newChat}
      showNew={!large}
    />
  );

  const side = j.position === 'left' ? 'left' : 'right';
  const vars = {
    '--bolt-x': `${j.offset.x}px`,
    '--bolt-y': `${j.offset.y}px`,
    ...(j.accent ? { '--accent': j.accent } : {}),
  } as React.CSSProperties;

  return (
    <div className={`bolt side-${side}`} style={vars}>
      <div className="sr" aria-live="polite" aria-atomic="true">
        {announce}
      </div>

      {!open && (
        <div className="launcher-wrap">
          {nudge && (
            <div className="nudge" role="note">
              <button type="button" className="nudge-text" onClick={openPanel}>
                {j.nudge}
              </button>
              <button type="button" className="nudge-x" aria-label="Dismiss" onClick={dismissNudge}>
                <Icon name="close" />
              </button>
            </div>
          )}
          <button
            ref={launcherRef}
            type="button"
            className="launcher"
            aria-label={`Open Bolt, the ${j.subtitle}`}
            aria-expanded={open}
            aria-controls="bolt-panel"
            onClick={openPanel}
          >
            <Icon name="bolt" />
            {unread && <span className="unread" aria-label="New answer" />}
          </button>
        </div>
      )}

      {mounted && large && open && <div className="backdrop" onClick={minimise} aria-hidden="true" />}

      {mounted && (
        <div
          id="bolt-panel"
          ref={panelRef}
          className={`panel ${mobile ? 'mobile' : size}`}
          role="dialog"
          aria-modal={modal}
          aria-label={`Bolt, ${j.subtitle}`}
          hidden={!open}
          onKeyDown={onKeyDown}
        >
          {large && (
            <aside className="sidebar" aria-label="Chats">
              <div className="brand">
                <span className="mark">
                  <Icon name="bolt" />
                </span>
                <div>
                  <div className="brand-name">Bolt</div>
                  <div className="brand-sub">{j.subtitle}</div>
                </div>
              </div>
              <button type="button" className="btn-primary new-chat" onClick={newChat}>
                <Icon name="plus" /> New chat
              </button>
              {history}
            </aside>
          )}

          <section className="main">
            <header className="head">
              {!large && view === 'history' ? (
                <>
                  <button type="button" className="icon-btn" aria-label="Back to chat" onClick={() => setView('chat')}>
                    <Icon name="back" />
                  </button>
                  <h2 className="head-title">Chats</h2>
                </>
              ) : large ? (
                <h2 className="head-title chat-title">{chat?.title ?? 'New chat'}</h2>
              ) : (
                <>
                  <span className="mark">
                    <Icon name="bolt" />
                  </span>
                  <div className="head-text">
                    <h2 className="head-title">Bolt</h2>
                    <div className="head-sub">{j.subtitle}</div>
                  </div>
                </>
              )}
              <div className="head-actions">
                {!large && view === 'chat' && (
                  <button type="button" className="icon-btn" aria-label="Chats" onClick={() => setView('history')}>
                    <Icon name="chats" />
                  </button>
                )}
                {!mobile && (
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={large ? 'Collapse' : 'Expand'}
                    onClick={() => (setSize(large ? 'small' : 'large'), setView('chat'))}
                  >
                    <Icon name={large ? 'collapse' : 'expand'} />
                  </button>
                )}
                <button type="button" className="icon-btn" aria-label="Minimise" onClick={minimise}>
                  <Icon name="minimise" />
                </button>
                <button type="button" className="icon-btn" aria-label="Close" onClick={close}>
                  <Icon name="close" />
                </button>
              </div>
            </header>

            {!large && view === 'history' ? (
              <div className="history-view">{history}</div>
            ) : (
              <>
                <Conversation
                  j={j}
                  chat={chat}
                  size={large ? 'large' : 'small'}
                  onSend={send}
                  onRetry={retry}
                  onNewChat={newChat}
                  onPatch={(botId, p) => chat && dispatch({ type: 'bot', chatId: chat.id, botId, patch: () => p })}
                  focusComposer={() => composerRef.current?.focus()}
                  composer={
                    <Composer ref={composerRef} placeholder={j.placeholder} busy={busy} onSend={send} onStop={() => ctrl.current?.abort()} />
                  }
                />
                <p className="disclaimer">{j.disclaimer}</p>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
