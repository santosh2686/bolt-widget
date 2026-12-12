import type { ComponentPropsWithoutRef, ElementType } from 'react';
import { cx } from '../../lib/cx';

// Variants are the Figma "Brand UI" text styles, plus a 12px caption.
export type TextVariant = 'body' | 'body-strong' | 'label' | 'button' | 'caption' | 'subheading' | 'section' | 'page-title';
export type TextTone = 'default' | 'muted' | 'accent' | 'danger';

type Props<T extends ElementType> = {
  as?: T;
  variant?: TextVariant;
  tone?: TextTone;
  truncate?: boolean; // one line with an ellipsis
  className?: string;
} & Omit<ComponentPropsWithoutRef<T>, 'as' | 'className'>;

export function Text<T extends ElementType = 'p'>({ as, variant = 'body', tone = 'default', truncate, className, ...rest }: Props<T>) {
  const Tag: ElementType = as ?? 'p';
  return <Tag className={cx('text', `text--${variant}`, tone !== 'default' && `text--${tone}`, truncate && 'text--truncate', className)} {...rest} />;
}
