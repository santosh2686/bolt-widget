import type { ButtonHTMLAttributes, HTMLAttributes } from 'react';
import { cx } from '../../lib/cx';
import { Icon } from '../Icon';
import { ExternalLink } from '../ExternalLink';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  selected?: boolean; // a choice chip: sets aria-pressed and shows a check
  variant?: 'tint' | 'outline';
  size?: 'md' | 'sm';
  href?: string; // renders an external link chip instead of a button
}

export function Chip({ selected, variant = 'tint', size = 'md', href, className, children, ...rest }: Props) {
  const cls = cx('chip', variant === 'outline' && 'chip--outline', size === 'sm' && 'chip--sm', selected && 'is-selected', className);
  if (href)
    return (
      <ExternalLink href={href} className={cls}>
        {children}
      </ExternalLink>
    );
  return (
    <button type="button" className={cls} aria-pressed={selected} {...rest}>
      {selected && <Icon name="check" />}
      {children}
    </button>
  );
}

// A wrapping row of chips.
export function ChipGroup({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('chips', className)} {...rest} />;
}
