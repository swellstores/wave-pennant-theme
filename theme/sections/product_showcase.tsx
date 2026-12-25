import type { ReactNode, ReactElement } from 'react';
import { Container, Icon, Image, pricesHiddenFor, ProductInfo } from 'ui-kit';
import type { ImageData, ProductData, SiteInfo, Translate } from 'ui-kit';

// The product page for digital goods: previews on one side, the buy box on the other (one column on phones, previews
// first; the previews stay in view 24 px below a sticky header: ui-kit's --uk-header-sticky). Everything about the
// product comes from the store; the fields are the merchant's own promise and layout.
//   Previews: the product's photos (mockups, sample pages, spreads) as a stage with thumbnails (each thumbnail swaps the
//   stage through the platform script, and opens the photo at full size without it), as a strip of pages to swipe
//   through ("Look inside"), or as a grid. The stage holds the chosen variant's photo and links to its full size.
//   Buy box (2026-11-25): a column of blocks the merchant orders, hides and adds to (ui-kit ProductInfo: one product
//   form for the price, options, purchase options, add-ons, quantity and button wherever they sit). By default as
//   before: the trail, the name (the page's heading), a reviews app's rating, chips of the product's own attribute
//   values (formats, software), the price, license tiers and other options, purchase options for memberships,
//   cross-sells as add-ons, the quantity box (with the Quantity box theme setting on), the button, the delivery promise with secure checkout and the
//   license comparison link, the up-sells ("Pairs with"), a bundle's items and the description. The core blocks take the theme's type here (styles below). The retired fields are what blocks hold now
//   (chips, purchase option chosen first, add-ons, up-sells, delivery promise, secure checkout line, description); a
//   template from before blocks is read with the default blocks.
export const schema = {
  label: 'Product showcase',
  fields: [
    { id: 'product', type: 'product', label: 'Product', default: 'current' },
    { id: 'gallery', type: 'select', label: 'Previews', options: ['stage', 'pages', 'grid'], default: 'stage' },
    { id: 'ratio', type: 'select', label: 'Preview shape', options: ['landscape', 'square', 'portrait', 'cover', 'wide'], default: 'landscape' },
    { id: 'chips', type: 'text', label: 'Chips under the name (attribute names, comma separated)', retired: true },
    { id: 'purchase_default', type: 'select', label: 'Purchase option chosen first (when sold once and by subscription)', options: ['one_time', 'subscribe'], retired: true },
    { id: 'addons', type: 'product_list', label: 'Add-ons in the form (the product\'s cross-sells)', max: 2, retired: true },
    { id: 'pairs', type: 'product_list', label: 'Pairs with (the product\'s up-sells)', max: 4, retired: true },
    { id: 'delivery_title', type: 'text', label: 'Delivery promise (empty: none)', retired: true },
    { id: 'delivery_text', type: 'text', label: 'Delivery promise: details', retired: true },
    { id: 'show_payment', type: 'select', label: 'Secure checkout line (with the logos of the store\'s payment methods)', options: ['show', 'hide'], retired: true },
    { id: 'description', type: 'select', label: 'Description', options: ['full', 'opening', 'hide'], retired: true },
  ],
  blocks: {
    types: [
      'product_breadcrumbs', 'product_title', 'product_rating', 'product_chips', 'product_price', 'variant_picker', 'purchase_choice', 'add_ons', 'quantity_box',
      'product_quantity', 'add_to_cart', 'product_stock', 'buy_assurance', 'paired_products', 'bundle_contents', 'product_description', 'collapsible_row',
      'text', 'promises', 'app_block',
    ],
    max: 30,
    default: [
      { type: 'product_breadcrumbs' }, { type: 'product_title' }, { type: 'product_rating' }, { type: 'product_chips', props: { names: 'Format, Software' } },
      { type: 'product_price' }, { type: 'variant_picker' }, { type: 'purchase_choice', props: { first: 'one_time' } }, { type: 'add_ons', props: { products: { from: 'cross_sells', limit: 2 } } },
      { type: 'quantity_box' }, { type: 'add_to_cart' },
      { type: 'buy_assurance', props: { delivery_title: 'Instant download', delivery_text: 'Your files arrive by email the moment you pay.', show_payment: 'show' } },
      { type: 'paired_products', props: { products: { from: 'up_sells', limit: 3 } } }, { type: 'bundle_contents' }, { type: 'product_description' },
    ],
    required: ['add_to_cart'],
    migrate: [
      { block: 'product_chips', props: { names: 'chips' } },
      { block: 'purchase_choice', props: { first: 'purchase_default' } },
      { block: 'add_ons', props: { products: 'addons' } },
      { block: 'paired_products', props: { products: 'pairs' } },
      { block: 'buy_assurance', props: { delivery_title: 'delivery_title', delivery_text: 'delivery_text', show_payment: 'show_payment' } },
      { block: 'product_description', when: { description: 'hide' }, hide: true },
    ],
  },
} as const;

type Props = { blocks?: ReactElement[]; t: Translate; site?: SiteInfo; product?: ProductData | null; gallery?: string; ratio?: string };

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
& .uk-product-info > div:not([data-block]) { display: grid; gap: var(--uk-space-3); }
& .uk-product-info [data-block]:empty { display: none; }
& .uk-product-info > div:not([data-block]) + [data-block-type="product_chips"] { margin-top: calc(var(--uk-space-3) - var(--uk-space-5)); }
& .uk-product-trail { margin-bottom: 0; }
& [data-block-type="product_title"] .uk-heading { margin: 0; font-weight: 700; font-size: clamp(30px, 4vw, 52px); line-height: 1.02; letter-spacing: -.035em; overflow-wrap: anywhere; }
& [data-block-type="product_title"] h1.uk-heading { font-size: clamp(34px, 4.6vw, 60px); }
& .uk-product-info [data-block-type="product_title"]:has(~ [data-block]:not(:empty)) > .uk-heading:last-child { margin-bottom: .45em; }
& .uk-product-rating { gap: 8px; margin: 0; }
& [data-block-type="product_rating"] .uk-stars { gap: 2px; color: var(--uk-color-highlight); }
& [data-block-type="product_rating"] .uk-stars svg[fill="none"] { display: none; }
& [data-block-type="product_description"] > div { max-width: 64ch; }
`;

// Line icons on a 24 px grid in currentColor (decorative).
function Glyph({ name, size = 20 }: { name: 'expand'; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none' }}>
      {name === 'expand' ? <><path d="M14.5 4.5h5v5" /><path d="M9.5 19.5h-5v-5" /><path d="M19.5 4.5 13.5 10.5" /><path d="M4.5 19.5l6-6" /></> : null}
    </svg>
  );
}

function Mono({ children, size = 11.5 }: { children?: ReactNode; size?: number }) {
  return <span style={{ fontFamily: 'var(--uk-font-accent, var(--uk-font-mono))', fontSize: size, fontWeight: 500, letterSpacing: '.06em', textTransform: 'uppercase' }}>{children}</span>;
}

function Stage({ p, photos, ratio, t, own }: { p: ProductData; photos: ImageData[]; ratio: string; t: Translate; own: boolean }) {
  const main = p.selected?.image ?? p.image;
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <div className="uk-media" style={{ position: 'relative', aspectRatio: ratio, borderRadius: 'var(--uk-radius-image, var(--uk-radius-lg))' }}>
        {main ? <Image image={main} sizes="(max-width: 900px) calc(100vw - 48px), (max-width: 1200px) calc(58.6vw - 56px), 648px" priority={own} variantImage /> : <span style={{ display: 'inline-grid', color: 'var(--uk-color-text-subtle)' }}><Icon name="box" size={64} /></span>}
        {main && t('digital.full_size') ? (
          <a href={main.url} target="_blank" rel="noopener" style={{ position: 'absolute', insetInlineEnd: 12, bottom: 12, display: 'grid', placeItems: 'center', width: 40, height: 40, borderRadius: 'var(--uk-radius-pill)', background: 'var(--uk-color-surface)', color: 'var(--uk-color-ink)', boxShadow: '0 1px 2px rgba(0,0,0,.08)' }}>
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
  // no product: the merchant's own blocks alone, in the page's column
  if (!item) return <section className="uk-if-blocks uk-section uk-section--sm"><Container><div className="uk-product-info">{p.blocks}</div></Container></section>;
  const own = site?.page.kind === 'product' && item.url === site.page.path;
  const photos = (Array.isArray(item.images) ? item.images : []).filter((x) => x && typeof x.url === 'string');
  const ratioKey = typeof p.ratio === 'string' ? p.ratio : 'landscape';
  const ratio = Object.hasOwn(RATIOS, ratioKey) ? RATIOS[ratioKey] : RATIOS.landscape;
  const pricesHidden = pricesHiddenFor(site, t('product.sign_in_prices'), { label: t('product.prices_pending'), href: site?.theme_settings?.apply_page });
  const previews = p.gallery === 'pages'
    ? <Pages p={item} photos={photos} ratio={ratio} t={t} own={own} />
    : p.gallery === 'grid' ? <GridPreviews p={item} photos={photos} ratio={ratio} t={t} own={own} /> : <Stage p={item} photos={photos} ratio={ratio} t={t} own={own} />;
  return (
    <section id="buy" style={{ padding: 'var(--uk-space-7) 0 var(--uk-section-sm)' }}>
      <Container>
        <div className="uk-split" style={{ gridTemplateColumns: 'minmax(0, 1.2fr) minmax(0, 1fr)', gap: 'clamp(32px, 5vw, 72px)', alignItems: 'start' }}>
          <div className="pv-previews" style={{ position: 'sticky', top: 'calc(var(--uk-header-sticky, 0px) + 24px)', minWidth: 0 }}>{previews}</div>
          <ProductInfo product={item} primary={own} locale={site?.locale} pricesHidden={pricesHidden} blocks={p.blocks} style={{ minWidth: 0 }} />
        </div>
      </Container>
    </section>
  );
}
