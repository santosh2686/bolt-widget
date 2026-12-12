import type { IconName } from './components/Icon';

// Inline text uses a tiny markup, parsed by lib/inline.ts and rendered by components/RichText:
//   [label](https://url)   link (opens in a new tab)
//   {tel:407-555-0100}     tap-to-call phone number
//   {mail:a@b.gov}         email link
//   [^3]                   citation marker pointing at source 3
export type Inline = string;

export interface Step {
  title: string;
  text?: Inline;
  bullets?: Inline[];
}

export interface Source {
  n: number;
  title: string;
  url: string;
  path: string; // section path on the city website, e.g. "Business › Tax receipts"
  type: 'PDF' | 'Web';
  retrieved: string; // ISO date
  excerpt: string;
}

export interface Contact {
  dept: string;
  phone?: string;
  email?: string;
  hours?: string;
}

// The structured response Bolt returns. Each field maps to one UI component.
export interface Answer {
  summary: Inline; // streamed word by word
  intro?: Inline;
  steps?: Step[];
  paragraphs?: Inline[];
  links?: { label: string; url: string }[];
  contact?: Contact;
  sources?: Source[];
  followUps?: string[];
}

export type BotKind = 'answer' | 'clarify' | 'notfound' | 'scope' | 'error' | 'busy' | 'offline' | 'end';

export interface UserMsg {
  id: string;
  role: 'user';
  text: string;
  time: number;
}

export interface BotMsg {
  id: string;
  role: 'bot';
  time: number;
  kind: BotKind;
  status: 'working' | 'streaming' | 'done' | 'stopped';
  answer?: Answer;
  question?: string; // clarify
  options?: string[]; // clarify
  picked?: string; // clarify chip that was used
  retry?: string; // question to resend for error / busy / offline
  feedback?: 'up' | 'down';
  reason?: string;
}

export type Msg = UserMsg | BotMsg;

export interface Chat {
  id: string;
  title: string;
  updated: number;
  messages: Msg[];
}

// Events from the (mock) streaming API. A real backend would send the same events over SSE.
export type ApiEvent =
  | { type: 'clarify'; question: string; options: string[] }
  | { type: 'start'; kind: 'answer' | 'notfound' | 'scope' }
  | { type: 'summary'; text: string } // delta, appended
  | { type: 'patch'; answer: Partial<Answer> } // a block arrived
  | { type: 'fail'; kind: 'error' | 'busy' }
  | { type: 'done' };

export interface Jurisdiction {
  id: string;
  name: string; // "City of Sanford"
  subtitle: string; // "City of Sanford assistant"
  shortName: string; // "Sanford", used in the working state text
  website: string; // the site Bolt answers from
  placeholder: string;
  nudge: string;
  disclaimer: string;
  starters: { icon: IconName; label: string }[];
  defaultContact: { dept: string; phone: string; email?: string; hours?: string };
  position: 'right' | 'left';
  offset: { x: number; y: number }; // px from the corner, lets the launcher clear host-site elements
  accent?: string; // optional per-jurisdiction accent; must pass 4.5:1 on white
}
