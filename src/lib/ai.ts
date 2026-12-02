import { TEMPLATES, type Design } from './compose';
import type { EffectId, MotionSpec } from './motion-spec';
import { defaultMotion } from './motion-spec';
import type { PageSpec } from './page-spec';

export type AiMode = 'design' | 'motion' | 'system' | 'widget' | 'page';

export interface AiFile {
  name: string;
  text: string;
}

export interface AiResponse {
  ok: boolean;
  mode?: AiMode;
  provider?: string;
  ms?: number;
  result?: any;
  error?: string;
  offline?: boolean;
}

export interface SystemSpec {
  name: string;
  rationale: string;
  tokens: {
    accent: string;
    bg: string;
    surface: string;
    surfaceAlt: string;
    ink: string;
    muted: string;
    line: string;
    radius: number;
    dark: boolean;
  };
}

export interface WidgetSpec {
  name: string;
  html: string;
  css: string;
  js: string;
}

export async function aiGenerate(
  mode: AiMode,
  prompt: string,
  files: AiFile[] = [],
  theme?: string,
): Promise<AiResponse> {
  try {
    const res = await fetch('/api/ai', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ mode, prompt, files, theme }),
    });
    const type = res.headers.get('content-type') ?? '';
    if (!type.includes('application/json')) {
      return { ok: false, error: 'The AI backend is not reachable from this host.', offline: true };
    }
    return (await res.json()) as AiResponse;
  } catch (err: any) {
    return { ok: false, error: String(err?.message ?? err), offline: true };
  }
}

export async function saveDesign(payload: {
  kind: AiMode;
  title: string;
  spec: unknown;
  theme?: string;
  prompt?: string;
  provider?: string;
}): Promise<{ ok: boolean; id?: string; url?: string; embed?: string; error?: string }> {
  try {
    const res = await fetch('/api/designs', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const type = res.headers.get('content-type') ?? '';
    if (!type.includes('application/json')) return { ok: false, error: 'Saving needs the Cloudflare backend.' };
    return await res.json();
  } catch (err: any) {
    return { ok: false, error: String(err?.message ?? err) };
  }
}

export async function loadDesign(id: string): Promise<{ ok: boolean; design?: any; error?: string }> {
  try {
    const res = await fetch(`/api/designs/${encodeURIComponent(id)}`);
    const type = res.headers.get('content-type') ?? '';
    if (!type.includes('application/json')) return { ok: false, error: 'This host has no design store.' };
    return await res.json();
  } catch (err: any) {
    return { ok: false, error: String(err?.message ?? err) };
  }
}

const has = (text: string, words: string[]) => words.some((w) => text.includes(w));

export function offlineDesign(prompt: string, theme?: string): Design {
  const p = prompt.toLowerCase();
  const template =
    (has(p, ['pricing', 'plan', 'subscription', 'سعر', 'اشتراك']) && TEMPLATES.find((t) => t.id === 'pricing')) ||
    (has(p, ['sign', 'login', 'register', 'account', 'تسجيل']) && TEMPLATES.find((t) => t.id === 'signup')) ||
    (has(p, ['profile', 'team', 'member', 'بروفايل']) && TEMPLATES.find((t) => t.id === 'profile')) ||
    (has(p, ['metric', 'dashboard', 'analytics', 'stats', 'احصائ']) && TEMPLATES.find((t) => t.id === 'metric')) ||
    (has(p, ['quote', 'testimonial', 'review', 'رأي']) && TEMPLATES.find((t) => t.id === 'testimonial')) ||
    (has(p, ['video', 'media', 'podcast', 'episode']) && TEMPLATES.find((t) => t.id === 'media')) ||
    (has(p, ['cta', 'waitlist', 'launch']) && TEMPLATES.find((t) => t.id === 'cta')) ||
    TEMPLATES.find((t) => t.id === 'hero') ||
    TEMPLATES[0];
  const design = template.make();
  const dark = has(p, ['dark', 'noir', 'black', 'ليلي', 'غامق']);
  const warm = has(p, ['warm', 'editorial', 'paper', 'ivory', 'دافي']);
  const blue = has(p, ['fintech', 'bank', 'saas', 'cloud', 'tech', 'تقني']);
  const purple = has(p, ['ai', 'creative', 'music', 'game', 'neon']);
  const chosen = theme || (warm ? 'ivory' : blue ? 'cobalt' : purple ? 'arcade' : dark ? 'noir' : 'noir');
  return {
    ...design,
    name: prompt.trim().slice(0, 60) || design.name,
    theme: chosen,
  };
}

export function offlineMotion(prompt: string): MotionSpec {
  const p = prompt.toLowerCase();
  const map: [string[], EffectId][] = [
    [['type', 'typing', 'كلمة'], 'typewriter'],
    [['marquee', 'scroll', 'شريط'], 'marquee'],
    [['float', 'drift', 'طفو'], 'float'],
    [['glow', 'neon', 'توهج'], 'glow'],
    [['count', 'number', 'رقم'], 'count'],
    [['blur', 'focus'], 'blur'],
    [['split', 'letter', 'حرف'], 'split'],
    [['stagger', 'word'], 'stagger'],
    [['pop', 'bounce', 'spring'], 'pop'],
    [['slide', 'side'], 'slide'],
    [['rotate', 'tilt'], 'rotate'],
  ];
  const found = map.find(([words]) => has(p, words))?.[1] ?? 'fade-up';
  const base = defaultMotion();
  return {
    ...base,
    effect: found,
    text: prompt.trim().slice(0, 80) || base.text,
    accent: has(p, ['purple', 'violet']) ? '#a78bfa' : has(p, ['blue']) ? '#60a5fa' : has(p, ['orange', 'warm']) ? '#fb923c' : base.accent,
  };
}

export function offlineSystem(prompt: string): SystemSpec {
  const p = prompt.toLowerCase();
  const dark = !has(p, ['light', 'paper', 'ivory', 'فاتح']);
  const accent = has(p, ['green', 'lime', 'أخضر'])
    ? '#8bff4a'
    : has(p, ['blue', 'fintech'])
      ? '#5b8cff'
      : has(p, ['orange', 'warm', 'terracotta'])
        ? '#c2410c'
        : has(p, ['purple', 'ai', 'violet'])
          ? '#a78bfa'
          : '#d8ff4a';
  return {
    name: prompt.trim().slice(0, 40) || 'Custom brand',
    rationale: 'Offline token set derived from your brief. Connect the AI backend for a tailored palette.',
    tokens: {
      accent,
      bg: dark ? '#0a0a0b' : '#f6f1e7',
      surface: dark ? '#111114' : '#fffdf7',
      surfaceAlt: dark ? '#17171b' : '#f1e9da',
      ink: dark ? '#ece9dd' : '#1d1a15',
      muted: dark ? '#9a978c' : '#6f6a5e',
      line: dark ? 'rgba(236,233,221,.14)' : 'rgba(29,26,21,.14)',
      radius: has(p, ['sharp', 'square']) ? 4 : 14,
      dark,
    },
  };
}

export function offlinePage(prompt: string, theme?: string): PageSpec {
  const p = prompt.toLowerCase();
  const names = ['hero', 'metric', 'testimonial', 'cta'];
  const sections = names
    .map((id) => TEMPLATES.find((t) => t.id === id)?.make())
    .filter(Boolean) as Design[];
  const chosen = theme || (has(p, ['light', 'paper', 'ivory']) ? 'ivory' : 'noir');
  return {
    name: prompt.trim().slice(0, 60) || 'AI page',
    theme: chosen,
    sections: sections.map((s) => ({ ...s, theme: chosen, width: 980 })),
  };
}
