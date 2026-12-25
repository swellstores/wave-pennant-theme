import type { SectionContext, SiteInfo, Translate } from 'ui-kit';
import { PaymentIcons, paymentMarks, sectionProduct } from 'ui-kit';

// A product section's block: the reassurance under the buy button, as ruled lines: the merchant's delivery promise (the
// one the theme comes with only on a digital product, Swell's own product type; the merchant's own words on every one),
// secure checkout with the logos of the store's payment methods (ui-kit PaymentIcons, never their names; no line when
// none has a logo), and a link to the license comparison when the product has license tiers (the option the theme's
// license_option setting names). Nothing when none of them applies.
export const schema = {
  label: 'Delivery and checkout',
  icon: 'list',
  fields: [
    { id: 'delivery_title', type: 'text', label: 'Delivery promise', help: 'Leave empty for no delivery promise. "Instant download" shows only on digital products.', default: 'Instant download' },
    { id: 'delivery_text', type: 'text', label: 'Delivery promise: details', default: 'Your files arrive by email the moment you pay.' },
    { id: 'show_payment', type: 'select', label: 'Secure checkout line', help: 'Shown with the logos of the store\'s payment methods.', options: ['show', 'hide'], default: 'show' },
  ],
} as const;

type Props = { t: Translate; site?: SiteInfo; section?: SectionContext; delivery_title?: string; delivery_text?: string; show_payment?: string };

// Line icons on a 24 px grid in currentColor (decorative).
function Glyph({ name, size = 20 }: { name: 'bolt' | 'lock' | 'scale'; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none' }}>
      {name === 'bolt' ? <path d="M13 2.5 4.5 13.5h6.5l-1 8 8.5-11h-6.5z" /> : null}
      {name === 'lock' ? <><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3" /></> : null}
      {name === 'scale' ? <><path d="M12 4v16" /><path d="M5 8h14" /><path d="M5 8l-2.5 6a3 3 0 0 0 5 0z" /><path d="M19 8l-2.5 6a3 3 0 0 0 5 0z" /><path d="M8.5 20h7" /></> : null}
    </svg>
  );
}

export default function BuyAssurance({ t, site, section, delivery_title, delivery_text, show_payment }: Props) {
  const item = sectionProduct(section);
  const ts = site?.theme_settings ?? {};
  const licenseName = (typeof ts.license_option === 'string' ? ts.license_option : 'License').trim().toLowerCase();
  const licensed = !!item && !!licenseName && (Array.isArray(item.options) ? item.options : []).some((o) => o && o.variant && typeof o.name === 'string' && (o.name.trim().toLowerCase() === licenseName || (licenseName === 'license' && o.name.trim().toLowerCase() === 'licence')));
  const paying = show_payment !== 'hide' && paymentMarks(site?.store.payment_methods).length > 0 && !!t('digital.checkout');
  const license = licensed && !!t('digital.compare_licenses');
  const [title, text] = schema.fields;
  const own = delivery_title !== title.default || (delivery_text ?? '') !== text.default;
  const promise = delivery_title && (own || item?.type === 'digital') ? delivery_title : '';
  if (!promise && !paying && !license) return null;
  return (
    <ul style={{ overflowWrap: 'anywhere', display: 'grid', gap: 'var(--uk-space-3)', margin: 0, padding: 'var(--uk-space-4) 0 0', listStyle: 'none', borderTop: '1px solid var(--uk-color-line)', fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>
      {promise ? (
        <li style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
          <span style={{ display: 'grid', placeItems: 'center', width: 32, height: 32, flex: 'none', borderRadius: 'var(--uk-radius-pill)', background: 'var(--uk-color-highlight)', color: 'var(--uk-color-heading)' }}><Glyph name="bolt" size={17} /></span>
          <span style={{ display: 'grid', gap: 2, paddingTop: 5 }}>
            <strong style={{ color: 'var(--uk-color-heading)', fontWeight: 600 }}>{promise}</strong>
            {delivery_text ? <span>{delivery_text}</span> : null}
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
      {license ? (
        <li style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ display: 'grid', placeItems: 'center', width: 32, flex: 'none', color: 'var(--uk-color-ink)' }}><Glyph name="scale" size={17} /></span>
          <a className="uk-link" href="#licenses">{t('digital.compare_licenses')}</a>
        </li>
      ) : null}
    </ul>
  );
}
