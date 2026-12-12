import { useRef, useState } from 'react';
import type { BotMsg } from '../../types';
import { cx } from '../../lib/cx';
import { END_CHAT } from '../../lib/format';
import { Card } from '../../components/Card';
import { Chip, ChipGroup } from '../../components/Chip';
import { RichText } from '../../components/RichText';
import { Text } from '../../components/Text';
import { AnswerActions } from '../AnswerActions';
import { ContactCard } from '../ContactCard';
import { LinkList } from '../LinkList';
import { Sources } from '../Sources';

interface Props {
  m: BotMsg;
  isLast: boolean;
  size: 'small' | 'large';
  onSend: (text: string) => void;
  onPatch: (botId: string, p: Partial<BotMsg>) => void;
}

// A structured answer: summary, steps, links, contact and sources in a card, then actions and follow-ups.
export function AnswerView({ m, isLast, size, onSend, onPatch }: Props) {
  const a = m.answer!;
  const streaming = m.status === 'streaming';
  const done = m.status === 'done';
  const [sourcesOpen, setSourcesOpen] = useState(false);
  const [flash, setFlash] = useState<number | null>(null);
  const root = useRef<HTMLDivElement>(null);

  // A citation opens the sources and scrolls to, focuses and highlights the cited one.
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
      <Card className="answer-card">
        <Text variant="body-strong">
          <RichText text={a.summary} onCite={cite} />
          {streaming && <span className="caret" aria-hidden="true" />}
        </Text>
        {a.intro && (
          <Text>
            <RichText text={a.intro} onCite={cite} />
          </Text>
        )}
        {a.steps && (
          <ol className="steps">
            {a.steps.map((s, i) => (
              <li key={i} className="step">
                <span className="step-n" aria-hidden="true">
                  {i + 1}
                </span>
                <div className="step-body">
                  <Text as="h3" variant="button" className="step-title">
                    <span className="sr">Step {i + 1}: </span>
                    {s.title}
                  </Text>
                  {s.text && (
                    <Text>
                      <RichText text={s.text} onCite={cite} />
                    </Text>
                  )}
                  {s.bullets && (
                    <ul className="bullets">
                      {s.bullets.map((b, k) => (
                        <li key={k}>
                          <RichText text={b} onCite={cite} />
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
          <Text key={i}>
            <RichText text={t} onCite={cite} />
          </Text>
        ))}

        {(a.links || a.contact) && (
          <div className={cx('refs', size)}>
            {a.links && <LinkList links={a.links} size={size} />}
            {a.contact && <ContactCard c={a.contact} />}
          </div>
        )}

        {a.sources && <Sources sources={a.sources} open={sourcesOpen} onToggle={() => setSourcesOpen(!sourcesOpen)} flash={flash} />}

        {done && m.kind === 'answer' && a.contact && (
          <Text variant="caption" tone="muted">
            Confirm the details with {a.contact.dept} before you apply.
          </Text>
        )}
      </Card>

      {done && <AnswerActions m={m} onPatch={onPatch} />}

      {done && isLast && a.followUps && (
        <div className="followups stack">
          {m.kind === 'answer' && <Text variant="button">Did this answer your question, or would you like to explore more?</Text>}
          <ChipGroup>
            {a.followUps.map((f) => (
              <Chip key={f} variant={f === END_CHAT ? 'outline' : 'tint'} onClick={() => onSend(f)}>
                {f}
              </Chip>
            ))}
          </ChipGroup>
        </div>
      )}
    </div>
  );
}
