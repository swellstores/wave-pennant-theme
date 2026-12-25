import type { ReactNode } from 'react';
import { Container, Eyebrow, Heading, Price, sectionColours, Text } from 'ui-kit';
import type { Money, ProductData, SiteInfo, Translate } from 'ui-kit';

// License tiers side by side. On a product page the columns are the product's own license tiers: the values of its
// variant option named in the theme's settings (site.theme_settings.license_option, default "License"), each with its
// price from Swell (the lowest, after "From", when other choices change it) and its button: a product whose only choice
// is the license adds that tier straight to the cart; a product with more choices selects it in the buy box. The rows are the merchant's own license terms ("Client
// work: no / yes / yes"), which only the merchant can write: a value of yes (or ✓) shows a tick, no (or a dash, or
// nothing) a dash, anything else as written. On a page without a product (a license page), the columns are the tiers'
// names typed below and have no price or button. Nothing on a product without license tiers. The section is the target
// of the buy box's "Compare licenses" link (#licenses). A license page shows it once the merchant writes the terms.
export const schema = {
  label: 'License comparison',
  fields: [
    { id: 'product', type: 'product', label: 'Product', default: 'current' },
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Choose your license' },
    { id: 'intro', type: 'textarea', label: 'Intro' },
    { id: 'layout', type: 'select', label: 'Layout', options: ['cards', 'table'], default: 'cards' },
    {
      id: 'tiers', type: 'list', label: 'Tiers, in the order of the option\'s values', max: 4,
      item: [
        { id: 'name', type: 'text', label: 'Name', help: 'For a page without a product.' },
        { id: 'note', type: 'text', label: 'One line about it' },
        { id: 'popular', type: 'select', label: 'Mark as most popular', options: ['no', 'yes'], default: 'no' },
      ],
      default: [],
    },
    {
      id: 'rows', type: 'list', label: 'Terms', help: 'Write yes, no or your own words, one per tier.', max: 14,
      item: [
        { id: 'label', type: 'text', label: 'Use' },
        { id: 'a', type: 'text', label: 'First tier' },
        { id: 'b', type: 'text', label: 'Second tier' },
        { id: 'c', type: 'text', label: 'Third tier' },
        { id: 'd', type: 'text', label: 'Fourth tier' },
      ],
      default: [],
    },
    { id: 'terms_label', type: 'text', label: 'Link to the full terms: label' },
    { id: 'terms_href', type: 'url', label: 'Link to the full terms' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Row = { label?: string; a?: string; b?: string; c?: string; d?: string };
type Tier = { name?: string; note?: string; popular?: string };
type Props = {
  t: Translate; site?: SiteInfo; product?: ProductData | null; eyebrow?: string; heading?: string; intro?: string; layout?: string;
  tiers?: Tier[]; rows?: Row[]; terms_label?: string; terms_href?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

// One column: a tier with its price and how to buy it.
type Col = {
  name: string; note: string; popular: boolean; price: Money | null; from: boolean; available: boolean;
  add: { variant: string; field: string; value: string } | null; href: string | null;
};

const YES = new Set(['yes', 'y', 'true', '✓', '✔', 'included']);
const NO = new Set(['', 'no', 'n', 'false', '-', '–', '—', 'none', 'not included']);
const isMoney = (m: unknown): m is Money => !!m && typeof m === 'object' && typeof (m as Money).formatted === 'string';

function Mark({ value, t }: { value: string; t: Translate }) {
  const v = value.trim().toLowerCase();
  if (YES.has(v)) {
    return (
      <span style={{ display: 'inline-grid', placeItems: 'center', width: 22, height: 22, flex: 'none', borderRadius: 'var(--uk-radius-pill)', background: 'var(--uk-color-heading)', color: 'var(--uk-color-bg)' }}>
        <svg viewBox="0 0 24 24" width={14} height={14} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
        {t('license.included') ? <span className="uk-visually-hidden">{t('license.included')}</span> : null}
      </span>
    );
  }
  if (NO.has(v)) {
    return (
      <span style={{ display: 'inline-grid', placeItems: 'center', width: 22, height: 22, flex: 'none', color: 'var(--uk-color-text-subtle)' }}>
        <span aria-hidden="true" style={{ width: 12, height: 2, borderRadius: 2, background: 'currentColor' }} />
        {t('license.not_included') ? <span className="uk-visually-hidden">{t('license.not_included')}</span> : null}
      </span>
    );
  }
  return <span style={{ fontSize: 'var(--uk-text-sm)', fontWeight: 600, color: 'var(--uk-color-heading)' }}>{value}</span>;
}

function Mono({ children }: { children?: ReactNode }) {
  return <span style={{ fontFamily: 'var(--uk-font-accent, var(--uk-font-mono))', fontSize: 11, fontWeight: 500, letterSpacing: '.06em', textTransform: 'uppercase' }}>{children}</span>;
}

// The product's license tiers as columns, or the typed tiers' names on a page without a product.
function columnsOf(p: Props): { cols: Col[]; product: ProductData | null } {
  const tiers = Array.isArray(p.tiers) ? p.tiers : [];
  const extra = (i: number) => ({ note: tiers[i]?.note?.trim() ?? '', popular: tiers[i]?.popular === 'yes' });
  // the editor's labeled sample (an unset field) is no product: a license page shows the typed tiers
  const item = p.product && typeof p.product === 'object' && !p.product.sample ? p.product : null;
  if (!item) return { cols: tiers.flatMap((x, i) => (x?.name?.trim() ? [{ name: x.name.trim(), ...extra(i), price: null, from: false, available: true, add: null, href: null }] : [])), product: null };
  const option = p.site?.theme_settings?.license_option;
  const want = (typeof option === 'string' ? option : 'License').trim().toLowerCase();
  const variantOptions = (Array.isArray(item.options) ? item.options : []).filter((o) => o && o.variant);
  const opt = variantOptions.find((o) => typeof o.name === 'string' && (o.name.trim().toLowerCase() === want || (want === 'license' && o.name.trim().toLowerCase() === 'licence')));
  if (!opt || !want) return { cols: [], product: item };
  const variants = Array.isArray(item.variants) ? item.variants : [];
  const only = variantOptions.length === 1;
  const cols = (Array.isArray(opt.choices) ? opt.choices : []).slice(0, 4).map((c, i): Col => {
    const having = variants.filter((v) => v && Array.isArray(v.option_ids) && v.option_ids.includes(c.id));
    const priced = having.filter((v) => isMoney(v.price)).sort((a, b) => a.price!.amount - b.price!.amount);
    const low = priced[0]?.price ?? (having.length ? null : item.price);
    const from = priced.length > 1 && priced.at(-1)!.price!.amount !== priced[0].price!.amount;
    const one = only && having.length === 1 && item.bundle_choices !== true ? having[0] : null;
    return {
      name: c.name, ...extra(i), price: low ?? null, from, available: having.length ? having.some((v) => v.available) : c.available !== false,
      add: one ? { variant: one.id, field: `option[${opt.id}]`, value: c.id || c.name } : null,
      href: one ? null : `${c.url}#buy`,
    };
  });
  return { cols, product: item };
}

function Buy({ col, product, t }: { col: Col; product: ProductData | null; t: Translate }) {
  if (!product) return null;
  if (!col.available) return t('product.sold_out') ? <button type="button" className="uk-button uk-button--secondary uk-button--full" disabled>{t('product.sold_out')}</button> : null;
  if (col.add && t('product.add_to_cart')) {
    return (
      <form method="post" action="/cart/add" data-site-form="cart-add" style={{ margin: 0 }}>
        <input type="hidden" name="product_id" value={product.id} />
        <input type="hidden" name="variant_id" value={col.add.variant} />
        <input type="hidden" name={col.add.field} value={col.add.value} />
        {product.purchase?.subscription || product.purchase?.trial ? <input type="hidden" name="purchase_option[type]" value="standard" /> : null}
        <input type="hidden" name="quantity" value="1" />
        <button type="submit" className={col.popular ? 'uk-button uk-button--primary uk-button--full' : 'uk-button uk-button--secondary uk-button--full'}>
          {t('product.add_to_cart')}
          {t('license.add_named') ? <span className="uk-visually-hidden">{`, ${t('license.add_named', { name: col.name })}`}</span> : null}
        </button>
      </form>
    );
  }
  if (col.href && t('license.choose')) {
    return (
      <a className={col.popular ? 'uk-button uk-button--primary uk-button--full' : 'uk-button uk-button--secondary uk-button--full'} href={col.href}>
        {t('license.choose')}
        {t('license.choose_named') ? <span className="uk-visually-hidden">{`, ${t('license.choose_named', { name: col.name })}`}</span> : null}
      </a>
    );
  }
  return null;
}

function PriceTag({ col, t }: { col: Col; t: Translate }) {
  if (!col.price) return null;
  return (
    <p style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontSize: 34, fontWeight: 700, letterSpacing: '-.03em', lineHeight: 1, color: 'var(--uk-color-heading)', fontVariantNumeric: 'tabular-nums' }}>
      {col.from && t('digital.from') ? t('digital.from', { price: col.price.formatted }) : <Price price={col.price} />}
    </p>
  );
}

const cellOf = (r: Row, i: number) => (i === 0 ? r.a : i === 1 ? r.b : i === 2 ? r.c : r.d) ?? '';

function Cards({ cols, rows, product, t }: { cols: Col[]; rows: Row[]; product: ProductData | null; t: Translate }) {
  return (
    <ul style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${cols.length > 3 ? 220 : 260}px), 1fr))`, gap: 'var(--uk-space-4)', margin: 0, padding: 0, listStyle: 'none', alignItems: 'stretch' }}>
      {cols.map((c, i) => (
        <li key={i} style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: 'var(--uk-space-4)', padding: 'var(--uk-space-5)', borderRadius: 'var(--uk-radius-lg)', background: 'var(--uk-color-surface)', boxShadow: c.popular ? 'inset 0 0 0 2px var(--uk-color-heading)' : 'inset 0 0 0 1px var(--uk-color-line-strong)' }}>
          <div style={{ display: 'grid', gap: 10 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <h3 style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-heading-sm)', fontWeight: 700, letterSpacing: '-.02em', color: 'var(--uk-color-heading)' }}>{c.name}</h3>
              {c.popular && t('license.popular') ? <span className="uk-badge" style={{ borderRadius: 'var(--uk-radius-sm)', background: 'var(--uk-color-highlight)', color: 'var(--uk-color-heading)' }}><Mono>{t('license.popular')}</Mono></span> : null}
            </div>
            <PriceTag col={c} t={t} />
            {c.note ? <p style={{ margin: 0, fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>{c.note}</p> : null}
          </div>
          {rows.length ? (
            <ul style={{ display: 'grid', gap: 10, margin: 0, padding: 'var(--uk-space-4) 0 0', listStyle: 'none', borderTop: '1px solid var(--uk-color-line)' }}>
              {rows.map((r, j) => {
                const v = cellOf(r, i);
                const dim = NO.has(v.trim().toLowerCase());
                const worded = !dim && !YES.has(v.trim().toLowerCase());
                return (
                  <li key={j} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 'var(--uk-text-sm)', color: dim ? 'var(--uk-color-text-subtle)' : 'var(--uk-color-ink)' }}>
                    <Mark value={worded ? 'yes' : v} t={t} />
                    <span style={{ flex: 1, minWidth: 0 }}>{r.label}</span>
                    {worded ? <span style={{ fontWeight: 600, color: 'var(--uk-color-heading)', textAlign: 'end' }}>{v}</span> : null}
                  </li>
                );
              })}
            </ul>
          ) : null}
          {product ? <div style={{ marginTop: 'auto' }}><Buy col={c} product={product} t={t} /></div> : null}
        </li>
      ))}
    </ul>
  );
}

function Table({ cols, rows, product, t, caption }: { cols: Col[]; rows: Row[]; product: ProductData | null; t: Translate; caption: string }) {
  return (
    <div style={{ position: 'relative', overflowX: 'auto', margin: '0 calc(var(--uk-gutter) * -1)', padding: '0 var(--uk-gutter)' }}>
      <table style={{ width: '100%', minWidth: 120 + cols.length * 150, borderCollapse: 'separate', borderSpacing: 0, fontSize: 'var(--uk-text-sm)' }}>
        {caption ? <caption className="uk-visually-hidden">{caption}</caption> : null}
        <thead>
          <tr>
            <th scope="col" style={{ position: 'sticky', insetInlineStart: 0, zIndex: 1, paddingBlock: '0 16px', paddingInline: '0 16px', textAlign: 'start', verticalAlign: 'bottom', background: 'var(--uk-color-bg)', color: 'var(--uk-color-text-muted)', fontWeight: 400 }}><Mono>{t('license.use')}</Mono></th>
            {cols.map((c, i) => (
              <th key={i} scope="col" style={{ padding: '18px 16px 16px', textAlign: 'start', verticalAlign: 'top', borderRadius: 'var(--uk-radius-md) var(--uk-radius-md) 0 0', background: c.popular ? 'var(--uk-color-accent-soft)' : undefined }}>
                <span style={{ display: 'grid', gap: 10 }}>
                  <span style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-heading-sm)', fontWeight: 700, letterSpacing: '-.02em', color: 'var(--uk-color-heading)' }}>
                    {c.name}
                    {c.popular && t('license.popular') ? <span className="uk-badge" style={{ borderRadius: 'var(--uk-radius-sm)', background: 'var(--uk-color-highlight)', color: 'var(--uk-color-heading)' }}><Mono>{t('license.popular')}</Mono></span> : null}
                  </span>
                  <PriceTag col={c} t={t} />
                  {c.note ? <span style={{ fontWeight: 400, color: 'var(--uk-color-text-muted)' }}>{c.note}</span> : null}
                  {product ? <Buy col={c} product={product} t={t} /> : null}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, j) => (
            <tr key={j}>
              <th scope="row" style={{ position: 'sticky', insetInlineStart: 0, zIndex: 1, paddingBlock: 14, paddingInline: '0 16px', textAlign: 'start', fontWeight: 500, borderTop: '1px solid var(--uk-color-line)', background: 'var(--uk-color-bg)', color: 'var(--uk-color-ink)' }}>{r.label}</th>
              {cols.map((c, i) => (
                <td key={i} style={{ padding: '14px 16px', borderTop: '1px solid var(--uk-color-line)', background: c.popular ? 'var(--uk-color-accent-soft)' : undefined }}><Mark value={cellOf(r, i)} t={t} /></td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function LicenseCompare(p: Props) {
  const { t } = p;
  const { cols, product } = columnsOf(p);
  if (!cols.length) return null;
  const rows = (Array.isArray(p.rows) ? p.rows : []).filter((r) => r && typeof r.label === 'string' && r.label.trim());
  if (!product && !rows.length) return null;
  return (
    <section id="licenses" style={{ padding: 'var(--uk-section-sm) 0', scrollMarginTop: 24, ...sectionColours(p) }}>
      <Container>
        {p.eyebrow || p.heading || p.intro ? (
          <div style={{ maxWidth: 720, marginBottom: 'var(--uk-space-6)' }}>
            {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
            {p.heading ? <Heading>{p.heading}</Heading> : null}
            {p.intro ? <Text tone="muted">{p.intro}</Text> : null}
          </div>
        ) : null}
        {p.layout === 'table' && rows.length ? <Table cols={cols} rows={rows} product={product} t={t} caption={p.heading ?? ''} /> : <Cards cols={cols} rows={rows} product={product} t={t} />}
        {p.terms_label && p.terms_href ? <p style={{ margin: 'var(--uk-space-5) 0 0' }}><a className="uk-link" href={p.terms_href}>{p.terms_label}</a></p> : null}
      </Container>
    </section>
  );
}
