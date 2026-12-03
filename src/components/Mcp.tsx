import { KITS } from '../lib/kits.generated';
import { PROMPTS, RESOURCES, RESOURCE_TEMPLATES, TOOLS as SPEC_TOOLS } from '../lib/mcp-spec';
import { WIDGETS } from '../lib/registry';
import { CodeBlock, CopyButton } from './CodeBlock';

const ORIGIN = 'https://wowdgits.pages.dev';
const ENDPOINT = `${ORIGIN}/mcp`;

const SAMPLES: Record<string, string> = {
  list_families: '{}',
  search_widgets: '{ "query": "pricing card", "limit": 5 }',
  get_widget: '{ "id": "glass-pricing", "format": "snippet" }',
  list_kits: '{ "kind": "ds", "query": "material" }',
  get_kit: '{ "id": "shadcn" }',
  list_blocks: '{}',
  compose_design: '{ "kit": "primer", "blocks": [{ "kind": "heading" }, { "kind": "actions" }] }',
  compose_page: '{ "kit": "daisyui", "title": "Pricing", "sections": [...] }',
  create_widget: '{ "kit": "stripe", "name": "Usage card", "blocks": [{ "kind": "stats" }] }',
  get_skill: '{}',
};

const CONNECT = {
  claude: `claude mcp add --transport http wowdgits ${ENDPOINT}`,
  json: `{
  "mcpServers": {
    "wowdgits": { "url": "${ENDPOINT}" }
  }
}`,
  python: `from agents.mcp import MCPServerStreamableHttp

async with MCPServerStreamableHttp(
    name="wowdgits",
    params={"url": "${ENDPOINT}"},
) as server:
    tools = await server.list_tools()`,
  curl: `curl -s ${ENDPOINT} \\
  -H 'content-type: application/json' \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call",
       "params":{"name":"search_widgets","arguments":{"query":"pricing"}}}'`,
};

export function Mcp() {
  return (
    <div className="detail shell how">
      <div className="d-bar">
        <a className="back" href="#/">
          <span aria-hidden="true">←</span> All widgets
        </a>
        <span className="crumb">
          <i>/</i> mcp
        </span>
      </div>

      <header className="fam-hero how-hero">
        <p className="eyebrow">
          <span className="pulse" aria-hidden="true" />
          one endpoint, no key
        </p>
        <h1 className="fam-hero-title">Give your agent the library</h1>
        <p className="lede">
          wowdgits speaks MCP. Point an agent at one URL and it can search {WIDGETS.length} widgets,
          read {KITS.length} design kits, and compose a block when nothing in the library fits.
          No sign-up, no token, no build step.
        </p>
      </header>

      <section className="how-step">
        <div className="how-copy">
          <span className="how-num">01</span>
          <h2>Add the server</h2>
          <p>
            One line in Claude Code, or a block in any client that reads <code>mcpServers</code>.
            The transport is streamable HTTP and the server is stateless, so it reconnects cleanly.
          </p>
          <div className="mcp-endpoint">
            <code>{ENDPOINT}</code>
            <CopyButton text={ENDPOINT} label="Copy URL" />
          </div>
        </div>
        <CodeBlock code={CONNECT.claude} label="Claude Code" maxHeight={120} />
      </section>

      <section className="how-step">
        <div className="how-copy">
          <span className="how-num">02</span>
          <h2>Other clients</h2>
          <p>
            Cursor, VS Code and the OpenAI Agents SDK all take the same URL. Nothing else to
            configure.
          </p>
        </div>
        <div className="mcp-stack">
          <CodeBlock code={CONNECT.json} label="Cursor · mcp.json" maxHeight={160} />
          <CodeBlock code={CONNECT.python} label="OpenAI Agents SDK" maxHeight={200} />
        </div>
      </section>

      <section className="how-step">
        <div className="how-copy">
          <span className="how-num">03</span>
          <h2>What it can call</h2>
          <p>
            {SPEC_TOOLS.length} tools, {RESOURCES.length} resources and {PROMPTS.length} prompts, each a plain
            JSON-RPC call. Search first, fetch the widget, and use the kit tokens for anything new.
          </p>
        </div>
        <div className="mcp-tools">
          {SPEC_TOOLS.map((t) => (
            <article key={t.name} className="mcp-tool">
              <h3>
                <code>{t.name}</code>
              </h3>
              <p>{t.title} — {t.description.split('. ')[0]}.</p>
              <pre>{SAMPLES[t.name] ?? '{}'}</pre>
            </article>
          ))}
        </div>
      </section>

      <section className="how-step">
        <div className="how-copy">
          <span className="how-num">04</span>
          <h2>Install the skill</h2>
          <p>
            The skill tells an agent when to reach for wowdgits and how to use it without
            guessing. Drop the file into <code>.agents/skills/wowdgits/</code> or let the agent fetch
            it.
          </p>
          <div className="mcp-links">
            <a className="s-go" href="/skill.md" target="_blank" rel="noreferrer">
              Open skill.md
            </a>
            <a className="s-lucky" href="/llms.txt" target="_blank" rel="noreferrer">
              llms.txt <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
        <CodeBlock code={CONNECT.curl} label="One request" maxHeight={200} />
      </section>

      <section className="mcp-note">
        <h2>Beyond tools</h2>
        <p>
          The server also exposes {RESOURCES.length + RESOURCE_TEMPLATES.length} resources —{' '}
          {[...RESOURCES.map((r) => r.uri), ...RESOURCE_TEMPLATES.map((t) => t.uriTemplate)].join(' · ')} — so an
          agent can read the index, a widget or a kit without a tool call. {PROMPTS.length} prompts
          ({PROMPTS.map((p) => p.name).join(', ')}) hand it a worked plan.
        </p>
      </section>

      <section className="mcp-note">
        <h2>Copy to AI</h2>
        <p>
          Every widget has a <b>Copy for AI</b> button. It copies a brief an agent can act on
          without asking questions: what the widget does, its code, its props, and how to adapt it.
          Use it when you are already in a chat and do not want to wire up MCP.
        </p>
      </section>
    </div>
  );
}
