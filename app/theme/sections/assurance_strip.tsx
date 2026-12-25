import type { ReactNode } from 'react';
import { Container, PaymentIcons, paymentMarks, sectionColours, telHref } from 'ui-kit';
import type { SiteInfo, Translate } from 'ui-kit';

// Reassurance for buying something you download: the merchant's own promises first ("Instant download", "Free updates":
// what they can keep), then facts from the store, each only when Swell holds it: secure checkout with the logos of the
// store's payment methods (ui-kit PaymentIcons, never their names; none when no method has a logo), the refund policy,
// and where to ask (the support email or phone). A strip of columns, or a compact panel (a cart page, beside a buy box).
// Nothing when there is neither.
export const schema = {
  label: 'Delivery and checkout promises',
  fields: [
    {
      id: 'items', type: 'list', label: 'Your promises', max: 4,
      item: [
        { id: 'icon', type: 'select', label: 'Icon', options: ['bolt', 'download', 'refresh', 'key', 'infinity', 'heart', 'chat', 'lock'], default: 'bolt' },
        { id: 'title', type: 'text', label: 'Title' },
        { id: 'text', type: 'text', label: 'Text' },
      ],
      default: [],
    },
    { id: 'auto', type: 'select', label: 'Facts from the store', help: 'Covers checkout, refunds and support.', options: ['show', 'hide'], default: 'show' },
    { id: 'layout', type: 'select', label: 'Layout', options: ['strip', 'panel'], default: 'strip' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Item = { icon?: string; title?: string; text?: string };
type Props = {
  t: Translate; site?: SiteInfo; items?: Item[]; auto?: string; layout?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

function Glyph({ name }: { name: string }) {
  let d: ReactNode;
  if (name === 'download') d = <><path d="M12 4v11" /><path d="M7.5 10.5 12 15l4.5-4.5" /><path d="M5 19.5h14" /></>;
  else if (name === 'refresh') d = <><path d="M19.5 12a7.5 7.5 0 0 1-13 5.1" /><path d="M4.5 12a7.5 7.5 0 0 1 13-5.1" /><path d="M17.5 3.5v3.4h-3.4" /><path d="M6.5 20.5v-3.4h3.4" /></>;
  else if (name === 'key') d = <><circle cx="8" cy="15" r="3.8" /><path d="M10.8 12.3 19 4.5M16 7.5l2.5 2.5M14 9.5l2 2" /></>;
  else if (name === 'infinity') d = <path d="M12 12c-2-2.8-3.6-4-5.5-4a4 4 0 0 0 0 8c1.9 0 3.5-1.2 5.5-4s3.6-4 5.5-4a4 4 0 0 1 0 8c-1.9 0-3.5-1.2-5.5-4z" />;
  else if (name === 'heart') d = <path d="M12 19.5s-7.5-4.4-7.5-9.6A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.5 2.3c0 5.2-7.5 9.6-7.5 9.6z" />;
  else if (name === 'chat') d = <path d="M4.5 5h15v10.5H10L5.5 19.5V15.5h-1z" />;
  else if (name === 'lock') d = <><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8.5 10.5V7.5a3.5 3.5 0 0 1 7 0v3" /></>;
  else if (name === 'return') d = <><path d="M9 5.5L4.5 10 9 14.5" /><path d="M5 10h10a4.5 4.5 0 0 1 0 9h-3" /></>;
  else d = <path d="M13 2.5 4.5 13.5h6.5l-1 8 8.5-11h-6.5z" />;
  return <svg className={name === 'return' ? 'uk-flip' : undefined} viewBox="0 0 24 24" width={20} height={20} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">{d}</svg>;
}

type Shown = { icon: string; title: string; text: string; href?: string; mark: boolean; pay?: boolean };

export default function AssuranceStrip(p: Props) {
  const { t, site } = p;
  const store = site?.store;
  const shown: Shown[] = (Array.isArray(p.items) ? p.items : []).filter((x) => x && x.title).map((x, i) => ({ icon: x.icon ?? 'bolt', title: x.title ?? '', text: x.text ?? '', mark: i === 0 }));
  if (p.auto !== 'hide' && store && !store.missing) {
    if (paymentMarks(store.payment_methods).length && t('assurance.secure')) shown.push({ icon: 'lock', title: t('assurance.secure'), text: '', mark: false, pay: true });
    const refund = (store.policies ?? []).find((x) => x && x.id === 'refund');
    if (refund && t('assurance.refunds')) shown.push({ icon: 'return', title: t('assurance.refunds'), text: t('assurance.refunds_link'), href: refund.url, mark: false });
    const tel = telHref(store.support_phone);
    if (store.support_email && t('assurance.questions')) shown.push({ icon: 'chat', title: t('assurance.questions'), text: store.support_email, href: `mailto:${store.support_email}`, mark: false });
    else if (tel && store.support_phone && t('assurance.questions')) shown.push({ icon: 'chat', title: t('assurance.questions'), text: store.support_phone, href: tel, mark: false });
  }
  if (!shown.length) return null;
  const panel = p.layout === 'panel';
  return (
    <section aria-label={t('assurance.label') || undefined} style={{ overflowWrap: 'anywhere', padding: panel ? 'var(--uk-space-5) 0' : 'var(--uk-space-7) 0', background: p.tone === 'muted' ? 'var(--uk-color-muted-bg)' : undefined, borderTop: panel || p.tone === 'muted' ? undefined : '1px solid var(--uk-color-line)', ...sectionColours(p) }}>
      <Container>
        <ul style={{ display: 'grid', gridTemplateColumns: panel ? 'minmax(0, 1fr)' : shown.length === 4 ? 'repeat(auto-fit, minmax(min(100%, max(220px, min(50% - var(--uk-space-6) / 2, (880px + 3 * var(--uk-space-6) - 100%) * 999))), 1fr))' : `repeat(auto-fit, minmax(min(100%, ${shown.length > 3 ? 220 : 260}px), 1fr))`, gap: panel ? 'var(--uk-space-4)' : 'var(--uk-space-5) var(--uk-space-6)', margin: 0, padding: panel ? 'var(--uk-space-5)' : 0, listStyle: 'none', borderRadius: panel ? 'var(--uk-radius-lg)' : undefined, background: panel ? 'var(--uk-color-surface)' : undefined, boxShadow: panel ? 'inset 0 0 0 1px var(--uk-color-line)' : undefined }}>
          {shown.map((x, i) => (
            <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
              <span style={{ display: 'grid', placeItems: 'center', width: 40, height: 40, flex: 'none', borderRadius: 'var(--uk-radius-pill)', background: x.mark ? 'var(--uk-color-highlight)' : 'var(--uk-color-tile)', color: x.mark ? '#151515' : 'var(--uk-color-heading)' }}><Glyph name={x.icon} /></span>
              {x.pay ? (
                <div style={{ display: 'grid', gap: 8, paddingTop: 2, minWidth: 0 }}>
                  <strong style={{ fontWeight: 600, color: 'var(--uk-color-heading)' }}>{x.title}</strong>
                  <PaymentIcons methods={store?.payment_methods} label={t('footer.payment_methods')} />
                </div>
              ) : (
                <span style={{ display: 'grid', gap: 2, paddingTop: 2, minWidth: 0 }}>
                  <strong style={{ fontWeight: 600, color: 'var(--uk-color-heading)' }}>{x.title}</strong>
                  {x.text && x.href ? <a href={x.href} style={{ fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)', textUnderlineOffset: 3, overflowWrap: 'anywhere' }}>{x.text}</a> : x.text ? <span style={{ fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>{x.text}</span> : null}
                </span>
              )}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
