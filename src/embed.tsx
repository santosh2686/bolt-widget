import { createRoot } from 'react-dom/client';
import { App } from './App';
import { isTheme, jurisdictions } from './lib/config';
import css from './styles/index.scss?inline';

// Usage on a host page:
//   <script src="bolt.js" data-bolt-jurisdiction="sanford" defer></script>
// Optional: data-bolt-theme="custom" on the same element picks a theme (default "figma"). Changing it later re-themes the open widget.
// The attribute can sit on any element (the demo pages put it on <body>, because Vite rewrites their script tags).
// The widget renders inside a Shadow DOM so host-site CSS and widget CSS never mix.
// Montserrat is the widget's typeface. @font-face doesn't work inside a shadow root, so it goes in the host's <head>.
// If the host blocks it (CSP), the system font stack in styles/base.scss takes over.
function loadFont() {
  const href = 'https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700&display=swap';
  if (document.querySelector(`link[href="${href}"]`)) return;
  const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href });
  document.head.appendChild(link);
}

function mount() {
  loadFont();
  const config = document.querySelector<HTMLElement>('[data-bolt-jurisdiction]');
  const id = config?.dataset.boltJurisdiction ?? 'sanford';
  const j = jurisdictions[id];
  if (!j) return console.error(`[bolt] unknown jurisdiction "${id}"`);

  const host = document.createElement('div');
  host.id = 'bolt-widget';
  document.body.appendChild(host);
  const shadow = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = css;
  const root = document.createElement('div');
  shadow.append(style, root);
  const app = createRoot(root);
  const render = () => {
    const theme = config?.dataset.boltTheme;
    app.render(<App j={j} theme={isTheme(theme) ? theme : 'figma'} />);
  };
  render();
  if (config) new MutationObserver(render).observe(config, { attributes: true, attributeFilter: ['data-bolt-theme'] });
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
else mount();
