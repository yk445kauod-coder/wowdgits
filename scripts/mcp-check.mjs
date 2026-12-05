#!/usr/bin/env node
/**
 * Conformance check for the wowdgits MCP server.
 *   node scripts/mcp-check.mjs [baseUrl]
 * Defaults to the local wrangler dev server. Point it at production with:
 *   node scripts/mcp-check.mjs https://wowdgits.pages.dev
 */
const BASE = (process.argv[2] || 'http://127.0.0.1:8788').replace(/\/$/, '');
const ENDPOINT = `${BASE}/mcp`;

let passed = 0;
const failures = [];

const ok = (name, condition, detail = '') => {
  if (condition) {
    passed++;
    process.stdout.write(`  ✓ ${name}\n`);
  } else {
    failures.push(`${name}${detail ? ` — ${detail}` : ''}`);
    process.stdout.write(`  ✗ ${name}${detail ? ` — ${detail}` : ''}\n`);
  }
};

const group = (title) => process.stdout.write(`\n${title}\n`);

let idSeq = 0;
async function rpc(method, params, { headers = {}, sse = false, raw } = {}) {
  const res = await fetch(ENDPOINT, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: sse ? 'text/event-stream' : 'application/json',
      ...headers,
    },
    body: raw ?? JSON.stringify({ jsonrpc: '2.0', id: ++idSeq, method, params }),
  });
  const text = await res.text();
  let body = null;
  if (sse) {
    const line = text.split('\n').find((l) => l.startsWith('data: '));
    body = line ? JSON.parse(line.slice(6)) : null;
  } else {
    try {
      body = text ? JSON.parse(text) : null;
    } catch {
      body = null;
    }
  }
  return { res, body, text };
}

const tool = async (name, args = {}, opts) => {
  const { body } = await rpc('tools/call', { name, arguments: args }, opts);
  if (body?.error) return { error: body.error };
  return body.result;
};

const hasKeys = (obj, keys) => obj && keys.every((k) => obj[k] !== undefined);

function checkSchema(name, structured, schema) {
  if (!schema) return ok(`${name}: structuredContent`, !!structured);
  const required = schema.required ?? [];
  const missing = required.filter((k) => structured?.[k] === undefined);
  ok(`${name}: structuredContent matches outputSchema`, missing.length === 0, missing.join(', '));
}

/* ------------------------------------------------------------------ */

console.log(`wowdgits MCP conformance — ${ENDPOINT}\n`);

const DISCOVERY = await fetch(ENDPOINT, { headers: { accept: 'application/json' } }).then((r) => r.json());
const WIDGET_COUNT = DISCOVERY.widgets;
const KIT_COUNT = DISCOVERY.kits;

group('HTTP surface');
{
  const res = await fetch(ENDPOINT, { headers: { accept: 'application/json' } });
  const body = await res.json();
  ok('GET discovery returns JSON', res.status === 200 && body.name === 'wowdgits');
  ok('discovery lists tools', Array.isArray(body.tools) && body.tools.length >= 10);
  ok('discovery reports counts', body.widgets > 0 && body.kits > 0, `${body.widgets}/${body.kits}`);

  const sseGet = await fetch(ENDPOINT, { headers: { accept: 'text/event-stream' } });
  ok('GET with SSE accept → 405', sseGet.status === 405, String(sseGet.status));

  const opts = await fetch(ENDPOINT, { method: 'OPTIONS' });
  ok('OPTIONS → 204 with CORS', opts.status === 204 && opts.headers.get('access-control-allow-origin') === '*');
  ok(
    'CORS exposes the session header',
    (opts.headers.get('access-control-expose-headers') ?? '').includes('mcp-session-id'),
  );

  const del = await fetch(ENDPOINT, { method: 'DELETE' });
  ok('DELETE session → 204', del.status === 204);

  const pinned = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'mcp-protocol-version': '1999-01-01' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping' }),
  });
  ok('unsupported MCP-Protocol-Version → 400', pinned.status === 400, String(pinned.status));
}

group('Lifecycle');
let session = null;
{
  const { res, body } = await rpc('initialize', {
    protocolVersion: '2025-06-18',
    capabilities: {},
    clientInfo: { name: 'conformance', version: '1.0.0' },
  });
  session = res.headers.get('mcp-session-id');
  ok('initialize returns a protocol version', body.result?.protocolVersion === '2025-06-18');
  ok('initialize issues Mcp-Session-Id', !!session);
  ok('initialize advertises tools/resources/prompts/completions',
    hasKeys(body.result?.capabilities, ['tools', 'resources', 'prompts', 'completions']));
  ok('initialize ships instructions', (body.result?.instructions ?? '').length > 200);
  ok('serverInfo has name and version', body.result?.serverInfo?.name === 'wowdgits' && !!body.result?.serverInfo?.version);

  const old = await rpc('initialize', { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'x', version: '1' } });
  ok('old protocol version is honoured', old.body.result?.protocolVersion === '2024-11-05');

  const bogus = await rpc('initialize', { protocolVersion: '3000-01-01', capabilities: {}, clientInfo: { name: 'x', version: '1' } });
  ok('unknown protocol version falls back to latest', bogus.body.result?.protocolVersion === '2025-06-18');

  const note = await rpc('notifications/initialized', undefined, { headers: { 'mcp-session-id': session } });
  ok('notification → 202 with empty body', note.res.status === 202 && note.text === '');
  ok('session id echoed on notifications', note.res.headers.get('mcp-session-id') === session);

  const ping = await rpc('ping', {}, { headers: { 'mcp-session-id': session } });
  ok('ping → {}', JSON.stringify(ping.body.result) === '{}');

  const sse = await rpc('ping', {}, { sse: true });
  ok('SSE accept returns event: message', sse.text.startsWith('event: message'));
}

group('Protocol errors');
{
  const bad = await rpc('nope/nope', {});
  ok('unknown method → -32601', bad.body.error?.code === -32601);

  const parse = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{oops',
  }).then((r) => r.json());
  ok('invalid JSON → -32700', parse.error?.code === -32700);

  const batch = await fetch(ENDPOINT, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '[]',
  }).then((r) => r.json());
  ok('batch array → -32600', batch.error?.code === -32600);

  const unknownTool = await rpc('tools/call', { name: 'does_not_exist', arguments: {} });
  ok('unknown tool → -32602', unknownTool.body.error?.code === -32602);

  const badArgs = await rpc('tools/call', { name: 'search_widgets', arguments: 'nope' });
  ok('non-object arguments → -32602', badArgs.body.error?.code === -32602);
}

group('tools/list');
let schemas = {};
{
  const { body } = await rpc('tools/list');
  const tools = body.result?.tools ?? [];
  ok('18 tools are listed', tools.length === 18, String(tools.length));
  ok('every tool has a description', tools.every((t) => (t.description ?? '').length > 40));
  ok('every tool has an inputSchema', tools.every((t) => t.inputSchema?.type === 'object'));
  ok('every tool has an outputSchema', tools.every((t) => t.outputSchema?.type === 'object'));
  ok('every tool has annotations', tools.every((t) => typeof t.annotations?.readOnlyHint === 'boolean'));
  ok('tool names are unique', new Set(tools.map((t) => t.name)).size === tools.length);
  schemas = Object.fromEntries(tools.map((t) => [t.name, t.outputSchema]));
}

group('list_templates');
{
  const all = await tool('list_templates', {});
  ok('lists every vendored template', all.structuredContent.total === 50, String(all.structuredContent.total));
  checkSchema('list_templates', all.structuredContent, schemas.list_templates);

  const q = await tool('list_templates', { q: 'restaurant' });
  ok('filters by a plain word', q.structuredContent.total >= 2 && q.structuredContent.total < 21, String(q.structuredContent.total));
  ok('every result has a preview url', q.structuredContent.templates.every((t) => /^https?:\/\/[^#]+\/templates\/[a-z0-9-]+$/.test(t.previewUrl)));

  const one = await tool('get_template', { id: 'saas-saasydark' });
  ok('get_template returns the html', /<!doctype html>/i.test(one.structuredContent?.html ?? ''));
  ok('get_template carries the licence', one.structuredContent?.license === 'MIT');
  checkSchema('get_template', one.structuredContent, schemas.get_template);

  const info = await tool('get_template', { id: 'saas-saasydark', format: 'info' });
  ok('format=info skips the body', !info.structuredContent?.html && !!info.structuredContent?.fileUrl);
}

group('list_sites');
{
  const all = await tool('list_sites');
  ok('lists every site', all.structuredContent.sites.length === 6, String(all.structuredContent.sites.length));
  checkSchema('list_sites', all.structuredContent, schemas.list_sites);

  const one = await tool('get_site', { id: 'cafe-luna', page: 'menu' });
  ok('get_site returns a full document', /<!doctype html>/i.test(one.structuredContent?.html ?? ''));
  ok('the document carries the page copy', (one.structuredContent?.html ?? '').includes('Menu'));
  checkSchema('get_site', one.structuredContent, schemas.get_site);

  const bad = await tool('get_site', { id: 'cafe-luna', page: 'nope' });
  ok('unknown page is an error', bad.isError === true);
}

group('list_families');
{
  const r = await tool('list_families');
  ok('returns ten families', r.structuredContent?.families?.length === 10);
  ok('counts add up to the library', r.structuredContent.families.reduce((a, f) => a + f.count, 0) === r.structuredContent.total);
  checkSchema('list_families', r.structuredContent, schemas.list_families);
}

group('search_widgets');
{
  const r = await tool('search_widgets', { query: 'pricing', limit: 5 });
  ok('finds pricing widgets', r.structuredContent.count > 0);
  ok('relevance order is descending',
    r.structuredContent.widgets.every((w, i, a) => i === 0 || (a[i - 1].score ?? 0) >= (w.score ?? 0)));
  checkSchema('search_widgets', r.structuredContent, schemas.search_widgets);

  const page1 = await tool('search_widgets', { query: '', limit: 3 });
  ok('empty query paginates the whole library', page1.structuredContent.total === WIDGET_COUNT, `${page1.structuredContent.total}/${WIDGET_COUNT}`);
  ok('nextCursor is returned', typeof page1.structuredContent.nextCursor === 'string');
  const page2 = await tool('search_widgets', { query: '', limit: 3, cursor: page1.structuredContent.nextCursor });
  const overlap = page2.structuredContent.widgets.filter((w) => page1.structuredContent.widgets.some((p) => p.id === w.id));
  ok('second page does not repeat the first', overlap.length === 0);

  const fam = await tool('search_widgets', { family: 'data', limit: 50 });
  ok('family filter is applied', fam.structuredContent.widgets.every((w) => w.family === 'data'));

  const syn = await tool('search_widgets', { query: 'chart', limit: 10 });
  ok('synonym expansion finds chart-like widgets', syn.structuredContent.count >= 3);

  const badFam = await tool('search_widgets', { family: 'nope' });
  ok('unknown family → -32602', badFam.error?.code === -32602);

  const badCursor = await tool('search_widgets', { cursor: 'not-a-cursor' });
  ok('garbage cursor → -32602', badCursor.error?.code === -32602);
}

group('get_widget');
{
  const search = await tool('search_widgets', { query: 'pricing', limit: 1 });
  const id = search.structuredContent.widgets[0].id;

  const r = await tool('get_widget', { id });
  ok('returns markup and styles', r.structuredContent.html.length > 40 && r.structuredContent.css.length > 40);
  ok('returns an embed URL', /\/embed\??/.test(r.structuredContent.embedUrl) && r.structuredContent.embedUrl.startsWith(BASE));
  ok('returns the iframe snippet', r.structuredContent.snippet.includes('<iframe'));
  ok('markdown carries the code', r.content[0].text.includes('```html') && r.content[0].text.includes('```css'));
  ok('result links the live page', r.content.some((c) => c.type === 'resource_link' && c.uri.includes('/w/')));
  checkSchema('get_widget', r.structuredContent, schemas.get_widget);

  const css = await tool('get_widget', { id, format: 'css' });
  ok('format css returns only CSS', css.content[0].text.startsWith('```css') && !css.content[0].text.includes('```html'));

  const snippet = await tool('get_widget', { id, format: 'snippet' });
  ok('format snippet returns an iframe', snippet.content[0].text.includes('<iframe'));

  const ignored = await tool('get_widget', { id, props: { not_a_control: 'x' } });
  ok('unknown props are reported, not applied', ignored.structuredContent.ignoredProps.includes('not_a_control'));

  const missing = await tool('get_widget', { id: 'no-such-widget' });
  ok('unknown id → tool error with a suggestion', missing.isError === true && /Closest|search_widgets/.test(missing.content[0].text));
}

group('list_kits / get_kit');
{
  const all = await tool('list_kits', { limit: 100 });
  ok(`${KIT_COUNT} kits`, all.structuredContent.total === KIT_COUNT, String(all.structuredContent.total));
  ok('pagination cursor offered', typeof all.structuredContent.nextCursor === 'string');
  const next = await tool('list_kits', { limit: 100, cursor: all.structuredContent.nextCursor });
  ok('second kit page continues the list', next.structuredContent.count === Math.min(100, KIT_COUNT - 100), String(next.structuredContent.count));

  const ds = await tool('list_kits', { kind: 'ds', limit: 100 });
  ok('ds filter works', ds.structuredContent.kits.every((k) => k.kind === 'ds'));

  const r = await tool('get_kit', { id: 'material-3' });
  ok('kit has tokens', r.structuredContent.tokens.primary.startsWith('#'));
  ok('kit ships CSS variables', r.structuredContent.css.includes('--wk-primary'));
  ok('kit ships starter components', r.structuredContent.css.includes('.wk-btn') && r.structuredContent.css.includes('.wk-card'));
  ok('kit ships shape rules', r.structuredContent.rules.split('\n').length >= 5);
  checkSchema('get_kit', r.structuredContent, schemas.get_kit);

  const missing = await tool('get_kit', { id: 'no-such-kit' });
  ok('unknown kit → tool error', missing.isError === true);
}

group('kit aliases');
{
  const shadcn = await tool('compose_design', { kit: 'shadcn', blocks: [{ kind: 'text' }] });
  ok('alias "shadcn" resolves', !shadcn.error && shadcn.structuredContent.html.includes('wds'));
  const daisy = await tool('get_kit', { id: 'daisyui' });
  ok('alias "daisyui" resolves', !daisy.isError && daisy.structuredContent.id.startsWith('daisy-'));
  const material = await tool('get_kit', { id: 'material' });
  ok('alias "material" resolves to Material 3', material.structuredContent.id === 'material-3');
  const fluent = await tool('get_kit', { id: 'fluent' });
  ok('alias "fluent" resolves', fluent.structuredContent.id === 'fluent-2');
  const typo = await tool('get_kit', { id: 'materiel' });
  ok('a typo gets suggestions', typo.isError === true && /Did you mean/.test(typo.content[0].text));
}

group('list_blocks');
{
  const r = await tool('list_blocks');
  ok('14 block kinds', r.structuredContent.blocks.length === 14);
  ok('each block documents its fields', r.structuredContent.blocks.every((b) => Array.isArray(b.fields)));
}

group('compose_design');
{
  const r = await tool('compose_design', {
    kit: 'material-3',
    name: 'Probe card',
    blocks: [
      { kind: 'heading', text: 'Ship faster' },
      { kind: 'text', text: 'A probe.' },
      { kind: 'actions', primary: 'Start', secondary: 'Docs' },
      { kind: 'stats' },
    ],
  });
  ok('returns html and css', r.structuredContent.html.includes('wds') && r.structuredContent.css.includes('.wds'));
  ok('applies the kit', r.structuredContent.html.includes('--a:#6750a4'));
  ok('returns a preview URL', r.structuredContent.previewUrl.includes('/preview?d='));
  checkSchema('compose_design', r.structuredContent, schemas.compose_design);

  const preview = await fetch(r.structuredContent.previewUrl);
  const html = await preview.text();
  ok('preview URL renders a page', preview.status === 200 && html.includes('<!doctype html'));
  ok('preview contains the composition', html.includes('Ship faster'));

  const badBlock = await tool('compose_design', { kit: 'material-3', blocks: [{ kind: 'banana' }] });
  ok('unknown block kind → -32602 listing valid kinds',
    badBlock.error?.code === -32602 && badBlock.error.message.includes('heading'));

  const badKit = await tool('compose_design', { kit: 'nope', blocks: [{ kind: 'text' }] });
  ok('unknown kit → -32602', badKit.error?.code === -32602);

  const empty = await tool('compose_design', { kit: 'material-3', blocks: [] });
  ok('empty blocks → -32602', empty.error?.code === -32602);
}

group('compose_page');
{
  const r = await tool('compose_page', {
    kit: 'shadcn',
    title: 'Probe page',
    subtitle: 'Two sections.',
    sections: [
      { title: 'Hero', design: { blocks: [{ kind: 'heading', text: 'Hello' }, { kind: 'actions' }] } },
      { title: 'Proof', design: { blocks: [{ kind: 'quote' }, { kind: 'features' }] } },
    ],
  });
  ok('returns a full document', r.structuredContent.html.startsWith('<!doctype html'));
  ok('both sections are present', r.structuredContent.html.includes('Hero') && r.structuredContent.html.includes('Proof'));
  ok('page carries the kit variables', r.structuredContent.html.includes('--wk-primary'));
  checkSchema('compose_page', r.structuredContent, schemas.compose_page);

  const preview = await fetch(r.structuredContent.previewUrl);
  ok('page preview renders', preview.status === 200 && (await preview.text()).includes('Probe page'));

  const noTitle = await tool('compose_page', { kit: 'shadcn' });
  ok('missing title → -32602', noTitle.error?.code === -32602);
}

group('create_widget');
{
  const r = await tool('create_widget', {
    kit: 'stripe',
    name: 'Usage card',
    blocks: [{ kind: 'heading', text: 'Usage' }, { kind: 'progress', value: 72 }],
  });
  ok('returns a widget source', r.structuredContent.html.length > 40 && r.structuredContent.css.length > 40);
  ok('widget is self-contained', !r.structuredContent.html.includes('undefined'));
  checkSchema('create_widget', r.structuredContent, schemas.create_widget);

  const preview = await fetch(r.structuredContent.previewUrl);
  ok('widget preview renders', preview.status === 200 && (await preview.text()).includes('Usage'));

  const noName = await tool('create_widget', { kit: 'stripe' });
  ok('missing name → -32602', noName.error?.code === -32602);
}

group('Ready pages');
{
  const list = await tool('list_pages');
  ok('lists every ready page', list.structuredContent.pages.length >= 16, String(list.structuredContent.pages.length));

  const page = await tool('get_page', { id: 'saas-launch' });
  ok('page returns a full document', page.structuredContent.html.startsWith('<!doctype html'));
  ok('page carries the kit tokens', page.structuredContent.html.includes('--wk-primary'));
  ok('page embeds widgets as iframes', page.structuredContent.html.includes('/embed?'));
  checkSchema('get_page', page.structuredContent, schemas.get_page);

  const missing = await tool('get_page', { id: 'nope' });
  ok('unknown page → tool error', missing.isError === true);
}

group('get_skill');
{
  const r = await tool('get_skill');
  ok('skill markdown has frontmatter', r.structuredContent.markdown.startsWith('---'));
  ok('skill names the MCP endpoint', r.structuredContent.markdown.includes('/mcp'));
  ok('install path is given', r.structuredContent.installPath.endsWith('SKILL.md'));
}

group('design skills');
{
  const all = await tool('list_design_skills', { limit: 120 });
  ok('lists every skill', all.structuredContent.total === 111, String(all.structuredContent.total));
  checkSchema('list_design_skills', all.structuredContent, schemas.list_design_skills);

  const craft = await tool('list_design_skills', { q: 'contrast' });
  ok('searches by word', craft.structuredContent.total > 0 && craft.structuredContent.total < 111, String(craft.structuredContent.total));

  const systems = await tool('list_design_skills', { category: 'Design systems' });
  ok('filters by category', systems.structuredContent.skills.every((s) => s.category === 'Design systems'));

  const one = await tool('get_design_skill', { id: 'color-system' });
  ok('one skill carries its upstream markdown', one.structuredContent.body.length > 200);
  ok('one skill names its source', /^https:\/\/github\.com\//.test(one.structuredContent.source.url));
  checkSchema('get_design_skill', one.structuredContent, schemas.get_design_skill);

  const missing = await tool('get_design_skill', { id: 'nope' });
  ok('unknown skill is an error', missing.isError === true);
}

group('Resources');
{
  const list = await rpc('resources/list');
  ok('four resources are exposed', list.body.result.resources.length === 4);
  ok('every resource has a mimeType', list.body.result.resources.every((r) => !!r.mimeType));

  const templates = await rpc('resources/templates/list');
  ok('two resource templates', templates.body.result.resourceTemplates.length === 2);

  const index = await rpc('resources/read', { uri: 'wowdgits://index' });
  const indexText = index.body.result.contents[0].text;
  ok('index resource is markdown with widgets', indexText.startsWith('# wowdgits') && indexText.includes('## Widgets'));

  const widget = await rpc('resources/read', { uri: 'wowdgits://widget/glass-pricing' });
  const parsed = JSON.parse(widget.body.result.contents[0].text);
  ok('widget resource is JSON with source', parsed.id === 'glass-pricing' && parsed.html.length > 20);

  const kit = await rpc('resources/read', { uri: 'wowdgits://kit/material-3' });
  ok('kit resource is JSON with tokens', JSON.parse(kit.body.result.contents[0].text).tokens.primary === '#6750a4');

  const missing = await rpc('resources/read', { uri: 'wowdgits://widget/nope' });
  ok('unknown resource → -32602', missing.body.error?.code === -32602);

  const families = await rpc('resources/read', { uri: 'wowdgits://families' });
  ok('families resource parses', JSON.parse(families.body.result.contents[0].text).length === 10);

  const blocks = await rpc('resources/read', { uri: 'wowdgits://blocks' });
  ok('blocks resource parses', JSON.parse(blocks.body.result.contents[0].text).length === 14);
}

group('Prompts');
{
  const list = await rpc('prompts/list');
  ok('three prompts', list.body.result.prompts.length === 3);

  const p = await rpc('prompts/get', { name: 'build-page', arguments: { goal: 'a pricing page' } });
  const text = p.body.result.messages[0].content.text;
  ok('prompt mentions the goal', text.includes('a pricing page'));
  ok('prompt tells the agent the order of calls', text.includes('search_widgets') && text.includes('get_widget'));

  const missing = await rpc('prompts/get', { name: 'build-page', arguments: {} });
  ok('missing prompt argument → -32602', missing.body.error?.code === -32602);

  const unknown = await rpc('prompts/get', { name: 'nope', arguments: {} });
  ok('unknown prompt → -32602', unknown.body.error?.code === -32602);
}

group('Completions');
{
  const r = await rpc('completion/complete', {
    ref: { type: 'ref/resource', uri: 'wowdgits://widget/{id}' },
    argument: { name: 'id', value: 'glass' },
  });
  const values = r.body.result.completion.values;
  ok('completes widget ids by prefix', values.length > 0 && values.every((v) => v.startsWith('glass')));

  const kit = await rpc('completion/complete', {
    ref: { type: 'ref/prompt', name: 'build-page' },
    argument: { name: 'kit', value: 'mat' },
  });
  ok('completes kit ids', kit.body.result.completion.values.includes('material-3'));

  const fam = await rpc('completion/complete', {
    ref: { type: 'ref/prompt', name: 'build-page' },
    argument: { name: 'family', value: '' },
  });
  ok('completes family ids', fam.body.result.completion.values.includes('data'));
}

/* ------------------------------------------------------------------ */

const total = passed + failures.length;
console.log(`\n${failures.length === 0 ? 'PASS' : 'FAIL'} — ${passed}/${total} checks`);
if (failures.length) {
  console.log('\nFailures:');
  for (const f of failures) console.log(`  · ${f}`);
  process.exit(1);
}
