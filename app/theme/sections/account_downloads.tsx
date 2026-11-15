import type { ReactNode } from 'react';
import { AppEmbed, Container, DateText } from 'ui-kit';
import type { AccountView, SiteInfo, Translate } from 'ui-kit';

// The account's downloads, on the account overview. The digital-delivery app (digital_downloads) holds every order's
// files, links and license keys and serves them from each order's own downloads page, which checks access and counts
// downloads; the theme never links to a file itself.
//   - Today: the app's own block when the store's app declares one (ui-kit AppEmbed, digital_downloads/account_downloads);
//     without it (or without JavaScript), what every buyer already has: the order's downloads link in the email and on
//     the order, and a link to the orders.
//   - With the app's bridge data (an account-scope source, bridge-spec §1.1; its function already returns this shape as
//     account-downloads): each order with its "Open downloads" button (the order's downloads page), each item's files
//     with their versions and downloads left, its license keys, when access ends, and items that are paused or ended. The
//     field goes into the schema once the platform reads app_data fields (Core C1) and the app declares the source:
//     { id: 'downloads', type: 'app_data', app: 'digital_downloads', source: 'downloads' }.
export const schema = {
  label: 'Account downloads',
  fields: [
    { id: 'account', type: 'account', label: 'Account', default: 'current' },
    { id: 'embed', type: 'select', label: 'The delivery app\'s own block (when it offers one)', options: ['show', 'hide'], default: 'show' },
  ],
} as const;

type Deliverable = { id?: string; name?: string; version?: string | null; downloads_left?: number | null };
type Key = { key?: string; status?: string; date_expires?: string | null };
type DownloadItem = {
  product_name?: string; variant_name?: string | null; status?: string; date_expires?: string | null;
  deliverables?: Deliverable[]; license_keys?: (Key | string)[];
};
type DownloadOrder = { id?: string; number?: string | null; date_created?: string | null; downloads_url?: string | null; items?: DownloadItem[] };
type Props = {
  t: Translate; site?: SiteInfo; account?: AccountView | null; embed?: string;
  downloads?: { status?: string; value?: { orders?: DownloadOrder[] } | null } | null;
};

function Mono({ children }: { children?: ReactNode }) {
  return <span style={{ fontFamily: 'var(--uk-font-accent, var(--uk-font-mono))', fontSize: 11.5, fontWeight: 500, letterSpacing: '.06em', textTransform: 'uppercase' }}>{children}</span>;
}

function Glyph() {
  return (
    <svg viewBox="0 0 24 24" width={20} height={20} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 4v11" /><path d="M7.5 10.5 12 15l4.5-4.5" /><path d="M5 19.5h14" />
    </svg>
  );
}

// A date as text in the page's language (the UTC calendar day), '' when unreadable.
function dateText(iso: string, locale?: string): string {
  const at = new Date(iso);
  if (Number.isNaN(at.getTime())) return '';
  try {
    return new Intl.DateTimeFormat(locale || 'en-US', { dateStyle: 'medium', timeZone: 'UTC' }).format(at);
  } catch {
    return new Intl.DateTimeFormat('en-US', { dateStyle: 'medium', timeZone: 'UTC' }).format(at);
  }
}

const keyText = (k: Key | string) => (typeof k === 'string' ? k : typeof k?.key === 'string' ? k.key : '');
// A downloads page link the app made: https on the store's own domain (*.swell.store) only.
const LINK_RE = /^https:\/\/[a-z0-9-]+\.swell\.store\/functions\/[A-Za-z0-9_-]+\/downloads\?/;

function Orders({ orders, t, locale }: { orders: DownloadOrder[]; t: Translate; locale?: string }) {
  if (!orders.length) return t('downloads.empty') ? <p style={{ margin: 0, color: 'var(--uk-color-text-muted)' }}>{t('downloads.empty')}</p> : null;
  return (
    <ul style={{ display: 'grid', gap: 'var(--uk-space-4)', margin: 0, padding: 0, listStyle: 'none' }}>
      {orders.slice(0, 10).map((o, i) => {
        const link = typeof o.downloads_url === 'string' && LINK_RE.test(o.downloads_url) ? o : null;
        const number = o.number ?? '';
        return (
          <li key={o.id ?? i} style={{ display: 'grid', gap: 'var(--uk-space-3)', padding: 'var(--uk-space-4) var(--uk-space-5)', borderRadius: 'var(--uk-radius-lg)', background: 'var(--uk-color-surface)', boxShadow: 'inset 0 0 0 1px var(--uk-color-line)' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
              <p style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '4px 12px', margin: 0 }}>
                <strong style={{ color: 'var(--uk-color-heading)' }}>{number ? t('account.order', { number }) : null}</strong>
                {o.date_created ? <span style={{ fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}><DateText iso={o.date_created} locale={locale} /></span> : null}
              </p>
              {link && link.downloads_url && t('downloads.open') ? (
                <a className="uk-button uk-button--primary" href={link.downloads_url} style={{ minHeight: 40 }}>
                  <Glyph />
                  {t('downloads.open')}
                  {number && t('downloads.open_named') ? <span className="uk-visually-hidden">{`, ${t('downloads.open_named', { number })}`}</span> : null}
                </a>
              ) : null}
            </div>
            <ul style={{ display: 'grid', gap: 0, margin: 0, padding: 0, listStyle: 'none', borderTop: '1px solid var(--uk-color-line)' }}>
              {(Array.isArray(o.items) ? o.items : []).slice(0, 20).map((it, j) => {
                const status = it.status ?? 'active';
                const files = (Array.isArray(it.deliverables) ? it.deliverables : []).filter((d) => d && d.name);
                const keys = (Array.isArray(it.license_keys) ? it.license_keys : []).map(keyText).filter(Boolean);
                return (
                  <li key={j} style={{ display: 'grid', gap: 8, padding: '12px 0', borderBottom: '1px solid var(--uk-color-line)' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '4px 12px' }}>
                      <span style={{ fontWeight: 600, color: 'var(--uk-color-heading)' }}>{[it.product_name, it.variant_name].filter(Boolean).join(' · ')}</span>
                      {status === 'suspended' ? <span style={{ fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>{t('downloads.suspended')}</span>
                        : status !== 'active' ? <span style={{ fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>{t('downloads.ended')}</span>
                          : it.date_expires && dateText(it.date_expires, locale) && t('downloads.until') ? <span style={{ fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>{t('downloads.until', { date: dateText(it.date_expires, locale) })}</span> : null}
                    </div>
                    {files.length && status === 'active' ? (
                      <ul style={{ display: 'grid', gap: 4, margin: 0, padding: 0, listStyle: 'none', fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>
                        {files.map((d, k) => (
                          <li key={d.id ?? k} style={{ display: 'flex', flexWrap: 'wrap', gap: '2px 12px' }}>
                            <span style={{ color: 'var(--uk-color-ink)' }}>{d.name}</span>
                            {d.version && t('downloads.version') ? <span>{t('downloads.version', { version: d.version })}</span> : null}
                            <span>{typeof d.downloads_left === 'number' ? t('downloads.left', { count: d.downloads_left }) : t('downloads.unlimited')}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                    {keys.length && status === 'active' ? (
                      <div style={{ display: 'grid', gap: 6 }}>
                        {t('downloads.keys') ? <span style={{ color: 'var(--uk-color-text-muted)' }}><Mono>{t('downloads.keys')}</Mono></span> : null}
                        <ul style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: 0, padding: 0, listStyle: 'none' }}>
                          {keys.map((k) => <li key={k}><code style={{ display: 'inline-block', padding: '6px 10px', borderRadius: 'var(--uk-radius-sm)', background: 'var(--uk-color-tile)', fontFamily: 'var(--uk-font-accent, var(--uk-font-mono))', fontSize: 13, letterSpacing: '.04em', color: 'var(--uk-color-heading)', userSelect: 'all', overflowWrap: 'anywhere' }}>{k}</code></li>)}
                        </ul>
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          </li>
        );
      })}
    </ul>
  );
}

export default function AccountDownloads(p: Props) {
  const { t, site } = p;
  const account = p.account && typeof p.account === 'object' ? p.account : null;
  if (!account || account.unavailable || !account.customer || account.view !== 'overview') return null;
  const data = p.downloads && p.downloads.status === 'ok' && p.downloads.value && Array.isArray(p.downloads.value.orders) ? p.downloads.value.orders : null;
  const fallback = (
    <div style={{ display: 'grid', gap: 'var(--uk-space-4)', justifyItems: 'start' }}>
      {t('downloads.email') ? <p style={{ margin: 0, maxWidth: '58ch', color: 'var(--uk-color-text-muted)' }}>{t('downloads.email')}</p> : null}
      {t('downloads.orders') ? <a className="uk-button uk-button--secondary" href="/account/orders">{t('downloads.orders')}</a> : null}
    </div>
  );
  return (
    <section style={{ padding: '0 0 var(--uk-section-md)' }}>
      <Container>
        <div style={{ display: 'grid', gap: 'var(--uk-space-5)', padding: 'clamp(20px, 3vw, 36px)', borderRadius: 'var(--uk-radius-lg)', background: 'var(--uk-color-muted-bg)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ display: 'grid', placeItems: 'center', width: 44, height: 44, flex: 'none', borderRadius: 'var(--uk-radius-pill)', background: 'var(--uk-color-highlight)', color: '#151515' }}><Glyph /></span>
            <div style={{ display: 'grid', gap: 2 }}>
              {t('downloads.title') ? <h2 style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-heading-sm)', fontWeight: 700, letterSpacing: '-.02em', color: 'var(--uk-color-heading)' }}>{t('downloads.title')}</h2> : null}
              {data && t('downloads.intro') ? <p style={{ margin: 0, fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>{t('downloads.intro')}</p> : null}
            </div>
          </div>
          {data ? <Orders orders={data} t={t} locale={site?.locale} /> : p.embed === 'hide' ? fallback : <AppEmbed app="digital_downloads" block="account_downloads" minHeight={120}>{fallback}</AppEmbed>}
        </div>
      </Container>
    </section>
  );
}
