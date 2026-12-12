import { cx } from '../../lib/cx';
import { Icon } from '../Icon';

// The Bolt mark: lime bolt on an accent tile. sm 32px (panel header), md 36px (sidebar), lg 48px (large welcome).
export function Mark({ size = 'sm' }: { size?: 'sm' | 'md' | 'lg' }) {
  return (
    <span className={cx('mark', size !== 'sm' && `mark--${size}`)} aria-hidden="true">
      <Icon name="bolt" />
    </span>
  );
}
