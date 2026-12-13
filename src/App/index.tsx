import { useCallback, useEffect, useLayoutEffect, useReducer, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import type { BotMsg, Jurisdiction, UserMsg } from '../types';
import type { Mode, Theme } from '../lib/config';
import { load, reducer, save, uid } from '../lib/store';
import { ask } from '../lib/mockApi';
import { plainInline } from '../lib/inline';
import { END_CHAT } from '../lib/format';
import { cx } from '../lib/cx';
import { useMedia } from '../hooks/useMedia';
import { Text } from '../components/Text';
import type { FieldElement } from '../components/TextField';
import { Composer } from '../features/Composer';
import { Conversation } from '../features/Conversation';
import { History } from '../features/History';
import { Launcher } from '../features/Launcher';
import { PanelHeader } from '../features/PanelHeader';
import { Sidebar } from '../features/Sidebar';

type Size = 'small' | 'large';

const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

const FOCUSABLE = 'a[href],button:not([disabled]),textarea:not([disabled]),input:not([disabled]),[tabindex]:not([tabindex="-1"])';

export function App({ j, theme = 'figma', mode }: { j: Jurisdiction; theme?: Theme; mode?: Mode }) {
  const [state, dispatch] = useReducer(reducer, j.id, load);
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false); // panel stays mounted after first open, so minimise keeps scroll
  const [size, setSize] = useState<Size>('small');
  const [view, setView] = useState<'chat' | 'history'>('chat'); // small panel and mobile only
  const [nudge, setNudge] = useState(false);
  const [unread, setUnread] = useState(false);
  const [announce, setAnnounce] = useState('');
  const [leaving, setLeaving] = useState(false); // panel is playing its exit animation
  const afterExit = useRef<(() => void) | null>(null);
  const resizeFrom = useRef<DOMRect | null>(null);
  // Full screen on phones, and on short windows such as a laptop at 200% zoom or a phone in landscape.
  const mobile = useMedia('(max-width: 480px), (max-height: 500px)');
  const osDark = useMedia('(prefers-color-scheme: dark)');
  const dark = mode ? mode === 'dark' : osDark; // the host's choice, else the device setting
  const ctrl = useRef<AbortController | null>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const composerRef = useRef<FieldElement>(null);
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
    const k = `bolt:${j.id}:nudge-dismissed`;
    if (sessionStorage.getItem(k)) return;
    const t = setTimeout(() => setNudge(true), 1500);
    return () => clearTimeout(t);
  }, [j.id]);
  const dismissNudge = () => {
    setNudge(false);
    sessionStorage.setItem(`bolt:${j.id}:nudge-dismissed`, '1');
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
    setNudge(false); // back on the next page load; only the × hides it for the session
    setMounted(true);
    setOpen(true);
    setUnread(false);
  }
  // Play the panel's exit animation (if the theme has one and motion is allowed), then hide it.
  function exit(done: () => void) {
    if (leaving) return;
    afterExit.current = done;
    setLeaving(true);
  }
  useEffect(() => {
    if (!leaving) return;
    const finish = () => {
      afterExit.current?.();
      afterExit.current = null;
      setLeaving(false);
    };
    const anims = panelRef.current?.getAnimations?.() ?? []; // jsdom has no getAnimations
    if (!anims.length) return finish();
    Promise.all(anims.map((a) => a.finished)).then(finish, finish);
  }, [leaving]);

  const minimise = () => exit(() => setOpen(false)); // keeps the current conversation on screen
  function close() {
    exit(() => {
      setOpen(false); // the conversation is kept in history; next open starts on the welcome screen
      dispatch({ type: 'new' });
      setView('chat');
    });
  }

  // Small <-> large: animate from the old box to the new one (FLIP), with the content fading in so text never looks stretched.
  function toggleSize() {
    if (panelRef.current && !reducedMotion()) resizeFrom.current = panelRef.current.getBoundingClientRect();
    setSize(large ? 'small' : 'large');
    setView('chat');
  }
  useLayoutEffect(() => {
    const el = panelRef.current;
    const from = resizeFrom.current;
    resizeFrom.current = null;
    if (!el || !from || !el.animate) return;
    const to = el.getBoundingClientRect();
    const easing = 'cubic-bezier(.2, .8, .2, 1)';
    el.animate(
      [
        { transformOrigin: 'top left', transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width}, ${from.height / to.height})` },
        { transformOrigin: 'top left', transform: 'none' },
      ],
      { duration: 320, easing },
    );
    for (const child of el.children) child.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, delay: 120, easing, fill: 'backwards' });
  }, [size]);

  function onKeyDown(e: KeyboardEvent) {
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

  // When the control a keyboard user pressed disappears (starter, chip, Chats, Back, Try again…), focus would fall
  // back to the host page, so Esc and Tab stop working. Put it on a sensible target instead.
  function keepFocus(target: () => HTMLElement | null | undefined) {
    requestAnimationFrame(() => {
      const panel = panelRef.current;
      const root = panel?.getRootNode() as Document | ShadowRoot | undefined;
      if (panel && !panel.contains(root?.activeElement ?? null)) target()?.focus();
    });
  }
  // The composer, except on phones where focusing it would pop the keyboard over the answer.
  const focusChat = () => keepFocus(() => (mobile ? panelRef.current : composerRef.current));

  function showView(v: 'chat' | 'history') {
    setView(v);
    if (v === 'history') keepFocus(() => panelRef.current?.querySelector<HTMLElement>('#bolt-search'));
    else focusChat();
  }

  function send(raw: string) {
    const text = raw.trim();
    if (!text || busy) return;
    const chatId = state.activeId ?? uid();
    const now = Date.now();
    const user: UserMsg = { id: uid(), role: 'user', text, time: now };
    showView('chat');
    if (text === END_CHAT) {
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
    focusChat();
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
      onSelect={(id) => (dispatch({ type: 'select', id }), showView('chat'))}
      onDelete={(id) => dispatch({ type: 'delete', id })}
      onNew={newChat}
      large={large}
    />
  );

  const vars = {
    '--bolt-x': `${j.offset.x}px`,
    '--bolt-y': `${j.offset.y}px`,
    ...(j.accent ? { '--brand': j.accent } : {}),
  } as CSSProperties;

  return (
    <div className={cx('bolt', `side-${j.position === 'left' ? 'left' : 'right'}`, theme !== 'figma' && `theme-${theme}`, dark && 'mode-dark', j.accent && 'custom-accent')} style={vars}>
      <div className="sr" aria-live="polite" aria-atomic="true">
        {announce}
      </div>

      {!open && (
        <Launcher
          ref={launcherRef}
          label={`Open Bolt, the ${j.subtitle}`}
          nudge={nudge ? j.nudge : null}
          unread={unread}
          onOpen={openPanel}
          onDismissNudge={() => (dismissNudge(), launcherRef.current?.focus())}
        />
      )}

      {mounted && large && open && <div className={cx('backdrop', leaving && 'leaving')} onClick={minimise} aria-hidden="true" />}

      {mounted && (
        <div
          id="bolt-panel"
          ref={panelRef}
          className={cx('panel', mobile ? 'mobile' : size, leaving && 'leaving')}
          role="dialog"
          aria-modal={modal}
          aria-label={`Bolt, ${j.subtitle}`}
          tabIndex={-1}
          hidden={!open}
          onKeyDown={onKeyDown}
        >
          {large && (
            <Sidebar subtitle={j.subtitle} onNewChat={newChat}>
              {history}
            </Sidebar>
          )}

          <section className="main">
            <PanelHeader
              layout={mobile ? 'mobile' : size}
              view={view}
              title={chat?.title}
              subtitle={j.subtitle}
              onBack={() => showView('chat')}
              onChats={() => showView('history')}
              onToggleSize={toggleSize}
              onMinimise={minimise}
              onClose={close}
            />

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
                <Text variant="caption" tone="muted" className="disclaimer">
                  {j.disclaimer}
                </Text>
              </>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
