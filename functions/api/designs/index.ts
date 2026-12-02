const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

const ID_ALPHABET = 'abcdefghijkmnopqrstuvwxyz23456789';
const newId = () => {
  const bytes = crypto.getRandomValues(new Uint8Array(9));
  return Array.from(bytes, (b) => ID_ALPHABET[b % ID_ALPHABET.length]).join('');
};

export async function onRequestPost({ request, env }: any) {
  let body: any;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: 'Invalid JSON body' }, 400);
  }

  const kind = ['design', 'motion', 'system', 'widget', 'page'].includes(body?.kind) ? body.kind : null;
  const title = typeof body?.title === 'string' ? body.title.trim().slice(0, 80) : '';
  if (!kind) return json({ ok: false, error: 'Unknown kind' }, 400);
  if (!body?.spec || typeof body.spec !== 'object') return json({ ok: false, error: 'Missing spec' }, 400);

  const spec = JSON.stringify(body.spec);
  if (spec.length > 200_000) return json({ ok: false, error: 'Spec is too large' }, 413);

  const id = newId();
  const now = Date.now();
  try {
    await env.DB.prepare(
      `INSERT INTO designs (id, kind, title, spec, theme, prompt, provider, created_at, views, public)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, 1)`,
    )
      .bind(
        id,
        kind,
        title || 'Untitled',
        spec,
        typeof body?.theme === 'string' ? body.theme.slice(0, 40) : null,
        typeof body?.prompt === 'string' ? body.prompt.slice(0, 500) : null,
        typeof body?.provider === 'string' ? body.provider.slice(0, 40) : null,
        now,
      )
      .run();
  } catch (err: any) {
    return json({ ok: false, error: 'Could not save: ' + String(err?.message ?? err) }, 500);
  }

  return json({ ok: true, id, kind, url: `/#/d/${id}`, embed: `/embed.html?d=${id}` });
}

export async function onRequestGet({ env, request }: any) {
  const url = new URL(request.url);
  const limit = Math.min(48, Math.max(1, Number(url.searchParams.get('limit') ?? 24)));
  try {
    const rows = await env.DB.prepare(
      'SELECT id, kind, title, theme, provider, created_at, views FROM designs WHERE public = 1 ORDER BY created_at DESC LIMIT ?',
    )
      .bind(limit)
      .all();
    return json({ ok: true, designs: rows.results ?? [] });
  } catch (err: any) {
    return json({ ok: true, designs: [], warning: String(err?.message ?? err) });
  }
}
