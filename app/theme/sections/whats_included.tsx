import type { ReactNode } from 'react';
import { Container, Eyebrow, Heading, sectionColours, Text } from 'ui-kit';
import type { ProductData } from 'ui-kit';

// What the buyer gets: the product's own facts as tiles (its attribute values for the names listed, such as Format, File
// size, Pages, Software, Version, Lessons or Duration: each tile shows only when the product has that attribute, under
// the attribute's own name unless the merchant renames it), then optionally the product's other visible attributes, then
// the merchant's own list of what every product here includes ("Commercial use", "Free updates": their promise).
// Nothing when there is neither.
export const schema = {
  label: 'What\'s included',
  fields: [
    { id: 'product', type: 'product', label: 'Product', default: 'current' },
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'What\'s included' },
    { id: 'intro', type: 'textarea', label: 'Intro' },
    {
      id: 'facts', type: 'list', label: 'Facts (attribute names, shown when the product has them)', max: 12,
      item: [
        { id: 'attribute', type: 'text', label: 'Attribute name' },
        { id: 'icon', type: 'select', label: 'Icon', options: ['file', 'drive', 'book', 'app', 'tag', 'calendar', 'play', 'clock', 'bars', 'key', 'infinity', 'globe', 'frame', 'music'], default: 'file' },
        { id: 'label', type: 'text', label: 'Label (empty: the attribute\'s name)' },
      ],
      default: [
        { attribute: 'Format', icon: 'file' }, { attribute: 'File size', icon: 'drive' }, { attribute: 'Pages', icon: 'book' }, { attribute: 'Software', icon: 'app' },
        { attribute: 'Version', icon: 'tag' }, { attribute: 'Last updated', icon: 'calendar' }, { attribute: 'Lessons', icon: 'play' }, { attribute: 'Duration', icon: 'clock' },
        { attribute: 'Level', icon: 'bars' }, { attribute: 'Resolution', icon: 'frame' }, { attribute: 'Tracks', icon: 'music' }, { attribute: 'Language', icon: 'globe' },
      ],
    },
    { id: 'others', type: 'select', label: 'The product\'s other attributes', options: ['show', 'hide'], default: 'show' },
    {
      id: 'items', type: 'list', label: 'Included with every product here (your promise)', max: 8,
      item: [{ id: 'text', type: 'text', label: 'Text' }],
      default: [],
    },
    { id: 'tone', type: 'select', label: 'Background', options: ['muted', 'page'], default: 'muted' },
    { id: 'background_colour', type: 'color', label: 'Background colour' },
    { id: 'text_colour', type: 'color', label: 'Text colour' },
    { id: 'accent_colour', type: 'color', label: 'Accent colour' },
  ],
} as const;

type Fact = { attribute?: string; icon?: string; label?: string };
type Props = {
  product?: ProductData | null; eyebrow?: string; heading?: string; intro?: string; facts?: Fact[]; others?: string; items?: { text?: string }[]; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

// Line icons on a 24 px grid in currentColor (decorative).
function Glyph({ name, size = 22 }: { name: string; size?: number }) {
  let d: ReactNode;
  if (name === 'drive') d = <><rect x="3.5" y="13" width="17" height="6.5" rx="1.5" /><path d="M5.5 13l2.5-8h8l2.5 8" /><path d="M16.5 16.3h.01" /></>;
  else if (name === 'book') d = <><path d="M4 5.5A2 2 0 0 1 6 3.5h13v15H6a2 2 0 0 0-2 2z" /><path d="M4 20.5v-15" /><path d="M8 8h7" /></>;
  else if (name === 'app') d = <><rect x="3.5" y="4.5" width="17" height="15" rx="2" /><path d="M3.5 8.5h17" /><path d="M6.5 6.5h.01M9 6.5h.01" /></>;
  else if (name === 'tag') d = <><path d="M3.5 12.5V4.5h8l9 9-8 8z" /><circle cx="8" cy="9" r="1.4" /></>;
  else if (name === 'calendar') d = <><rect x="4" y="5.5" width="16" height="14.5" rx="2" /><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4" /></>;
  else if (name === 'play') d = <><circle cx="12" cy="12" r="8.5" /><path d="M10 8.8v6.4l5.2-3.2z" /></>;
  else if (name === 'clock') d = <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>;
  else if (name === 'bars') d = <path d="M6 19v-5M12 19V9M18 19V5" />;
  else if (name === 'key') d = <><circle cx="8" cy="15" r="3.8" /><path d="M10.8 12.3 19 4.5M16 7.5l2.5 2.5M14 9.5l2 2" /></>;
  else if (name === 'infinity') d = <path d="M12 12c-2-2.8-3.6-4-5.5-4a4 4 0 0 0 0 8c1.9 0 3.5-1.2 5.5-4s3.6-4 5.5-4a4 4 0 0 1 0 8c-1.9 0-3.5-1.2-5.5-4z" />;
  else if (name === 'globe') d = <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.4 2.5 3.6 5.3 3.6 8.5s-1.2 6-3.6 8.5c-2.4-2.5-3.6-5.3-3.6-8.5S9.6 6 12 3.5z" /></>;
  else if (name === 'frame') d = <><rect x="3.5" y="5.5" width="17" height="13" rx="1.5" /><path d="M3.5 15l5-4.5 4 3.5 3-2.5 5 4" /></>;
  else if (name === 'music') d = <><path d="M9 18V5.5l11-2v12.5" /><circle cx="6.5" cy="18" r="2.5" /><circle cx="17.5" cy="16" r="2.5" /></>;
  else if (name === 'check') d = <path d="M5 12.5l4.5 4.5L19 7.5" />;
  else d = <><path d="M6.5 3.5h7l4 4v13h-11z" /><path d="M13.5 3.5v4h4" /><path d="M9 12.5h6M9 16h6" /></>;
  return <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">{d}</svg>;
}

type Tile = { key: string; icon: string; label: string; value: string };

export default function WhatsIncluded(p: Props) {
  const item = p.product && typeof p.product === 'object' ? p.product : null;
  // attribute values that are links (preview files: the previews section's) are not facts
  const attrs = (item && Array.isArray(item.attributes) ? item.attributes : [])
    .map((a) => (a && typeof a.name === 'string' && Array.isArray(a.values) ? { id: a.id, name: a.name, values: a.values.filter((v) => typeof v === 'string' && v.trim() && !/^https?:/i.test(v.trim())) } : null))
    .filter((a): a is { id: string; name: string; values: string[] } => !!a && a.values.length > 0);
  const used = new Set<string>();
  const tiles: Tile[] = [];
  for (const f of Array.isArray(p.facts) ? p.facts : []) {
    const want = (f?.attribute ?? '').trim().toLowerCase();
    const a = want ? attrs.find((x) => x.name.trim().toLowerCase() === want && !used.has(x.id)) : undefined;
    if (!a) continue;
    used.add(a.id);
    tiles.push({ key: a.id, icon: f.icon ?? 'file', label: f.label?.trim() || a.name, value: a.values.join(', ') });
  }
  if (p.others !== 'hide') for (const a of attrs) if (!used.has(a.id)) tiles.push({ key: a.id, icon: 'tag', label: a.name, value: a.values.join(', ') });
  const items = (Array.isArray(p.items) ? p.items : []).map((x) => (x?.text ?? '').trim()).filter(Boolean);
  if (!tiles.length && !items.length) return null;
  return (
    <section style={{ padding: 'var(--uk-section-sm) 0', background: p.tone === 'page' ? undefined : 'var(--uk-color-muted-bg)', ...sectionColours(p) }}>
      <Container>
        <div className="uk-split" style={{ gridTemplateColumns: 'minmax(0, 0.8fr) minmax(0, 1.6fr)', alignItems: 'start', gap: 'var(--uk-space-7)' }}>
          <div>
            {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
            {p.heading ? <Heading>{p.heading}</Heading> : null}
            {p.intro ? <Text tone="muted">{p.intro}</Text> : null}
          </div>
          <div style={{ display: 'grid', gap: 'var(--uk-space-6)', minWidth: 0 }}>
            {tiles.length ? (
              <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 210px), 1fr))', gap: 'var(--uk-space-3)', margin: 0 }}>
                {tiles.map((x) => (
                  <div key={x.key} style={{ display: 'grid', gridTemplateColumns: 'auto minmax(0, 1fr)', alignItems: 'start', gap: 14, padding: 'var(--uk-space-4)', borderRadius: 'var(--uk-radius-md)', background: 'var(--uk-color-surface)', boxShadow: 'inset 0 0 0 1px var(--uk-color-line)' }}>
                    <span style={{ display: 'grid', placeItems: 'center', width: 40, height: 40, borderRadius: 'var(--uk-radius-sm)', background: 'var(--uk-color-tile)', color: 'var(--uk-color-heading)' }}><Glyph name={x.icon} /></span>
                    <div style={{ display: 'grid', gap: 2, minWidth: 0 }}>
                      <dt style={{ fontFamily: 'var(--uk-font-accent, var(--uk-font-mono))', fontSize: 11, fontWeight: 500, letterSpacing: '.06em', textTransform: 'uppercase', color: 'var(--uk-color-text-subtle)' }}>{x.label}</dt>
                      <dd style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-text-lg)', fontWeight: 700, letterSpacing: '-.01em', lineHeight: 1.25, color: 'var(--uk-color-heading)', overflowWrap: 'anywhere' }}>{x.value}</dd>
                    </div>
                  </div>
                ))}
              </dl>
            ) : null}
            {items.length ? (
              <ul style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))', gap: '12px 24px', margin: 0, padding: 0, listStyle: 'none' }}>
                {items.map((text, i) => (
                  <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: 'var(--uk-text-md)', color: 'var(--uk-color-ink)' }}>
                    <span style={{ display: 'grid', placeItems: 'center', width: 26, height: 26, flex: 'none', borderRadius: 'var(--uk-radius-pill)', background: 'var(--uk-color-highlight)', color: 'var(--uk-color-heading)' }}><Glyph name="check" size={16} /></span>
                    {text}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      </Container>
    </section>
  );
}
