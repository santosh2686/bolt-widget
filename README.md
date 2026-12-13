# Bolt widget

An embeddable AI assistant widget for city and county websites, built from the *Bolt widget – UI design requirements* (11 Dec) brief. It follows the "Bolt UI 11dec" Figma direction for the visuals and the live Sanford build for behaviour. The backend is mocked.

**Demo pages**

- `/` – City of Sanford on a busy navy-and-red host page. The toggle in the header, beside the logo, switches the widget between the two themes, the sun/moon button switches light and dark mode (widget and page), and the GitHub icon links to this repository. The header is sticky, and on phones its nav folds behind a Menu button.

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # unit tests: Testing Library for every component, plus the parser and mock routing
npm run test:e2e   # browser tests in Chromium: core flow, edge cases, keyboard, phone/zoom layouts, axe WCAG 2.1 AA scans, screenshots
npm run test:e2e:update   # after an intended visual change: review the diff in the report, then rewrite the screenshot baselines
npm run build      # type-check, demo site in dist/, plus dist/bolt.js (single embeddable file)
```

First run of the browser tests: `npx playwright install chromium`. They start the dev server on port 5199 themselves. Playwright is pinned to 1.61 because later versions no longer ship a browser for macOS 13. Screenshot baselines (`e2e/visual.spec.ts-snapshots/`) are per OS: regenerate them on the machine or CI image that runs them.

**Deploy:** import the repo into Vercel or Netlify. Build command `npm run build`, output folder `dist`. No settings needed.

## Embed it on any site

```html
<script src="https://your-host/bolt.js" data-bolt-jurisdiction="sanford" defer></script>
```

The widget mounts inside a **Shadow DOM**, so host-site CSS can't break it and its CSS can't leak out.

Optional: add `data-bolt-theme="custom"` to the same element to use the alternative theme (default `figma`). Add `data-bolt-mode="light"` or `"dark"` to pick the colour mode; without it the widget follows the device setting (`prefers-color-scheme`). Changing either attribute later re-themes the open widget. The demo page's header has a **Widget theme** toggle and a light/dark button that set them and remember the choice; the page itself starts from the device setting.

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
  embed.tsx            mounts the widget in a Shadow DOM, reads data-bolt-jurisdiction, data-bolt-theme and data-bolt-mode
  demo/                demo host pages only (not in bolt.js): the Widget theme switcher
  types.ts             Answer structure, API events, messages
  App/                 the widget shell: launcher, panel sizes, focus trap, send/stop/retry
  components/          reusable primitives, no widget logic
    Button/            primary · secondary · danger · link; md · sm
    Card/              white surface with border, radius and shadow
    Chip/              choice / follow-up / link chips, ChipGroup
    ExternalLink/      new-tab link that says so to screen readers
    Icon/              the icon set (IconName)
    IconButton/        icon-only button: ghost · subtle · primary · inverse; toggle state
    Mark/              the Bolt mark, sm · md · lg
    RichText/          renders inline markup: links, citations, phone, email, bold
    Text/              Figma text styles as variants, tones, truncation
    TextField/         labelled input or auto-growing textarea with icon and trailing slot
    Tile/              tinted icon square
    Timestamp/         message time
  features/            widget sections built from the primitives
    Answer/            answer card: summary, steps, refs, sources, follow-ups
    AnswerActions/     time, copy, thumbs up/down, "what went wrong"
    Brand/             mark + "Bolt / <city> assistant"
    Composer/          message box, character limit, voice input, send/stop
    ContactCard/       department phone, email, hours
    Conversation/      welcome or thread, scroll anchoring, docked composer
    History/           chats grouped by day, search, delete confirm
    Launcher/          round launcher, nudge bubble, unread dot
    LinkList/          "Helpful links": chips (small) or rows (large)
    Message/           one message: user bubble, working, clarify, notices, end, stopped
    PanelHeader/       title/brand and window controls per panel size
    Sidebar/           large-panel sidebar: brand, New chat, history
    Sources/           collapsible source cards, citation highlight
    Welcome/           greeting and starter prompts
  hooks/useMedia.ts    media-query state
  lib/                 logic, no React
    config.ts          per-jurisdiction settings (the only things that change between cities)
    mockApi.ts         streaming mock API: async generator of ApiEvents (swap for SSE/fetch)
    mockData.ts        mock answers and sources
    store.ts           chat reducer, localStorage persistence, day grouping
    inline.ts          inline markup parser
    format.ts          time and phone formatting, the end-chat phrase
    cx.ts              class-name joiner
  styles/
    base.scss          tokens, resets, focus ring, keyframes, reduced motion
    blitz.scss         "My version" brand chrome (dark header and sidebar, lime gradients, pills)
    motion.scss        "My version" motion, scoped to .theme-custom
    index.scss         imports base, then every component and feature style.scss in cascade order
  test/                Vitest setup (jsdom, jest-dom matchers) and shared fixtures
e2e/                   Playwright browser tests (helpers.ts, one spec per area, screenshot baselines)
```

Every component and feature folder holds `index.tsx`, `style.scss` and `<Name>.test.tsx`. Components don't import their own styles: `styles/index.scss` collects them so `embed.tsx` can inject one stylesheet into the shadow root.

Preact (through `preact/compat`, so the code reads as ordinary React) + TypeScript + Vite + Sass, with no UI library: `bolt.js` is about 28 kB gzipped (it was 65 kB on React 18). Vite aliases `react` and `react-dom` to Preact; the types still come from `@types/react`.

The base reset (`h2`–`h4`, `p` and list margins) sits inside `:where(.bolt)`, so it has zero specificity and any single component class can set its own spacing without `!important`. Chat history is kept in `localStorage` per jurisdiction.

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
| Launcher / naming | Purple circle with the lime bolt mark (Figma). Header "Bolt / *City of Sanford assistant*" |
| Visuals | Colours, type, spacing, radii, shadows and icons follow the Figma "Brand UI" styles. Exceptions: form-field edges use a darker grey than the Figma border so they reach 3:1; all text uses Montserrat (headings included), or Outfit in My version, loaded from Google Fonts into the host page |
| Themes | **Figma** (default) and **My version**, which follows the blitzpermits.ai brand: purple `#543DA3` and lime, a dark night-sky header (`#080214`, small panel and phone) and sidebar (large panel) with teal subtitle, lime gradient pills for the launcher, bolt mark, New chat and Send (dark bolt and text on them), Outfit instead of the site's licensed Geomanist, 24px radius and deeper shadows. Tokens are in `styles/base.scss`; the dark areas re-point the same tokens in `styles/blitz.scss`, so the components need no changes. A jurisdiction's own accent still wins over the theme's. AA checked: purple on white 8.2:1 (7.1:1 on its tint), ink on lime 13.2:1 (6.3:1 at the gradient’s dark end), white on night 20.4:1, lime icons on night 15.1:1, muted text on night 12:1, teal on night 11:1, muted text on white 6.8:1, field edges 3.5:1 |
| Dark mode | Both themes have one. `.mode-dark` only overrides tokens (`styles/base.scss`): fills such as the launcher, mark and your messages keep the brand purple with white on them (`--brand`), while text and icons use a lightened purple (`--accent`). My version's panel takes on the site's night sky. Every fixed colour that was left (warning notice, delete box, skeleton shimmer, unread dot) is now a token. AA checked, and axe scans every state in both modes: Figma dark ink 15.5:1, muted 7.7:1, accent 8:1, field edges 4:1; My version dark ink 17:1, muted 9.1:1, accent 8.6:1, edges 3.8:1; error text 7.7:1; white on Delete 4.8:1 |
| Motion | **Both themes:** the panel animates in and out (it stays on screen until its exit ends, then focus returns to the launcher) and animates between small and large (the box moves from its old size to its new one while the content fades in). **My version** adds the rest, all in `styles/motion.scss`: launcher spring and ripple, springy nudge, panel growing from the launcher corner (zoom for large, slide-up sheet on phones), Chats sliding in, staggered starters, chips and sources, questions popping up, answers rising block by block as they stream, shimmering placeholder lines while Bolt works, popping copy and thumbs, a ready-to-send pop and a listening ripple. Only messages that arrive live animate: reopening, switching views or opening an old chat shows them still. Entrances last at most 500 ms; nothing waits on an animation to take input |
| Nudge | Shows 1.5 s after each page load while the panel is closed. Opening the widget hides it on that page; its × hides it for the rest of the browser session |
| Window controls | Small: Chats, Expand, Close, as in the Figma (Esc minimises). Large: Collapse, Minimise, Close; Collapse is added to the Figma set so you can return to the small panel. Mobile: Chats, Minimise, Close |
| Minimise vs close | **Minimise** hides the panel and keeps the conversation and scroll position; answers keep arriving and the launcher shows a dot. **Close** saves the chat to history and reopens on the welcome screen |
| Large panel | Centred modal over a dimmed page; focus is trapped inside |
| Starter prompts | 4 per jurisdiction: a single column of cards in the small panel, 2×2 under the composer in the large view (Figma) |
| Helpful links vs sources | Kept separate: helpful links are the 1–3 pages to act on; sources are every cited page |
| Disclaimers | Both, kept compact: a fixed footer line, plus one line per answer naming the department to confirm with |
| Timestamps | Short time (e.g. 1:29 PM) under user messages and in the answer action row |
| Accent colour | Allowed: one `accent` per jurisdiction. The tint is derived from it with `color-mix` (Sanford keeps the Figma tint). It must pass 4.5:1 with white and on its tint |
| Mobile | Full screen at ≤480px wide, and on any window ≤500px tall (a phone in landscape, a laptop at 200% zoom). Follows the visual viewport so the composer stays above the keyboard, respects safe areas, 44px targets (citation markers get an invisible 44px hit area; links inside sentences are the only exception, as WCAG allows) |

## Layout rules

- The composer and footer disclaimer stay fixed; only messages scroll.
- A new answer scrolls so its first line sits at the top of the view.
- Nothing scrolls sideways at 400px or 375px (long words and URLs wrap).
- Switching between small and large keeps the reading position.

## Accessibility (WCAG 2.1 AA)

- **Keyboard:** Tab reaches the launcher; Enter/Space opens it with focus in the composer; Esc minimises and returns focus to the launcher; focus is trapped in the large panel and on mobile; when the pressed control goes away (a starter, chip, Chats, Back, Try again, a deleted chat) focus moves to the composer, the search field or the matching button instead of falling back to the host page (on phones it moves to the panel, so the keyboard doesn't pop up); every control has a visible focus ring.
- **Screen readers:** every icon button is labelled; a finished answer is announced **once** via a polite live region, not word by word; citations read as "source 3"; step titles are headings; links say "opens in a new tab".
- **Contrast (measured on the rendered buttons):** purple icons and text on white 8.2:1, purple on tint (chips, links, active chat) 7.1:1, citation badge 6.3:1, ink on lime (New chat, Send) 12.9:1, lime bolt on purple 6.0:1, grey on tint 5.5:1, form-field edges 3.4:1.
- **Checked automatically:** `npm run test:e2e` runs axe-core (WCAG 2.1 A/AA) on every main state in both themes and the phone layout, and checks focus after each action, 44×44 targets at 375 and 320px, and no sideways scroll.
- **Motion:** `prefers-reduced-motion` turns off every animation in both themes, including the exit and resize animations (the panel then closes and resizes at once).
- **Not by colour alone:** selected chips get a check icon, pressed buttons get a filled background plus an edge, the active chat is filled and bold, and the highlighted source gets a thick left bar.

## Mock data

All answers, paths, phone numbers (555) and excerpts are invented for the demo. To connect a real backend, replace `ask()` in `lib/mockApi.ts` with a client that yields the same `ApiEvent`s.
