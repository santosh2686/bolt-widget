// Entry for the demo host pages (not part of bolt.js).
import { mountModeSwitcher } from './modeSwitcher';
import { mountThemeSwitcher } from './themeSwitcher';

const config = document.querySelector<HTMLElement>('[data-bolt-jurisdiction]');
const tools = document.querySelector<HTMLElement>('.header-tools') ?? document.body;
if (config) (mountModeSwitcher(config, tools), mountThemeSwitcher(config, tools)); // theme toggle first, then the mode button

// Host page nav: on phones the links fold behind a Menu button (styles in public/demo.css).
const menu = document.querySelector<HTMLButtonElement>('.menu-toggle');
const setMenu = (open: boolean) => menu?.setAttribute('aria-expanded', String(open));
menu?.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
menu?.closest('nav')?.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') (setMenu(false), menu.focus());
});
