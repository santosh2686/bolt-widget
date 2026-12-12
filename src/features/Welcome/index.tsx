import type { ReactNode } from 'react';
import type { Jurisdiction } from '../../types';
import { Mark } from '../../components/Mark';
import { Text } from '../../components/Text';
import { Tile } from '../../components/Tile';

interface Props {
  j: Jurisdiction;
  size: 'small' | 'large';
  composer: ReactNode; // under the greeting in the large panel, docked at the bottom in the small one
  onSend: (text: string) => void;
}

// Figma 2a (small) and 3a (large): greeting, composer and starter prompts.
export function Welcome({ j, size, composer, onSend }: Props) {
  const large = size === 'large';
  return (
    <div className={`welcome ${size}`}>
      <div className="welcome-body">
        {large && <Mark size="lg" />}
        <div className="greeting-wrap">
          <Text as="h3" variant={large ? 'page-title' : 'section'}>
            Hi, I’m Bolt.
          </Text>
          <Text tone="muted">How can I help you today?</Text>
        </div>
        {large && composer}
        <ul className="starters" aria-label="Suggested questions">
          {j.starters.map((s) => (
            <li key={s.label}>
              <button type="button" className="starter" onClick={() => onSend(s.label)}>
                <Tile icon={s.icon} />
                <Text as="span" variant="button">
                  {s.label}
                </Text>
              </button>
            </li>
          ))}
        </ul>
      </div>
      {!large && composer}
    </div>
  );
}
