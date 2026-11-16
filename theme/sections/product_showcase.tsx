import type { ReactNode, ReactElement } from 'react';
import { Breadcrumbs, Container, Icon, Image, PaymentIcons, paymentMarks, ProductForm, RichText, SellList } from 'ui-kit';
import type { ImageData, ProductData, ProductList, SiteInfo, TextBlock, Translate } from 'ui-kit';

// The product page for digital goods: previews on one side, the buy box on the other (one column on phones, previews
// first; the previews stay in view 24 px below a sticky header: ui-kit's --uk-header-sticky). Everything about the
// product comes from the store; the fields are the merchant's own promise and layout.
//   Previews: the product's photos (mockups, sample pages, spreads) as a stage with thumbnails (each thumbnail swaps the
//   stage through the platform script, and opens the photo at full size without it), as a strip of pages to swipe
//   through ("Look inside"), or as a grid. The stage holds the chosen variant's photo and links to its full size.
//   Buy box: the trail, the category, the name (the page's heading), a reviews app's rating, chips of the product's own
//   attribute values (formats, software), the add-to-cart form (ui-kit ProductForm: license tiers and other options,
//   purchase options for memberships, cross-sells as add-ons, stock states), the merchant's delivery promise, secure
//   checkout with the logos of the store's payment methods (ui-kit PaymentIcons, never their names; no line when none
//   has a logo), a link to the license comparison when the product has license tiers, the up-sells ("Pairs with"),
//   a bundle's items and the description (all of it, its opening only, or none when another section shows it).
//   The quantity box and the license option's name are the theme's own settings (site.theme_settings.quantity_box,
//   license_option).
export const schema = {
  label: 'Product showcase',
  fields: [
    { id: 'product', type: 'product', label: 'Product', default: 'current' },
    { id: 'gallery', type: 'select', label: 'Previews', options: ['stage', 'pages', 'grid'], default: 'stage' },
    { id: 'ratio', type: 'select', label: 'Preview shape', options: ['landscape', 'square', 'portrait', 'cover', 'wide'], default: 'landscape' },
    { id: 'chips', type: 'text', label: 'Chips under the name (attribute names, comma separated)', default: 'Format, Software' },
    { id: 'purchase_default', type: 'select', label: 'Purchase option chosen first (when sold once and by subscription)', options: ['one_time', 'subscribe'], default: 'one_time' },
    { id: 'addons', type: 'product_list', label: 'Add-ons in the form (the product\'s cross-sells)', max: 2, default: { from: 'cross_sells', limit: 2 } },
    { id: 'pairs', type: 'product_list', label: 'Pairs with (the product\'s up-sells)', max: 4, default: { from: 'up_sells', limit: 3 } },
    { id: 'delivery_title', type: 'text', label: 'Delivery promise (empty: none)', default: 'Instant download' },
    { id: 'delivery_text', type: 'text', label: 'Delivery promise: details', default: 'Your files arrive by email the moment you pay.' },
    { id: 'show_payment', type: 'select', label: 'Secure checkout line (with the logos of the store\'s payment methods)', options: ['show', 'hide'], default: 'show' },
    { id: 'description', type: 'select', label: 'Description', options: ['full', 'opening', 'hide'], default: 'full' },
  ],
  blocks: { types: ['text'], max: 4 },
} as const;

type Props = {
  blocks?: ReactElement[]; // core text blocks, under the buy box
  t: Translate; site?: SiteInfo; product?: ProductData | null;
  gallery?: string; ratio?: string; chips?: string; purchase_default?: string; addons?: ProductList | null; pairs?: ProductList | null;
  delivery_title?: string; delivery_text?: string; show_payment?: string; description?: string;
};

const RATIOS: Record<string, string> = { landscape: '4 / 3', square: '1 / 1', portrait: '4 / 5', cover: '3 / 4', wide: '16 / 10' };

// Hover and the current preview (theme styles, scoped to the section): the thumbnail on the stage is ringed in ink (the
// platform script moves aria-current as the shopper picks), others dim slightly on hover. In one column (ui-kit's split
// stacks at 900 px) the previews scroll with the page, so they never cover the buy box below them.
export const styles = `
& .pv-thumb { transition: opacity .2s ease, box-shadow .2s ease; }
& .pv-thumb:hover { opacity: .82; }
& .pv-thumb[aria-current="true"] { box-shadow: 0 0 0 2px var(--uk-color-bg), 0 0 0 4px var(--uk-color-heading); }
@media (max-width: 900px) {
  & .pv-previews { position: static !important; }
}
`;

// Line icons on a 24 px grid in currentColor (decorative).
function Glyph({ name, size = 20 }: { name: 'bolt' | 'lock' | 'expand' | 'scale'; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none' }}>
      {name === 'bolt' ? <path d="M13 2.5 4.5 13.5h6.5l-1 8 8.5-11h-6.5z" /> : null}
      {name === 'lock' ? <><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3" /></> : null}
      {name === 'expand' ? <><path d="M14.5 4.5h5v5" /><path d="M9.5 19.5h-5v-5" /><path d="M19.5 4.5 13.5 10.5" /><path d="M4.5 19.5l6-6" /></> : null}
      {name === 'scale' ? <><path d="M12 4v16" /><path d="M5 8h14" /><path d="M5 8l-2.5 6a3 3 0 0 0 5 0z" /><path d="M19 8l-2.5 6a3 3 0 0 0 5 0z" /><path d="M8.5 20h7" /></> : null}
    </svg>
  );
}

function Mono({ children, size = 11.5 }: { children?: ReactNode; size?: number }) {
  return <span style={{ fontFamily: 'var(--uk-font-accent, var(--uk-font-mono))', fontSize: size, fontWeight: 500, letterSpacing: '.06em', textTransform: 'uppercase' }}>{children}</span>;
}

// The product's name: the page's heading (h1) on its own page, else an h2; large, tight and balanced.
function Name({ own, children }: { own: boolean; children?: ReactNode }) {
  return own
    ? <h1 style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontWeight: 700, fontSize: 'clamp(34px, 4.6vw, 60px)', lineHeight: 1.02, letterSpacing: '-.035em', color: 'var(--uk-color-heading)', overflowWrap: 'anywhere', textWrap: 'balance' }}>{children}</h1>
    : <h2 style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontWeight: 700, fontSize: 'clamp(30px, 4vw, 52px)', lineHeight: 1.02, letterSpacing: '-.035em', color: 'var(--uk-color-heading)', overflowWrap: 'anywhere', textWrap: 'balance' }}>{children}</h2>;
}

// The values of the product's attributes with these names, in order, each once.
function valuesOf(p: ProductData, names: string[]): string[] {
  const attrs = Array.isArray(p.attributes) ? p.attributes : [];
  const out: string[] = [];
  for (const n of names) {
    const a = attrs.find((x) => x && typeof x.name === 'string' && x.name.trim().toLowerCase() === n);
    for (const v of a && Array.isArray(a.values) ? a.values : []) if (typeof v === 'string' && v.trim() && !/^https?:/i.test(v.trim()) && !out.includes(v.trim())) out.push(v.trim());
  }
  return out.slice(0, 8);
}

// The description's opening: its blocks before the first heading (all of it when it has none).
function opening(blocks: TextBlock[]): TextBlock[] {
  const at = blocks.findIndex((b) => b && b.kind === 'h');
  return at > 0 ? blocks.slice(0, at) : at === 0 ? [] : blocks;
}

function Stage({ p, photos, ratio, t, own }: { p: ProductData; photos: ImageData[]; ratio: string; t: Translate; own: boolean }) {
  const main = p.selected?.image ?? p.image;
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div className="uk-media" style={{ position: 'relative', aspectRatio: ratio, borderRadius: 'var(--uk-radius-image, var(--uk-radius-lg))' }}>
        {main ? <Image image={main} sizes="(max-width: 900px) calc(100vw - 48px), (max-width: 1200px) calc(58.6vw - 56px), 648px" priority={own} variantImage /> : <span style={{ display: 'inline-grid', color: 'var(--uk-color-text-subtle)' }}><Icon name="box" size={64} /></span>}
        {main && t('digital.full_size') ? (
          <a href={main.url} target="_blank" rel="noopener" style={{ position: 'absolute', right: 12, bottom: 12, display: 'grid', placeItems: 'center', width: 40, height: 40, borderRadius: 'var(--uk-radius-pill)', background: 'var(--uk-color-surface)', color: 'var(--uk-color-ink)', boxShadow: '0 1px 2px rgba(0,0,0,.08)' }}>
            <Glyph name="expand" size={18} />
            <span className="uk-visually-hidden">{t('digital.full_size', { number: 1 })}</span>
          </a>
        ) : null}
      </div>
      {photos.length > 1 ? (
        <ul aria-label={t('digital.previews') || undefined} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(72px, 1fr))', gap: 10, margin: 0, padding: 0, listStyle: 'none' }}>
          {photos.map((ph, i) => (
            <li key={i}>
              <a href={ph.url} data-site-photo="" aria-current={ph.url === main?.url ? 'true' : undefined} className="uk-media pv-thumb" style={{ aspectRatio: ratio, borderRadius: 'var(--uk-radius-sm)' }}>
                <Image image={ph} alt={ph.alt && ph.alt !== p.name ? ph.alt : t('product.photo', { number: i + 1 }) || `${p.name} ${i + 1}`} sizes="120px" />
              </a>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

// Every photo large in a row to swipe through, like turning pages; each opens at full size.
function Pages({ p, photos, ratio, t, own }: { p: ProductData; photos: ImageData[]; ratio: string; t: Translate; own: boolean }) {
  if (!photos.length) return <Stage p={p} photos={photos} ratio={ratio} t={t} own={own} />;
  return (
    <div>
      {t('digital.look_inside') ? <p style={{ margin: '0 0 12px', color: 'var(--uk-color-text-muted)' }}><Mono>{t('digital.look_inside')}</Mono></p> : null}
      <ul style={{ position: 'relative', display: 'flex', gap: 14, margin: 0, padding: '0 0 12px', listStyle: 'none', overflowX: 'auto', scrollSnapType: 'x mandatory' }}>
        {photos.map((ph, i) => (
          <li key={i} style={{ flex: photos.length > 1 ? '0 0 min(78%, 520px)' : '0 0 100%', scrollSnapAlign: 'start' }}>
            <a href={ph.url} target="_blank" rel="noopener" className="uk-media" style={{ aspectRatio: ratio, borderRadius: 'var(--uk-radius-image, var(--uk-radius-md))', boxShadow: 'inset 0 0 0 1px var(--uk-color-line)' }}>
              <Image image={ph} alt={ph.alt && ph.alt !== p.name ? ph.alt : t('digital.full_size', { number: i + 1 }) || `${p.name} ${i + 1}`} sizes="(max-width: 900px) 80vw, 520px" priority={own && i < 2} variantImage={i === 0} />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function GridPreviews({ p, photos, ratio, t, own }: { p: ProductData; photos: ImageData[]; ratio: string; t: Translate; own: boolean }) {
  if (photos.length < 2) return <Stage p={p} photos={photos} ratio={ratio} t={t} own={own} />;
  return (
    <ul style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12, margin: 0, padding: 0, listStyle: 'none' }}>
      {photos.map((ph, i) => (
        <li key={i} style={{ gridColumn: i === 0 ? '1 / -1' : undefined }}>
          <a href={ph.url} target="_blank" rel="noopener" className="uk-media" style={{ aspectRatio: ratio, borderRadius: 'var(--uk-radius-image, var(--uk-radius-md))' }}>
            <Image image={ph} alt={ph.alt && ph.alt !== p.name ? ph.alt : t('digital.full_size', { number: i + 1 }) || `${p.name} ${i + 1}`} sizes={i === 0 ? '(max-width: 900px) calc(100vw - 48px), (max-width: 1200px) calc(58.6vw - 56px), 648px' : '(max-width: 900px) 50vw, 28vw'} priority={own && i === 0} variantImage={i === 0} />
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function ProductShowcase(p: Props) {
  const { t, site } = p;
  const item = p.product && typeof p.product === 'object' ? p.product : null;
  if (!item) return <>{p.blocks}</>; // no product: the merchant's text blocks alone
  const own = site?.page.kind === 'product' && item.url === site.page.path;
  const photos = (Array.isArray(item.images) ? item.images : []).filter((x) => x && typeof x.url === 'string');
  const ratioKey = typeof p.ratio === 'string' ? p.ratio : 'landscape';
  const ratio = Object.hasOwn(RATIOS, ratioKey) ? RATIOS[ratioKey] : RATIOS.landscape;
  const chips = valuesOf(item, (p.chips ?? '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean).slice(0, 4));
  const rating = item.rating && item.rating.count > 0 && t('product.rating') ? item.rating : null;
  // the theme's settings (every one filled in by the platform; without them, the defaults)
  const ts = site?.theme_settings ?? {};
  const licenseName = (typeof ts.license_option === 'string' ? ts.license_option : 'License').trim().toLowerCase();
  const licensed = !!licenseName && (Array.isArray(item.options) ? item.options : []).some((o) => o && o.variant && typeof o.name === 'string' && (o.name.trim().toLowerCase() === licenseName || (licenseName === 'license' && o.name.trim().toLowerCase() === 'licence')));
  const paying = p.show_payment !== 'hide' && paymentMarks(site?.store.payment_methods).length > 0 && !!t('digital.checkout');
  const description = p.description === 'hide' ? [] : p.description === 'opening' ? opening(item.description ?? []) : item.description ?? [];
  const labels = {
    add: t('product.add_to_cart'), sold_out: t('product.sold_out'), unavailable: t('product.unavailable'), preorder: t('product.preorder'), backorder: t('product.backorder'),
    was: t('product.was'), now: t('product.now'), quantity: ts.quantity_box === true ? t('common.quantity') : '', purchase: t('product.purchase_options'), one_time: t('product.one_time'),
    subscribe: t('product.subscribe'), trial: t('product.trial'), save: (percent: number) => t('product.save', { percent }),
    delivered: (every: string) => t('product.delivered', { every }), billed: (every: string) => t('product.billed', { every }),
    payments: (count: number) => t('product.payments', { count }), trial_then: (days: string, price: string) => t('product.trial_then', { days, price }),
    promise: t('product.promise'), addons: t('product.addons'), addon: (name: string, price: string) => t('product.addon', { name, price }),
  };
  const previews = p.gallery === 'pages'
    ? <Pages p={item} photos={photos} ratio={ratio} t={t} own={own} />
    : p.gallery === 'grid' ? <GridPreviews p={item} photos={photos} ratio={ratio} t={t} own={own} /> : <Stage p={item} photos={photos} ratio={ratio} t={t} own={own} />;
  return (
    <section id="buy" style={{ padding: 'var(--uk-space-7) 0 var(--uk-section-sm)' }}>
      <Container>
        <div className="uk-split" style={{ gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 1fr)', gap: 'clamp(32px, 5vw, 72px)', alignItems: 'start' }}>
          <div className="pv-previews" style={{ position: 'sticky', top: 'calc(var(--uk-header-sticky, 0px) + 24px)', minWidth: 0 }}>{previews}</div>
          <div style={{ display: 'grid', gap: 'var(--uk-space-5)', minWidth: 0 }}>
            <div style={{ display: 'grid', gap: 'var(--uk-space-3)' }}>
              <Breadcrumbs items={[t('navigation.home') ? { name: t('navigation.home'), url: '/' } : null, item.category, { name: item.name, url: item.url }]} label={t('navigation.breadcrumb')} />
              <Name own={own}>{item.name}</Name>
              {rating ? (
                <p style={{ display: 'flex', alignItems: 'center', gap: 8, margin: 0, fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>
                  <span aria-hidden="true" style={{ display: 'inline-flex', gap: 2, color: 'var(--uk-color-highlight)' }}>
                    {Array.from({ length: Math.round(Math.min(5, Math.max(0, rating.average))) }, (_, i) => <Icon key={i} name="star" size={16} />)}
                  </span>
                  {t('product.rating', { average: String(Math.round(rating.average * 10) / 10), count: String(rating.count) })}
                </p>
              ) : null}
              {chips.length ? (
                <ul style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: 0, padding: 0, listStyle: 'none' }}>
                  {chips.map((c) => (
                    <li key={c} style={{ padding: '5px 10px', borderRadius: 'var(--uk-radius-sm)', boxShadow: 'inset 0 0 0 1px var(--uk-color-line-strong)', color: 'var(--uk-color-ink)' }}><Mono size={11}>{c}</Mono></li>
                  ))}
                </ul>
              ) : null}
            </div>
            <ProductForm product={item} labels={labels} primary={own} locale={site?.locale} purchaseDefault={p.purchase_default === 'subscribe' ? 'subscription' : 'standard'} addons={p.addons} />
            {p.blocks}
            {p.delivery_title || paying || licensed ? (
              <ul style={{ display: 'grid', gap: 'var(--uk-space-3)', margin: 0, padding: 'var(--uk-space-4) 0 0', listStyle: 'none', borderTop: '1px solid var(--uk-color-line)', fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>
                {p.delivery_title ? (
                  <li style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
                    <span style={{ display: 'grid', placeItems: 'center', width: 32, height: 32, flex: 'none', borderRadius: 'var(--uk-radius-pill)', background: 'var(--uk-color-highlight)', color: 'var(--uk-color-heading)' }}><Glyph name="bolt" size={17} /></span>
                    <span style={{ display: 'grid', gap: 2, paddingTop: 5 }}>
                      <strong style={{ color: 'var(--uk-color-heading)', fontWeight: 600 }}>{p.delivery_title}</strong>
                      {p.delivery_text ? <span>{p.delivery_text}</span> : null}
                    </span>
                  </li>
                ) : null}
                {paying ? (
                  <li style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ display: 'grid', placeItems: 'center', width: 32, flex: 'none', color: 'var(--uk-color-ink)' }}><Glyph name="lock" size={17} /></span>
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '6px 12px', minWidth: 0 }}>
                      <span>{t('digital.checkout')}</span>
                      <PaymentIcons methods={site?.store.payment_methods} label={t('footer.payment_methods')} />
                    </div>
                  </li>
                ) : null}
                {licensed && t('digital.compare_licenses') ? (
                  <li style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ display: 'grid', placeItems: 'center', width: 32, flex: 'none', color: 'var(--uk-color-ink)' }}><Glyph name="scale" size={17} /></span>
                    <a className="uk-link" href="#licenses">{t('digital.compare_licenses')}</a>
                  </li>
                ) : null}
              </ul>
            ) : null}
            {p.pairs?.items?.length ? (
              <div>
                {t('product.pairs_with') ? <h2 style={{ margin: '0 0 var(--uk-space-3)', color: 'var(--uk-color-text-muted)' }}><Mono>{t('product.pairs_with')}</Mono></h2> : null}
                <SellList list={p.pairs} labels={{ add: t('product.quick_add'), choose: t('product.choose'), was: t('product.was'), now: t('product.now'), sold_out: t('product.sold_out') }} />
              </div>
            ) : null}
            {item.bundle.length && t('product.bundle') ? (
              <div>
                <h2 style={{ margin: '0 0 var(--uk-space-2)', color: 'var(--uk-color-text-muted)' }}><Mono>{t('product.bundle')}</Mono></h2>
                <ul style={{ display: 'grid', gap: 0, margin: 0, padding: 0, listStyle: 'none', borderTop: '1px solid var(--uk-color-line)' }}>
                  {item.bundle.map((b, i) => (
                    <li key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--uk-color-line)', fontSize: 'var(--uk-text-sm)' }}>
                      {b.url ? <a href={b.url} style={{ color: 'var(--uk-color-ink)', fontWeight: 600, textUnderlineOffset: 3 }}>{b.name}</a> : <span style={{ fontWeight: 600 }}>{b.name}</span>}
                      <span style={{ color: 'var(--uk-color-text-muted)', fontVariantNumeric: 'tabular-nums' }}>{`× ${b.quantity}`}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {description.length ? <div style={{ fontSize: 'var(--uk-text-md)', color: 'var(--uk-color-text-muted)', maxWidth: '64ch' }}><RichText value={description} /></div> : null}
          </div>
        </div>
      </Container>
    </section>
  );
}
