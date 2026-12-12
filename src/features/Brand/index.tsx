import { Mark } from '../../components/Mark';
import { Text } from '../../components/Text';

// Bolt mark with "Bolt / <jurisdiction> assistant" (small panel header, large panel sidebar).
export function Brand({ subtitle, size = 'sm' }: { subtitle: string; size?: 'sm' | 'md' }) {
  return (
    <div className="brand">
      <Mark size={size} />
      <div className="brand-text">
        <Text as="h2" variant="subheading">
          Bolt
        </Text>
        <Text variant="label" tone="muted" truncate>
          {subtitle}
        </Text>
      </div>
    </div>
  );
}
