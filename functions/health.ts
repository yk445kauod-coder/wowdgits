import { KITS } from '../src/lib/kits.generated';
import { PAGES } from '../src/lib/landing';
import { WIDGETS } from '../src/lib/registry';
import { SERVER_VERSION } from '../src/lib/mcp-spec';

/** One cheap call that proves the worker, the registry and the kit table are all loaded. */
export const onRequest = async (): Promise<Response> =>
  new Response(
    JSON.stringify({
      status: 'ok',
      version: SERVER_VERSION,
      widgets: WIDGETS.length,
      kits: KITS.length,
      pages: PAGES.length,
      designSystems: KITS.filter((k) => k.kind === 'ds').length,
      brands: KITS.filter((k) => k.kind === 'brand').length,
      mcp: '/mcp',
      time: new Date().toISOString(),
    }),
    {
      headers: {
        'content-type': 'application/json; charset=utf-8',
        'cache-control': 'no-store',
        'access-control-allow-origin': '*',
      },
    },
  );
