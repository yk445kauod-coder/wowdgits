import {
  InvalidParams,
  callTool,
  complete,
  getPrompt,
  listPrompts,
  listResources,
  readResource,
} from './_lib/mcp-core';
import {
  LATEST_PROTOCOL,
  PROMPTS,
  RESOURCE_TEMPLATES,
  RESOURCES,
  SERVER_NAME,
  SERVER_VERSION,
  SUPPORTED_PROTOCOLS,
  TOOLS,
} from '../src/lib/mcp-spec';
import { KITS } from '../src/lib/kits.generated';
import { WIDGETS } from '../src/lib/registry';

type Json = Record<string, unknown>;

const CORS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, GET, DELETE, OPTIONS',
  'Access-Control-Allow-Headers':
    'content-type, accept, authorization, mcp-session-id, mcp-protocol-version, last-event-id',
  'Access-Control-Expose-Headers': 'mcp-session-id, mcp-protocol-version',
  'Access-Control-Max-Age': '86400',
};

const BASE_HEADERS = {
  ...CORS,
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
};

const INSTRUCTIONS = `wowdgits is a library of ${WIDGETS.length} live web widgets and ${KITS.length} design kits, served to agents over MCP.

Start with search_widgets for any UI request — cards, pricing, heroes, charts, toasts, nav, forms, tables, loaders. Fetch the match with get_widget and use its HTML/CSS/JS as-is. When you need a design system's look, get_kit returns tokens, CSS variables and the shape rules (radius, border weight, type scale, tracking) that make it read as that system.

When nothing in the library fits, call list_blocks, then compose_design for one component or compose_page for a whole page, or create_widget to design something new. Every compose result carries a preview URL you can open or hand to the user.

Rules: keep the class names, style with the kit's --wk-* variables, and never invent colours outside the kit. Tell the user which widget and which kit you used, with the page URL.`;

const wantsSse = (accept: string | null) => !!accept && accept.includes('text/event-stream');

function respond(body: unknown, init: { status?: number; session?: string | null; sse?: boolean } = {}) {
  const headers: Record<string, string> = { ...BASE_HEADERS };
  if (init.session) headers['mcp-session-id'] = init.session;
  if (init.sse) {
    return new Response(`event: message\ndata: ${JSON.stringify(body)}\n\n`, {
      status: init.status ?? 200,
      headers: { ...headers, 'content-type': 'text/event-stream', 'cache-control': 'no-store', connection: 'keep-alive' },
    });
  }
  return new Response(JSON.stringify(body), {
    status: init.status ?? 200,
    headers: { ...headers, 'content-type': 'application/json; charset=utf-8' },
  });
}

const ok = (id: unknown, result: unknown, init: { session?: string | null; sse?: boolean } = {}) =>
  respond({ jsonrpc: '2.0', id: id ?? null, result }, init);

const fail = (
  id: unknown,
  code: number,
  message: string,
  data?: unknown,
  init: { status?: number; sse?: boolean } = {},
) =>
  respond({ jsonrpc: '2.0', id: id ?? null, error: { code, message, ...(data === undefined ? {} : { data }) } }, init);

const toolDescriptors = () =>
  TOOLS.map((t) => ({
    name: t.name,
    title: t.title,
    description: t.description,
    inputSchema: t.inputSchema,
    ...(t.outputSchema ? { outputSchema: t.outputSchema } : {}),
    annotations: t.annotations,
  }));

export const onRequest = async (context: { request: Request }): Promise<Response> => {
  const { request } = context;
  const accept = request.headers.get('accept');

  if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });

  // Protocol pinning: a client that pins a version we do not speak should hear it here, not later.
  const pinned = request.headers.get('mcp-protocol-version');
  if (pinned && !SUPPORTED_PROTOCOLS.includes(pinned)) {
    return fail(null, -32600, `Unsupported MCP-Protocol-Version "${pinned}". Supported: ${SUPPORTED_PROTOCOLS.join(', ')}.`, undefined, {
      status: 400,
    });
  }

  if (request.method === 'DELETE') {
    return new Response(null, { status: 204, headers: CORS });
  }

  if (request.method === 'GET') {
    if (wantsSse(accept)) {
      return new Response(
        JSON.stringify({
          jsonrpc: '2.0',
          error: { code: -32000, message: 'This server is stateless and offers no server-initiated stream. Use POST.' },
        }),
        { status: 405, headers: { ...BASE_HEADERS, 'content-type': 'application/json', allow: 'POST, DELETE, OPTIONS' } },
      );
    }
    return respond(
      {
        name: SERVER_NAME,
        version: SERVER_VERSION,
        title: 'wowdgits',
        description: `${WIDGETS.length} live web widgets and ${KITS.length} design kits for agents.`,
        transport: 'streamable-http',
        stateless: true,
        protocolVersions: SUPPORTED_PROTOCOLS,
        latestProtocol: LATEST_PROTOCOL,
        tools: TOOLS.map((t) => t.name),
        resources: RESOURCES.map((r) => r.uri),
        prompts: PROMPTS.map((p) => p.name),
        widgets: WIDGETS.length,
        kits: KITS.length,
        skill: '/skill.md',
        index: '/llms.txt',
      },
    );
  }

  if (request.method !== 'POST') {
    return new Response('Method not allowed', { status: 405, headers: { ...CORS, allow: 'POST, GET, DELETE, OPTIONS' } });
  }

  const raw = await request.text();
  if (raw.length > 64_000) {
    return fail(null, -32600, 'Request body too large: 64 KB is the limit.', undefined, { status: 413 });
  }
  if (!raw.trim()) {
    return fail(null, -32700, 'Parse error: empty body.');
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return fail(null, -32700, 'Parse error: the body is not JSON.');
  }

  if (Array.isArray(body)) {
    return fail(null, -32600, 'Batch requests are not supported by MCP. Send one JSON-RPC message per request.');
  }
  if (!body || typeof body !== 'object') {
    return fail(null, -32600, 'Invalid Request: expected a JSON-RPC object.');
  }

  const origin = new URL(request.url).origin;
  const msg = body as Json;
  const id = msg.id;
  const method = typeof msg.method === 'string' ? msg.method : '';
  const params = (msg.params && typeof msg.params === 'object' ? msg.params : {}) as Json;
  const sse = wantsSse(accept);
  const session = request.headers.get('mcp-session-id');

  if (msg.jsonrpc !== '2.0' || !method) {
    return fail(id, -32600, 'Invalid Request: jsonrpc must be "2.0" and method must be a string.', undefined, { sse });
  }

  if (method.startsWith('notifications/')) {
    return new Response(null, { status: 202, headers: { ...BASE_HEADERS, ...(session ? { 'mcp-session-id': session } : {}) } });
  }

  try {
    switch (method) {
      case 'initialize': {
        const requested = typeof params.protocolVersion === 'string' ? params.protocolVersion : LATEST_PROTOCOL;
        const protocolVersion = SUPPORTED_PROTOCOLS.includes(requested) ? requested : LATEST_PROTOCOL;
        const newSession = crypto.randomUUID();
        return ok(
          id,
          {
            protocolVersion,
            capabilities: {
              tools: { listChanged: false },
              resources: { subscribe: false, listChanged: false },
              prompts: { listChanged: false },
              completions: {},
              logging: {},
            },
            serverInfo: {
              name: SERVER_NAME,
              title: 'wowdgits',
              version: SERVER_VERSION,
              websiteUrl: 'https://wowdgits.pages.dev',
            },
            instructions: INSTRUCTIONS,
          },
          { session: newSession, sse },
        );
      }

      case 'ping':
        return ok(id, {}, { sse });

      case 'tools/list':
        return ok(id, { tools: toolDescriptors() }, { sse });

      case 'tools/call': {
        const name = typeof params.name === 'string' ? params.name : '';
        if (!TOOLS.some((t) => t.name === name)) {
          return fail(id, -32602, `Unknown tool "${name}". Call tools/list.`, undefined, { sse });
        }
        if (params.arguments !== undefined && (typeof params.arguments !== 'object' || params.arguments === null || Array.isArray(params.arguments))) {
          return fail(id, -32602, 'arguments must be an object.', undefined, { sse });
        }
        try {
          const result = await callTool(name, params.arguments, origin);
          return ok(id, result, { sse });
        } catch (err) {
          if (err instanceof InvalidParams) {
            return fail(id, -32602, err.message, { tool: name }, { sse });
          }
          return ok(
            id,
            { content: [{ type: 'text', text: `${name} failed: ${(err as Error).message}` }], isError: true },
            { sse },
          );
        }
      }

      case 'resources/list':
        return ok(id, listResources(), { sse });

      case 'resources/templates/list':
        return ok(id, { resourceTemplates: RESOURCE_TEMPLATES }, { sse });

      case 'resources/read': {
        const uri = typeof params.uri === 'string' ? params.uri : '';
        if (!uri) return fail(id, -32602, 'resources/read needs a uri.', undefined, { sse });
        return ok(id, readResource(uri, origin), { sse });
      }

      case 'prompts/list':
        return ok(id, listPrompts(), { sse });

      case 'prompts/get': {
        const name = typeof params.name === 'string' ? params.name : '';
        const args = (params.arguments && typeof params.arguments === 'object' ? params.arguments : {}) as Record<string, unknown>;
        return ok(id, getPrompt(name, args), { sse });
      }

      case 'completion/complete': {
        const ref = (params.ref && typeof params.ref === 'object' ? params.ref : {}) as Record<string, unknown>;
        const argument = (params.argument && typeof params.argument === 'object' ? params.argument : {}) as Record<string, unknown>;
        return ok(id, complete(ref, argument), { sse });
      }

      case 'logging/setLevel':
        return ok(id, {}, { sse });

      case 'resources/subscribe':
      case 'resources/unsubscribe':
        return fail(id, -32601, 'Subscriptions are not offered; this server is stateless.', undefined, { sse });

      default:
        return fail(id, -32601, `Method not found: ${method}`, { supported: ['initialize', 'ping', 'tools/list', 'tools/call', 'resources/list', 'resources/templates/list', 'resources/read', 'prompts/list', 'prompts/get', 'completion/complete', 'logging/setLevel'] }, { sse });
    }
  } catch (err) {
    if (err instanceof InvalidParams) return fail(id, -32602, err.message, undefined, { sse });
    return fail(id, -32603, `Internal error: ${(err as Error).message}`, undefined, { sse });
  }
};
