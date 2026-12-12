// Joins class names, skipping falsy ones: cx('chip', selected && 'is-selected')
export const cx = (...names: (string | false | null | undefined)[]) => names.filter(Boolean).join(' ');
