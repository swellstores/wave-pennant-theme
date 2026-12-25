import { useId } from 'react';
import { Container, Image, NewsletterFields, newsletterOpen, Notice, sectionColours } from 'ui-kit';
import type { ImageData, SiteInfo, Translate } from 'ui-kit';

// The creator's list: a large headline, a line about what subscribers get, the merchant's own perks ("A free brush set
// when you join", "New drops first": their promise), an optional cover of the freebie, and the sign-up form (the store's
// newsletter route: Swell's customer with email opt-in; the outcome shows here after the page returns). Nothing when the
// store takes no email sign-ups.
export const schema = {
  label: 'Creator newsletter',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Stay in touch' },
    { id: 'text', type: 'textarea', label: 'Text', default: 'Get new releases and updates by email.' },
    {
      id: 'perks', type: 'list', label: 'What subscribers get', help: 'Your promise to subscribers.', max: 4,
      item: [{ id: 'text', type: 'text', label: 'Text' }],
      default: [],
    },
    { id: 'button_label', type: 'text', label: 'Button label', help: 'Leave empty to show "Subscribe".' },
    { id: 'note', type: 'text', label: 'Note under the form', default: 'No spam. Unsubscribe any time.' },
    { id: 'image', type: 'image', label: 'Freebie cover or photo' },
    { id: 'tone', type: 'select', label: 'Background', options: ['highlight', 'inverse', 'muted', 'page'], default: 'highlight' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo; eyebrow?: string; heading?: string; text?: string; perks?: { text?: string }[]; button_label?: string; note?: string;
  image?: ImageData | null; tone?: string; background_colour?: string; text_colour?: string; accent_colour?: string;
};

// a dark text color of the merchant's own can't be read on the dark band: the band's own light words stay
const dim = (c?: string) => !!c && [1, 3, 5].reduce((n, i) => n + parseInt(c.slice(i, i + 2), 16) * (i === 1 ? 0.299 : i === 3 ? 0.587 : 0.114), 0) < 150;

export default function CreatorNewsletter(p: Props) {
  const { t, site } = p;
  const anchor = useId();
  if (!newsletterOpen(site)) return null;
  const perks = (Array.isArray(p.perks) ? p.perks : []).map((x) => (x?.text ?? '').trim()).filter(Boolean);
  const image = p.image && typeof p.image === 'object' && p.image.url ? p.image : null;
  const tone = p.tone ?? 'highlight';
  const inverse = tone === 'inverse';
  const mark = tone === 'highlight';
  const button = p.button_label || t('newsletter.subscribe');
  return (
    <section id={anchor} style={{ padding: 0, overflowWrap: 'anywhere', '--x-ink': 'var(--uk-color-heading)', '--x-paper': 'var(--uk-color-bg)' }}>
      <div
        style={{
          padding: 'var(--uk-section-md) 0',
          background: inverse ? 'var(--x-ink)' : mark ? 'var(--uk-color-highlight)' : tone === 'muted' ? 'var(--uk-color-muted-bg)' : undefined,
          color: inverse ? 'var(--x-paper)' : mark ? '#151515' : undefined,
          '--uk-color-bg': inverse ? 'var(--x-ink)' : mark ? 'var(--uk-color-highlight)' : undefined,
          '--uk-color-heading': inverse ? 'var(--x-paper)' : mark ? '#151515' : undefined,
          '--uk-color-ink': inverse ? 'var(--x-paper)' : mark ? '#151515' : undefined,
          '--uk-color-text-muted': inverse ? 'color-mix(in srgb, var(--x-paper) 74%, var(--x-ink))' : mark ? '#2b1a12' : undefined,
          '--uk-color-outline': inverse ? 'color-mix(in srgb, var(--x-paper) 45%, var(--x-ink))' : mark ? '#151515' : undefined,
          '--uk-color-accent': inverse ? 'var(--x-paper)' : mark ? '#151515' : undefined,
          '--uk-color-on-accent': inverse ? 'var(--x-ink)' : mark ? '#ffffff' : undefined,
          '--uk-color-surface': inverse ? 'color-mix(in srgb, var(--x-paper) 7%, var(--x-ink))' : mark ? (p.text_colour ? 'color-mix(in srgb, var(--uk-color-ink) 10%, var(--uk-color-highlight))' : '#ffffff') : undefined,
          ...sectionColours(inverse && !p.background_colour && dim(p.text_colour) ? { ...p, text_colour: undefined } : p),
        }}
      >
        <Container>
          <div className="uk-split" style={{ gridTemplateColumns: image ? 'minmax(0, 1.3fr) minmax(0, 0.7fr)' : 'minmax(0, 1.1fr) minmax(0, 0.9fr)', gap: 'clamp(32px, 6vw, 96px)', alignItems: 'center' }}>
            <div style={{ display: 'grid', gap: 'var(--uk-space-4)', minWidth: 0 }}>
              {p.eyebrow ? <p className="uk-eyebrow" style={{ margin: 0, color: 'var(--uk-color-heading)' }}>{p.eyebrow}</p> : null}
              {p.heading ? <h2 style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontWeight: 700, fontSize: 'clamp(40px, 6.4vw, 92px)', lineHeight: 0.95, letterSpacing: '-.045em', color: 'var(--uk-color-heading)', textWrap: 'balance', overflowWrap: 'anywhere' }}>{p.heading}</h2> : null}
              {p.text ? <p style={{ margin: 0, maxWidth: '46ch', fontSize: 'var(--uk-text-lg)', lineHeight: 1.5, color: 'var(--uk-color-text-muted)' }}>{p.text}</p> : null}
            </div>
            <div style={{ display: 'grid', gap: 'var(--uk-space-5)', minWidth: 0 }}>
              {image ? <span className="uk-media" style={{ width: '100%', maxWidth: 320, aspectRatio: '3 / 4', borderRadius: 'var(--uk-radius-image, var(--uk-radius-md))', transform: 'rotate(2deg)', boxShadow: '0 24px 48px rgba(0,0,0,.18)' }}><Image image={image} sizes="320px" /></span> : null}
              {perks.length ? (
                <ul style={{ display: 'grid', gap: 10, margin: 0, padding: 0, listStyle: 'none' }}>
                  {perks.map((x, i) => (
                    <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, fontWeight: 500, color: 'var(--uk-color-ink)' }}>
                      <span aria-hidden="true" style={{ width: 8, height: 8, flex: 'none', borderRadius: 999, background: 'var(--uk-color-heading)' }} />
                      {x}
                    </li>
                  ))}
                </ul>
              ) : null}
              <form method="post" action="/newsletter" style={{ display: 'grid', gap: 10 }}>
                <NewsletterFields site={site} anchor={anchor} />
                <Notice notice={site?.notice} messages={{ subscribed: t('newsletter.subscribed'), subscribe_failed: t('newsletter.failed') }} />
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  <label style={{ flex: '1 1 220px', minWidth: 0 }}>
                    <span className="uk-visually-hidden">{t('newsletter.email')}</span>
                    <input className="uk-input" type="email" name="email" required autoComplete="email" placeholder={t('newsletter.placeholder') || undefined} style={{ minHeight: 52, borderRadius: 'var(--uk-radius-pill)', padding: '0 22px', background: 'var(--uk-color-surface)' }} />
                  </label>
                  {button ? <button type="submit" className="uk-button uk-button--primary" style={{ flex: 'none', minHeight: 52 }}>{button}</button> : null}
                </div>
                {p.note ? <p style={{ marginBlock: '2px 0', marginInline: '22px 0', fontSize: 'var(--uk-text-xs)', color: 'var(--uk-color-text-muted)' }}>{p.note}</p> : null}
              </form>
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
}
