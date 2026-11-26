import type { SectionContext, SiteInfo, Translate } from 'ui-kit';
import { pricesHiddenFor, ProductQuantity, sectionProduct } from 'ui-kit';

// A product section's block: the quantity box, when the theme setting Quantity box is on (off by default: a download is bought one at a time unless the merchant sells seats).
// The core Quantity block shows it always.
export const schema = { label: 'Quantity (with the Quantity box theme setting on)', icon: 'block', fields: [] } as const;

type Props = { t: Translate; site?: SiteInfo; section?: SectionContext };

export default function QuantityBox({ t, site, section }: Props) {
  if (site?.theme_settings?.quantity_box !== true) return null;
  return (
    <ProductQuantity
      product={sectionProduct(section)} label={t('common.quantity')}
      pricesHidden={pricesHiddenFor(site, t('product.sign_in_prices'), { label: t('product.prices_pending'), href: site?.theme_settings?.apply_page })}
    />
  );
}
