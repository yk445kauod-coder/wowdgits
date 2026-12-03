import { llmsTxt } from '../src/lib/agent-docs';

export const onRequest = async (): Promise<Response> =>
  new Response(llmsTxt(), {
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'public, max-age=3600',
      'access-control-allow-origin': '*',
    },
  });
