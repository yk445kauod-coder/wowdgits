const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

export async function onRequestGet({ params, env }: any) {
  const id = String(params?.id ?? '');
  if (!/^[a-z0-9]{6,16}$/.test(id)) return json({ ok: false, error: 'Bad id' }, 400);

  try {
    const row = await env.DB.prepare(
      'SELECT id, kind, title, spec, theme, prompt, provider, created_at, views FROM designs WHERE id = ? AND public = 1',
    )
      .bind(id)
      .first();
    if (!row) return json({ ok: false, error: 'Not found' }, 404);

    await env.DB.prepare('UPDATE designs SET views = views + 1 WHERE id = ?').bind(id).run();

    let spec: unknown = null;
    try {
      spec = JSON.parse(row.spec);
    } catch {
      return json({ ok: false, error: 'Corrupt spec' }, 500);
    }

    return json({
      ok: true,
      design: {
        id: row.id,
        kind: row.kind,
        title: row.title,
        theme: row.theme,
        prompt: row.prompt,
        provider: row.provider,
        created_at: row.created_at,
        views: row.views,
        spec,
      },
    });
  } catch (err: any) {
    return json({ ok: false, error: String(err?.message ?? err) }, 500);
  }
}
