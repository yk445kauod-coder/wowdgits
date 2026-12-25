export const clock = (iso?: string): string => {
  if (!iso) return '';
  const d = new Date(iso);
  return isNaN(+d) ? '' : d.toLocaleTimeString([], { hour12: false });
};

export const ago = (iso?: string | null): string => {
  if (!iso) return '';
  const s = (Date.now() - +new Date(iso)) / 1000;
  if (s < 60) return `${Math.max(1, Math.round(s))}s`;
  if (s < 3600) return `${Math.round(s / 60)}m`;
  if (s < 86400) return `${Math.round(s / 3600)}h`;
  return `${Math.round(s / 86400)}d`;
};

export const shortPath = (p?: string | null): string => (p ? p.split('/').slice(-2).join('/') : '');

export const oneLine = (s: string, max = 120): string => {
  const flat = s.replace(/\s+/g, ' ').trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
};

export const pretty = (v: unknown): string => {
  try { return typeof v === 'string' ? v : JSON.stringify(v, null, 2); } catch { return String(v); }
};

export const textOf = (content: unknown): string => {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  return content
    .map((p) => {
      if (typeof p === 'string') return p;
      const rec = p as Record<string, unknown>;
      return String(rec.text ?? rec.thinking ?? rec.content ?? '');
    })
    .join('')
    .trim();
};
