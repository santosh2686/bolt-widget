import { useRef, useState } from 'react';
import type { Answer, BotMsg, Contact } from './types';
import { plainInline, Rich } from './inline';
import { fmtTime } from './store';
import { Icon } from './icons';

const END = "That's all, thanks";
const REASONS = ['Incorrect information', 'Not enough detail', "Didn't answer my question", 'Other'];

interface Props {
  m: BotMsg;
  isLast: boolean;
  size: 'small' | 'large';
  onSend: (t: string) => void;
  onPatch: (botId: string, p: Partial<BotMsg>) => void;
}

export function AnswerView({ m, isLast, size, onSend, onPatch }: Props) {
  const a = m.answer!;
  const streaming = m.status === 'streaming';
  const done = m.status === 'done';
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [flash, setFlash] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);

  function cite(n: number) {
    setSourcesOpen(true);
    setFlash(n);
    requestAnimationFrame(() => {
      const card = root.current?.querySelector<HTMLElement>(`[data-source="${n}"]`);
      card?.scrollIntoView({ block: 'nearest', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
      card?.focus({ preventScroll: true });
    });
    setTimeout(() => setFlash(null), 2400);
  }

  return (
    <div className="answer" ref={root}>
      <p className="summary">
        <Rich text={a.summary} onCite={cite} />
        {streaming && <span className="caret" aria-hidden="true" />}
      </p>
      {a.intro && (
        <p>
          <Rich text={a.intro} onCite={cite} />
        </p>
      )}
      {a.steps && (
        <ol className="steps">
          {a.steps.map((s, i) => (
            <li key={i} className="step">
              <span className="step-n" aria-hidden="true">
                {i + 1}
              </span>
              <div className="step-body">
                <h3 className="step-title">
                  <span className="sr">Step {i + 1}: </span>
                  {s.title}
                </h3>
                {s.text && (
                  <p>
                    <Rich text={s.text} onCite={cite} />
                  </p>
                )}
                {s.bullets && (
                  <ul className="bullets">
                    {s.bullets.map((b, k) => (
                      <li key={k}>
                        <Rich text={b} onCite={cite} />
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ol>
      )}
      {a.paragraphs?.map((t, i) => (
        <p key={i}>
          <Rich text={t} onCite={cite} />
        </p>
      ))}

      {(a.links || a.contact) && (
        <div className={`refs ${size}`}>
          {a.links && (
            <div className="links">
              <h4 className="label">Helpful links</h4>
              <ul className={size === 'large' ? 'link-rows' : 'link-chips'}>
                {a.links.map((l) => (
                  <li key={l.label}>
                    <a href={l.url} target="_blank" rel="noopener noreferrer">
                      {l.label}
                      <Icon name="external" className="ext" />
                      <span className="sr">(opens in a new tab)</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {a.contact && <ContactCard c={a.contact} />}
        </div>
      )}

      {a.sources && (
        <div className="sources">
          <button type="button" className="sources-toggle" aria-expanded={sourcesOpen} onClick={() => setSourcesOpen(!sourcesOpen)}>
            <span>Sources ({a.sources.length})</span>
            <Icon name="chevron" className={sourcesOpen ? 'flip' : ''} />
          </button>
          {sourcesOpen && (
            <ol className="source-list">
              {a.sources.map((s) => (
                <li key={s.n} className={'source' + (flash === s.n ? ' flash' : '')} data-source={s.n} tabIndex={-1}>
                  <div className="source-top">
                    <span className="source-n" aria-label={`Source ${s.n}`}>
                      {s.n}
                    </span>
                    <a href={s.url} target="_blank" rel="noopener noreferrer" className="source-title">
                      {s.title}
                      <span className="sr">(opens in a new tab)</span>
                    </a>
                    <span className="badge">{s.type}</span>
                  </div>
                  <div className="source-path">{s.path}</div>
                  <p className="source-excerpt">"{s.excerpt}"</p>
                  <div className="source-date">
                    Retrieved {new Date(s.retrieved).toLocaleDateString([], { day: 'numeric', month: 'short', year: 'numeric' })}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}

      {done && m.kind === 'answer' && a.contact && <p className="answer-note">Confirm the details with {a.contact.dept} before you apply.</p>}

      {done && <Actions m={m} onPatch={onPatch} />}

      {done && isLast && a.followUps && (
        <div className="followups">
          {m.kind === 'answer' && <p className="followup-q">Did this answer your question, or would you like to explore more?</p>}
          <div className="chips">
            {a.followUps.map((f) => (
              <button key={f} type="button" className={'chip' + (f === END ? ' chip-end' : '')} onClick={() => onSend(f)}>
                {f}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function ContactCard({ c }: { c: Contact }) {
  return (
    <div className="contact">
      <div className="contact-head">
        <Icon name="building" />
        <h4>{c.dept}</h4>
      </div>
      {c.phone && (
        <a className="contact-line" href={`tel:${c.phone.replace(/[^\d+]/g, '')}`}>
          <Icon name="phone" /> {c.phone}
        </a>
      )}
      {c.email && (
        <a className="contact-line" href={`mailto:${c.email}`}>
          <Icon name="mail" /> {c.email}
        </a>
      )}
      {c.hours && (
        <div className="contact-line">
          <Icon name="clock" /> {c.hours}
        </div>
      )}
    </div>
  );
}

function toText(a: Answer) {
  const lines = [plainInline(a.summary)];
  if (a.intro) lines.push(plainInline(a.intro));
  a.steps?.forEach((s, i) => {
    lines.push(`${i + 1}. ${s.title}${s.text ? ' – ' + plainInline(s.text) : ''}`);
    s.bullets?.forEach((b) => lines.push(`   • ${plainInline(b)}`));
  });
  a.paragraphs?.forEach((p) => lines.push(plainInline(p)));
  if (a.contact) lines.push(`${a.contact.dept}${a.contact.phone ? ', ' + a.contact.phone : ''}`);
  a.sources?.forEach((s) => lines.push(`[${s.n}] ${s.title} – ${s.url}`));
  return lines.join('\n');
}

function Actions({ m, onPatch }: { m: BotMsg; onPatch: Props['onPatch'] }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try {
      await navigator.clipboard.writeText(toText(m.answer!));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard blocked by the host page; nothing to do */
    }
  }
  const vote = (f: 'up' | 'down') => onPatch(m.id, { feedback: m.feedback === f ? undefined : f, reason: undefined });

  return (
    <div className="actions-wrap">
      <div className="actions">
        <time className="time">{fmtTime(m.time)}</time>
        <button type="button" className={'act' + (copied ? ' on' : '')} aria-label={copied ? 'Copied' : 'Copy answer'} onClick={copy}>
          <Icon name={copied ? 'check' : 'copy'} />
          {copied && <span className="act-label">Copied</span>}
        </button>
        <button type="button" className={'act' + (m.feedback === 'up' ? ' on' : '')} aria-label="Helpful" aria-pressed={m.feedback === 'up'} onClick={() => vote('up')}>
          <Icon name="up" />
        </button>
        <button
          type="button"
          className={'act' + (m.feedback === 'down' ? ' on' : '')}
          aria-label="Not helpful"
          aria-pressed={m.feedback === 'down'}
          onClick={() => vote('down')}
        >
          <Icon name="down" />
        </button>
        <span className="sr" aria-live="polite">
          {copied ? 'Answer copied' : ''}
        </span>
      </div>
      {m.feedback === 'up' && <p className="thanks">Thanks for your feedback.</p>}
      {m.feedback === 'down' &&
        (m.reason ? (
          <p className="thanks">Thanks, this helps us improve Bolt.</p>
        ) : (
          <div className="reasons">
            <p className="label">What went wrong? (optional)</p>
            <div className="chips">
              {REASONS.map((r) => (
                <button key={r} type="button" className="chip small" onClick={() => onPatch(m.id, { reason: r })}>
                  {r}
                </button>
              ))}
            </div>
          </div>
        ))}
    </div>
  );
}
