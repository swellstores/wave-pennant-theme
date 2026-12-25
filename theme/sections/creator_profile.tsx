import type { ReactNode } from 'react';
import { Container, Icon, Image, RichText, sectionColours } from 'ui-kit';
import type { ImageData, PageData, SiteInfo, TextBlock, Translate } from 'ui-kit';

// The person behind the store. The portrait (the one uploaded, else the store's logo, else the name's initial), the name
// (the store's unless typed), a role, the bio (typed, else the chosen content page's text: all of it on that page's own
// address, its opening elsewhere, with a link to the page), the store's social links (theme settings), the merchant's
// own links ("Free resources", "Newsletter archive", like a link page) and facts in their own words ("12 years",
// "Designer & illustrator"). Split (portrait beside) or centered (a link page).
export const schema = {
  label: 'Creator profile',
  fields: [
    { id: 'page', type: 'content_page', label: 'Content page for the bio', help: 'Its text is used when the bio is empty.' },
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'name', type: 'text', label: 'Name', help: 'Leave empty to use the store\'s name.' },
    { id: 'role', type: 'text', label: 'Role' },
    { id: 'bio', type: 'textarea', label: 'Bio', help: 'Leave empty to use the content page\'s text.' },
    { id: 'portrait', type: 'image', label: 'Portrait', help: 'Leave empty to use the store\'s logo.' },
    {
      id: 'links', type: 'list', label: 'Links', max: 6,
      item: [{ id: 'label', type: 'text', label: 'Label' }, { id: 'href', type: 'url', label: 'Link' }],
      default: [],
    },
    {
      id: 'facts', type: 'list', label: 'Facts', help: 'Write these in your own words.', max: 4,
      item: [{ id: 'value', type: 'text', label: 'Value' }, { id: 'label', type: 'text', label: 'Label' }],
      default: [],
    },
    { id: 'link_label', type: 'text', label: 'Link to the content page: label', help: 'Shown everywhere except on that page.' },
    { id: 'social', type: 'select', label: 'Social links', help: 'Taken from the theme settings.', options: ['show', 'hide'], default: 'show' },
    { id: 'layout', type: 'select', label: 'Layout', options: ['split', 'centered'], default: 'split' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; site?: SiteInfo; page?: PageData | null;
  eyebrow?: string; name?: string; role?: string; bio?: string; portrait?: ImageData | null; links?: { label?: string; href?: string }[];
  facts?: { value?: string; label?: string }[]; link_label?: string; social?: string; layout?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

const NETWORKS: Record<string, string> = { instagram: 'Instagram', facebook: 'Facebook', youtube: 'YouTube', tiktok: 'TikTok', x: 'X', pinterest: 'Pinterest', linkedin: 'LinkedIn' };

// A content page's opening: its paragraphs before the first heading, at most three.
const opening = (blocks: TextBlock[]) => {
  const at = blocks.findIndex((b) => b && b.kind === 'h');
  return (at >= 0 ? blocks.slice(0, at) : blocks).filter((b) => b && b.kind === 'p').slice(0, 3);
};

function Mono({ children }: { children?: ReactNode }) {
  return <span style={{ fontFamily: 'var(--uk-font-accent, var(--uk-font-mono))', fontSize: 12, fontWeight: 500, letterSpacing: '.06em', textTransform: 'uppercase' }}>{children}</span>;
}

function Name({ own, centered, children }: { own: boolean; centered: boolean; children?: ReactNode }) {
  return own
    ? <h1 style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontWeight: 700, fontSize: 'clamp(40px, 6vw, 88px)', lineHeight: 0.98, letterSpacing: '-.045em', color: 'var(--uk-color-heading)', textAlign: centered ? 'center' : 'start', overflowWrap: 'anywhere', textWrap: 'balance' }}>{children}</h1>
    : <h2 style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontWeight: 700, fontSize: 'clamp(34px, 4.6vw, 64px)', lineHeight: 1, letterSpacing: '-.04em', color: 'var(--uk-color-heading)', textAlign: centered ? 'center' : 'start', overflowWrap: 'anywhere', textWrap: 'balance' }}>{children}</h2>;
}

export default function CreatorProfile(p: Props) {
  const { t, site } = p;
  const page = p.page && typeof p.page === 'object' ? p.page : null;
  // the page's own content page (the editor previews a page layout with a labeled sample page)
  const own = !!page && site?.page.kind === 'page' && (page.url === site.page.path || page.sample === true);
  const name = (p.name ?? '').trim() || (own ? page!.title : '') || site?.store.name || '';
  const portrait = p.portrait && typeof p.portrait === 'object' && p.portrait.url ? p.portrait : site?.brand.logo ?? null;
  const body = p.bio ? [] : page ? (own ? page.content ?? [] : opening(page.content ?? [])) : [];
  const links = (Array.isArray(p.links) ? p.links : []).filter((l) => l && l.label && l.href);
  const facts = (Array.isArray(p.facts) ? p.facts : []).filter((f) => f && (f.value || f.label));
  const social = p.social !== 'hide' ? (site?.brand.social ?? []).filter((s) => s && Object.hasOwn(NETWORKS, s.network)) : [];
  const more = !own && !!page && !!p.link_label;
  if (!own && !p.bio && !body.length && !links.length && !facts.length) return null;
  if (!name && !body.length) return null;
  const centered = p.layout === 'centered';
  const initial = name.trim().charAt(0).toUpperCase();
  const picture = (
    <span className="uk-media" style={{ display: 'grid', placeItems: 'center', width: centered ? 112 : '100%', maxWidth: centered ? 112 : portrait ? 460 : 380, aspectRatio: centered || !portrait ? '1 / 1' : '4 / 5', borderRadius: centered ? 'var(--uk-radius-pill)' : 'var(--uk-radius-image, var(--uk-radius-lg))', background: portrait ? 'var(--uk-color-tile)' : centered ? 'var(--uk-color-highlight)' : 'var(--uk-color-tile)', color: centered ? '#151515' : 'var(--uk-color-heading)', margin: centered ? '0 auto' : undefined }}>
      {portrait ? <Image image={portrait} alt="" sizes={centered ? '112px' : '(max-width: 900px) 100vw, 460px'} /> : (
        <span aria-hidden="true" style={{ position: 'relative', fontFamily: 'var(--uk-font-heading)', fontWeight: 700, fontSize: centered ? 48 : 'clamp(96px, 14vw, 180px)', letterSpacing: '-.05em', lineHeight: 1 }}>
          {initial}
          {centered ? null : <span style={{ position: 'absolute', insetInlineEnd: '-.12em', bottom: '.1em', width: '.16em', height: '.16em', borderRadius: 999, background: 'var(--uk-color-highlight)' }} />}
        </span>
      )}
    </span>
  );
  const text = (
    <div style={{ display: 'grid', gap: 'var(--uk-space-5)', justifyItems: centered ? 'center' : 'start', textAlign: centered ? 'center' : 'start', minWidth: 0 }}>
      <div style={{ display: 'grid', gap: 'var(--uk-space-3)', justifyItems: centered ? 'center' : 'start' }}>
        {p.eyebrow ? <p style={{ margin: 0, color: 'var(--uk-color-text-muted)' }}><Mono>{p.eyebrow}</Mono></p> : null}
        {name ? <Name own={own} centered={centered}>{name}</Name> : null}
        {p.role ? <p style={{ margin: 0, fontSize: 'var(--uk-text-lg)', fontWeight: 500, color: 'var(--uk-color-text-muted)' }}>{p.role}</p> : null}
      </div>
      {p.bio ? <p style={{ margin: 0, maxWidth: '58ch', fontSize: 'var(--uk-text-lg)', lineHeight: 1.55, color: 'var(--uk-color-ink)', whiteSpace: 'pre-line' }}>{p.bio}</p> : null}
      {body.length ? <div style={{ maxWidth: '62ch', fontSize: 'var(--uk-text-lg)', lineHeight: 1.55, color: 'var(--uk-color-ink)', textAlign: 'start' }}><RichText value={body} /></div> : null}
      {facts.length ? (
        <dl style={{ display: 'grid', gridTemplateColumns: `repeat(${Math.min(facts.length, 4)}, minmax(0, 1fr))`, gap: 'var(--uk-space-4)', width: '100%', maxWidth: 620, margin: 0, padding: 'var(--uk-space-4) 0 0', borderTop: '1px solid var(--uk-color-line)' }}>
          {facts.map((f, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column-reverse', gap: 4, minWidth: 0 }}>
              <dt style={{ fontSize: 'var(--uk-text-sm)', color: 'var(--uk-color-text-muted)' }}>{f.label}</dt>
              <dd style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontSize: 'clamp(22px, 2.6vw, 34px)', fontWeight: 700, letterSpacing: '-.03em', lineHeight: 1.05, color: 'var(--uk-color-heading)', overflowWrap: 'anywhere' }}>{f.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {links.length ? (
        <ul style={{ display: 'grid', gap: 10, width: '100%', maxWidth: centered ? 480 : 520, margin: 0, padding: 0, listStyle: 'none' }}>
          {links.map((l, i) => (
            <li key={i}>
              <a href={l.href} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 52, padding: '0 20px', borderRadius: 'var(--uk-radius-pill)', background: 'var(--uk-color-surface)', boxShadow: 'inset 0 0 0 1px var(--uk-color-line-strong)', color: 'var(--uk-color-heading)', fontWeight: 600, textDecoration: 'none' }}>
                <span style={{ overflowWrap: 'anywhere' }}>{l.label}</span>
                <Icon name="arrow" size={18} />
              </a>
            </li>
          ))}
        </ul>
      ) : null}
      {social.length || more ? (
        <div className="uk-cluster" style={{ gap: 10, justifyContent: centered ? 'center' : 'flex-start' }}>
          {more && page ? <a className="uk-link" href={page.url} style={{ marginInlineEnd: 8 }}>{p.link_label}</a> : null}
          {social.length ? (
            <ul aria-label={t('creator.social') || undefined} style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: 0, padding: 0, listStyle: 'none' }}>
              {social.map((s) => (
                <li key={s.network}>
                  <a href={s.url} target="_blank" rel="noopener" style={{ display: 'grid', placeItems: 'center', width: 44, height: 44, borderRadius: 'var(--uk-radius-pill)', boxShadow: 'inset 0 0 0 1px var(--uk-color-line-strong)', color: 'var(--uk-color-heading)' }}>
                    <Icon name={s.network} size={20} />
                    <span className="uk-visually-hidden">{t('creator.on', { network: NETWORKS[s.network] }) || NETWORKS[s.network]}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}
    </div>
  );
  return (
    <section style={{ overflowWrap: 'anywhere', padding: own ? 'var(--uk-space-7) 0 var(--uk-section-md)' : 'var(--uk-section-md) 0', background: p.tone === 'muted' ? 'var(--uk-color-muted-bg)' : undefined, ...sectionColours(p) }}>
      <Container>
        {centered ? (
          <div style={{ display: 'grid', gap: 'var(--uk-space-5)', maxWidth: 760, margin: '0 auto' }}>{picture}{text}</div>
        ) : (
          <div className="uk-split" style={{ gridTemplateColumns: 'minmax(0, 0.85fr) minmax(0, 1.15fr)', gap: 'clamp(32px, 6vw, 96px)', alignItems: 'center' }}>{picture}{text}</div>
        )}
      </Container>
    </section>
  );
}
