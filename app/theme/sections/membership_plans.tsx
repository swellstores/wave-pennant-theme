import type { ReactNode } from 'react';
import { Container, Eyebrow, periodText, sectionColours } from 'ui-kit';
import type { Money, ProductData, ProductList, SiteInfo, SubscriptionPlan, Translate } from 'ui-kit';

// A membership's plans as cards, from a product the store sells by subscription (Swell's purchase options): each plan's
// name, price and period, what it costs a month when it bills less often ("$8.25 a month"), its saving against the
// shortest plan per month (from Swell's prices), its free trial and its own description, and a button that puts that
// plan in the cart (Join, or Start free trial). "Best value" marks the plan that costs least a month, when plans differ.
// Beside the cards: the merchant's own list of what every plan includes. The product: the one chosen, else the page's own
// on a product page, else the first product of the list below that has plans. A product with choices to make first
// (variants) links to its page instead. Nothing without plans.
export const schema = {
  label: 'Membership plans',
  fields: [
    { id: 'product', type: 'product', label: 'Membership', help: 'Leave empty to use the first one with plans in the list below.' },
    { id: 'products', type: 'product_list', label: 'Look for a membership in', max: 24, default: { from: 'all', sort: 'best_selling', limit: 24 } },
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Become a member' },
    { id: 'intro', type: 'textarea', label: 'Intro' },
    { id: 'perks_heading', type: 'text', label: 'Perks heading', default: 'Every plan includes' },
    {
      id: 'perks', type: 'list', label: 'Perks', help: 'Your promise to members.', max: 8,
      item: [{ id: 'text', type: 'text', label: 'Text' }],
      default: [],
    },
    { id: 'featured', type: 'select', label: 'Plan to mark', options: ['best value', 'first', 'second', 'third', 'none'], default: 'best value' },
    { id: 'tone', type: 'select', label: 'Background', options: ['inverse', 'muted', 'page'], default: 'inverse' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo; product?: ProductData | null; products?: ProductList | null;
  eyebrow?: string; heading?: string; intro?: string; perks_heading?: string; perks?: { text?: string }[]; featured?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

const isMoney = (m: unknown): m is Money => !!m && typeof m === 'object' && typeof (m as Money).formatted === 'string' && typeof (m as Money).amount === 'number';
const plansOf = (p: ProductData | null | undefined): SubscriptionPlan[] => (p?.purchase?.subscription?.plans ?? []).filter((x) => x && typeof x.id === 'string' && isMoney(x.price));
// A plan's length in months (weeks and days as fractions of a year), for comparing plans per month.
function monthsOf(plan: SubscriptionPlan): number {
  const n = plan.interval_count > 0 ? plan.interval_count : 1;
  return plan.interval === 'yearly' ? n * 12 : plan.interval === 'weekly' ? (n * 12) / 52 : plan.interval === 'daily' ? (n * 12) / 365 : n;
}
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
function moneyText(amount: number, currency: string, locale?: string): string {
  try {
    // the mark after an Arabic price keeps its "US$" together, as the store's own prices do
    return new Intl.NumberFormat(locale || 'en-US', { style: 'currency', currency }).format(amount).replace(/([\u200f\u0660-\u0669].*[A-Z]\p{Sc})$/u, '$1\u200e');
  } catch {
    return amount.toFixed(2);
  }
}

function Mono({ children }: { children?: ReactNode }) {
  return <span style={{ fontFamily: 'var(--uk-font-accent, var(--uk-font-mono))', fontSize: 11, fontWeight: 600, letterSpacing: '.06em', textTransform: 'uppercase' }}>{children}</span>;
}

function Check() {
  return (
    <span style={{ display: 'grid', placeItems: 'center', width: 22, height: 22, flex: 'none', borderRadius: 'var(--uk-radius-pill)', background: 'var(--uk-color-highlight)', color: '#151515' }}>
      <svg viewBox="0 0 24 24" width={14} height={14} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
    </span>
  );
}

type Card = { plan: SubscriptionPlan; perMonth: number; monthly: string; save: number; marked: boolean };

export default function MembershipPlans(p: Props) {
  const { t, site } = p;
  const locale = site?.locale;
  // In the editor an unset field holds a labeled sample (sample: true), which a membership in the list replaces.
  const own = p.product && typeof p.product === 'object' ? p.product : null;
  const listed = (Array.isArray(p.products?.items) ? p.products!.items : []).find((x) => x && !x.sample && plansOf(x).length);
  const item = own && !own.sample ? (plansOf(own).length ? own : null) : listed ?? (own && plansOf(own).length ? own : null);
  const plans = plansOf(item).slice(0, 4);
  if (!item || !plans.length) return null;
  const base = Math.max(...plans.map((x) => x.price.amount / monthsOf(x)));
  const cheapest = Math.min(...plans.map((x) => x.price.amount / monthsOf(x)));
  const cards: Card[] = plans.map((plan, i) => {
    const perMonth = plan.price.amount / monthsOf(plan);
    const save = plans.length > 1 && base > 0 ? Math.round((1 - perMonth / base) * 100) : 0;
    const marked = p.featured === 'first' ? i === 0 : p.featured === 'second' ? i === 1 : p.featured === 'third' ? i === 2 : p.featured === 'none' ? false : plans.length > 1 && perMonth === cheapest && cheapest < base;
    return { plan, perMonth, monthly: monthsOf(plan) > 1 ? moneyText(perMonth, plan.price.currency, locale) : '', save: save >= 1 && save <= 99 ? save : plan.savings ?? 0, marked };
  });
  const choices = (Array.isArray(item.options) ? item.options : []).some((o) => o && (o.variant || o.required));
  const perks = (Array.isArray(p.perks) ? p.perks : []).map((x) => (x?.text ?? '').trim()).filter(Boolean);
  const inverse = p.tone === 'inverse';
  return (
    <section style={{ padding: 0, overflowWrap: 'anywhere', '--x-ink': 'var(--uk-color-heading)', '--x-paper': 'var(--uk-color-bg)' }}>
      <div
        style={{
          padding: 'var(--uk-section-md) 0',
          background: inverse ? 'var(--x-ink)' : p.tone === 'muted' ? 'var(--uk-color-muted-bg)' : undefined,
          color: inverse ? 'var(--x-paper)' : undefined,
          '--uk-color-bg': inverse ? 'var(--x-ink)' : undefined,
          '--uk-color-surface': inverse ? 'color-mix(in srgb, var(--x-paper) 7%, var(--x-ink))' : undefined,
          '--uk-color-heading': inverse ? 'var(--x-paper)' : undefined,
          '--uk-color-ink': inverse ? 'var(--x-paper)' : undefined,
          '--uk-color-text-muted': inverse ? 'color-mix(in srgb, var(--x-paper) 74%, var(--x-ink))' : undefined,
          '--uk-color-line': inverse ? 'color-mix(in srgb, var(--x-paper) 18%, var(--x-ink))' : undefined,
          '--uk-color-line-strong': inverse ? 'color-mix(in srgb, var(--x-paper) 30%, var(--x-ink))' : undefined,
          '--uk-color-accent': inverse ? 'var(--x-paper)' : undefined,
          '--uk-color-accent-text': inverse ? 'var(--x-paper)' : undefined,
          '--uk-color-on-accent': inverse ? 'var(--x-ink)' : undefined,
          ...sectionColours(p),
        }}
      >
        <Container>
          <div className="uk-split" style={{ gridTemplateColumns: 'minmax(0, 0.9fr) minmax(0, 1.5fr)', alignItems: 'start', gap: 'var(--uk-space-7)' }}>
            <div style={{ display: 'grid', gap: 'var(--uk-space-5)' }}>
              <div>
                {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
                {p.heading ? <h2 style={{ margin: '0 0 .4em', fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-heading-lg)', fontWeight: 700, lineHeight: 1.02, letterSpacing: '-.035em', color: 'var(--uk-color-heading)', textWrap: 'balance' }}>{p.heading}</h2> : null}
                {p.intro ? <p style={{ margin: 0, maxWidth: '44ch', fontSize: 'var(--uk-text-lg)', lineHeight: 1.5, color: 'var(--uk-color-text-muted)' }}>{p.intro}</p> : null}
              </div>
              {perks.length ? (
                <div>
                  {p.perks_heading ? <h3 style={{ margin: '0 0 var(--uk-space-3)', color: 'var(--uk-color-text-muted)' }}><Mono>{p.perks_heading}</Mono></h3> : null}
                  <ul style={{ display: 'grid', gap: 12, margin: 0, padding: 0, listStyle: 'none' }}>
                    {perks.map((text, i) => <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, color: 'var(--uk-color-ink)' }}><Check />{text}</li>)}
                  </ul>
                </div>
              ) : null}
            </div>
            <ul style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(min(100%, ${cards.length > 2 ? 220 : 260}px), 1fr))`, gap: 'var(--uk-space-4)', margin: 0, padding: 0, listStyle: 'none' }}>
              {cards.map(({ plan, monthly, save, marked }) => {
                const trial = typeof plan.trial_days === 'number' && plan.trial_days > 0 ? periodText(plan.trial_days, 'daily', locale) : '';
                const button = trial ? t('membership.trial') : t('membership.join');
                return (
                  <li key={plan.id} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--uk-space-4)', padding: 'var(--uk-space-5)', borderRadius: 'var(--uk-radius-lg)', background: 'var(--uk-color-surface)', boxShadow: marked ? 'inset 0 0 0 2px var(--uk-color-highlight)' : 'inset 0 0 0 1px var(--uk-color-line-strong)' }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                      <h3 style={{ margin: 0, fontSize: 'var(--uk-text-md)', fontWeight: 600, color: 'var(--uk-color-heading)' }}>{plan.name}</h3>
                      {marked && t('membership.best') ? <span className="uk-badge" style={{ borderRadius: 'var(--uk-radius-sm)', background: 'var(--uk-color-highlight)', color: '#151515' }}><Mono>{t('membership.best')}</Mono></span> : null}
                    </div>
                    <div style={{ display: 'grid', gap: 6 }}>
                      <p style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: 6, margin: 0, color: 'var(--uk-color-heading)' }}>
                        <span style={{ fontFamily: 'var(--uk-font-heading)', fontSize: 44, fontWeight: 700, letterSpacing: '-.04em', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>{plan.price.formatted}</span>
                        {t('membership.per') ? <span style={{ fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>{t('membership.per', { period: periodWord(plan.interval_count, plan.interval, locale) })}</span> : null}
                      </p>
                      {monthly && t('membership.monthly') ? <p style={{ margin: 0, fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>{t('membership.monthly', { price: monthly })}</p> : null}
                      {save > 0 && t('product.save') ? <p style={{ margin: 0, fontSize: 'var(--uk-text-sm)', fontWeight: 600, color: 'var(--uk-color-heading)' }}>{t('product.save', { percent: save })}</p> : null}
                    </div>
                    {trial || plan.description || plan.limit ? (
                      <ul style={{ display: 'grid', gap: 6, margin: 0, padding: 'var(--uk-space-3) 0 0', listStyle: 'none', borderTop: '1px solid var(--uk-color-line)', fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>
                        {trial && t('membership.trial_days') ? <li>{t('membership.trial_days', { days: trial })}</li> : null}
                        {typeof plan.limit === 'number' && t('product.payments') ? <li>{t('product.payments', { count: plan.limit })}</li> : null}
                        {plan.description ? <li>{plan.description}</li> : null}
                      </ul>
                    ) : null}
                    <div style={{ marginTop: 'auto' }}>
                      {choices ? (
                        t('membership.choose') ? <a className="uk-button uk-button--secondary uk-button--full" href={item.url}>{t('membership.choose')}</a> : null
                      ) : button ? (
                        <form method="post" action="/cart/add" data-site-form="cart-add" style={{ margin: 0 }}>
                          <input type="hidden" name="product_id" value={item.id} />
                          <input type="hidden" name="purchase_option[type]" value="subscription" />
                          <input type="hidden" name="purchase_option[plan_id]" value={plan.id} />
                          <input type="hidden" name="quantity" value="1" />
                          <button type="submit" className={marked ? 'uk-button uk-button--primary uk-button--full' : 'uk-button uk-button--secondary uk-button--full'} disabled={!item.available}>
                            {button}
                            {t('membership.join_named') ? <span className="uk-visually-hidden">{`, ${t('membership.join_named', { plan: plan.name })}`}</span> : null}
                          </button>
                        </form>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </Container>
      </div>
    </section>
  );
}
