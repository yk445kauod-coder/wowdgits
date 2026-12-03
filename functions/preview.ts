import { InvalidParams, decodePayload, renderPayload } from './_lib/mcp-core';

const MAX = 24_000;

export const onRequest = async ({ request }: { request: Request }): Promise<Response> => {
  const d = new URL(request.url).searchParams.get('d');
  if (!d) {
    return new Response('Missing ?d= payload. Preview links are produced by the wowdgits MCP tools.', {
      status: 400,
      headers: { 'content-type': 'text/plain; charset=utf-8' },
    });
  }
  if (d.length > MAX) {
    return new Response('That composition is too large for a preview link. Reduce the copy or the number of blocks.', {
      status: 413,
      headers: { 'content-type': 'text/plain; charset=utf-8' },
    });
  }
  try {
    const html = renderPayload(decodePayload(d));
    return new Response(html, {
      headers: {
        'content-type': 'text/html; charset=utf-8',
        'cache-control': 'public, max-age=3600',
        'x-robots-tag': 'noindex',
      },
    });
  } catch (err) {
    const message = err instanceof InvalidParams ? err.message : `Could not render: ${(err as Error).message}`;
    return new Response(message, { status: 400, headers: { 'content-type': 'text/plain; charset=utf-8' } });
  }
};
