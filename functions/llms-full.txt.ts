import { fullText } from '../src/lib/markdown';

export const onRequest = async (): Promise<Response> =>
  new Response(fullText(), {
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'public, max-age=3600',
      'access-control-allow-origin': '*',
    },
  });
