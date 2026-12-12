import type { HTMLAttributes } from 'react';
import { cx } from '../../lib/cx';

// White surface with the Figma border, radius and soft shadow. Pads more in the large panel.
export function Card({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('card', className)} {...rest} />;
}
