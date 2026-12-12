// Parser for the inline markup used in answer text (rendered by components/RichText):
//   [label](https://url)  link        {tel:407-555-0100}  phone
//   {mail:a@b.gov}        email       **bold**            bold
//   [^3]                  citation marker for source 3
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
