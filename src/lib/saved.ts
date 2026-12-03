export async function loadDesign(id: string): Promise<{ ok: boolean; design?: unknown; error?: string }> {
  try {
    const res = await fetch(`/api/designs/${encodeURIComponent(id)}`);
    const type = res.headers.get('content-type') ?? '';
    if (!type.includes('application/json')) return { ok: false, error: 'This host has no design store.' };
    return await res.json();
  } catch (err) {
    return { ok: false, error: String((err as Error)?.message ?? err) };
  }
}
