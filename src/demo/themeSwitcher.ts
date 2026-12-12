import { isTheme, themes, type Theme } from '../lib/config';

const KEY = 'bolt-demo-theme';

// Demo page only: a radio toggle, placed in the page header, that sets data-bolt-theme on the widget's config element;
// the widget watches that attribute and re-themes live. The choice is remembered across visits.
export function mountThemeSwitcher(config: HTMLElement, parent: HTMLElement = document.body) {
  const saved = localStorage.getItem(KEY) ?? undefined;
  const current: Theme = isTheme(saved) ? saved : isTheme(config.dataset.boltTheme) ? config.dataset.boltTheme : 'figma';
  config.dataset.boltTheme = current;

  // "Widget theme" is a label beside the control, not an option; the options are a toggle with a sliding thumb.
  const box = document.createElement('div');
  box.className = 'theme-switcher';
  const label = Object.assign(document.createElement('span'), { id: 'bolt-theme-label', className: 'theme-label', textContent: 'Widget theme' });
  const toggle = document.createElement('div');
  toggle.className = 'toggle';
  toggle.setAttribute('role', 'radiogroup');
  toggle.setAttribute('aria-labelledby', label.id);
  const ids = Object.keys(themes);
  const slide = (t: string) => toggle.style.setProperty('--i', String(ids.indexOf(t))); // thumb position
  toggle.style.setProperty('--n', String(ids.length));
  slide(current);
  for (const [id, text] of Object.entries(themes)) {
    const option = document.createElement('label');
    const radio = Object.assign(document.createElement('input'), { type: 'radio', name: 'bolt-theme', value: id, checked: id === current });
    option.append(radio, text);
    toggle.append(option);
  }
  toggle.addEventListener('change', (e) => {
    const t = (e.target as HTMLInputElement).value;
    if (!isTheme(t)) return;
    slide(t);
    config.dataset.boltTheme = t;
    localStorage.setItem(KEY, t);
  });
  box.append(label, toggle);
  parent.prepend(box);
  return box;
}
