import { useState } from 'react';
import type { BotMsg, Jurisdiction, Msg } from '../../types';
import { cx } from '../../lib/cx';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { Chip, ChipGroup } from '../../components/Chip';
import { Icon, type IconName } from '../../components/Icon';
import { Text } from '../../components/Text';
import { Timestamp } from '../../components/Timestamp';
import { AnswerView } from '../Answer';
import { ContactCard } from '../ContactCard';

export interface MessageProps {
  j: Jurisdiction;
  size: 'small' | 'large';
  isLast: boolean;
  onSend: (text: string) => void;
  onRetry: (botId: string, text: string) => void;
  onNewChat: () => void;
  onPatch: (botId: string, p: Partial<BotMsg>) => void;
  focusComposer: () => void;
}

const NOTICES: Record<'error' | 'busy' | 'offline', { icon: IconName; text: string }> = {
  error: { icon: 'alert', text: "Something went wrong and I couldn't get an answer." },
  busy: { icon: 'clock', text: 'Bolt is busy right now. Please try again in a moment.' },
  offline: { icon: 'offline', text: "You're offline. Check your connection and try again." },
};

// Messages created after the page loaded, first time each is shown. Only these play entrance animations, so
// reopening the panel, switching to Chats and back, or opening an old chat shows messages still.
const BOOT = Date.now();
const shown = new Set<string>();

// One row of the conversation: a resident question or a Bolt message in any of its states.
export function Message({ m, ...p }: { m: Msg } & MessageProps) {
  const [live] = useState(() => {
    const fresh = m.time >= BOOT && !shown.has(m.id);
    shown.add(m.id);
    return fresh;
  });
  if (m.role === 'user')
    return (
      <div className={cx('row user', live && 'live')} data-msg={m.id}>
        <div className="bubble">{m.text}</div>
        <Timestamp time={m.time} />
      </div>
    );

  return (
    <div className={cx('row bot', m.status !== 'working' && 'settled', live && 'live')} data-msg={m.id}>
      <div className="bot-body">
        <BotContent m={m} {...p} />
      </div>
    </div>
  );
}

function BotContent({ m, j, size, isLast, onSend, onRetry, onNewChat, onPatch, focusComposer }: { m: BotMsg } & MessageProps) {
  if (m.status === 'working')
    return (
      <div className="working" aria-hidden="true">
        <span className="working-icon">
          <Icon name="bolt" />
        </span>
        Looking through {j.name}'s website<span className="dots" />
        <span className="skeleton">
          <i />
          <i />
          <i />
        </span>
      </div>
    );

  const retryBtn = m.retry && (
    <Button variant="secondary" onClick={() => onRetry(m.id, m.retry!)} disabled={!isLast}>
      Try again
    </Button>
  );

  switch (m.kind) {
    case 'clarify': {
      const used = !isLast || !!m.picked;
      return (
        <Card className="stack">
          <Text variant="body-strong">{m.question}</Text>
          <ChipGroup role="group" aria-label={m.question}>
            {m.options!.map((o) => (
              <Chip key={o} selected={m.picked === o} disabled={used} onClick={() => (onPatch(m.id, { picked: o }), onSend(o))}>
                {o}
              </Chip>
            ))}
          </ChipGroup>
          {!used && (
            <Button variant="link" onClick={focusComposer}>
              Or type your own answer
            </Button>
          )}
          <Timestamp time={m.time} />
        </Card>
      );
    }
    case 'error':
    case 'busy':
    case 'offline':
      return (
        <div className="notice" role="alert">
          <Icon name={NOTICES[m.kind].icon} />
          <div>
            <Text>{NOTICES[m.kind].text}</Text>
            {retryBtn}
          </div>
        </div>
      );
    case 'end':
      return (
        <Card className="end stack">
          <Text variant="body-strong">Glad I could help. If anything else comes up, start a new chat any time.</Text>
          <ContactCard c={j.defaultContact} />
          <Button icon="plus" onClick={onNewChat}>
            New chat
          </Button>
        </Card>
      );
    default:
      return (
        <>
          {m.answer && <AnswerView m={m} isLast={isLast} size={size} onSend={onSend} onPatch={onPatch} />}
          {m.status === 'stopped' && (
            <div className="stopped">
              <Text as="span" variant="caption">
                You stopped this answer.
              </Text>
              {retryBtn}
            </div>
          )}
        </>
      );
  }
}
