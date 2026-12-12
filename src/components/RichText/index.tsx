import type { ReactNode } from 'react';
import { parseInline } from '../../lib/inline';
import { telHref } from '../../lib/format';
import { ExternalLink } from '../ExternalLink';

// Renders answer text with its inline markup (see lib/inline.ts). Citations call onCite with the source number.
export function RichText({ text, onCite }: { text: string; onCite?: (n: number) => void }) {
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
              <ExternalLink key={i} href={tk.href}>
                {tk.v}
              </ExternalLink>
            );
          case 'tel':
            return (
              <a key={i} className="tel" href={telHref(tk.v)}>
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
