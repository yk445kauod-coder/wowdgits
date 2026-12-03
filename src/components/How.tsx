import { WIDGETS } from '../lib/registry';
import { embedUrl, iframeSnippet, defaults } from '../lib/doc';
import { CodeBlock } from './CodeBlock';

const sample = WIDGETS[0];
const url = embedUrl(sample, defaults(sample), 'https://wowdgits.pages.dev');

const SNIPPETS = {
  iframe: iframeSnippet(url, sample),
  html: `<!-- paste this into any HTML file -->
<link rel="stylesheet" href="https://wowdgits.pages.dev/w/${sample.id}.css" />
<div class="wdg-${sample.id}">…</div>
<script src="https://wowdgits.pages.dev/w/${sample.id}.js"></script>`,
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
          Each widget is a self-contained page. Embed it with one iframe, or copy the source and
          keep it. Both are free and need no account.
        </p>
      </header>

      <section className="how-step">
        <div className="how-copy">
          <span className="how-num">01</span>
          <h2>Drop an iframe</h2>
          <p>
            Open a widget, press <b>Copy embed</b>, paste it where you want it. Add{' '}
            <code>&amp;bg=transparent</code> to drop the background and sit on your own.
          </p>
        </div>
        <CodeBlock code={SNIPPETS.iframe} label="Embed" maxHeight={200} />
      </section>

      <section className="how-step">
        <div className="how-copy">
          <span className="how-num">02</span>
          <h2>Copy the source</h2>
          <p>
            The <b>Source</b> tab gives you the HTML, CSS and JavaScript, plus a single-file
            version. Nothing is minified. The only outside code is the library the widget already
            names — GSAP, Chart.js, three.js or none at all.
          </p>
        </div>
        <CodeBlock code={SNIPPETS.html} label="HTML" maxHeight={200} />
      </section>

      <section className="how-step">
        <div className="how-copy">
          <span className="how-num">03</span>
          <h2>Use it in a framework</h2>
          <p>
            In React, Vue or Svelte, an iframe is still the safest route: no leaking styles, no
            global listeners. Give it a fixed height so the page does not jump while it loads.
          </p>
        </div>
        <CodeBlock code={SNIPPETS.react} label="React" maxHeight={220} />
      </section>

      <section className="how-faq">
        <h2>Questions</h2>
        <dl>
          <dt>Does the embed work offline?</dt>
          <dd>
            No. The iframe points at wowdgits.pages.dev. For offline use, take the single-file source
            instead — it is plain HTML.
          </dd>
          <dt>Can I change the colours?</dt>
          <dd>
            Yes. Each widget lists its settings on its own page — colour, speed, text. The embed URL
            carries your values, so the iframe matches your site without touching code.
          </dd>
          <dt>Is there a tracking pixel?</dt>
          <dd>No. The embed loads the widget and nothing else.</dd>
          <dt>What is the licence?</dt>
          <dd>
            MIT for the widgets written here. Bundled libraries keep their own licences, listed on
            the <a href="#/credits">credits page</a>.
          </dd>
        </dl>
      </section>
    </div>
  );
}
