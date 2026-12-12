// Entry for the demo host pages (not part of bolt.js).
import { mountThemeSwitcher } from './themeSwitcher';

const config = document.querySelector<HTMLElement>('[data-bolt-jurisdiction]');
if (config) mountThemeSwitcher(config, document.querySelector<HTMLElement>('.header-tools') ?? document.body);

// Host page nav: on phones the links fold behind a Menu button (styles in public/demo.css).
const menu = document.querySelector<HTMLButtonElement>('.menu-toggle');
const setMenu = (open: boolean) => menu?.setAttribute('aria-expanded', String(open));
menu?.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
menu?.closest('nav')?.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') (setMenu(false), menu.focus());
});
