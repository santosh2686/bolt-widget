import { createRoot } from 'react-dom/client';
import { App } from './App';
import { jurisdictions } from './config';
import css from './styles.css?inline';

// Usage on a host page:
//   <script src="bolt.js" data-bolt-jurisdiction="sanford" defer></script>
// The attribute can sit on any element (the demo pages put it on <body>, because Vite rewrites their script tags).
// The widget renders inside a Shadow DOM so host-site CSS and widget CSS never mix.
function mount() {
  const id = document.querySelector<HTMLElement>('[data-bolt-jurisdiction]')?.dataset.boltJurisdiction ?? 'sanford';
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
  createRoot(root).render(<App j={j} />);
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
else mount();
