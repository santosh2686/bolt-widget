import { cx } from '../../lib/cx';

// Stroke icons, 24×24 grid; the ones in the Figma (Bolt UI 11dec) use its exact paths, scaled from its 20px grid. Decorative by default; buttons carry their own aria-label.
const paths = {
  bolt: <path d="M13 2L4 14H11L10 22L20 10H13L14 2H13Z" fill="currentColor" stroke="none" />,
  home: <path d="M3 11 12 4l9 7M5 10v10h14V10M10 20v-6h4v6" />,
  flame: <path d="M12 22c4 0 7-2.7 7-7 0-4-3-6-4-10-2 2-3 4-3 6-1-1-2-2-2-4-3 3-5 5-5 8 0 4.3 3 7 7 7z" />,
  map: <path d="M15 6L9 3L3 6V21L9 18M9 3V18M9 18L15 21L21 18V3L15 6M15 6V21" />,
  shop: <path d="M5 10V20H19V10M10 20V14H14V20M4 10H20L18 4H6L4 10Z" />,
  file: <path d="M18 8V7L14 3H6V21H18V8ZM14 3V8H18M9 12H15M9 16H15" />,
  receipt: <path d="M9 8H15M9 12H15M6 3H18V21L15 19L12 21L9 19L6 21V3Z" />,
  send: <path d="M12 19V5M18 11L12 5L6 11" />,
  stop: <rect x="7" y="7" width="10" height="10" rx="1.5" fill="currentColor" />,
  mic: (
    <>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
    </>
  ),
  close: <path d="M6 6L18 18M18 6L6 18" />,
  minimise: <path d="M5 12H19" />,
  expand: <path d="M8 4H4V8M16 4H20V8M4 16V20H8M20 16V20H16" />,
  collapse: <path d="M4 14h6v6M20 10h-6V4M10 14l-7 7M14 10l7-7" />,
  chats: <path d="M8 6H20M8 12H20M8 18H20M4 6H4.01M4 12H4.01M4 18H4.01" />,
  chat: <path d="M4 4H20V16H9L4 20V4Z" />,
  plus: <path d="M12 5V19M5 12H19" />,
  back: <path d="M20 12H4M10 18L4 12L10 6" />,
  search: <path d="M16 16L20 20M18 11C18 11.92 17.82 12.83 17.47 13.68C17.12 14.53 16.6 15.3 15.95 15.95C15.3 16.6 14.53 17.12 13.68 17.47C12.83 17.82 11.92 18 11 18C10.08 18 9.17 17.82 8.32 17.47C7.47 17.12 6.7 16.6 6.05 15.95C5.4 15.3 4.88 14.53 4.53 13.68C4.18 12.83 4 11.92 4 11C4 9.14 4.74 7.36 6.05 6.05C7.36 4.74 9.14 4 11 4C12.86 4 14.64 4.74 15.95 6.05C17.26 7.36 18 9.14 18 11Z" />,
  trash: <path d="M4 7H20M18 7L17 20H7L6 7M9 7V4H15V7M10 10V17M14 10V17" />,
  external: <path d="M19 11V5H13M19 5L10 14M10 6H5V19H18V14" />,
  copy: (
    <>
      <rect x="8" y="8" width="12" height="12" rx="2" />
      <path d="M16 8V4H4v12h4" />
    </>
  ),
  check: <path d="M5 12.5 10 17 19 7" />,
  up: <path d="M7 10v10H4V10h3zM7 10l4-7c1.7 0 2.5 1 2.2 2.6L12.5 9H19a2 2 0 0 1 2 2.3l-1.3 7A2 2 0 0 1 17.7 20H7" />,
  down: <path d="M7 14V4H4v10h3zM7 14l4 7c1.7 0 2.5-1 2.2-2.6L12.5 15H19a2 2 0 0 0 2-2.3l-1.3-7A2 2 0 0 0 17.7 4H7" />,
  phone: <path d="M5 4H9L11 9L8.5 10.5C9.57 12.67 11.33 14.43 13.5 15.5L15 13L20 15V19C20 19.53 19.79 20.04 19.41 20.41C19.04 20.79 18.53 21 18 21C14.1 20.76 10.42 19.11 7.66 16.34C4.89 13.58 3.24 9.9 3 6C3 5.47 3.21 4.96 3.59 4.59C3.96 4.21 4.47 4 5 4Z" />,
  mail: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <path d="m3 7 9 6 9-6" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  chevron: <path d="m6 9 6 6 6-6" />,
  alert: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v6M12 16.5v.5" />
    </>
  ),
  offline: <path d="M2 8.5a15 15 0 0 1 5-3M22 8.5A15 15 0 0 0 12 4.5M5.5 12a10 10 0 0 1 4-2.3M18.5 12a10 10 0 0 0-2-1.4M9 15.5a5 5 0 0 1 6 0M12 19.5h.01M3 3l18 18" />,
} as const;

export type IconName = keyof typeof paths;

export function Icon({ name, className }: { name: IconName; className?: string }) {
  return (
    <svg
      className={cx('icon', className)}
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.04" // = Figma's 1.7px at 20px
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {paths[name]}
    </svg>
  );
}
