# Contributing to wowdgits

wowdgits is a library of copy-paste web widgets, design systems and landing pages, plus a
set of agent skills. There is no build step for the widgets themselves.

## Adding a widget or kit

1. Put the markup in the matching folder under `src/` (or `public/` for static assets).
2. Keep it self-contained: no external JavaScript, no tracking, no build step.
3. Add an entry to the catalogue so it shows up in the gallery.
4. Check it at both desktop and mobile widths.

## Checks before you push

```bash
npm run check       # typecheck
npm run test:all    # smoke tests
```

## Pull requests

- One widget or one fix per pull request.
- Include a screenshot or the widget name in the description.
- Do not copy third-party code without its licence and attribution.
