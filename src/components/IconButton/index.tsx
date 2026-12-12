import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cx } from '../../lib/cx';
import { Icon, type IconName } from '../Icon';

export type IconButtonVariant =
  | 'ghost' // 44px, accent icon: header and window controls
  | 'subtle' // 32px, grey icon: answer actions, small dismiss buttons
  | 'primary' // 40px lime square: Send
  | 'inverse'; // 40px dark square: Stop

interface Props extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'aria-label' | 'aria-pressed'> {
  icon: IconName;
  label: string; // accessible name; the button shows only the icon (plus any children)
  variant?: IconButtonVariant;
  pressed?: boolean; // toggle button: sets aria-pressed and the "on" look
  active?: boolean; // the "on" look without toggle semantics (e.g. "Copied")
}

export const IconButton = forwardRef<HTMLButtonElement, Props>(function IconButton(
  { icon, label, variant = 'ghost', pressed, active, className, children, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      aria-pressed={pressed}
      className={cx('icon-btn', `icon-btn--${variant}`, (pressed || active) && 'is-on', className)}
      {...rest}
    >
      <Icon name={icon} />
      {children && <span className="icon-btn__label">{children}</span>}
    </button>
  );
});
