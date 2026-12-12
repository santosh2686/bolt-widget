import type { BotMsg, Chat, Msg } from './types';

export interface State {
  chats: Chat[];
  activeId: string | null; // null = welcome screen
}

export type Action =
  | { type: 'new' }
  | { type: 'select'; id: string }
  | { type: 'delete'; id: string }
  | { type: 'append'; chatId: string; msgs: Msg[]; title?: string }
  | { type: 'bot'; chatId: string; botId: string; patch: (m: BotMsg) => Partial<BotMsg> };

export const uid = () => Math.random().toString(36).slice(2, 10);

export function reducer(s: State, a: Action): State {
  switch (a.type) {
    case 'new':
      return { ...s, activeId: null };
    case 'select':
      return { ...s, activeId: a.id };
    case 'delete':
      return { chats: s.chats.filter((c) => c.id !== a.id), activeId: s.activeId === a.id ? null : s.activeId };
    case 'append': {
      const exists = s.chats.some((c) => c.id === a.chatId);
      const chats = exists
        ? s.chats.map((c) => (c.id === a.chatId ? { ...c, updated: Date.now(), messages: [...c.messages, ...a.msgs] } : c))
        : [{ id: a.chatId, title: a.title ?? 'New chat', updated: Date.now(), messages: a.msgs }, ...s.chats];
      return { chats, activeId: a.chatId };
    }
    case 'bot':
      return {
        ...s,
        chats: s.chats.map((c) =>
          c.id !== a.chatId
            ? c
            : {
                ...c,
                messages: c.messages.map((m) => (m.id === a.botId && m.role === 'bot' ? { ...m, ...a.patch(m) } : m)),
              },
        ),
      };
  }
}

const key = (j: string) => `bolt:${j}:chats`;

export function load(j: string): State {
  try {
    const chats: Chat[] = JSON.parse(localStorage.getItem(key(j)) ?? '[]');
    // A reload interrupts any answer that was still arriving.
    for (const c of chats)
      for (const m of c.messages) if (m.role === 'bot' && (m.status === 'working' || m.status === 'streaming')) m.status = 'stopped';
    return { chats, activeId: null };
  } catch {
    return { chats: [], activeId: null };
  }
}

export function save(j: string, s: State) {
  try {
    localStorage.setItem(key(j), JSON.stringify(s.chats.slice(0, 50)));
  } catch {
    /* storage full or blocked: history just won't persist */
  }
}

// Today / Yesterday / Earlier
export function groupChats(chats: Chat[]) {
  const start = new Date().setHours(0, 0, 0, 0);
  const day = 86_400_000;
  const groups: [string, Chat[]][] = [
    ['Today', []],
    ['Yesterday', []],
    ['Earlier', []],
  ];
  for (const c of [...chats].sort((a, b) => b.updated - a.updated))
    groups[c.updated >= start ? 0 : c.updated >= start - day ? 1 : 2][1].push(c);
  return groups.filter(([, list]) => list.length);
}

export const fmtTime = (t: number) => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
