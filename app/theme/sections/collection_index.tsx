import type { ReactNode } from 'react';
import { Container, Eyebrow, Heading, Icon, Image, sectionColours } from 'ui-kit';
import type { CollectionData, SiteInfo, Translate } from 'ui-kit';

// The store's categories as a type-led index: numbered rows with each category's name set large and its photo small at
// the end, or as tiles (the photo, else the name on a tint). The store's top categories, the ones chosen, or the
// categories page's own list (then the page's heading, and its empty text when the store has none).
export const schema = {
  label: 'Category index',
  fields: [
    { id: 'collections', type: 'collection_list', label: 'Categories', max: 24, default: { from: 'top', limit: 8 } },
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Browse by category' },
    { id: 'link_label', type: 'text', label: 'Link label' },
    { id: 'link_href', type: 'url', label: 'Link', default: '/categories' },
    { id: 'layout', type: 'select', label: 'Layout', options: ['index', 'tiles'], default: 'index' },
    { id: 'images', type: 'select', label: 'Category photos', options: ['show', 'hide'], default: 'show' },
    { id: 'page_list', type: 'select', label: 'The categories page\'s own list', help: 'Its heading is the page\'s.', options: ['no', 'yes'], default: 'no' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

// Hover and focus (theme styles, scoped to the section): an index row's arrow fills with ink and its name slides a little
// (only for shoppers who don't ask for reduced motion); a tile's name underlines.
export const styles = `
& .ci-row { display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center; gap: clamp(14px, 3vw, 40px); padding: clamp(14px, 2vw, 22px) 0; color: var(--uk-color-heading); text-decoration: none; }
& .ci-row--photo { grid-template-columns: auto minmax(0, 1fr) auto auto; }
@media (max-width: 900px) { & .ci-row--photo { grid-template-columns: auto minmax(0, 1fr) auto; } }
& .ci-name { font-family: var(--uk-font-heading); font-size: clamp(26px, 4.4vw, 60px); font-weight: 700; line-height: 1; letter-spacing: -.04em; overflow-wrap: anywhere; }
& .ci-go { transition: background-color .2s ease, color .2s ease, box-shadow .2s ease; }
& .ci-row:hover .ci-go, & .ci-row:focus-visible .ci-go { background: var(--uk-color-heading); color: var(--uk-color-bg); box-shadow: none; }
& .ci-tile:hover .ci-label, & .ci-tile:focus-visible .ci-label { text-decoration: underline; text-underline-offset: 3px; }
@media (prefers-reduced-motion: no-preference) {
  & .ci-name { transition: transform .35s cubic-bezier(.2, .7, .2, 1); }
  & .ci-row:hover .ci-name { transform: translateX(calc(10px * var(--uk-dir, 1))); }
}
`;

type Props = {
  t: Translate; site?: SiteInfo; collections?: CollectionData[] | null; eyebrow?: string; heading?: string; link_label?: string; link_href?: string;
  layout?: string; images?: string; page_list?: string; tone?: string; background_colour?: string; text_colour?: string; accent_colour?: string;
};

const TINTS = ['var(--uk-color-tile)', 'color-mix(in srgb, var(--uk-color-highlight) 22%, var(--uk-color-surface))', 'var(--uk-color-accent-soft)', 'var(--uk-color-muted-bg)'];

function Mono({ children }: { children?: ReactNode }) {
  return <span style={{ fontFamily: 'var(--uk-font-accent, var(--uk-font-mono))', fontSize: 12, fontWeight: 500, letterSpacing: '.06em', textTransform: 'uppercase', fontVariantNumeric: 'tabular-nums' }}>{children}</span>;
}

export default function CollectionIndex(p: Props) {
  const { t, site } = p;
  const own = p.page_list === 'yes' && site?.page.kind === 'categories';
  const list = (Array.isArray(p.collections) ? p.collections : []).filter((c) => c && typeof c.url === 'string' && c.name);
  if (!list.length && !(own && t('collection.no_categories'))) return null;
  const photos = p.images !== 'hide';
  const head = p.eyebrow || p.heading || p.link_label;
  return (
    <section style={{ overflowWrap: 'anywhere', padding: own ? 'var(--uk-space-7) 0 var(--uk-section-md)' : 'var(--uk-section-sm) 0', background: p.tone === 'muted' ? 'var(--uk-color-muted-bg)' : undefined, ...sectionColours(p) }}>
      <Container>
        {head ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', columnGap: 24, rowGap: 12, marginBottom: 'var(--uk-space-6)' }}>
            <div>
              {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
              {p.heading ? <Heading level={own ? 1 : 2} size={own ? 'xl' : undefined}>{p.heading}</Heading> : null}
            </div>
            {p.link_label && !own ? <a className="uk-link" href={p.link_href}>{p.link_label}</a> : null}
          </div>
        ) : null}
        {!list.length ? <p style={{ margin: 0, color: 'var(--uk-color-text-muted)' }}>{t('collection.no_categories')}</p> : null}
        {list.length && p.layout === 'tiles' ? (
          <ul className="uk-grid uk-grid--4 uk-grid--products" style={{ rowGap: 'var(--uk-space-5)' }}>
            {list.map((c, i) => (
              <li key={c.url}>
                <a href={c.url} className="ci-tile" style={{ display: 'grid', gap: 10, color: 'inherit', textDecoration: 'none' }}>
                  <span className="uk-media" style={{ display: 'grid', aspectRatio: '4 / 3', background: TINTS.at(i % TINTS.length) }}>
                    {photos && c.image ? <Image image={c.image} alt="" sizes="(max-width: 900px) 50vw, 320px" /> : (
                      <span aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'flex-end', padding: '9%', fontFamily: 'var(--uk-font-heading)', fontWeight: 700, fontSize: 'clamp(20px, 2.4vw, 34px)', lineHeight: 1, letterSpacing: '-.035em', color: 'var(--uk-color-heading)', overflowWrap: 'anywhere' }}>{c.name}</span>
                    )}
                  </span>
                  <span className="ci-label" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, fontWeight: 600, color: 'var(--uk-color-heading)' }}>
                    {own ? <h2 style={{ margin: 0, fontSize: 'var(--uk-text-md)', fontWeight: 600 }}>{c.name}</h2> : <h3 style={{ margin: 0, fontSize: 'var(--uk-text-md)', fontWeight: 600 }}>{c.name}</h3>}
                    <Icon name="arrow" size={18} />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        ) : list.length ? (
          <ol style={{ margin: 0, padding: 0, listStyle: 'none', borderTop: '1px solid var(--uk-color-line-strong)' }}>
            {list.map((c, i) => (
              <li key={c.url} style={{ borderBottom: '1px solid var(--uk-color-line-strong)' }}>
                <a href={c.url} className={photos && c.image ? 'ci-row ci-row--photo' : 'ci-row'}>
                  <span style={{ color: 'var(--uk-color-text-subtle)' }}><Mono>{String(i + 1).padStart(2, '0')}</Mono></span>
                  <span className="ci-name">{c.name}</span>
                  {photos && c.image ? (
                    <span className="uk-media uk-hide-sm" style={{ width: 'clamp(84px, 9vw, 132px)', aspectRatio: '4 / 3', borderRadius: 'var(--uk-radius-sm)' }}><Image image={c.image} alt="" sizes="132px" /></span>
                  ) : null}
                  <span className="ci-go" style={{ display: 'grid', placeItems: 'center', width: 44, height: 44, borderRadius: 'var(--uk-radius-pill)', boxShadow: 'inset 0 0 0 1px var(--uk-color-line-strong)' }}><Icon name="arrow" size={18} /></span>
                </a>
              </li>
            ))}
          </ol>
        ) : null}
      </Container>
    </section>
  );
}
