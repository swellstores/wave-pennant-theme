import type { ReactNode } from 'react';
import { Container, Image, Price, sectionColours } from 'ui-kit';
import type { ImageData, Money, ProductData, ProductList, SiteInfo, Translate } from 'ui-kit';

// A bundle, sold as one product: its products fanned out as covers, its name, what's in it (Swell's bundle items with
// their quantities, or the products chosen below), its price with the sale price struck through and the saving (both from
// Swell's prices), what the products cost one by one when they are chosen below ("Worth $186 bought separately"), and a
// button that adds the bundle (a link to its page when it has choices to make). The bundle: the one chosen, else the page's
// own on a product page, else the first bundle product in the list below. Nothing without one.
export const schema = {
  label: 'Bundle offer',
  fields: [
    { id: 'product', type: 'product', label: 'Bundle', help: 'Leave empty to use the first bundle in the list below.' },
    { id: 'products', type: 'product_list', label: 'Look for a bundle in', max: 24, default: { from: 'all', sort: 'best_selling', limit: 24 } },
    { id: 'items', type: 'product_list', label: 'Products in it', help: 'Their photos and prices are shown.', max: 6 },
    { id: 'eyebrow', type: 'text', label: 'Eyebrow', help: 'Leave empty to show "Bundle".' },
    { id: 'heading', type: 'text', label: 'Heading', help: 'Leave empty to use the bundle\'s name.' },
    { id: 'text', type: 'textarea', label: 'Text', help: 'Leave empty to use the start of its description.' },
    { id: 'align', type: 'select', label: 'Covers', options: ['left', 'right'], default: 'left' },
    { id: 'tone', type: 'select', label: 'Background', options: ['muted', 'page', 'inverse'], default: 'muted' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo; product?: ProductData | null; products?: ProductList | null; items?: ProductList | null;
  eyebrow?: string; heading?: string; text?: string; align?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

const isMoney = (m: unknown): m is Money => !!m && typeof m === 'object' && typeof (m as Money).formatted === 'string' && typeof (m as Money).amount === 'number';
const COVERS = ['var(--uk-color-tile)', 'color-mix(in srgb, var(--uk-color-highlight) 24%, var(--uk-color-surface))', 'var(--uk-color-accent-soft)', 'var(--uk-color-surface)'];
// From the start; on a page read right to left the whole fan mirrors (--uk-dir, the tilts too).
const FAN = [
  { start: '2%', top: '14%', tilt: -9 },
  { start: '19%', top: '6%', tilt: -3 },
  { start: '36%', top: '9%', tilt: 3.5 },
  { start: '52%', top: '16%', tilt: 9 },
];
function moneyText(amount: number, currency: string, locale?: string): string {
  try {
    // the mark after an Arabic price keeps its "US$" together, as the store's own prices do
    return new Intl.NumberFormat(locale || 'en-US', { style: 'currency', currency }).format(amount).replace(/([\u200f\u0660-\u0669].*[A-Z]\p{Sc})$/u, '$1\u200e');
  } catch {
    return amount.toFixed(2);
  }
}

function Mono({ children }: { children?: ReactNode }) {
  return <span style={{ fontFamily: 'var(--uk-font-accent, var(--uk-font-mono))', fontSize: 11.5, fontWeight: 600, letterSpacing: '.06em', textTransform: 'uppercase' }}>{children}</span>;
}

type Cover = { key: string; name: string; image: ImageData | null };

function Fan({ covers }: { covers: Cover[] }) {
  const shown = covers.slice(0, 4);
  if (shown.length === 1) {
    const c = shown[0];
    return (
      <div aria-hidden="true" style={{ display: 'grid', placeItems: 'center', width: '100%', aspectRatio: '5 / 4' }}>
        <span className="uk-media" style={{ position: 'relative', width: '56%', aspectRatio: '3 / 4', transform: 'rotate(-3deg)', borderRadius: 'var(--uk-radius-image, var(--uk-radius-md))', boxShadow: '0 1px 2px rgba(0,0,0,.08), 0 24px 48px rgba(0,0,0,.16)', background: 'var(--uk-color-heading)' }}>
          {c.image ? <Image image={c.image} alt="" sizes="(max-width: 900px) 56vw, 340px" /> : (
            <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'flex-end', padding: '12%', fontFamily: 'var(--uk-font-heading)', fontWeight: 700, fontSize: 'clamp(20px, 2.6vw, 36px)', lineHeight: 1.02, letterSpacing: '-.035em', color: 'var(--uk-color-bg)', overflowWrap: 'anywhere' }}>{c.name}</span>
          )}
        </span>
      </div>
    );
  }
  const offset = (4 - shown.length) * 8;
  return (
    <div aria-hidden="true" style={{ position: 'relative', width: '100%', aspectRatio: '5 / 4' }}>
      {shown.map((c, i) => {
        const at = FAN[i];
        const bg = COVERS[i];
        return (
          <span key={c.key} className="uk-media" style={{ position: 'absolute', insetInlineStart: `calc(${at.start} + ${offset}%)`, top: at.top, width: '44%', aspectRatio: '3 / 4', transform: `rotate(calc(${at.tilt}deg * var(--uk-dir, 1)))`, borderRadius: 'var(--uk-radius-image, var(--uk-radius-md))', boxShadow: '0 1px 2px rgba(0,0,0,.08), 0 18px 40px rgba(0,0,0,.14)', background: bg }}>
            {c.image ? <Image image={c.image} alt="" sizes="(max-width: 900px) 45vw, 260px" /> : (
              <span style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'flex-end', padding: '12%', fontFamily: 'var(--uk-font-heading)', fontWeight: 700, fontSize: 'clamp(15px, 1.7vw, 24px)', lineHeight: 1.04, letterSpacing: '-.03em', color: 'var(--uk-color-heading)', overflowWrap: 'anywhere' }}>{c.name}</span>
            )}
          </span>
        );
      })}
    </div>
  );
}

// a dark text color of the merchant's own can't be read on the dark band: the band's own light words stay
const dim = (c?: string) => !!c && [1, 3, 5].reduce((n, i) => n + parseInt(c.slice(i, i + 2), 16) * (i === 1 ? 0.299 : i === 3 ? 0.587 : 0.114), 0) < 150;

export default function BundleOffer(p: Props) {
  const { t, site } = p;
  // In the editor an unset field holds a labeled sample (sample: true): a real bundle in the list wins over it, and the
  // sample shows only to preview the layout on a store with none.
  const chosen = p.product && typeof p.product === 'object' ? p.product : null;
  const listed = (Array.isArray(p.products?.items) ? p.products!.items : []).find((x) => x && x.type === 'bundle' && !x.sample);
  const item = chosen && !chosen.sample ? chosen : listed ?? chosen;
  if (!item) return null;
  const picked = (Array.isArray(p.items?.items) ? p.items!.items : []).filter((x) => x && typeof x.id === 'string' && x.id !== item.id && (item.sample || !x.sample));
  const lines = picked.length
    ? picked.map((x) => ({ name: x.name, url: x.url as string | null, quantity: 1 }))
    : (Array.isArray(item.bundle) ? item.bundle : []).map((b) => ({ name: b.name, url: b.url, quantity: b.quantity }));
  const covers: Cover[] = picked.length
    ? picked.map((x) => ({ key: x.id, name: x.name, image: x.image }))
    : lines.length ? lines.map((l, i) => ({ key: `${i}`, name: l.name, image: null })) : [{ key: item.id, name: item.name, image: item.image }];
  const off = isMoney(item.compare_at) && isMoney(item.price) && item.compare_at.amount > 0 ? Math.round((1 - item.price.amount / item.compare_at.amount) * 100) : 0;
  const sum = picked.reduce((n, x) => n + (isMoney(x.price) ? x.price.amount : 0), 0);
  const worth = isMoney(item.price) && picked.length > 1 && picked.every((x) => isMoney(x.price) && x.price.currency === item.price!.currency) && sum > item.price.amount ? moneyText(sum, item.price.currency, site?.locale) : '';
  const simple = item.available && item.purchase?.standard === true && item.bundle_choices !== true && isMoney(item.price) && !(Array.isArray(item.options) ? item.options : []).some((o) => o && (o.variant || o.required));
  const text = p.text || item.summary;
  const inverse = p.tone === 'inverse';
  return (
    <section style={{ padding: 0, overflowWrap: 'anywhere', '--x-ink': 'var(--uk-color-heading)', '--x-paper': 'var(--uk-color-bg)' }}>
      <div
        style={{
          padding: 'var(--uk-section-md) 0',
          background: inverse ? 'var(--x-ink)' : p.tone === 'page' ? undefined : 'var(--uk-color-muted-bg)',
          color: inverse ? 'var(--x-paper)' : undefined,
          '--uk-color-bg': inverse ? 'var(--x-ink)' : undefined,
          '--uk-color-heading': inverse ? 'var(--x-paper)' : undefined,
          '--uk-color-ink': inverse ? 'var(--x-paper)' : undefined,
          '--uk-color-text-muted': inverse ? 'color-mix(in srgb, var(--x-paper) 74%, var(--x-ink))' : undefined,
          '--uk-color-line': inverse ? 'color-mix(in srgb, var(--x-paper) 18%, var(--x-ink))' : undefined,
          '--uk-color-accent': inverse ? 'var(--x-paper)' : undefined,
          '--uk-color-accent-text': inverse && !p.background_colour ? 'var(--x-paper)' : undefined,
          '--uk-color-on-accent': inverse ? 'var(--x-ink)' : undefined,
          ...sectionColours(inverse && !p.background_colour && dim(p.text_colour) ? { ...p, text_colour: undefined } : p),
        }}
      >
        <Container>
          <div className="uk-split" style={{ gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 'clamp(32px, 6vw, 88px)', alignItems: 'center' }}>
            <div style={{ order: p.align === 'right' ? 2 : 0, minWidth: 0 }}><Fan covers={covers} /></div>
            <div style={{ display: 'grid', gap: 'var(--uk-space-5)', minWidth: 0 }}>
              <div style={{ display: 'grid', gap: 'var(--uk-space-3)' }}>
                <p style={{ margin: 0, color: 'var(--uk-color-text-muted)' }}>
                  <Mono>{p.eyebrow || t('digital.bundle')}</Mono>
                  {lines.length && t('bundle.items') ? <span style={{ marginInlineStart: 10 }}><Mono>{`· ${t('bundle.items', { count: lines.length })}`}</Mono></span> : null}
                </p>
                <h2 style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-heading-lg)', fontWeight: 700, lineHeight: 1.02, letterSpacing: '-.035em', color: 'var(--uk-color-heading)', textWrap: 'balance' }}>
                  <a href={item.url} style={{ color: 'inherit', textDecoration: 'none' }}>{p.heading || item.name}</a>
                </h2>
                {text ? <p style={{ margin: 0, maxWidth: '52ch', fontSize: 'var(--uk-text-lg)', lineHeight: 1.5, color: 'var(--uk-color-text-muted)' }}>{text}</p> : null}
              </div>
              {lines.length ? (
                <ul style={{ display: 'grid', gap: 0, margin: 0, padding: 0, listStyle: 'none', borderTop: '1px solid var(--uk-color-line)' }}>
                  {lines.slice(0, 8).map((l, i) => (
                    <li key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '11px 0', borderBottom: '1px solid var(--uk-color-line)' }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                        <span style={{ fontFamily: 'var(--uk-font-accent, var(--uk-font-mono))', fontSize: 11.5, color: 'var(--uk-color-text-muted)', fontVariantNumeric: 'tabular-nums' }}>{String(i + 1).padStart(2, '0')}</span>
                        {l.url ? <a href={l.url} style={{ color: 'var(--uk-color-ink)', fontWeight: 600, textUnderlineOffset: 3, overflowWrap: 'anywhere' }}>{l.name}</a> : <span style={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{l.name}</span>}
                      </span>
                      {l.quantity > 1 ? <span style={{ fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)', fontVariantNumeric: 'tabular-nums' }}>{`× ${l.quantity}`}</span> : null}
                    </li>
                  ))}
                </ul>
              ) : null}
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px 20px' }}>
                {isMoney(item.price) ? (
                  <div style={{ display: 'grid', gap: 4 }}>
                    <p style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10, margin: 0, fontFamily: 'var(--uk-font-heading)', fontSize: 34, fontWeight: 700, letterSpacing: '-.03em', lineHeight: 1, color: 'var(--uk-color-heading)', fontVariantNumeric: 'tabular-nums' }}>
                      <Price price={item.price} compare={item.compare_at} labels={{ was: t('product.was'), now: t('product.now') }} />
                      {off >= 1 && t('product.save') ? <span className="uk-badge" style={{ borderRadius: 'var(--uk-radius-sm)', background: 'var(--uk-color-highlight)', color: '#151515' }}><Mono>{t('product.save', { percent: off })}</Mono></span> : null}
                    </p>
                    {worth && t('bundle.worth') ? <p style={{ margin: 0, fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>{t('bundle.worth', { price: worth })}</p> : null}
                  </div>
                ) : null}
                {simple && t('product.add_to_cart') ? (
                  <form method="post" action="/cart/add" data-site-form="cart-add" style={{ margin: 0 }}>
                    <input type="hidden" name="product_id" value={item.id} />
                    {item.purchase.subscription || item.purchase.trial ? <input type="hidden" name="purchase_option[type]" value="standard" /> : null}
                    <input type="hidden" name="quantity" value="1" />
                    <button type="submit" className="uk-button uk-button--primary">{t('product.add_to_cart')}<span className="uk-visually-hidden">{`, ${item.name}`}</span></button>
                  </form>
                ) : item.available && t('product.choose') ? (
                  <a className="uk-button uk-button--primary" href={item.url}>{t('product.choose')}<span className="uk-visually-hidden">{`, ${item.name}`}</span></a>
                ) : null}
              </div>
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
