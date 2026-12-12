import { forwardRef, useEffect, useRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { cx } from '../../lib/cx';
import { Icon, type IconName } from '../Icon';

export type FieldElement = HTMLInputElement | HTMLTextAreaElement;

interface Props extends Pick<InputHTMLAttributes<FieldElement>, 'placeholder' | 'maxLength' | 'onKeyDown' | 'aria-describedby' | 'type'> {
  id: string;
  label: string; // visually hidden, read by screen readers
  value: string;
  onValueChange: (value: string) => void;
  icon?: IconName; // shown before the input
  multiline?: boolean; // a textarea that grows with its text up to the CSS max-height
  trailing?: ReactNode; // buttons inside the field, after the input
  highlighted?: boolean; // accent edge and tint, e.g. while listening to voice input
  className?: string;
}

export const TextField = forwardRef<FieldElement, Props>(function TextField(
  { id, label, value, onValueChange, icon, multiline, trailing, highlighted, className, type = 'text', ...rest },
  ref,
) {
  const local = useRef<FieldElement | null>(null);

  useEffect(() => {
    const el = local.current;
    if (!multiline || !el) return;
    el.style.height = 'auto';
    if (value) el.style.height = `${el.scrollHeight}px`; // empty: one line, placeholder ellipsised
  }, [value, multiline]);

  const field = {
    id,
    value,
    className: 'field__input',
    onChange: (e: { target: { value: string } }) => onValueChange(e.target.value),
    ref: (el: FieldElement | null) => {
      local.current = el;
      if (typeof ref === 'function') ref(el);
      else if (ref) ref.current = el;
    },
    ...rest,
  };

  return (
    <div className={cx('field', multiline && 'field--multiline', highlighted && 'is-highlighted', className)}>
      {icon && <Icon name={icon} />}
      <label className="sr" htmlFor={id}>
        {label}
      </label>
      {multiline ? <textarea rows={1} {...field} /> : <input type={type} {...field} />}
      {trailing}
    </div>
  );
});
