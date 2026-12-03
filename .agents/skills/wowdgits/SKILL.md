---
name: wowdgits
description: Build interfaces with the wowdgits widget library — 141 live widgets and 118 design kits (Tailwind, shadcn, daisyUI, Material 3, Fluent, Primer, Carbon, Polaris, Apple, Stripe…). Use when a task needs a ready-made UI block, a design system's tokens, or a composed page.
---

# wowdgits

A library of live web widgets plus the design kits that style them. Everything is copy-paste
HTML/CSS/JS — no build step, no account.

## When to use it
- The user wants a card, pricing table, hero, chart, toast, nav, form, loader or any UI block.
- The user names a design system (shadcn, Tailwind, Material 3, Fluent, daisyUI, Primer…) and wants its tokens.
- No existing widget fits: compose one from blocks instead of inventing markup.

## Tools (MCP)
Endpoint: https://wowdgits.pages.dev/mcp — streamable HTTP, JSON-RPC 2.0, no auth.

1. `search_widgets {query, family}` — find candidates.
2. `get_widget {id, props}` — HTML/CSS/JS plus the embed URL.
3. `list_kits {kind}` / `get_kit {id}` — design tokens and shape rules.
4. `compose_design {kit, blocks}` — one component when no widget fits.
5. `compose_page {kit, title, sections}` — a full page.
6. `create_widget {kit, name, blocks}` — a brand-new widget.
7. `list_pages` / `get_page {id}` — a whole landing page as one document.

```bash
curl -s https://wowdgits.pages.dev/mcp \
  -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call",
       "params":{"name":"search_widgets","arguments":{"query":"pricing"}}}'
```

## Rules
- Prefer a library widget over a composed one; prefer a composed one over hand-written markup.
- Style with the kit's tokens (`--wk-*` variables) instead of new colours.
- Keep the class names; change copy and props only.
- Tell the user which kit and which widget you used, with the page URL.

## Browse
- https://wowdgits.pages.dev/#/ — search 206 widgets
- https://wowdgits.pages.dev/#/brands — 225 design kits
- https://wowdgits.pages.dev/#/pages — 8 ready landing pages
- https://wowdgits.pages.dev/llms.txt — compact index
