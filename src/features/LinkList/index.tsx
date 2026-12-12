import type { Answer } from '../../types';
import { Chip } from '../../components/Chip';
import { ExternalLink } from '../../components/ExternalLink';
import { Icon } from '../../components/Icon';
import { Text } from '../../components/Text';

// "Helpful links": chips in the small panel, full-width rows in the large one.
export function LinkList({ links, size }: { links: NonNullable<Answer['links']>; size: 'small' | 'large' }) {
  return (
    <div className="links">
      <Text as="h4" variant="label" tone="muted">
        Helpful links
      </Text>
      {size === 'large' ? (
        <ul className="link-rows">
          {links.map((l) => (
            <li key={l.label}>
              <ExternalLink href={l.url} className="link-row">
                <Icon name="file" className="link-icon" />
                <span className="link-label">{l.label}</span>
              </ExternalLink>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="link-chips">
          {links.map((l) => (
            <li key={l.label}>
              <Chip href={l.url}>{l.label}</Chip>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
