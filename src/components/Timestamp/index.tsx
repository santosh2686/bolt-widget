import { fmtTime } from '../../lib/format';
import { cx } from '../../lib/cx';
import { Text } from '../Text';

// Short time ("1:29 PM") under messages and in the answer action row.
export function Timestamp({ time, className }: { time: number; className?: string }) {
  return (
    <Text as="time" variant="caption" tone="muted" className={cx('timestamp', className)} dateTime={new Date(time).toISOString()}>
      {fmtTime(time)}
    </Text>
  );
}
