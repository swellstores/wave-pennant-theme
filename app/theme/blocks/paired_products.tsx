import type { ProductList, SiteInfo, Translate } from 'ui-kit';
import { pricesHiddenFor, SellList } from 'ui-kit';

// A product section's block: products that go with it (its up-sells by default), each with one-click add and a reviews
// app's stars (with the Star rating theme setting on), under a small caps label.
export const schema = {
  label: 'Pairs with',
  icon: 'grid',
  fields: [
    { id: 'products', type: 'product_list', label: 'Products', help: 'The product\'s up-sells.', max: 4, default: { from: 'up_sells', limit: 3 } },
  ],
} as const;

type Props = { t: Translate; site?: SiteInfo; products?: ProductList | null };

export default function PairedProducts({ t, site, products }: Props) {
  if (!products?.items?.length) return null;
  const hidden = pricesHiddenFor(site, t('product.sign_in_prices'), { label: t('product.prices_pending'), href: site?.theme_settings?.apply_page });
  return (
    <div>
      {t('product.pairs_with') ? (
        <h2 style={{ margin: '0 0 var(--uk-space-3)', color: 'var(--uk-color-text-muted)' }}>
          <span style={{ fontFamily: 'var(--uk-font-accent, var(--uk-font-mono))', fontSize: 11.5, fontWeight: 500, letterSpacing: '.06em', textTransform: 'uppercase' }}>{t('product.pairs_with')}</span>
        </h2>
      ) : null}
      <SellList list={products} pricesHidden={hidden} labels={{ add: t('product.quick_add'), choose: t('product.choose'), was: t('product.was'), now: t('product.now'), sold_out: t('product.sold_out'), rating: site?.theme_settings?.card_rating !== false ? (average, count) => t('product.rated', { average, count }) : undefined }} />
    </div>
  );
}
