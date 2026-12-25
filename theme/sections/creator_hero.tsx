import type { ReactNode } from 'react';
import { Container, Image, sectionColours } from 'ui-kit';
import type { ImageData, ProductData, ProductList, SiteInfo, Translate } from 'ui-kit';

// The home page's opening, set in type: a large headline (the store's name until the merchant writes one) with an optional
// phrase marked in the highlight color, a line of intro, two links, and the creator: a portrait (the one uploaded, else
// the store's logo, else the name's initial), a name (the store's, unless typed) and a role. Beside it, the store's own
// products fanned out as covers (their photos, else their names set as type), each linking to its page, and how many
// products the store has. One column on phones, covers under the text.
export const schema = {
  label: 'Creator hero',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'textarea', label: 'Headline', help: 'Leave empty to use the store\'s name.' },
    { id: 'highlight', type: 'text', label: 'Words of the headline to mark' },
    { id: 'text', type: 'textarea', label: 'Intro' },
    { id: 'primary_label', type: 'text', label: 'Button label', default: 'Browse everything' },
    { id: 'primary_href', type: 'url', label: 'Button link', default: '/products' },
    { id: 'secondary_label', type: 'text', label: 'Second link label' },
    { id: 'secondary_href', type: 'url', label: 'Second link' },
    { id: 'products', type: 'product_list', label: 'Products fanned out as covers', max: 4, default: { from: 'all', sort: 'best_selling', limit: 3 } },
    { id: 'show_count', type: 'select', label: 'How many products the store has', options: ['show', 'hide'], default: 'show' },
    { id: 'creator', type: 'select', label: 'Creator line', options: ['show', 'hide'], default: 'show' },
    { id: 'creator_name', type: 'text', label: 'Creator name', help: 'Leave empty to use the store\'s name.' },
    { id: 'creator_role', type: 'text', label: 'Creator role' },
    { id: 'portrait', type: 'image', label: 'Portrait', help: 'Leave empty to use the store\'s logo.' },
    { id: 'layout', type: 'select', label: 'Layout', options: ['split', 'stacked'], default: 'split' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted', 'inverse'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo;
  eyebrow?: string; heading?: string; highlight?: string; text?: string; primary_label?: string; primary_href?: string; secondary_label?: string; secondary_href?: string;
  products?: ProductList | null; show_count?: string; creator?: string; creator_name?: string; creator_role?: string; portrait?: ImageData | null; layout?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

const COVERS = [
  { background: 'var(--uk-color-heading)', color: 'var(--uk-color-bg)' },
  { background: 'var(--uk-color-highlight)', color: '#151515' },
  { background: 'var(--uk-color-tile)', color: 'var(--uk-color-heading)' },
  { background: 'var(--uk-color-accent-soft)', color: 'var(--uk-color-heading)' },
];
// From the start; on a page read right to left the whole fan mirrors (--uk-dir, the tilts too).
const FAN = [
  { start: '4%', top: '16%', tilt: -8 },
  { start: '30%', top: '4%', tilt: 1.5 },
  { start: '54%', top: '18%', tilt: 9 },
  { start: '18%', top: '30%', tilt: -2 },
];

// Covers lift on hover and focus (theme styles, scoped to the section; translate composes with each cover's own rotation),
// only for shoppers who don't ask for reduced motion.
export const styles = `
@media (prefers-reduced-motion: no-preference) {
  & .hc-cover { transition: translate .4s cubic-bezier(.2, .7, .2, 1); }
  & .hc-cover:hover, & .hc-cover:focus-within { translate: 0 -10px; }
}
`;

// The headline with the merchant's phrase marked (the first time it appears, any case).
function Marked({ text, mark }: { text: string; mark: string }) {
  const at = mark ? text.toLowerCase().indexOf(mark.toLowerCase()) : -1;
  if (at < 0) return <>{text}</>;
  // the words around the mark are positioned so they paint over its band: the lines above and below keep their
  // descenders and ascenders in tight leading
  return (
    <>
      <span style={{ position: 'relative', zIndex: 1 }}>{text.slice(0, at)}</span>
      <mark style={{ padding: '0 .1em', margin: '0 -.03em', borderRadius: '.1em', background: 'var(--uk-color-highlight)', color: '#151515', WebkitBoxDecorationBreak: 'clone', boxDecorationBreak: 'clone' }}>{text.slice(at, at + mark.length)}</mark>
      <span style={{ position: 'relative', zIndex: 1 }}>{text.slice(at + mark.length)}</span>
    </>
  );
}

function Mono({ children }: { children?: ReactNode }) {
  return <span style={{ fontFamily: 'var(--uk-font-accent, var(--uk-font-mono))', fontSize: 12, fontWeight: 500, letterSpacing: '.06em', textTransform: 'uppercase' }}>{children}</span>;
}

function Covers({ items }: { items: ProductData[] }) {
  if (!items.length) return null;
  return (
    <ul style={{ position: 'relative', width: '100%', aspectRatio: '6 / 5', margin: 0, padding: 0, listStyle: 'none' }}>
      {items.slice(0, 3).map((p, i) => {
        const at = FAN[i];
        const c = COVERS[i];
        return (
          <li key={p.id} className="hc-cover" style={{ position: 'absolute', insetInlineStart: at.start, top: at.top, width: '42%', transform: `rotate(calc(${at.tilt}deg * var(--uk-dir, 1)))`, zIndex: i === 1 ? 2 : 1 }}>
            <a href={p.url} className="uk-media" style={{ display: 'block', position: 'relative', aspectRatio: '3 / 4', containerType: 'inline-size', borderRadius: 'var(--uk-radius-image, var(--uk-radius-md))', background: c.background, boxShadow: '0 1px 2px rgba(0,0,0,.1), 0 24px 48px rgba(0,0,0,.16)' }}>
              {p.image ? <Image image={p.image} alt="" sizes="(max-width: 900px) 42vw, 300px" priority={i < 2} /> : (
                <span aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'flex-end', justifyContent: i === 2 ? 'flex-end' : 'flex-start', textAlign: i === 2 ? 'end' : 'start', paddingBlock: '12%', paddingInline: i === 0 ? '10% 44%' : i === 2 ? '44% 10%' : '12%', color: c.color, fontFamily: 'var(--uk-font-heading)', fontWeight: 700, fontSize: i === 1 ? 'clamp(10px, 12cqi, 28px)' : 'clamp(9px, 9cqi, 21px)', lineHeight: 1.02, letterSpacing: '-.03em', overflowWrap: 'anywhere' }}>{p.name}</span>
              )}
              <span className="uk-visually-hidden">{p.name}</span>
            </a>
          </li>
        );
      })}
    </ul>
  );
}

// a dark text color of the merchant's own can't be read on the dark band: the band's own light words stay
const dim = (c?: string) => !!c && [1, 3, 5].reduce((n, i) => n + parseInt(c.slice(i, i + 2), 16) * (i === 1 ? 0.299 : i === 3 ? 0.587 : 0.114), 0) < 150;

export default function CreatorHero(p: Props) {
  const { t, site } = p;
  const store = site?.store.name ?? '';
  const heading = (p.heading ?? '').trim() || store;
  const list = p.products && typeof p.products === 'object' ? p.products : null;
  const items = Array.isArray(list?.items) ? list.items.filter((x) => x && typeof x.id === 'string') : [];
  const count = p.show_count !== 'hide' && list && list.total > 0 ? t('collection.count', { count: list.total }) : '';
  const name = (p.creator_name ?? '').trim() || store;
  const portrait = p.portrait && typeof p.portrait === 'object' && p.portrait.url ? p.portrait : site?.brand.logo ?? null;
  const initial = name ? name.trim().charAt(0).toUpperCase() : '';
  const inverse = p.tone === 'inverse';
  const stacked = p.layout === 'stacked' || !items.length;
  // the creator line says something the headline doesn't: a typed headline, name or role, or an uploaded portrait or logo
  const telling = !!((p.heading ?? '').trim() || (p.creator_name ?? '').trim() || p.creator_role || portrait);
  const creator = p.creator !== 'hide' && telling && (name || portrait) ? (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, textAlign: 'start' }}>
      <span className="uk-media" style={{ display: 'grid', placeItems: 'center', width: 52, height: 52, flex: 'none', borderRadius: 'var(--uk-radius-pill)', background: portrait ? 'var(--uk-color-tile)' : 'var(--uk-color-highlight)', color: '#151515' }}>
        {portrait ? <Image image={portrait} alt="" width={104} height={104} sizes="52px" /> : <span aria-hidden="true" style={{ fontFamily: 'var(--uk-font-heading)', fontSize: 24, fontWeight: 700 }}>{initial}</span>}
      </span>
      <span style={{ display: 'grid', gap: 2 }}>
        {name ? <span style={{ fontWeight: 600, color: 'var(--uk-color-heading)' }}>{name}</span> : null}
        {p.creator_role ? <span style={{ fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>{p.creator_role}</span> : null}
      </span>
    </div>
  ) : null;
  return (
    <section style={{ padding: 0, overflowWrap: 'anywhere', '--x-ink': 'var(--uk-color-heading)', '--x-paper': 'var(--uk-color-bg)' }}>
      <div
        style={{
          padding: 'clamp(40px, 7vw, 104px) 0 clamp(48px, 7vw, 112px)',
          background: inverse ? 'var(--x-ink)' : p.tone === 'muted' ? 'var(--uk-color-muted-bg)' : undefined,
          color: inverse ? 'var(--x-paper)' : undefined,
          '--uk-color-bg': inverse ? 'var(--x-ink)' : undefined,
          '--uk-color-heading': inverse ? 'var(--x-paper)' : undefined,
          '--uk-color-ink': inverse ? 'var(--x-paper)' : undefined,
          '--uk-color-text-muted': inverse ? 'color-mix(in srgb, var(--x-paper) 74%, var(--x-ink))' : undefined,
          '--uk-color-tile': inverse ? 'color-mix(in srgb, var(--x-paper) 12%, var(--x-ink))' : undefined,
          '--uk-color-accent': inverse ? 'var(--x-paper)' : undefined,
          '--uk-color-accent-text': inverse && !p.background_colour ? 'var(--x-paper)' : undefined,
          '--uk-color-on-accent': inverse ? 'var(--x-ink)' : undefined,
          ...sectionColours(inverse && !p.background_colour && dim(p.text_colour) ? { ...p, text_colour: undefined } : p),
        }}
      >
        <Container>
          <div className="uk-split" style={{ gridTemplateColumns: stacked ? 'minmax(0, 1fr)' : 'minmax(0, 1.25fr) minmax(0, 1fr)', gap: 'clamp(32px, 5vw, 80px)', alignItems: 'center' }}>
            <div style={{ display: 'grid', gap: 'var(--uk-space-5)', justifyItems: stacked ? 'center' : 'start', textAlign: stacked ? 'center' : 'start', minWidth: 0 }}>
              {p.eyebrow || count ? (
                <p style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: stacked ? 'center' : 'flex-start', gap: '6px 14px', margin: 0, color: 'var(--uk-color-text-muted)' }}>
                  {p.eyebrow ? <Mono>{p.eyebrow}</Mono> : null}
                  {p.eyebrow && count ? <span aria-hidden="true" style={{ width: 6, height: 6, borderRadius: 999, background: 'var(--uk-color-highlight)' }} /> : null}
                  {count ? <Mono>{count}</Mono> : null}
                </p>
              ) : null}
              {heading ? (
                <h1 style={{ margin: 0, maxWidth: stacked ? '16ch' : '13ch', fontFamily: 'var(--uk-font-heading)', fontWeight: 700, fontSize: 'clamp(44px, 7.6vw, 116px)', lineHeight: 0.98, letterSpacing: '-.045em', color: 'var(--uk-color-heading)', overflowWrap: 'anywhere', textWrap: 'balance' }}>
                  <Marked text={heading} mark={(p.highlight ?? '').trim()} />
                </h1>
              ) : null}
              {p.text ? <p style={{ margin: 0, maxWidth: '46ch', fontSize: 'clamp(17px, 1.5vw, 20px)', lineHeight: 1.5, color: 'var(--uk-color-text-muted)' }}>{p.text}</p> : null}
              {p.primary_label || p.secondary_label ? (
                <div className="uk-cluster" style={{ justifyContent: stacked ? 'center' : 'flex-start', gap: 12 }}>
                  {p.primary_label ? <a className="uk-button uk-button--primary" href={p.primary_href}>{p.primary_label}</a> : null}
                  {p.secondary_label ? <a className="uk-button uk-button--secondary" href={p.secondary_href}>{p.secondary_label}</a> : null}
                </div>
              ) : null}
              {creator ? <div style={{ paddingTop: 'var(--uk-space-2)' }}>{creator}</div> : null}
            </div>
            {items.length ? <div style={{ width: '100%', maxWidth: stacked ? 560 : undefined, margin: stacked ? '0 auto' : undefined }}><Covers items={items} /></div> : null}
          </div>
        </Container>
      </div>
    </section>
  );
}
