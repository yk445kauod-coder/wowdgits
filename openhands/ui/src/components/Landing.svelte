<script lang="ts">
  import Thinking from './Thinking.svelte';

  const features = [
    {
      title: 'a transcript you can read',
      body: 'Every prompt, tool call and reply in one column — with the command that ran, its output and its exit code.',
      icon: 'M4 6h16M4 12h10M4 18h13'
    },
    {
      title: 'files and a shell',
      body: 'Browse the sandbox, open any file, run any command. The agent and you look at the same workspace.',
      icon: 'M4 5h6l2 2h8v12H4z'
    },
    {
      title: 'your models, your keys',
      body: 'Point it at any OpenAI-compatible endpoint. Swap the model per run without losing the conversation.',
      icon: 'M12 3v18M5 8l7-5 7 5v8l-7 5-7-5z'
    },
    {
      title: 'real repositories',
      body: 'Pick a repo, a branch, and let it clone and work. Changes stay in the sandbox until you take them.',
      icon: 'M6 4v10a4 4 0 004 4h6M6 4a2 2 0 100 4 2 2 0 000-4zM18 14a2 2 0 100 4 2 2 0 000-4z'
    },
    {
      title: 'MCP when you need it',
      body: 'Attach tools over the Model Context Protocol; they appear in the run as ordinary steps.',
      icon: 'M8 8h8v8H8zM4 12h4M16 12h4M12 4v4M12 16v4'
    },
    {
      title: 'it never forgets the run',
      body: 'A sandbox that ends still leaves its transcript. Continue the work in a fresh run with the context written in.',
      icon: 'M12 8v5l3 2M12 3a9 9 0 109 9 9 9 0 00-9-9z'
    }
  ];

  const steps = [
    ['say what to do', 'One box. Name a repository if the work needs one. The sandbox comes up while you type.'],
    ['watch it work', 'Steps stream in: files read, commands run, tests failed and fixed. Stop it whenever you like.'],
    ['keep what it made', 'Open the files, run the shell, take the diff. Or continue in a new run when the sandbox is gone.']
  ];
</script>

<div class="page">
  <header class="bar">
    <a class="brand" href="/welcome">
      <img src="/brand/eagle-96.png" alt="" width="34" height="34" />
      <span class="name">Hairless</span>
    </a>
    <nav>
      <a href="#features">features</a>
      <a href="#how">how it works</a>
      <a href="/classic">classic ui</a>
    </nav>
    <a class="cta small" href="/">open the harness →</a>
  </header>

  <main>
    <section class="hero">
      <div class="copy">
        <p class="eyebrow">self-hosted · openhands engine</p>
        <h1>Delegate the work.<br />Watch it happen.</h1>
        <p class="lede">
          Hairless is a bare harness for coding agents: one transcript, the files they touch, the
          shell they use. No dashboards, no magic — just the run, in front of you.
        </p>
        <div class="acts">
          <a class="cta" href="/">open the harness</a>
          <a class="ghost" href="/classic">the classic ui</a>
        </div>
        <ul class="meta mono">
          <li>runs in a sandbox</li>
          <li>live transcript</li>
          <li>your own keys</li>
        </ul>
      </div>

      <div class="art">
        <div class="card">
          <div class="card-top mono">
            <span class="lights"><i></i><i></i><i></i></span>
            <span>run · arsto</span>
            <span class="live"><b></b>running</span>
          </div>
          <div class="card-body mono">
            <p class="you">› find why the loader test fails</p>
            <p class="step">▸ read <em>src/loader.ts</em></p>
            <p class="out">14 | const t = await load()<br />15 | expect(t).toEqual(&#123; ok: true &#125;)</p>
            <p class="step">▸ bash <em>npm test -- loader</em></p>
            <p class="out">✓ loader resolves after retry <span class="ok">(1 passed)</span></p>
            <p class="say">The cache was keyed by path before the retry. I keyed it after.</p>
            <div class="orb"><Thinking size={32} /></div>
          </div>
        </div>
        <div class="glow" aria-hidden="true"></div>
      </div>
    </section>

    <section id="features" class="features">
      <p class="eyebrow">what is in the box</p>
      <h2>Everything the agent does, in the open.</h2>
      <div class="grid">
        {#each features as feature (feature.title)}
          <article>
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d={feature.icon} /></svg>
            <h3>{feature.title}</h3>
            <p>{feature.body}</p>
          </article>
        {/each}
      </div>
    </section>

    <section id="how" class="how">
      <p class="eyebrow">three moves</p>
      <h2>Say it. Watch it. Keep it.</h2>
      <ol>
        {#each steps as [title, body], index (title)}
          <li>
            <span class="num mono">0{index + 1}</span>
            <h3>{title}</h3>
            <p>{body}</p>
          </li>
        {/each}
      </ol>
      <a class="cta" href="/">start a run</a>
    </section>
  </main>

  <footer>
    <div class="brand">
      <img src="/brand/eagle-96.png" alt="" width="26" height="26" />
      <span>Hairless</span>
    </div>
    <p class="mono">the agentic coding harness · built on openhands</p>
    <div class="links">
      <a href="/">harness</a>
      <a href="/classic">classic</a>
      <a href="#features">features</a>
    </div>
  </footer>
</div>

<style>
  .page { min-height: 100dvh; background: var(--bg); color: var(--ink); }
  .bar {
    position: sticky; top: 0; z-index: 10; display: flex; align-items: center; gap: 22px;
    padding: 14px clamp(16px, 5vw, 56px); border-bottom: 1px solid var(--line);
    background: color-mix(in srgb, var(--bg) 88%, transparent); backdrop-filter: blur(10px);
  }
  .brand { display: flex; align-items: center; gap: 10px; text-decoration: none; color: var(--cream); }
  .brand .name { font-weight: 800; font-size: 18px; letter-spacing: -0.02em; }
  .bar nav { display: flex; gap: 20px; margin-left: auto; }
  .bar nav a { color: var(--ink-faint); font-size: 12.5px; text-decoration: none; }
  .bar nav a:hover { color: var(--cream); }

  main { padding: 0 clamp(16px, 5vw, 56px); }
  .hero {
    display: grid; grid-template-columns: 1.05fr 1fr; gap: clamp(24px, 5vw, 64px);
    align-items: center; padding: clamp(40px, 8vh, 96px) 0 clamp(32px, 6vh, 72px);
  }
  .eyebrow { font-family: var(--mono); font-size: 10px; letter-spacing: 0.18em; text-transform: uppercase; color: var(--accent); margin: 0 0 14px; }
  h1 {
    font-size: clamp(34px, 5.4vw, 62px); line-height: 1.02; letter-spacing: -0.035em;
    font-weight: 800; margin: 0 0 18px; color: var(--cream);
  }
  .lede { font-size: clamp(14.5px, 1.5vw, 17px); color: var(--ink-soft); max-width: 34em; margin: 0 0 26px; }
  .acts { display: flex; gap: 10px; flex-wrap: wrap; }
  .cta {
    display: inline-flex; align-items: center; justify-content: center; height: 46px; padding: 0 22px;
    border-radius: 9px; background: var(--accent); color: #1a0a03; font-weight: 700; font-size: 14px;
    text-decoration: none; transition: transform .12s ease, filter .12s ease;
  }
  .cta:hover { transform: translateY(-1px); filter: brightness(1.05); }
  .cta.small { height: 38px; padding: 0 16px; font-size: 12.5px; }
  .ghost {
    display: inline-flex; align-items: center; height: 46px; padding: 0 20px; border-radius: 9px;
    border: 1px solid var(--line-strong); color: var(--ink-soft); font-size: 14px; text-decoration: none;
  }
  .ghost:hover { color: var(--cream); border-color: var(--ink-faint); }
  .meta { display: flex; gap: 18px; list-style: none; padding: 0; margin: 26px 0 0; font-size: 10.5px; color: var(--ink-faint); letter-spacing: 0.08em; text-transform: uppercase; }
  .meta li::before { content: '·'; margin-right: 7px; color: var(--accent); }

  .art { position: relative; }
  .glow {
    position: absolute; inset: 12% 8% -6%; z-index: 0; border-radius: 40%;
    background: radial-gradient(circle at 60% 40%, rgba(255, 90, 31, .18), transparent 62%);
    filter: blur(30px);
  }
  .card {
    position: relative; z-index: 1; border: 1px solid var(--line-strong); border-radius: 14px;
    background: linear-gradient(180deg, var(--panel-2), var(--panel)); overflow: hidden;
    box-shadow: 0 30px 80px rgba(0, 0, 0, .55);
  }
  .card-top {
    display: flex; align-items: center; gap: 12px; padding: 10px 14px;
    border-bottom: 1px solid var(--line); font-size: 10.5px; color: var(--ink-faint);
  }
  .lights { display: flex; gap: 5px; }
  .lights i { width: 8px; height: 8px; border-radius: 50%; background: var(--line-strong); }
  .live { margin-left: auto; display: inline-flex; align-items: center; gap: 6px; color: var(--success); }
  .live b { width: 6px; height: 6px; border-radius: 50%; background: currentColor; animation: blink 1.4s ease-in-out infinite; }
  @keyframes blink { 50% { opacity: .3; } }
  .card-body { padding: 16px; display: flex; flex-direction: column; gap: 9px; font-size: 12px; }
  .card-body p { margin: 0; }
  .you { color: var(--cream); }
  .step { color: var(--accent); }
  .step em { color: var(--ink-soft); font-style: normal; }
  .out { color: var(--ink-faint); font-size: 11px; line-height: 1.5; padding-left: 12px; border-left: 1px solid var(--line); }
  .ok { color: var(--success); }
  .say { color: var(--ink); padding: 10px 12px; border: 1px solid var(--line); border-radius: 8px; background: var(--bg); }
  .orb { padding-top: 2px; }

  .features { padding: clamp(28px, 6vh, 64px) 0; border-top: 1px solid var(--line); }
  h2 { font-size: clamp(24px, 3.4vw, 38px); letter-spacing: -0.03em; margin: 0 0 26px; color: var(--cream); line-height: 1.1; }
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
  .grid article { padding: 20px; border: 1px solid var(--line); border-radius: 12px; background: var(--panel); }
  .grid article:hover { border-color: var(--line-strong); }
  .grid svg { width: 22px; height: 22px; fill: none; stroke: var(--accent); stroke-width: 1.5; stroke-linecap: round; stroke-linejoin: round; margin-bottom: 12px; }
  .grid h3 { margin: 0 0 6px; font-size: 14.5px; color: var(--cream); font-weight: 700; }
  .grid p { margin: 0; font-size: 13px; color: var(--ink-soft); line-height: 1.55; }

  .how { padding: clamp(28px, 6vh, 64px) 0 clamp(40px, 8vh, 80px); border-top: 1px solid var(--line); }
  .how ol { list-style: none; padding: 0; margin: 0 0 30px; display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; }
  .how li { padding: 20px; border: 1px solid var(--line); border-radius: 12px; background: var(--panel); }
  .num { font-size: 11px; color: var(--accent); letter-spacing: 0.1em; }
  .how h3 { margin: 8px 0 6px; font-size: 15px; color: var(--cream); }
  .how p { margin: 0; font-size: 13px; color: var(--ink-soft); line-height: 1.55; }

  footer {
    display: flex; align-items: center; gap: 16px; flex-wrap: wrap;
    padding: 22px clamp(16px, 5vw, 56px); border-top: 1px solid var(--line);
  }
  footer p { margin: 0; font-size: 10.5px; color: var(--ink-faint); }
  footer .links { margin-left: auto; display: flex; gap: 16px; }
  footer .links a { font-size: 12px; color: var(--ink-faint); text-decoration: none; }
  footer .links a:hover { color: var(--cream); }

  @media (max-width: 900px) {
    .bar nav { display: none; }
    .hero { grid-template-columns: 1fr; padding-top: 32px; }
    .art { order: 2; }
    .grid { grid-template-columns: 1fr; }
    .how ol { grid-template-columns: 1fr; }
    .cta { width: 100%; }
    .acts { flex-direction: column; }
    .ghost { width: 100%; justify-content: center; }
    .bar .cta.small { width: auto; margin-left: auto; }
    .meta { flex-wrap: wrap; gap: 10px 16px; }
  }
</style>
