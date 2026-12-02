import type { Block, Design, Env, Mode, Motion, PageSpec, SystemSpec, WidgetSpec } from './types';

const THEMES = ['noir', 'ivory', 'cobalt', 'terracotta', 'mono', 'arcade', 'sand', 'glacier'];
const KINDS = [
  'heading',
  'text',
  'actions',
  'badge',
  'avatars',
  'input',
  'toggle',
  'divider',
  'stats',
  'progress',
  'image',
  'tags',
  'features',
  'quote',
];
const EFFECTS = [
  'fade-up',
  'pop',
  'split',
  'blur',
  'slide',
  'rotate',
  'stagger',
  'typewriter',
  'float',
  'marquee',
  'glow',
  'count',
];
const EASES = ['power2.out', 'power3.out', 'expo.out', 'back.out(1.7)', 'elastic.out(1,0.5)', 'none'];

const SCHEMA = `{
  "design": {
    "name": "short title",
    "theme": "noir|ivory|cobalt|terracotta|mono|arcade|sand|glacier",
    "layout": "card|panel|bare",
    "direction": "column|row",
    "align": "start|center",
    "gap": 0-40,
    "padding": 0-56,
    "width": 280-760,
    "height": 240-820,
    "blocks": [
      {"kind":"heading","text":"..."},
      {"kind":"text","text":"..."},
      {"kind":"actions","primary":"...","secondary":"..."},
      {"kind":"badge","text":"..."},
      {"kind":"avatars","items":"Layla Hassan,Mona Adel","value":12},
      {"kind":"input","label":"Work email","text":"you@company.com"},
      {"kind":"toggle","label":"Weekly digest","on":true},
      {"kind":"divider"},
      {"kind":"stats","items":"12.8k|Visitors,3.8%|Conversion,$8.6k|Revenue"},
      {"kind":"progress","label":"Storage","value":68},
      {"kind":"image","seed":"wowdges"},
      {"kind":"tags","items":"Design,Motion"},
      {"kind":"features","items":"One,Two,Three"},
      {"kind":"quote","text":"...","label":"Name, Company"}
    ]
  },
  "motion": {
    "effect": "fade-up|pop|split|blur|slide|rotate|stagger|typewriter|float|marquee|glow|count",
    "text": "headline",
    "sub": "sub-line",
    "accent": "#d8ff4a",
    "duration": 0.2-3,
    "delay": 0-2,
    "stagger": 0-0.2,
    "ease": "power2.out|power3.out|expo.out|back.out(1.7)|elastic.out(1,0.5)|none",
    "loop": false,
    "size": 24-72
  },
  "system": {
    "name": "brand name",
    "rationale": "one sentence",
    "tokens": {
      "accent": "#hex", "bg": "#hex", "surface": "#hex", "surfaceAlt": "#hex",
      "ink": "#hex", "muted": "#hex", "line": "rgba(...)", "radius": 0-24, "dark": true
    }
  },
  "widget": { "name": "title", "html": "<div>...</div>", "css": "...", "js": "..." },
  "page": { "name": "title", "theme": "noir", "sections": [ design, design ] }
}`;

const RULES = `Rules:
- Output ONE JSON object and nothing else. No markdown fences, no prose.
- Write real, specific copy for the brief. Never lorem ipsum, never "Your headline here".
- 3 to 9 blocks per design (max 9). Order them like a real interface.
- Use "stats" with exactly three "value|label" pairs. Use "features" for benefits.
- Keep text short enough to fit a 520px card: headings <= 60 chars, paragraphs <= 180 chars.
- Pick the theme that matches the brief (dark/light, industry, mood). Use the requested theme when given.
- For "page", return 2 to 4 sections that together read as a landing page.`;

function systemPrompt(mode: Mode): string {
  const map: Record<Mode, string> = {
    design: 'Return a "design" object.',
    motion: 'Return a "motion" object.',
    system: 'Return a "system" object.',
    widget: 'Return a "widget" object.',
    page: 'Return a "page" object.',
  };
  return `You are the wowdges design agent. You turn a brief into a production-ready UI artefact for the wowdges library.

The component renderer supports exactly these blocks: ${KINDS.join(', ')}.
The motion renderer supports exactly these effects: ${EFFECTS.join(', ')} and these easings: ${EASES.join(', ')}.

${map[mode]}

JSON contract:
${SCHEMA}

${RULES}`;
}

function userPrompt(mode: Mode, prompt: string, files: { name: string; text: string }[], theme?: string): string {
  let out = `Brief:\n${prompt.slice(0, 4000)}`;
  if (theme && THEMES.includes(theme)) out += `\n\nRequired theme: ${theme}`;
  if (files.length) {
    out += '\n\nSource material:';
    for (const f of files.slice(0, 3)) {
      out += `\n--- ${f.name} ---\n${f.text.slice(0, 3000)}`;
    }
  }
  out += `\n\nReturn the ${mode} JSON now.`;
  return out;
}

async function callGemini(key: string, system: string, user: string, maxTokens = 4096): Promise<string> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(key)}`,
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{ role: 'user', parts: [{ text: user }] }],
        generationConfig: {
          temperature: 0.85,
          maxOutputTokens: maxTokens,
          responseMimeType: 'application/json',
        },
      }),
    },
  );
  if (!res.ok) throw new Error('gemini ' + res.status);
  const data: any = await res.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p: any) => p.text).join('') ?? '';
  if (!text) throw new Error('gemini empty');
  return text;
}

async function callPollinations(key: string, system: string, user: string): Promise<string> {
  const res = await fetch('https://text.pollinations.ai/openai', {
    method: 'POST',
    headers: { 'content-type': 'application/json', authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: 'openai',
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
      response_format: { type: 'json_object' },
      max_tokens: 3000,
    }),
  });
  if (!res.ok) throw new Error('pollinations ' + res.status);
  const data: any = await res.json();
  const text = data?.choices?.[0]?.message?.content ?? '';
  if (!text) throw new Error('pollinations empty');
  return text;
}

let cachedModel: string | null = null;

async function callOpenRouter(key: string, system: string, user: string): Promise<string> {
  if (!cachedModel) {
    const listRes = await fetch('https://openrouter.ai/api/v1/models', {
      headers: { authorization: `Bearer ${key}` },
    });
    const list: any = await listRes.json();
    const ids: string[] = (list?.data ?? []).map((m: any) => m.id);
    cachedModel =
      ids.find((id) => id.endsWith(':free') && /instruct|chat|flash|llama/i.test(id)) ??
      ids.find((id) => id.endsWith(':free')) ??
      null;
    if (!cachedModel) throw new Error('openrouter no free model');
  }
  const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      authorization: `Bearer ${key}`,
      'HTTP-Referer': 'https://wowdges.pages.dev',
      'X-Title': 'wowdges',
    },
    body: JSON.stringify({
      model: cachedModel,
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
      response_format: { type: 'json_object' },
      max_tokens: 3000,
    }),
  });
  if (!res.ok) throw new Error('openrouter ' + res.status);
  const data: any = await res.json();
  const text = data?.choices?.[0]?.message?.content ?? '';
  if (!text) throw new Error('openrouter empty');
  return text;
}

function extractJson(raw: string): any {
  let text = raw.trim();
  text = text.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start < 0 || end <= start) throw new Error('no json');
  const slice = text.slice(start, end + 1);
  try {
    return JSON.parse(slice);
  } catch {
    return JSON.parse(slice.replace(/,\s*([}\]])/g, '$1'));
  }
}

const str = (v: unknown, max: number, fallback = ''): string =>
  typeof v === 'string' ? v.slice(0, max) : fallback;

const num = (v: unknown, min: number, max: number, fallback: number): number => {
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

const pick = <T extends string>(v: unknown, allowed: readonly T[], fallback: T): T =>
  allowed.includes(v as T) ? (v as T) : fallback;

const hex = (v: unknown, fallback: string): string =>
  typeof v === 'string' && /^#[0-9a-f]{3,8}$/i.test(v.trim()) ? v.trim() : fallback;

function coerceBlock(raw: any): Block | null {
  if (!raw || typeof raw !== 'object') return null;
  const kind = pick(raw.kind, KINDS, null as any);
  if (!kind) return null;
  const b: Block = { kind };
  if ('text' in raw) b.text = str(raw.text, 600);
  if ('label' in raw) b.label = str(raw.label, 120);
  if ('primary' in raw) b.primary = str(raw.primary, 60);
  if ('secondary' in raw) b.secondary = str(raw.secondary, 60);
  if ('items' in raw) b.items = str(raw.items, 400);
  if ('seed' in raw) b.seed = str(raw.seed, 60);
  if ('value' in raw) b.value = num(raw.value, 0, 100, 50);
  if ('on' in raw) b.on = Boolean(raw.on);
  if (kind === 'stats' && !b.items) b.items = '12.8k|Visitors,3.8%|Conversion,$8.6k|Revenue';
  if (kind === 'features' && !b.items) b.items = 'One,Two,Three';
  if (kind === 'tags' && !b.items) b.items = 'Design,Motion';
  if (kind === 'actions' && !b.primary) b.primary = 'Get started';
  return b;
}

export function coerceDesign(raw: any, theme?: string): Design {
  const blocks = Array.isArray(raw?.blocks) ? raw.blocks.map(coerceBlock).filter(Boolean) : [];
  if (!blocks.length) throw new Error('design has no blocks');
  return {
    name: str(raw?.name, 80, 'AI component'),
    theme: pick(raw?.theme, THEMES, (theme && pick(theme, THEMES, 'noir')) || 'noir'),
    layout: pick(raw?.layout, ['card', 'panel', 'bare'] as const, 'card'),
    direction: pick(raw?.direction, ['column', 'row'] as const, 'column'),
    align: pick(raw?.align, ['start', 'center'] as const, 'start'),
    gap: num(raw?.gap, 0, 40, 16),
    padding: num(raw?.padding, 0, 56, 28),
    width: num(raw?.width, 280, 760, 520),
    height: num(raw?.height, 240, 820, 480),
    blocks: blocks.slice(0, 12) as Block[],
  };
}

export function coerceMotion(raw: any): Motion {
  return {
    effect: pick(raw?.effect, EFFECTS, 'fade-up'),
    text: str(raw?.text, 120, 'Motion that earns the click'),
    sub: str(raw?.sub, 160, 'Built in the wowdges motion studio'),
    accent: hex(raw?.accent, '#d8ff4a'),
    duration: num(raw?.duration, 0.2, 3, 1),
    delay: num(raw?.delay, 0, 2, 0.15),
    stagger: num(raw?.stagger, 0, 0.2, 0.035),
    ease: pick(raw?.ease, EASES, 'power3.out'),
    loop: Boolean(raw?.loop),
    size: num(raw?.size, 24, 72, 46),
  };
}

export function coerceSystem(raw: any): SystemSpec {
  const t = raw?.tokens ?? {};
  return {
    name: str(raw?.name, 60, 'Custom brand'),
    rationale: str(raw?.rationale, 300, 'A custom token set generated from your brief.'),
    tokens: {
      accent: hex(t.accent, '#d8ff4a'),
      bg: hex(t.bg, '#0a0a0b'),
      surface: hex(t.surface, '#111114'),
      surfaceAlt: hex(t.surfaceAlt, '#17171b'),
      ink: hex(t.ink, '#ece9dd'),
      muted: hex(t.muted, '#9a978c'),
      line: typeof t.line === 'string' && t.line.length < 60 ? t.line : 'rgba(236,233,221,.14)',
      radius: num(t.radius, 0, 28, 14),
      dark: Boolean(t.dark),
    },
  };
}

const BANNED = /(fetch\s*\(|XMLHttpRequest|WebSocket|EventSource|import\s*\(|eval\s*\(|new\s+Function|document\.cookie|localStorage|sessionStorage|window\.parent|window\.top|top\.location|parent\.document)/i;

export function coerceWidget(raw: any): WidgetSpec {
  const html = str(raw?.html, 40000);
  const css = str(raw?.css, 40000);
  const js = str(raw?.js, 20000);
  if (!html.trim()) throw new Error('widget has no html');
  if (BANNED.test(html) || BANNED.test(css) || BANNED.test(js)) {
    throw new Error('widget contains blocked APIs');
  }
  return {
    name: str(raw?.name, 80, 'AI widget'),
    html: html.replace(/<script[^>]+src=[^>]*>\s*<\/script>/gi, ''),
    css,
    js,
  };
}

export function coercePage(raw: any): PageSpec {
  const sections = Array.isArray(raw?.sections) ? raw.sections : [];
  const designs = sections
    .map((s: any) => {
      try {
        return coerceDesign(s);
      } catch {
        return null;
      }
    })
    .filter(Boolean) as Design[];
  if (!designs.length) throw new Error('page has no sections');
  return {
    name: str(raw?.name, 80, 'AI page'),
    theme: pick(raw?.theme, THEMES, 'noir'),
    sections: designs.slice(0, 4),
  };
}

export interface AiResult {
  provider: string;
  ms: number;
  result: unknown;
}

export async function generate(
  env: Env,
  mode: Mode,
  prompt: string,
  files: { name: string; text: string }[] = [],
  theme?: string,
): Promise<AiResult> {
  const started = Date.now();
  const system = systemPrompt(mode);
  const user = userPrompt(mode, prompt, files, theme);

  const attempts: { name: string; key?: string; run: (key: string) => Promise<string> }[] = [];
  const geminiKey = env.GEMINI_API_KEY || env.GEMINI_API_KEY_ALT;
  const pollKey = env.POLLINATIONS_API_KEY;
  const orKey = env.OPENROUTER_API_KEY || env.OPENROTER_API_KEY;
  const tokens = mode === 'widget' || mode === 'page' ? 8192 : 4096;
  if (geminiKey) attempts.push({ name: 'gemini-2.5-flash', key: geminiKey, run: (k) => callGemini(k, system, user, tokens) });
  if (pollKey) attempts.push({ name: 'pollinations/openai', key: pollKey, run: (k) => callPollinations(k, system, user) });
  if (orKey) attempts.push({ name: 'openrouter', key: orKey, run: (k) => callOpenRouter(k, system, user) });

  if (!attempts.length) throw new Error('no AI provider configured');

  const failures: string[] = [];
  for (const attempt of attempts) {
    try {
      const raw = await attempt.run(attempt.key!);
      const json = extractJson(raw);
      let result: unknown;
      if (mode === 'design') result = coerceDesign(json.design ?? json, theme);
      else if (mode === 'motion') result = coerceMotion(json.motion ?? json);
      else if (mode === 'system') result = coerceSystem(json.system ?? json);
      else if (mode === 'widget') result = coerceWidget(json.widget ?? json);
      else result = coercePage(json.page ?? json);
      return { provider: attempt.name, ms: Date.now() - started, result };
    } catch (err: any) {
      failures.push(`${attempt.name}: ${err?.message ?? err}`);
    }
  }
  throw new Error(failures.join(' · ') || 'unknown error');
}
