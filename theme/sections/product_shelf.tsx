import { useId } from 'react';
import type { ReactNode } from 'react';
import { ActiveFilters, Container, Eyebrow, FilterForm, Heading, Icon, Image, Pagination, Price, QuickAdd, SearchBox, sectionColours, SortSelect } from 'ui-kit';
import type { Money, ProductData, ProductList, SiteInfo, Translate } from 'ui-kit';

// A shelf of the store's products as cards for digital goods. Any product list shows here: a hand-picked row, best
// sellers, the newest, related products, or the page's own list (a category's, all products' or a search's), which also
// gets its bar (count, filters behind a disclosure, sort) and its page links; on the search page, the search box and the
// result count. Every word on a card comes from the store:
//   - the photo (the second photo on hover: a sample page or a detail), else a type cover: the product's own name set
//     large on a tint picked from the palette by its id, so a store without mockups still looks finished;
//   - a line of the product's own attribute values (default "Format": "PDF · EPUB"), from the attributes the merchant
//     names;
//   - the price: "Free" at zero, "From $19" when the product has choices (license tiers), the plan's price and period for
//     a membership sold only by subscription, a sale's two prices; badges for a sale (its percent from Swell's prices),
//     a free product, a bundle and a membership;
//   - a reviews app's rating when one is installed (product.rating), and quick add (ui-kit QuickAdd: a product with
//     nothing to choose is one click to the cart, any other links to its page).
// The second photo, the badges, "From", quick add and the rating are the theme's own settings (theme/config/
// settings_content.json, site.theme_settings), the same on every shelf; the attribute line and the card shape are each
// shelf's own.
export const schema = {
  label: 'Product shelf',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading' },
    { id: 'link_label', type: 'text', label: 'Link label' },
    { id: 'link_href', type: 'url', label: 'Link', default: '/products' },
    { id: 'products', type: 'product_list', label: 'Store products', max: 24, filters: true, default: { from: 'all', sort: 'newest', limit: 8 } },
    { id: 'columns', type: 'select', label: 'Columns', help: 'The most columns shown.', options: ['4', '3', '2'], default: '4' },
    { id: 'ratio', type: 'select', label: 'Card shape', options: ['landscape', 'square', 'portrait', 'cover', 'wide'], default: 'landscape' },
    { id: 'meta', type: 'text', label: 'Line above the name', help: 'Separate attribute names with commas.', default: 'Format' },
    { id: 'filters', type: 'select', label: 'Filters', help: 'Applies to the page\'s own list.', options: ['show', 'hide'], default: 'show' },
    { id: 'show_sort', type: 'select', label: 'Sort', help: 'Applies to the page\'s own list.', options: ['show', 'hide'], default: 'show' },
    { id: 'show_count', type: 'select', label: 'Product count', help: 'Applies to the page\'s own list. Filtered shows it once filters are chosen.', options: ['show', 'filtered', 'hide'], default: 'show' },
    { id: 'search_box', type: 'select', label: 'Search box and heading', help: 'For the search page.', options: ['show', 'hide'], default: 'show' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo;
  eyebrow?: string; heading?: string; link_label?: string; link_href?: string; products?: ProductList | null;
  columns?: string; ratio?: string; meta?: string;
  filters?: string; show_sort?: string; show_count?: string; search_box?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

const RATIOS: Record<string, string> = { landscape: '4 / 3', square: '1 / 1', portrait: '4 / 5', cover: '2 / 3', wide: '16 / 10' };

// Hover and focus (theme styles, scoped to the section): a card's title underlines; a type cover zooms slowly as ui-kit's
// photos do, only for shoppers who don't ask for reduced motion.
export const styles = `
& .ps-card:hover .ps-title, & .ps-card:focus-visible .ps-title { text-decoration: underline; text-decoration-thickness: 1.5px; text-underline-offset: 3px; }
@media (prefers-reduced-motion: no-preference) {
  & .ps-cover { transition: transform .7s cubic-bezier(.2, .7, .2, 1); }
  & .ps-card:hover .ps-cover { transform: scale(1.04); }
}
`;

// Small capitals in the theme's third family (a mono by default): attribute lines, counts and badges.
function Mono({ children, muted = false, size = 11.5 }: { children?: ReactNode; muted?: boolean; size?: number }) {
  return (
    <span style={{ fontFamily: 'var(--uk-font-accent, var(--uk-font-mono))', fontSize: size, fontWeight: 500, letterSpacing: '.06em', textTransform: 'uppercase', color: muted ? 'var(--uk-color-text-subtle)' : 'inherit', overflowWrap: 'anywhere' }}>
      {children}
    </span>
  );
}

// The tint a type cover takes: one of four grounds from the palette, the same for a product every time (from its id).
const COVERS = [
  { background: 'var(--uk-color-tile)', color: 'var(--uk-color-heading)' },
  { background: 'color-mix(in srgb, var(--uk-color-highlight) 22%, var(--uk-color-surface))', color: 'var(--uk-color-heading)' },
  { background: 'var(--uk-color-heading)', color: 'var(--uk-color-bg)' },
  { background: 'var(--uk-color-accent-soft)', color: 'var(--uk-color-heading)' },
];
function coverOf(id: string) {
  const i = [...id].reduce((n, c) => n + c.charCodeAt(0), 0) % COVERS.length;
  return COVERS[i];
}

// The values of the product's attributes with these names, in order, each once.
function metaOf(p: ProductData, names: string[]): string[] {
  const attrs = Array.isArray(p.attributes) ? p.attributes : [];
  const out: string[] = [];
  for (const n of names) {
    const a = attrs.find((x) => x && typeof x.name === 'string' && x.name.trim().toLowerCase() === n);
    for (const v of a && Array.isArray(a.values) ? a.values : []) if (typeof v === 'string' && v.trim() && !/^https?:/i.test(v.trim()) && !out.includes(v.trim())) out.push(v.trim());
  }
  return out.slice(0, 4);
}

// A membership sold only by subscription: its first plan, shown as its price and period.
const onlyPlan = (p: ProductData) => (p.purchase && !p.purchase.standard && !p.purchase.trial && p.purchase.subscription?.plans?.length ? p.purchase.subscription.plans[0] : null);
const hasChoices = (p: ProductData) => (Array.isArray(p.options) ? p.options : []).some((o) => o && o.variant);
const isMoney = (m: unknown): m is Money => !!m && typeof m === 'object' && typeof (m as Money).formatted === 'string';

// A period's unit alone ("month") for one, else its length ("3 months"), in the page's language.
function periodWord(n: number, interval: string, locale?: string): string {
  const unit = interval === 'daily' ? 'day' : interval === 'weekly' ? 'week' : interval === 'yearly' ? 'year' : 'month';
  const tag = locale || 'en-US';
  try {
    if (n !== 1) return new Intl.NumberFormat(tag, { style: 'unit', unit, unitDisplay: 'long' }).format(n);
    return new Intl.NumberFormat(tag, { style: 'unit', unit, unitDisplay: 'long' }).formatToParts(1).filter((x) => x.type === 'unit').map((x) => x.value).join('').trim();
  } catch {
    return unit;
  }
}

function TypeCover({ p, meta }: { p: ProductData; meta: string[] }) {
  const c = coverOf(p.id);
  return (
    <span aria-hidden="true" className="ps-cover" style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 8, padding: '9% 9% 10%', background: c.background, color: c.color, textAlign: 'left' }}>
      <span style={{ display: '-webkit-box', WebkitLineClamp: 4, WebkitBoxOrient: 'vertical', overflow: 'hidden', fontFamily: 'var(--uk-font-heading)', fontWeight: 700, fontSize: 'clamp(17px, 2vw, 30px)', lineHeight: 1.02, letterSpacing: '-.03em', overflowWrap: 'anywhere' }}>{p.name}</span>
      {meta.length ? <span style={{ opacity: 0.8 }}><Mono size={10.5}>{meta.slice(0, 2).join(' · ')}</Mono></span> : null}
    </span>
  );
}

type Look = { ratio: string; meta: string[]; hover: boolean; badges: boolean; from: boolean; quick: boolean; rating: boolean; sizes: string };
type Tag = { text: string; tone: 'sale' | 'mark' | 'ink' | 'plain' };

function Badges({ p, t }: { p: ProductData; t: Translate }) {
  const sold = isMoney(p.price) && !p.available;
  const off = isMoney(p.compare_at) && isMoney(p.price) && p.compare_at.amount > 0 ? Math.round((1 - p.price.amount / p.compare_at.amount) * 100) : 0;
  const tags: Tag[] = [];
  if (sold && t('product.sold_out')) tags.push({ text: t('product.sold_out'), tone: 'plain' });
  else if (off >= 1 && t('product.save')) tags.push({ text: t('product.save', { percent: off }), tone: 'sale' });
  if (isMoney(p.price) && p.price.amount === 0 && !onlyPlan(p) && t('digital.free')) tags.push({ text: t('digital.free'), tone: 'mark' });
  if (p.type === 'bundle' && t('digital.bundle')) tags.push({ text: t('digital.bundle'), tone: 'ink' });
  if (onlyPlan(p) && t('digital.membership')) tags.push({ text: t('digital.membership'), tone: 'ink' });
  if (!tags.length) return null;
  return (
    <span className="uk-card-badges">
      {tags.slice(0, 2).map((b, i) => (
        <span
          key={i}
          className="uk-badge"
          style={{
            borderRadius: 'var(--uk-radius-sm)',
            background: b.tone === 'sale' ? 'var(--uk-color-sale)' : b.tone === 'mark' ? 'var(--uk-color-highlight)' : b.tone === 'ink' ? 'var(--uk-color-heading)' : 'var(--uk-color-surface)',
            color: b.tone === 'sale' ? 'var(--uk-color-bg)' : b.tone === 'ink' ? 'var(--uk-color-bg)' : 'var(--uk-color-heading)',
          }}
        >
          <Mono size={10.5}>{b.text}</Mono>
        </span>
      ))}
    </span>
  );
}

function PriceLine({ p, t, look, locale }: { p: ProductData; t: Translate; look: Look; locale?: string }) {
  const plan = onlyPlan(p);
  let body: ReactNode = null;
  if (plan && isMoney(plan.price) && t('digital.per')) body = t('digital.per', { price: plan.price.formatted, period: periodWord(plan.interval_count, plan.interval, locale) });
  else if (!isMoney(p.price)) return null;
  else if (p.price.amount === 0 && !isMoney(p.compare_at) && t('digital.free')) body = t('digital.free');
  else if (look.from && hasChoices(p) && !isMoney(p.compare_at) && t('digital.from')) body = t('digital.from', { price: p.price.formatted });
  else body = <Price price={p.price} compare={p.compare_at} labels={{ was: t('product.was'), now: t('product.now') }} />;
  return <p style={{ margin: 0, fontSize: 'var(--uk-text-sm)', fontWeight: 600, color: 'var(--uk-color-heading)', fontVariantNumeric: 'tabular-nums' }}>{body}</p>;
}

function Rating({ p, t }: { p: ProductData; t: Translate }) {
  const r = p.rating;
  if (!r || typeof r.average !== 'number' || typeof r.count !== 'number' || r.count < 1) return null;
  const average = Math.round(r.average * 10) / 10;
  return (
    <p style={{ display: 'flex', alignItems: 'center', gap: 4, margin: 0, fontSize: 'var(--uk-text-xs)', color: 'var(--uk-color-text-muted)', fontVariantNumeric: 'tabular-nums' }}>
      <span aria-hidden="true" style={{ display: 'inline-flex', color: 'var(--uk-color-highlight)' }}><Icon name="star" size={14} /></span>
      <span aria-hidden="true">{`${average.toFixed(1)} (${r.count})`}</span>
      {t('product.rating') ? <span className="uk-visually-hidden">{t('product.rating', { average, count: r.count })}</span> : null}
    </p>
  );
}

function Title({ level, children }: { level: 2 | 3; children?: ReactNode }) {
  return level === 2
    ? <h2 className="ps-title" style={{ margin: 0, fontSize: 'var(--uk-text-md)', fontWeight: 600, lineHeight: 1.3, color: 'var(--uk-color-heading)', overflowWrap: 'anywhere' }}>{children}</h2>
    : <h3 className="ps-title" style={{ margin: 0, fontSize: 'var(--uk-text-md)', fontWeight: 600, lineHeight: 1.3, color: 'var(--uk-color-heading)', overflowWrap: 'anywhere' }}>{children}</h3>;
}

function Card({ p, t, look, level, priority, locale }: { p: ProductData; t: Translate; look: Look; level: 2 | 3; priority: boolean; locale?: string }) {
  const meta = metaOf(p, look.meta);
  const second = look.hover && p.image ? (Array.isArray(p.images) ? p.images : []).find((i) => i && i.url && i.url !== p.image!.url) : undefined;
  return (
    <>
      <a href={p.url} className="ps-card" style={{ display: 'grid', gap: 10, color: 'inherit', textDecoration: 'none' }}>
        <span className="uk-media" style={{ display: 'grid', aspectRatio: look.ratio, borderRadius: 'var(--uk-radius-image, var(--uk-radius-md))' }}>
          {p.image ? <Image image={p.image} alt="" sizes={look.sizes} priority={priority} /> : <TypeCover p={p} meta={meta} />}
          {second ? <span className="uk-card-alt"><Image image={second} alt="" sizes={look.sizes} /></span> : null}
          {look.badges ? <Badges p={p} t={t} /> : null}
        </span>
        <span style={{ display: 'grid', gap: 4 }}>
          {meta.length && p.image ? <Mono muted>{meta.join(' · ')}</Mono> : null}
          <Title level={level}>{p.name}</Title>
        </span>
      </a>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '6px 12px', marginTop: 6 }}>
        <div style={{ display: 'grid', gap: 2 }}>
          <PriceLine p={p} t={t} look={look} locale={locale} />
          {look.rating ? <Rating p={p} t={t} /> : null}
        </div>
        {look.quick && !onlyPlan(p) ? <QuickAdd product={p} labels={{ add: t('product.quick_add'), choose: t('product.choose'), was: t('product.was'), now: t('product.now'), sold_out: t('product.sold_out') }} /> : null}
      </div>
    </>
  );
}

export default function ProductShelf(p: Props) {
  const { t, site } = p;
  const anchor = useId();
  const list = p.products && typeof p.products === 'object' ? p.products : null;
  const items = Array.isArray(list?.items) ? list.items.filter((x) => x && typeof x.id === 'string') : [];
  const main = !!list && Array.isArray(list.sort_options) && list.sort_options.length > 0;
  const searchPage = site?.page.kind === 'search';
  const query = typeof list?.query === 'string' ? list.query : '';
  const search = searchPage && p.search_box !== 'hide';
  const chosen = main && Array.isArray(list.active_filters) ? list.active_filters.length : 0;
  if (!items.length && !main && !search) return null;
  const columns = p.columns === '2' ? 2 : p.columns === '3' ? 3 : 4;
  const ratioKey = typeof p.ratio === 'string' ? p.ratio : 'landscape';
  // the theme's card settings as the platform resolves them (every one, defaults filled in); a value of the wrong kind
  // (or site data without theme settings) is the schema's default
  const ts = site?.theme_settings ?? {};
  const on = (id: string, fallback: boolean) => (typeof ts[id] === 'boolean' ? ts[id] as boolean : fallback);
  const look: Look = {
    ratio: Object.hasOwn(RATIOS, ratioKey) ? RATIOS[ratioKey] : RATIOS.landscape,
    meta: (p.meta ?? '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean).slice(0, 3),
    hover: on('card_second_photo', true), badges: on('card_badges', true), from: on('card_from_price', true), quick: on('card_add', true), rating: on('card_rating', true),
    sizes: columns === 2 ? '(max-width: 900px) calc(50vw - 30px), 640px' : columns === 3 ? '(max-width: 900px) calc(50vw - 30px), 420px' : '(max-width: 900px) calc(50vw - 30px), 320px',
  };
  const head = p.eyebrow || p.heading || p.link_label;
  const countText = main && p.show_count !== 'hide' && (p.show_count !== 'filtered' || chosen > 0) ? (searchPage ? (query && items.length ? t('search.results', { count: list.total, query }) : '') : t('collection.count', { count: list.total })) : '';
  const filterForm = main && !searchPage && p.filters !== 'hide' && (list.filters.length > 0 || chosen > 0) ? (
    <FilterForm list={list} labels={{ apply: t('common.apply'), min: t('filter.min'), max: t('filter.max'), count: t('filter.count_word'), remove: t('filter.remove') }} anchor={anchor} active={false} />
  ) : null;
  const sort = main && items.length && p.show_sort !== 'hide' ? (
    <SortSelect
      list={list}
      anchor={anchor}
      labels={{
        label: t('sort.label'), apply: t('common.apply'), featured: searchPage ? t('search.sort_best_match') : t('sort.featured'), best_selling: t('sort.best_selling'),
        newest: t('sort.newest'), price_asc: t('sort.price_low'), price_desc: t('sort.price_high'), name: t('sort.name'),
      }}
    />
  ) : null;
  const empty = !items.length ? (searchPage ? (query ? t('search.empty') : '') : chosen ? t('filter.empty') : t('collection.empty')) : '';
  const cls = columns === 2 ? 'uk-grid uk-grid--2 uk-grid--products' : columns === 3 ? 'uk-grid uk-grid--3 uk-grid--products' : 'uk-grid uk-grid--4 uk-grid--products';
  return (
    <section id={main ? anchor : undefined} style={{ padding: `${head || search ? 'var(--uk-section-sm)' : 'var(--uk-space-6)'} 0 var(--uk-section-sm)`, background: p.tone === 'muted' ? 'var(--uk-color-muted-bg)' : undefined, ...sectionColours(p) }}>
      <Container>
        {search ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 'var(--uk-space-4)', maxWidth: 760, marginBottom: 'var(--uk-space-7)' }}>
            {t('search.search') ? <Heading level={1} size="xl">{t('search.search')}</Heading> : null}
            <SearchBox query={query} labels={{ field: t('search.field'), button: t('search.search') }} />
          </div>
        ) : null}
        {head ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', columnGap: 24, rowGap: 12, marginBottom: 'var(--uk-space-6)' }}>
            <div style={{ maxWidth: 760 }}>
              {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
              {p.heading ? <Heading>{p.heading}</Heading> : null}
            </div>
            {p.link_label ? <a className="uk-link" href={p.link_href}>{p.link_label}</a> : null}
          </div>
        ) : null}
        {main && (countText || sort) ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, paddingBottom: 'var(--uk-space-4)', borderBottom: '1px solid var(--uk-color-line)' }}>
            {countText ? <p style={{ margin: 0, color: 'var(--uk-color-text-muted)' }}><Mono>{countText}</Mono></p> : <span />}
            {sort}
          </div>
        ) : null}
        {filterForm && t('filter.button') ? (
          // closed even while filters are chosen, so a filtered page opens at its products; the chosen filters'
          // removal links under it
          <>
            <details className="uk-disclosure">
              <summary>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}><Icon name="sliders" size={18} />{chosen ? `${t('filter.button')} (${chosen})` : t('filter.button')}</span>
                <Icon name="chevron" size={18} />
              </summary>
              <div style={{ maxWidth: 640 }}>{filterForm}</div>
            </details>
            <ActiveFilters list={list} labels={{ remove: t('filter.remove') }} anchor={anchor} />
          </>
        ) : null}
        {empty ? <p style={{ margin: 'var(--uk-space-6) 0 0', fontSize: 'var(--uk-text-md)', color: 'var(--uk-color-text-muted)' }}>{empty}</p> : null}
        {items.length ? (
          <ul className={cls} style={{ marginTop: main ? 'var(--uk-space-6)' : undefined, rowGap: 'var(--uk-space-7)' }}>
            {items.map((x, i) => (
              <li key={x.id} style={{ minWidth: 0 }}>
                <Card p={x} t={t} look={look} level={head || search ? 3 : 2} priority={main && i < columns} locale={site?.locale} />
              </li>
            ))}
          </ul>
        ) : null}
        {main && list.pages > 1 && (list.prev_url || list.next_url) ? (
          <div style={{ marginTop: 'var(--uk-space-7)' }}>
            <Pagination list={list} prev={t('pagination.previous')} next={t('pagination.next')} label={t('pagination.label')} page={t('pagination.page')} of={t('pagination.of')} anchor={anchor} />
          </div>
        ) : null}
      </Container>
    </section>
  );
}
