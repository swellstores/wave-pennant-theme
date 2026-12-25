import type { ReactNode } from 'react';
import { Breadcrumbs, Container, Image, RichText, sectionColours } from 'ui-kit';
import type { CollectionData, SiteInfo, Translate } from 'ui-kit';

// A category page's opening, set in type: the trail (Home › parent › category), the category's name very large (the
// page's heading), how many products it has, its description, its subcategories as links, and its photo beside them
// when it has one. All of it from the store's category; nothing without one.
export const schema = {
  label: 'Category masthead',
  fields: [
    { id: 'collection', type: 'collection', label: 'Category', default: 'current' },
    { id: 'show_count', type: 'select', label: 'Product count', options: ['show', 'hide'], default: 'show' },
    { id: 'show_description', type: 'select', label: 'Description', options: ['show', 'hide'], default: 'show' },
    { id: 'show_children', type: 'select', label: 'Subcategories', options: ['show', 'hide'], default: 'show' },
    { id: 'show_image', type: 'select', label: 'Category photo', options: ['show', 'hide'], default: 'show' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo; collection?: CollectionData | null; show_count?: string; show_description?: string; show_children?: string; show_image?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

function Mono({ children }: { children?: ReactNode }) {
  return <span style={{ fontFamily: 'var(--uk-font-accent, var(--uk-font-mono))', fontSize: 12, fontWeight: 500, letterSpacing: '.06em', textTransform: 'uppercase', fontVariantNumeric: 'tabular-nums' }}>{children}</span>;
}

export default function CollectionMasthead(p: Props) {
  const { t, site } = p;
  const c = p.collection && typeof p.collection === 'object' ? p.collection : null;
  if (!c) return null;
  const own = site?.page.kind === 'collection' && (c.url === site.page.path || site.page.path === '/products');
  const count = p.show_count !== 'hide' && typeof c.count === 'number' ? t('collection.count', { count: c.count }) : '';
  const children = p.show_children !== 'hide' ? (Array.isArray(c.children) ? c.children : []).filter((x) => x && x.url && x.name) : [];
  const description = p.show_description !== 'hide' && Array.isArray(c.description) ? c.description : [];
  const image = p.show_image !== 'hide' ? c.image : null;
  const nameStyle = own;
  return (
    <section style={{ overflowWrap: 'anywhere', padding: 'var(--uk-space-7) 0 var(--uk-space-6)', background: p.tone === 'muted' ? 'var(--uk-color-muted-bg)' : undefined, ...sectionColours(p) }}>
      <Container>
        <div className="uk-split" style={{ gridTemplateColumns: image ? 'minmax(0, 1.4fr) minmax(0, 1fr)' : 'minmax(0, 1fr)', gap: 'clamp(28px, 5vw, 72px)', alignItems: 'end' }}>
          <div style={{ display: 'grid', gap: 'var(--uk-space-4)', minWidth: 0 }}>
            <Breadcrumbs items={[t('navigation.home') ? { name: t('navigation.home'), url: '/' } : null, c.parent, { name: c.name, url: c.url }]} label={t('navigation.breadcrumb')} />
            {nameStyle ? (
              <h1 style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontWeight: 700, fontSize: 'clamp(44px, 8vw, 120px)', lineHeight: 0.95, letterSpacing: '-.05em', color: 'var(--uk-color-heading)', overflowWrap: 'anywhere', textWrap: 'balance' }}>{c.name}</h1>
            ) : (
              <h2 style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontWeight: 700, fontSize: 'clamp(36px, 6vw, 88px)', lineHeight: 0.95, letterSpacing: '-.05em', color: 'var(--uk-color-heading)', overflowWrap: 'anywhere', textWrap: 'balance' }}>{c.name}</h2>
            )}
            {count ? <p style={{ margin: 0, color: 'var(--uk-color-text-muted)' }}><Mono>{count}</Mono></p> : null}
            {description.length ? <div style={{ maxWidth: '60ch', fontSize: 'var(--uk-text-lg)', lineHeight: 1.55, color: 'var(--uk-color-text-muted)' }}><RichText value={description} /></div> : null}
            {children.length ? (
              <ul className="uk-cluster" style={{ gap: 8, margin: 0, padding: 0, listStyle: 'none' }}>
                {children.map((x) => <li key={x.url}><a className="uk-chip" href={x.url}>{x.name}</a></li>)}
              </ul>
            ) : null}
          </div>
          {image ? (
            <div className="uk-media" style={{ aspectRatio: '4 / 3', borderRadius: 'var(--uk-radius-image, var(--uk-radius-lg))' }}>
              <Image image={image} sizes="(max-width: 900px) calc(100vw - 48px), 40vw" priority />
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
