import { isMode, type Mode } from '../lib/config';

const KEY = 'bolt-demo-mode';

// Demo page only: a sun/moon button in the page header that sets data-bolt-mode on the widget's config element.
// The widget re-themes live, and demo.css darkens the page from the same attribute. Starts from the device setting;
// a choice is remembered across visits.
export function mountModeSwitcher(config: HTMLElement, parent: HTMLElement = document.body) {
  const saved = localStorage.getItem(KEY) ?? undefined;
  let mode: Mode = isMode(saved) ? saved : matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

  const button = Object.assign(document.createElement('button'), { type: 'button', className: 'mode-switch' });
  button.setAttribute('aria-label', 'Dark mode');
  // Sun shows in light mode, moon in dark (demo.css picks one from aria-pressed).
  button.innerHTML =
    '<svg class="sun" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>' +
    '<svg class="moon" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="currentColor"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  const apply = () => {
    config.dataset.boltMode = mode;
    button.setAttribute('aria-pressed', String(mode === 'dark'));
  };
  apply();
  button.addEventListener('click', () => {
    mode = mode === 'dark' ? 'light' : 'dark';
    apply();
    localStorage.setItem(KEY, mode);
  });
  parent.prepend(button);
  return button;
}
