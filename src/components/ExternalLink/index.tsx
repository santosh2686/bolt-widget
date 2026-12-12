import type { AnchorHTMLAttributes } from 'react';
import { Icon } from '../Icon';

interface Props extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'target' | 'rel'> {
  href: string;
  showIcon?: boolean; // the external-link icon after the label
}

// A link that opens in a new tab and says so to screen readers.
export function ExternalLink({ showIcon = true, children, ...rest }: Props) {
  return (
    <a target="_blank" rel="noopener noreferrer" {...rest}>
      {children}
      {showIcon && <Icon name="external" className="ext" />}
      <span className="sr">(opens in a new tab)</span>
    </a>
  );
}
