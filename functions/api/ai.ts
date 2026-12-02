import { generate } from '../_lib/ai';
import type { Env, Mode } from '../_lib/types';

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

const MODES: Mode[] = ['design', 'motion', 'system', 'widget', 'page'];
const LIMIT_PER_HOUR = 40;

export async function onRequestPost({ request, env }: any) {
  let body: any;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: 'Invalid JSON body' }, 400);
  }

  const mode = MODES.includes(body?.mode) ? (body.mode as Mode) : null;
  const prompt = typeof body?.prompt === 'string' ? body.prompt.trim() : '';
  if (!mode) return json({ ok: false, error: 'Unknown mode' }, 400);
  if (prompt.length < 4) return json({ ok: false, error: 'Prompt is too short' }, 400);
  if (prompt.length > 4000) return json({ ok: false, error: 'Prompt is too long' }, 400);

  const files = Array.isArray(body?.files)
    ? body.files
        .filter((f: any) => f && typeof f.name === 'string' && typeof f.text === 'string')
        .slice(0, 3)
        .map((f: any) => ({ name: f.name.slice(0, 80), text: f.text.slice(0, 3000) }))
    : [];

  const ip = request.headers.get('cf-connecting-ip') ?? 'local';
  const now = Date.now();

  try {
    const recent = await env.DB.prepare(
      'SELECT COUNT(*) AS n FROM generations WHERE ip = ? AND created_at > ?',
    )
      .bind(ip, now - 3600_000)
      .first();
    if (recent && Number(recent.n) >= LIMIT_PER_HOUR) {
      return json({ ok: false, error: 'Rate limit: 40 generations per hour. Try again shortly.' }, 429);
    }
  } catch {
    // D1 unavailable: fail open, generation still works
  }

  try {
    const out = await generate(env, mode, prompt, files, typeof body?.theme === 'string' ? body.theme : undefined);
    try {
      await env.DB.prepare(
        'INSERT INTO generations (id, mode, prompt, provider, ok, ms, created_at, ip) VALUES (?, ?, ?, ?, 1, ?, ?, ?)',
      )
        .bind(crypto.randomUUID(), mode, prompt.slice(0, 500), out.provider, out.ms, now, ip)
        .run();
    } catch {
      // logging is best effort
    }
    return json({ ok: true, mode, provider: out.provider, ms: out.ms, result: out.result });
  } catch (err: any) {
    try {
      await env.DB.prepare(
        'INSERT INTO generations (id, mode, prompt, provider, ok, ms, created_at, ip) VALUES (?, ?, ?, ?, 0, ?, ?, ?)',
      )
        .bind(crypto.randomUUID(), mode, prompt.slice(0, 500), 'none', 0, now, ip)
        .run();
    } catch {
      // ignore
    }
    return json({ ok: false, error: String(err?.message ?? err) }, 502);
  }
}

export async function onRequestGet({ env }: any) {
  return json({
    ok: true,
    providers: {
      gemini: Boolean(env.GEMINI_API_KEY || env.GEMINI_API_KEY_ALT),
      pollinations: Boolean(env.POLLINATIONS_API_KEY),
      openrouter: Boolean(env.OPENROUTER_API_KEY || env.OPENROTER_API_KEY),
    },
  });
}
