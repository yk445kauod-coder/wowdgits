import { WIDGETS } from '../lib/registry';
import { embedUrl, iframeSnippet, defaults } from '../lib/doc';
import { CodeBlock } from './CodeBlock';

const sample = WIDGETS[0];
const url = embedUrl(sample, defaults(sample), 'https://wowdges.pages.dev');

const SNIPPETS = {
  iframe: iframeSnippet(url, sample),
  html: `<!-- paste this into any HTML file -->
<link rel="stylesheet" href="https://wowdges.pages.dev/w/${sample.id}.css" />
<div class="wdg-${sample.id}">…</div>
<script src="https://wowdges.pages.dev/w/${sample.id}.js"></script>`,
  react: `export function Widget() {
  return (
    <iframe
      src="${url}"
      title="${sample.name}"
      style={{ width: '100%', height: ${sample.height ?? 320}, border: 0 }}
      loading="lazy"
    />
  );
}`,
};

export function How() {
  return (
    <div className="detail shell how">
      <div className="d-bar">
        <a className="back" href="#/">
          <span aria-hidden="true">←</span> All widgets
        </a>
        <span className="crumb">
          <i>/</i> how to embed
        </span>
      </div>

      <header className="fam-hero how-hero">
        <p className="eyebrow">
          <span className="pulse" aria-hidden="true" />
          three ways, no build step required
        </p>
        <h1 className="fam-hero-title">How to embed</h1>
        <p className="lede">
          Every widget ships as a self-contained page. Point an iframe at it, or copy the source and
          own it forever. Both routes are free, MIT-licensed, and need no account.
        </p>
      </header>

      <section className="how-step">
        <div className="how-copy">
          <span className="how-num">01</span>
          <h2>Drop an iframe</h2>
          <p>
            The fastest route. Open any widget, press <b>Copy embed</b> on the detail page (or hover
            a card in the library), then paste. Add <code>&amp;bg=transparent</code> if the widget
            should sit on your own background.
          </p>
        </div>
        <CodeBlock code={SNIPPETS.iframe} label="Embed" maxHeight={200} />
      </section>

      <section className="how-step">
        <div className="how-copy">
          <span className="how-num">02</span>
          <h2>Copy the source</h2>
          <p>
            On a widget page, the <b>Code</b> tab gives you HTML, CSS, JS and a standalone file.
            Nothing is minified or obfuscated, and the only external dependency is the library the
            widget already declares (GSAP, Chart.js, three.js, 98.css, Bootstrap or none at all).
          </p>
        </div>
        <CodeBlock code={SNIPPETS.html} label="HTML" maxHeight={200} />
      </section>

      <section className="how-step">
        <div className="how-copy">
          <span className="how-num">03</span>
          <h2>Use it in a framework</h2>
          <p>
            An iframe is still the sanest answer inside React, Vue or Svelte — no style leakage, no
            global listeners, no hydration mismatch. Give it a fixed height so the page does not
            jump while it loads.
          </p>
        </div>
        <CodeBlock code={SNIPPETS.react} label="React" maxHeight={220} />
      </section>

      <section className="how-faq">
        <h2>Questions people actually ask</h2>
        <dl>
          <dt>Does the embed work offline?</dt>
          <dd>
            No — the iframe points at wowdges.pages.dev. If you need offline, take the standalone
            source instead; it is plain HTML.
          </dd>
          <dt>Can I change the colours?</dt>
          <dd>
            Yes. Every widget exposes its properties on the detail page (colours, speed, copy) and
            the embed URL carries the tuned values, so the iframe matches your brand without
            touching code.
          </dd>
          <dt>Is there a tracking pixel?</dt>
          <dd>No. The embeds load the widget and nothing else.</dd>
          <dt>What is the licence?</dt>
          <dd>
            MIT for the widgets written here; the bundled libraries keep their own licences, listed
            on the <a href="#/credits">credits page</a>.
          </dd>
        </dl>
      </section>
    </div>
  );
}
