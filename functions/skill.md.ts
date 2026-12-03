import { skillMarkdown } from '../src/lib/agent-docs';

export const onRequest = async (): Promise<Response> =>
  new Response(skillMarkdown(), {
    headers: {
      'content-type': 'text/markdown; charset=utf-8',
      'cache-control': 'public, max-age=3600',
      'access-control-allow-origin': '*',
    },
  });
