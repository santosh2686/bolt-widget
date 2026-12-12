import { useRef, useState } from 'react';
import type { Answer, BotMsg } from '../../types';
import { plainInline } from '../../lib/inline';
import { Chip, ChipGroup } from '../../components/Chip';
import { IconButton } from '../../components/IconButton';
import { Text } from '../../components/Text';
import { Timestamp } from '../../components/Timestamp';

export const REASONS = ['Incorrect information', 'Not enough detail', "Didn't answer my question", 'Other'];

// The answer as plain text, for the clipboard.
export function toText(a: Answer) {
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

interface Props {
  m: BotMsg;
  onPatch: (botId: string, p: Partial<BotMsg>) => void;
}

// Time, copy and thumbs up/down under a finished answer, then the "what went wrong" reasons.
export function AnswerActions({ m, onPatch }: Props) {
  const [copied, setCopied] = useState(false);
  const notHelpful = useRef<HTMLButtonElement>(null);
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
        <Timestamp time={m.time} />
        <IconButton variant="subtle" icon={copied ? 'check' : 'copy'} label={copied ? 'Copied' : 'Copy answer'} active={copied} onClick={copy}>
          {copied && 'Copied'}
        </IconButton>
        <IconButton variant="subtle" icon="up" label="Helpful" pressed={m.feedback === 'up'} onClick={() => vote('up')} />
        <IconButton ref={notHelpful} variant="subtle" icon="down" label="Not helpful" pressed={m.feedback === 'down'} onClick={() => vote('down')} />
        <span className="sr" aria-live="polite">
          {copied ? 'Answer copied' : ''}
        </span>
      </div>
      {m.feedback === 'up' && (
        <Text variant="caption" tone="muted">
          Thanks for your feedback.
        </Text>
      )}
      {m.feedback === 'down' &&
        (m.reason ? (
          <Text variant="caption" tone="muted">
            Thanks, this helps us improve Bolt.
          </Text>
        ) : (
          <div className="reasons">
            <Text variant="label" tone="muted">
              What went wrong? (optional)
            </Text>
            <ChipGroup>
              {REASONS.map((r) => (
                <Chip key={r} size="sm" onClick={() => (onPatch(m.id, { reason: r }), notHelpful.current?.focus())}>
                  {r}
                </Chip>
              ))}
            </ChipGroup>
          </div>
        ))}
    </div>
  );
}
