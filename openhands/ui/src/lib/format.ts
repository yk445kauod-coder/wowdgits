export const ago = (iso?: string | null): string => {
  if (!iso) return '—';
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return '—';
  const seconds = Math.max(0, Math.round((Date.now() - then) / 1000));
  if (seconds < 60) return `${seconds}s`;
  if (seconds < 3600) return `${Math.round(seconds / 60)}m`;
  if (seconds < 86400) return `${Math.round(seconds / 3600)}h`;
  return `${Math.round(seconds / 86400)}d`;
};

export const oneLine = (value: string, max = 40): string => {
  const flat = value.replace(/\s+/g, ' ').trim();
  return flat.length > max ? `${flat.slice(0, max - 1)}…` : flat;
};

export const shortPath = (path?: string | null): string => (path ? path.split('/').slice(-2).join('/') : '');

export const pretty = (value: unknown): string => {
  try {
    return typeof value === 'string' ? value : JSON.stringify(value, null, 2);
  } catch {
    return String(value);
  }
};

export const textOf = (content: unknown): string => {
  if (typeof content === 'string') return content;
  if (!Array.isArray(content)) return '';
  return content
    .map((part) => {
      if (typeof part === 'string') return part;
      const record = part as Record<string, unknown>;
      return String(record.text ?? record.thinking ?? record.content ?? '');
    })
    .join('')
    .trim();
};

export const clock = (iso?: string | null): string => {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
};

// deepseek-flash and friends sometimes emit the tool call itself as text. the
// marker is written with fullwidth pipes (U+FF5C), which is why it renders as
// "DSML" noise: normalise it, then drop the block
export const tidy = (value: string): { text: string; stripped: boolean } => {
  const normalized = value.replace(/\uFF5C/g, '|');
  const text = normalized
    .replace(/<\|DSML\|[^>]*>[\s\S]*?(?=<\|DSML\||$)/gi, '')
    .replace(/<\/?DSML\|[^>]*>/gi, '')
    .replace(/<parameter=[^>]*>[\s\S]*?(<\/parameter>|$)/gi, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return { text, stripped: text !== normalized.trim() };
};
