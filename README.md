# Bolt widget

An embeddable AI assistant widget for city and county websites, built from the *Bolt widget – UI design requirements* (11 Dec) brief. It follows the "Bolt UI 11dec" Figma direction for the visuals and the live Sanford build for behaviour. The backend is mocked.

**Demo pages**

- `/` – City of Sanford theme on a busy navy-and-red host page (the launcher sits above the red "Search All" bar)
- `/maple-ridge.html` – a made-up jurisdiction on a pale, low-colour host page, to prove the per-jurisdiction settings work

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests (inline formatter + mock routing)
npm run build      # type-check, demo site in dist/, plus dist/bolt.js (single embeddable file)
```

**Deploy:** import the repo into Vercel or Netlify. Build command `npm run build`, output folder `dist`. No settings needed.

## Embed it on any site

```html
<script src="https://your-host/bolt.js" data-bolt-jurisdiction="sanford" defer></script>
```

The widget mounts inside a **Shadow DOM**, so host-site CSS can't break it and its CSS can't leak out.

## Try these

| Type | Shows |
| --- | --- |
| *I want to open a business* → **Retail shop** | Clarifying question with chips, working state, streaming, long answer (5 steps, nested bullets, zoning codes, 12 sources) |
| `fence`, `fire inspection`, `zoning` | Short answers |
| `weather` | Out of scope |
| `dog licence` | Not found on the website, points to the department |
| `error` / `busy` | Error and service busy, with *Try again* |
| DevTools → Network → Offline | Offline state |
| Send, then **Stop** | Stopped answer, with *Try again* |
| 🎤 (Chrome / Edge / Safari) | Voice: listening, transcribing, permission denied |

## How it's built

```
src/
  embed.tsx         mounts the widget in a Shadow DOM, reads data-bolt-jurisdiction
  config.ts         per-jurisdiction settings (the only things that change between cities)
  types.ts          Answer structure, API events, messages
  mockApi.ts        streaming mock API: async generator of ApiEvents (swap for SSE/fetch)
  mockData.ts       mock answers and sources
  App.tsx           launcher, nudge, panel sizes, focus handling, send/stop/retry
  Conversation.tsx  welcome, message list, scroll rules, clarify, notices, end state
  Answer.tsx        answer blocks, sources, contact card, actions, feedback, follow-ups
  Composer.tsx      auto-growing input, character limit, voice input, send/stop
  History.tsx       chats grouped Today / Yesterday / Earlier, search, delete confirm
  inline.tsx        inline formatting: links, citations, phone, email, bold
  styles.css        tokens + all styles
```

React 18 + TypeScript + Vite, with no UI library: about 62 kB gzipped including React. Chat history is kept in `localStorage` per jurisdiction.

### Answer mapping (response block → component)

The API streams events: `clarify`, `start`, `summary` (text deltas), `patch` (one block at a time), `fail`, `done`. Each block in the `Answer` type maps to one component:

| Response field | Component |
| --- | --- |
| `summary` | Bold lead sentence, streamed word by word with a caret |
| `intro`, `paragraphs` | Inline text |
| `steps[]` (`title`, `text`, `bullets[]`) | Numbered step list with nested bullets |
| `[^n]` in any text | Citation marker → opens Sources and highlights card *n* |
| `links[]` | Helpful links: chips in the small panel, rows in the large one |
| `contact` | Contact card (department, tap-to-call phone, email, hours) |
| `sources[]` | Sources block, collapsed with a count; cards show title link, section path, PDF/Web badge, retrieved date, excerpt |
| `followUps[]` | Follow-up chips, including "That's all, thanks" → end state |

Inline markup inside text: `[label](https://…)`, `{tel:407-555-0100}`, `{mail:x@y.gov}`, `**bold**`, `[^3]`. Only `http(s)` links are rendered as links.

## Decisions on the open points in the brief

| Topic | Decision |
| --- | --- |
| Launcher / naming | Purple circle with the bolt mark (Figma). Header "Bolt / *City of Sanford assistant*" |
| Window controls | Small: Chats, Expand, Minimise, Close. Large: Collapse, Minimise, Close (New chat is in the sidebar). Mobile: Chats, Minimise, Close |
| Minimise vs close | **Minimise** hides the panel and keeps the conversation and scroll position; answers keep arriving and the launcher shows a dot. **Close** saves the chat to history and reopens on the welcome screen |
| Large panel | Centred modal over a dimmed page; focus is trapped inside |
| Starter prompts | 4 per jurisdiction: 2×2 cards in the small panel, 2×2 tiles under the composer in the large view |
| Helpful links vs sources | Kept separate: helpful links are the 1–3 pages to act on; sources are every cited page |
| Disclaimers | Both, kept compact: a fixed footer line, plus one line per answer naming the department to confirm with |
| Timestamps | Short time (e.g. 1:29 PM) under user messages and in the answer action row |
| Accent colour | Allowed: one `accent` per jurisdiction. Lavender tints and dark text are derived from it with `color-mix`. It must pass 4.5:1 with white |
| Mobile | Full screen at ≤480px, follows the visual viewport so the composer stays above the keyboard, respects safe areas, 44px targets |

## Layout rules

- The composer and footer disclaimer stay fixed; only messages scroll.
- A new answer scrolls so its first line sits at the top of the view.
- Nothing scrolls sideways at 400px or 375px (long words and URLs wrap).
- Switching between small and large keeps the reading position.

## Accessibility (WCAG 2.1 AA)

- **Keyboard:** Tab reaches the launcher; Enter/Space opens it with focus in the composer; Esc minimises and returns focus to the launcher; focus is trapped in the large panel and on mobile; every control has a visible focus ring.
- **Screen readers:** every icon button is labelled; a finished answer is announced **once** via a polite live region, not word by word; citations read as "source 3"; step titles are headings; links say "opens in a new tab".
- **Contrast (checked):** white on purple 7.2:1, dark purple on lavender 7.9:1, ink on lime 14.3:1, grey text 5.4:1, control edges 3.4:1.
- **Motion:** `prefers-reduced-motion` turns off the panel, pulse, dots and caret animations.
- **Not by colour alone:** selected chips get a check icon, pressed buttons get a filled background plus an edge, and the highlighted source gets a thick left bar.

## Mock data

All answers, paths, phone numbers (555) and excerpts are invented for the demo. To connect a real backend, replace `ask()` in `mockApi.ts` with a client that yields the same `ApiEvent`s.
