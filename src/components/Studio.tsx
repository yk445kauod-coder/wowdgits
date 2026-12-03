import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { CodeBlock } from './CodeBlock';
import { WidgetFrame } from './WidgetFrame';
import { Field, Panel, Range, Seg, Toggle } from './ui';
import {
  PALETTE,
  TEMPLATES,
  decodeDesign,
  defaultDesign,
  designWidget,
  encodeDesign,
  newBlock,
  type Block,
  type BlockKind,
  type Design,
} from '../lib/compose';
import { docFor } from '../lib/doc';
import { ALL_THEMES, THEMES, themeById } from '../lib/tokens';

const KIND_LABEL: Record<BlockKind, string> = {
  heading: 'Heading',
  text: 'Paragraph',
  actions: 'Buttons',
  badge: 'Badge',
  avatars: 'Avatars',
  input: 'Input',
  toggle: 'Switch',
  divider: 'Divider',
  stats: 'Stats',
  progress: 'Progress',
  image: 'Image',
  tags: 'Tags',
  features: 'Checklist',
  quote: 'Quote',
};

function summary(b: Block): string {
  const raw = b.text || b.primary || b.label || b.items || '';
  return raw.length > 34 ? raw.slice(0, 34) + '…' : raw;
}

function initial(): Design {
  const query = window.location.hash.split('?')[1] ?? '';
  const raw = new URLSearchParams(query).get('d');
  return (raw && decodeDesign(raw)) || defaultDesign();
}

function embedBase(): string {
  return location.origin + location.pathname.replace(/[^/]*$/, '');
}

export function Studio() {
  const [design, setDesign] = useState<Design>(initial);
  const [preview, setPreview] = useState<Design>(design);
  const [selected, setSelected] = useState<string | null>(null);
  const [tab, setTab] = useState<'design' | 'code'>('design');
  const [showTheme, setShowTheme] = useState(false);

  useEffect(() => {
    const t = window.setTimeout(() => setPreview(design), 220);
    return () => window.clearTimeout(t);
  }, [design]);

  useEffect(() => {
    const t = window.setTimeout(() => {
      const enc = encodeDesign(design);
      history.replaceState(null, '', `#/studio?d=${enc}`);
    }, 600);
    return () => window.clearTimeout(t);
  }, [design]);

  const widget = useMemo(() => designWidget(preview), [preview]);
  const code = useMemo(() => docFor(designWidget(design)), [design]);
  const theme = themeById(design.theme);

  const patch = (p: Partial<Design>) => setDesign((d) => ({ ...d, ...p }));
  const patchBlock = (id: string, p: Partial<Block>) =>
    setDesign((d) => ({ ...d, blocks: d.blocks.map((b) => (b.id === id ? { ...b, ...p } : b)) }));

  const add = (kind: BlockKind) => {
    const b = newBlock(kind);
    setDesign((d) => ({ ...d, blocks: [...d.blocks, b] }));
    setSelected(b.id);
  };

  const move = (id: string, dir: -1 | 1) =>
    setDesign((d) => {
      const i = d.blocks.findIndex((b) => b.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= d.blocks.length) return d;
      const blocks = [...d.blocks];
      [blocks[i], blocks[j]] = [blocks[j], blocks[i]];
      return { ...d, blocks };
    });

  const duplicate = (id: string) =>
    setDesign((d) => {
      const i = d.blocks.findIndex((b) => b.id === id);
      if (i < 0) return d;
      const copy = { ...d.blocks[i], id: `b${Date.now().toString(36)}x${i}` };
      const blocks = [...d.blocks];
      blocks.splice(i + 1, 0, copy);
      return { ...d, blocks };
    });

  const remove = (id: string) =>
    setDesign((d) => ({ ...d, blocks: d.blocks.filter((b) => b.id !== id) }));

  const copy = async (text: string, label: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(label);
    } catch {
      toast.error('Clipboard blocked by the browser');
    }
  };

  const block = design.blocks.find((b) => b.id === selected) ?? null;

  return (
    <div className="shell studio">
      <header className="st-head">
        <div className="st-head-copy">
          <a className="back" href="#/">
            <span aria-hidden="true">←</span> All widgets
          </a>
          <h1>Studio</h1>
          <p>
            Build a card, a form or a banner from parts. Every control writes the HTML and CSS you
            copy out.
          </p>
        </div>
        <div className="st-head-actions">
          <button type="button" className="st-btn" onClick={() => copy(`${embedBase()}embed.html?design=${encodeDesign(design)}`, 'Embed URL copied')}>
            Copy embed
          </button>
          <button
            type="button"
            className="st-btn"
            onClick={() => copy(`${location.origin}${location.pathname}#/studio?d=${encodeDesign(design)}`, 'Share link copied')}
          >
            Share link
          </button>
          <button
            type="button"
            className="st-btn st-btn--primary"
            onClick={() => {
              setDesign(defaultDesign());
              setSelected(null);
            }}
          >
            Reset
          </button>
        </div>
      </header>

      <div className="st-grid">
        <aside className="st-col">
          <Panel title="Templates" hint={`${TEMPLATES.length} presets`}>
            <div className="st-templates">
              {TEMPLATES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  className="st-template"
                  onClick={() => {
                    setDesign(t.make());
                    setSelected(null);
                  }}
                >
                  <strong>{t.name}</strong>
                  <span>{t.blurb}</span>
                </button>
              ))}
            </div>
          </Panel>

          <Panel title="Micro components" hint="click to add">
            <div className="st-add">
              {PALETTE.map((p) => (
                <button key={p.kind} type="button" className="st-add-btn" onClick={() => add(p.kind)}>
                  <span>{p.label}</span>
                  <em>{p.hint}</em>
                </button>
              ))}
            </div>
          </Panel>
        </aside>

        <main className="st-col st-center">
          <div className="st-stage" style={{ height: design.height, background: theme.bg }}>
            <WidgetFrame widget={widget} props={{}} />
          </div>

          <Panel title="Layers" hint={`${design.blocks.length} blocks`}>
            <ul className="st-layers">
              {design.blocks.map((b, i) => (
                <li key={b.id} className={b.id === selected ? 'st-layer is-on' : 'st-layer'}>
                  <button type="button" className="st-layer-main" onClick={() => setSelected(b.id)}>
                    <span className="st-layer-num">{String(i + 1).padStart(2, '0')}</span>
                    <span className="st-layer-kind">{KIND_LABEL[b.kind]}</span>
                    <span className="st-layer-text">{summary(b)}</span>
                  </button>
                  <span className="st-layer-tools">
                    <button type="button" aria-label="Move up" onClick={() => move(b.id, -1)}>
                      ↑
                    </button>
                    <button type="button" aria-label="Move down" onClick={() => move(b.id, 1)}>
                      ↓
                    </button>
                    <button type="button" aria-label="Duplicate" onClick={() => duplicate(b.id)}>
                      ⧉
                    </button>
                    <button type="button" aria-label="Delete" onClick={() => remove(b.id)}>
                      ✕
                    </button>
                  </span>
                </li>
              ))}
              {design.blocks.length === 0 && <li className="st-empty">No blocks yet — add one from the left.</li>}
            </ul>
          </Panel>
        </main>

        <aside className="st-col">
          <div className="st-tabs" role="tablist">
            <button type="button" className={tab === 'design' ? 'is-on' : ''} onClick={() => setTab('design')} role="tab" aria-selected={tab === 'design'}>
              Design
            </button>
            <button type="button" className={tab === 'code' ? 'is-on' : ''} onClick={() => setTab('code')} role="tab" aria-selected={tab === 'code'}>
              Code
            </button>
          </div>

          {tab === 'design' ? (
            <>
              <Panel title="Component" hint="global">
                <Field label="Name" value={design.name} onChange={(v) => patch({ name: v })} />
                <Seg
                  label="Layout"
                  value={design.layout}
                  onChange={(v) => patch({ layout: v })}
                  options={[
                    { label: 'Card', value: 'card' },
                    { label: 'Panel', value: 'panel' },
                    { label: 'Bare', value: 'bare' },
                  ]}
                />
                <Seg
                  label="Direction"
                  value={design.direction}
                  onChange={(v) => patch({ direction: v })}
                  options={[
                    { label: 'Stack', value: 'column' },
                    { label: 'Row', value: 'row' },
                  ]}
                />
                <Seg
                  label="Align"
                  value={design.align}
                  onChange={(v) => patch({ align: v })}
                  options={[
                    { label: 'Start', value: 'start' },
                    { label: 'Center', value: 'center' },
                  ]}
                />
                <Range label="Width" value={design.width} min={280} max={760} step={10} unit="px" onChange={(v) => patch({ width: v })} />
                <Range label="Height" value={design.height} min={240} max={820} step={10} unit="px" onChange={(v) => patch({ height: v })} />
                <Range label="Padding" value={design.padding} min={0} max={56} unit="px" onChange={(v) => patch({ padding: v })} />
                <Range label="Gap" value={design.gap} min={0} max={40} unit="px" onChange={(v) => patch({ gap: v })} />
              </Panel>

              <Panel title="Theme" hint={`${theme.name}${ALL_THEMES.length > THEMES.length ? ` · ${ALL_THEMES.length - THEMES.length} kits` : ''}`}>
                <div className="st-themes">
                  {ALL_THEMES.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      className={t.id === design.theme ? 'st-theme is-on' : 'st-theme'}
                      onClick={() => patch({ theme: t.id })}
                      title={t.blurb}
                    >
                      <span style={{ background: t.bg }}>
                        <i style={{ background: t.accent }} />
                        <i style={{ background: t.surface }} />
                      </span>
                      <em>{t.name}</em>
                    </button>
                  ))}
                </div>
                <button type="button" className="st-link" onClick={() => setShowTheme((v) => !v)}>
                  {showTheme ? 'Hide tokens' : 'Show tokens'}
                </button>
                {showTheme && (
                  <dl className="st-tokens">
                    {[
                      ['bg', theme.bg],
                      ['surface', theme.surface],
                      ['ink', theme.ink],
                      ['accent', theme.accent],
                      ['radius', `${theme.radius}px`],
                    ].map(([k, v]) => (
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd>
                          {k !== 'radius' && <i style={{ background: v }} />}
                          {v}
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
              </Panel>

              <Panel title={block ? `Edit ${KIND_LABEL[block.kind]}` : 'Edit block'} hint={block ? 'selected' : 'pick a layer'}>
                {!block && <p className="st-hint">Select a block in Layers to edit its content.</p>}
                {block && <BlockEditor block={block} onChange={(p) => patchBlock(block.id, p)} />}
              </Panel>
            </>
          ) : (
            <>
              <Panel title="Export" hint="standalone">
                <p className="st-hint">
                  One file, no build step. Library-free — only the image uses a remote URL.
                </p>
                <CodeBlock code={code} label="index.html" maxHeight={420} />
                <Field
                  label="Embed URL"
                  value={`${embedBase()}embed.html?design=${encodeDesign(design)}`}
                  onChange={() => {}}
                />
                <div className="st-code-actions">
                  <button type="button" className="st-btn" onClick={() => copy(`${embedBase()}embed.html?design=${encodeDesign(design)}`, 'Embed URL copied')}>
                    Copy URL
                  </button>
                  <a className="st-btn" href={`data:text/html;charset=utf-8,${encodeURIComponent(code)}`} download="component.html">
                    Download .html
                  </a>
                </div>
              </Panel>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}

function BlockEditor({ block, onChange }: { block: Block; onChange: (p: Partial<Block>) => void }) {
  switch (block.kind) {
    case 'heading':
    case 'text':
      return <Field label="Text" value={block.text ?? ''} multiline rows={3} onChange={(v) => onChange({ text: v })} />;
    case 'quote':
      return (
        <>
          <Field label="Quote" value={block.text ?? ''} multiline rows={3} onChange={(v) => onChange({ text: v })} />
          <Field label="Author" value={block.label ?? ''} onChange={(v) => onChange({ label: v })} />
        </>
      );
    case 'actions':
      return (
        <>
          <Field label="Primary button" value={block.primary ?? ''} onChange={(v) => onChange({ primary: v })} />
          <Field label="Secondary button" value={block.secondary ?? ''} onChange={(v) => onChange({ secondary: v })} />
        </>
      );
    case 'badge':
      return <Field label="Label" value={block.text ?? ''} onChange={(v) => onChange({ text: v })} />;
    case 'avatars':
      return (
        <>
          <Field label="Names (comma separated)" value={block.items ?? ''} onChange={(v) => onChange({ items: v })} />
          <Range label="Total people" value={block.value ?? 0} min={0} max={99} onChange={(v) => onChange({ value: v })} />
        </>
      );
    case 'input':
      return (
        <>
          <Field label="Field label" value={block.label ?? ''} onChange={(v) => onChange({ label: v })} />
          <Field label="Placeholder" value={block.text ?? ''} onChange={(v) => onChange({ text: v })} />
        </>
      );
    case 'toggle':
      return (
        <>
          <Field label="Label" value={block.label ?? ''} onChange={(v) => onChange({ label: v })} />
          <Toggle label="On by default" value={!!block.on} onChange={(v) => onChange({ on: v })} />
        </>
      );
    case 'stats':
      return (
        <Field
          label="Tiles — value|label, comma separated"
          value={block.items ?? ''}
          multiline
          rows={3}
          onChange={(v) => onChange({ items: v })}
        />
      );
    case 'progress':
      return (
        <>
          <Field label="Label" value={block.label ?? ''} onChange={(v) => onChange({ label: v })} />
          <Range label="Value" value={block.value ?? 0} min={0} max={100} unit="%" onChange={(v) => onChange({ value: v })} />
        </>
      );
    case 'image':
      return <Field label="Photo seed" value={block.seed ?? ''} onChange={(v) => onChange({ seed: v })} />;
    case 'tags':
    case 'features':
      return <Field label="Items (comma separated)" value={block.items ?? ''} multiline rows={3} onChange={(v) => onChange({ items: v })} />;
    default:
      return <p className="st-hint">This block has no options.</p>;
  }
}
