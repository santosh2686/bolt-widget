import type { ButtonHTMLAttributes } from 'react';
import { cx } from '../../lib/cx';
import { Icon, type IconName } from '../Icon';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'link';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'md' | 'sm';
  icon?: IconName; // shown before the label
  block?: boolean; // full width
}

// Text button. For icon-only buttons use IconButton.
export function Button({ variant = 'primary', size = 'md', icon, block, className, children, ...rest }: Props) {
  return (
    <button type="button" className={cx('btn', `btn--${variant}`, size === 'sm' && 'btn--sm', block && 'btn--block', className)} {...rest}>
      {icon && <Icon name={icon} />}
      {children}
    </button>
  );
}
