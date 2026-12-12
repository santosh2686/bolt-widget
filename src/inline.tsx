import type { ReactNode } from 'react';
import { Icon } from './icons';

export type Token =
  | { t: 'text'; v: string }
  | { t: 'bold'; v: string }
  | { t: 'link'; v: string; href: string }
  | { t: 'cite'; n: number }
  | { t: 'tel'; v: string }
  | { t: 'mail'; v: string };

const RE = /\[\^(\d+)\]|\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)|\{tel:([^}]+)\}|\{mail:([^}]+)\}|\*\*([^*]+)\*\*/g;

export function parseInline(s: string): Token[] {
  const out: Token[] = [];
  let last = 0;
  for (const m of s.matchAll(RE)) {
    if (m.index! > last) out.push({ t: 'text', v: s.slice(last, m.index) });
    if (m[1]) out.push({ t: 'cite', n: Number(m[1]) });
    else if (m[2]) out.push({ t: 'link', v: m[2], href: m[3] });
    else if (m[4]) out.push({ t: 'tel', v: m[4] });
    else if (m[5]) out.push({ t: 'mail', v: m[5] });
    else out.push({ t: 'bold', v: m[6] });
    last = m.index! + m[0].length;
  }
  if (last < s.length) out.push({ t: 'text', v: s.slice(last) });
  return out;
}

// Plain text for copy and for the screen-reader announcement.
export const plainInline = (s: string) =>
  parseInline(s)
    .filter((t) => t.t !== 'cite')
    .map((t) => ('v' in t ? t.v : ''))
    .join('');

export function Rich({ text, onCite }: { text: string; onCite?: (n: number) => void }) {
  return (
    <>
      {parseInline(text).map((tk, i): ReactNode => {
        switch (tk.t) {
          case 'text':
            return tk.v;
          case 'bold':
            return <strong key={i}>{tk.v}</strong>;
          case 'link':
            return (
              <a key={i} href={tk.href} target="_blank" rel="noopener noreferrer">
                {tk.v}
                <Icon name="external" className="ext" />
                <span className="sr">(opens in a new tab)</span>
              </a>
            );
          case 'tel':
            return (
              <a key={i} className="tel" href={`tel:${tk.v.replace(/[^\d+]/g, '')}`}>
                {tk.v}
              </a>
            );
          case 'mail':
            return (
              <a key={i} href={`mailto:${tk.v}`}>
                {tk.v}
              </a>
            );
          case 'cite':
            return (
              <button key={i} type="button" className="cite" aria-label={`source ${tk.n}`} onClick={() => onCite?.(tk.n)}>
                {tk.n}
              </button>
            );
        }
      })}
    </>
  );
}
