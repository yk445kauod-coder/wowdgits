export interface Env {
  DB: any;
  GEMINI_API_KEY?: string;
  GEMINI_API_KEY_ALT?: string;
  OPENROUTER_API_KEY?: string;
  OPENROTER_API_KEY?: string;
  POLLINATIONS_API_KEY?: string;
}

export type Mode = 'design' | 'motion' | 'system' | 'widget' | 'page';

export interface Block {
  kind: string;
  text?: string;
  label?: string;
  primary?: string;
  secondary?: string;
  value?: number;
  seed?: string;
  items?: string;
  on?: boolean;
}

export interface Design {
  name: string;
  theme: string;
  layout: 'card' | 'panel' | 'bare';
  direction: 'column' | 'row';
  align: 'start' | 'center';
  gap: number;
  padding: number;
  width: number;
  height: number;
  blocks: Block[];
}

export interface Motion {
  effect: string;
  text: string;
  sub: string;
  accent: string;
  duration: number;
  delay: number;
  stagger: number;
  ease: string;
  loop: boolean;
  size: number;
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

export interface PageSpec {
  name: string;
  theme: string;
  sections: Design[];
}
