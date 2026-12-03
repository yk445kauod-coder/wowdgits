# wowdgits

A library of web widgets — glass, classic, tri-check, generic and kinetic typography families —
plus four tools that generate widgets for you:

| Route | What it is |
| --- | --- |
| `#/` | Gallery of 82 widgets, poster-first previews, filters and search |
| `#/w/:id` | Widget detail: live stage, controls, copy HTML/CSS/JS, embed snippet |
| `#/ai` | **AI agent** — text or file brief → component, motion study, page, design system, widget |
| `#/studio` | No-code component studio (blocks, themes, export) |
| `#/motion` | GSAP motion studio (12 presets, timeline controls) |
| `#/system` | Design system: 8 themes, one token contract, `tokens.css` download |
| `#/d/:id` | A saved AI design, shareable and embeddable |

Live: <https://wowdgits.pages.dev>

## Stack

- **Frontend** — Vite + React + TypeScript, hash routing, no UI framework. Widgets are rendered in
  iframes from generated source, so each preview is exactly what you copy.
- **Backend** — Cloudflare Pages Functions (`functions/`), D1 for storage, free AI providers.
- **AI** — Gemini (`gemini-2.5-flash`) → Pollinations → OpenRouter, in that order. Output is
  validated against the widget schema before it ever reaches the browser.

## AI agent

Five modes, one endpoint:

| Mode | Output | You get |
| --- | --- | --- |
| `design` | `Design` (blocks + theme) | live card, copy code, embed, open in studio |
| `motion` | `MotionSpec` | GSAP animation, copy code, embed, open in motion studio |
| `page` | `PageSpec` (sections) | full landing page, copy code |
| `system` | token set | palette + `:root` CSS, preview |
| `widget` | raw HTML/CSS/JS | sandboxed preview, code |

The response is parsed as JSON, clamped (`width` ≤ 980, `padding` ≤ 64, block kinds whitelisted,
≤ 12 blocks, ≤ 24 sections) and, for `widget` mode, scanned for `fetch`, `eval`, `localStorage`,
`document.cookie` and friends — a hit downgrades the result instead of shipping it.

### API

| Endpoint | Method | Notes |
| --- | --- | --- |
| `/api/ai` | `GET` | provider availability |
| `/api/ai` | `POST` | `{mode, prompt, files?, theme?}` — 20 requests / 10 min per IP, prompt ≤ 4000 chars, 3 files × 3000 chars |
| `/api/designs` | `GET` | recent saved designs |
| `/api/designs` | `POST` | save `{kind, title, spec, theme, prompt, provider}` → `{id, url, embed}` |
| `/api/designs/:id` | `GET` | fetch one, increments `views` |

## Local development

```bash
npm install
npm run dev          # UI only; AI calls fall back to the offline generator
npm run dev:worker   # build + wrangler pages dev (real functions + local D1)
```

The offline generator is deliberate: the AI panel stays demonstrable on a static host, and it is
labelled `offline` so nobody mistakes it for model output.

## Deploy

```bash
npm run db:migrate   # apply migrations/ to the remote D1 database
npm run deploy       # build + wrangler pages deploy dist --branch main
```

Secrets live in Cloudflare, never in the repo:

```bash
wrangler pages secret put GEMINI_API_KEY --project-name wowdgits
wrangler pages secret put POLLINATIONS_API_KEY --project-name wowdgits
wrangler pages secret put OPENROUTER_API_KEY --project-name wowdgits   # optional fallback
```

`wrangler.toml` binds `DB` (D1 `wowdgits-db`) and serves `dist/` as assets. `.dev.vars` holds the
same keys locally and is gitignored.

## Performance

82 widgets would mean 82 iframes. Cards render a static poster (family tint + per-widget hue) and
mount the real frame on hover, focus or touch; the header toggle "Live previews" opts into the old
behaviour and remembers the choice.

## Extending

- **Templates** — `src/lib/compose.ts` → `TEMPLATES`; each entry is data, no renderer changes.
- **Blocks** — add a `BlockKind` to `compose.ts` plus its `blockHtml` branch and CSS.
- **Motion presets** — `src/lib/motion-spec.ts` → `EFFECTS`.
- **Themes** — `src/lib/tokens.ts` → `THEMES` (the token contract is `--a/--ai/--sur/--sur2/--ink/--mu/--ln/--r/--sh/--glow`).

## Credits

Widgets are either hand-built with zero dependencies or built on open-source libraries (GSAP,
Chart.js, three.js, tsParticles, 98.css, daisyUI, Bootstrap). Per-widget licences are listed on the
detail page and in `#/credits`.
