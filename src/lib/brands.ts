export type BrandKit = {
  id: string;
  name: string;
  note: string;
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  border: string;
  primary: string;
  onPrimary: string;
  accent2: string;
  radius: number;
  font: string;
  shadow: string;
};

/** Unofficial, brand-inspired token sets — colours and shapes, no logos or assets. */
export const BRANDS: BrandKit[] = [
  {
    id: 'stripe',
    name: 'Stripe',
    note: 'Payments · indigo gradients, soft depth',
    bg: '#ffffff',
    surface: '#f6f9fc',
    ink: '#0a2540',
    muted: '#425466',
    border: '#e3e8ee',
    primary: '#635bff',
    onPrimary: '#ffffff',
    accent2: '#00d4ff',
    radius: 10,
    font: "'Inter', system-ui, sans-serif",
    shadow: '0 13px 27px -5px rgba(50,50,93,.25), 0 8px 16px -8px rgba(0,0,0,.3)',
  },
  {
    id: 'vercel',
    name: 'Vercel',
    note: 'Developer tools · black, white, one grey',
    bg: '#000000',
    surface: '#0a0a0a',
    ink: '#ededed',
    muted: '#a1a1a1',
    border: '#333333',
    primary: '#ffffff',
    onPrimary: '#000000',
    accent2: '#0070f3',
    radius: 6,
    font: "'Inter', system-ui, sans-serif",
    shadow: '0 0 0 1px #333',
  },
  {
    id: 'linear',
    name: 'Linear',
    note: 'Issue tracking · violet on near-black',
    bg: '#08090a',
    surface: '#101113',
    ink: '#f7f8f8',
    muted: '#8a8f98',
    border: '#23252a',
    primary: '#5e6ad2',
    onPrimary: '#ffffff',
    accent2: '#8a7cf5',
    radius: 8,
    font: "'Inter', system-ui, sans-serif",
    shadow: '0 20px 40px -20px rgba(94,106,210,.6)',
  },
  {
    id: 'spotify',
    name: 'Spotify',
    note: 'Audio · black canvas, acid green',
    bg: '#121212',
    surface: '#181818',
    ink: '#ffffff',
    muted: '#a7a7a7',
    border: '#2a2a2a',
    primary: '#1ed760',
    onPrimary: '#000000',
    accent2: '#1db954',
    radius: 500,
    font: "'Inter', system-ui, sans-serif",
    shadow: '0 8px 24px rgba(0,0,0,.5)',
  },
  {
    id: 'airbnb',
    name: 'Airbnb',
    note: 'Travel · coral, generous rounding',
    bg: '#ffffff',
    surface: '#ffffff',
    ink: '#222222',
    muted: '#717171',
    border: '#dddddd',
    primary: '#ff385c',
    onPrimary: '#ffffff',
    accent2: '#ffb400',
    radius: 12,
    font: "'Inter', system-ui, sans-serif",
    shadow: '0 6px 16px rgba(0,0,0,.12)',
  },
  {
    id: 'apple',
    name: 'Apple',
    note: 'Product · white space, single blue',
    bg: '#ffffff',
    surface: '#f5f5f7',
    ink: '#1d1d1f',
    muted: '#6e6e73',
    border: '#d2d2d7',
    primary: '#0071e3',
    onPrimary: '#ffffff',
    accent2: '#86868b',
    radius: 980,
    font: "'Inter', system-ui, sans-serif",
    shadow: '0 4px 14px rgba(0,0,0,.08)',
  },
  {
    id: 'github',
    name: 'GitHub',
    note: 'Code · dark grey, green commits',
    bg: '#0d1117',
    surface: '#161b22',
    ink: '#e6edf3',
    muted: '#8b949e',
    border: '#30363d',
    primary: '#238636',
    onPrimary: '#ffffff',
    accent2: '#58a6ff',
    radius: 6,
    font: "'Inter', system-ui, sans-serif",
    shadow: '0 1px 0 rgba(255,255,255,.04)',
  },
  {
    id: 'notion',
    name: 'Notion',
    note: 'Docs · paper white, ink black',
    bg: '#ffffff',
    surface: '#f7f7f5',
    ink: '#37352f',
    muted: '#787774',
    border: '#e9e9e7',
    primary: '#37352f',
    onPrimary: '#ffffff',
    accent2: '#eb5757',
    radius: 4,
    font: "'Inter', system-ui, sans-serif",
    shadow: '0 1px 2px rgba(15,15,15,.08)',
  },
  {
    id: 'figma',
    name: 'Figma',
    note: 'Design tools · electric blue, pill buttons',
    bg: '#ffffff',
    surface: '#f5f5f5',
    ink: '#1e1e1e',
    muted: '#6b6b6b',
    border: '#e6e6e6',
    primary: '#0d99ff',
    onPrimary: '#ffffff',
    accent2: '#ff7262',
    radius: 999,
    font: "'Inter', system-ui, sans-serif",
    shadow: '0 8px 20px rgba(13,153,255,.28)',
  },
  {
    id: 'slack',
    name: 'Slack',
    note: 'Team chat · aubergine, four-colour accents',
    bg: '#ffffff',
    surface: '#f8f8f8',
    ink: '#1d1c1d',
    muted: '#616061',
    border: '#dddddd',
    primary: '#4a154b',
    onPrimary: '#ffffff',
    accent2: '#36c5f0',
    radius: 8,
    font: "'Inter', system-ui, sans-serif",
    shadow: '0 4px 12px rgba(0,0,0,.1)',
  },
  {
    id: 'netflix',
    name: 'Netflix',
    note: 'Streaming · black canvas, signal red',
    bg: '#000000',
    surface: '#141414',
    ink: '#ffffff',
    muted: '#b3b3b3',
    border: '#2f2f2f',
    primary: '#e50914',
    onPrimary: '#ffffff',
    accent2: '#f5f5f1',
    radius: 4,
    font: "'Inter', system-ui, sans-serif",
    shadow: '0 10px 30px rgba(0,0,0,.6)',
  },
  {
    id: 'nike',
    name: 'Nike',
    note: 'Sport · monochrome, oversized type',
    bg: '#ffffff',
    surface: '#f5f5f5',
    ink: '#111111',
    muted: '#757575',
    border: '#e5e5e5',
    primary: '#111111',
    onPrimary: '#ffffff',
    accent2: '#ff6b00',
    radius: 0,
    font: "'Inter', system-ui, sans-serif",
    shadow: 'none',
  },
];

export const brandById = (id: string) => BRANDS.find((b) => b.id === id);

export function brandCss(b: BrandKit): string {
  return `:root {
  --bg: ${b.bg};
  --surface: ${b.surface};
  --ink: ${b.ink};
  --muted: ${b.muted};
  --border: ${b.border};
  --primary: ${b.primary};
  --on-primary: ${b.onPrimary};
  --accent-2: ${b.accent2};
  --radius: ${b.radius}px;
  --font: ${b.font};
  --shadow: ${b.shadow};
}`;
}
