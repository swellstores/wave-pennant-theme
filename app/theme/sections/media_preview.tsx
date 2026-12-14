import type { ReactNode } from 'react';
import { Container, Eyebrow, Heading, sectionColours } from 'ui-kit';
import type { ProductData, Translate } from 'ui-kit';

// Audio, video and sample previews from the product's own data: the values of its attributes with the names listed
// (default "Preview" and "Sample") that are files on the store's CDN. Audio files (mp3, m4a, aac, ogg, opus, wav) play
// in a list of tracks, video files (mp4, webm, m4v) in players with the product's photo as their poster, and PDF files
// are "Read a sample" links. Nothing loads before the shopper presses play (preload none), and nothing shows for a
// product without such files. A track's name comes from its file name ("01-morning-light.mp3": "01 Morning light").
export const schema = {
  label: 'Audio, video and sample previews',
  fields: [
    { id: 'product', type: 'product', label: 'Product', default: 'current' },
    { id: 'attributes', type: 'text', label: 'Attributes that hold preview files', help: 'Separate names with commas.', default: 'Preview, Sample' },
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading', help: 'Leave empty to show "Listen or Watch".' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted', 'dark'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  t: Translate; product?: ProductData | null; attributes?: string; eyebrow?: string; heading?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

type Media = { url: string; kind: 'audio' | 'video' | 'pdf'; name: string };

const FILE_RE = /^https:\/\/(?:cdn\.swell\.store|cdn\.schema\.io)\/[^\s?#"'<>]+\.([a-z0-9]{2,4})(?:\?[^\s#"'<>]*)?$/i;
const AUDIO = new Set(['mp3', 'm4a', 'aac', 'ogg', 'oga', 'opus', 'wav']);
const VIDEO = new Set(['mp4', 'webm', 'm4v']);

// A file's name for people: its last path part without the extension, dashes and underscores as spaces, the first
// letter capitalized; '' when it is still encoded.
function nameOf(url: string): string {
  const last = url.split('?')[0].split('/').pop() ?? '';
  const base = last.replace(/\.[a-z0-9]{2,4}$/i, '').replace(/%20/g, ' ').replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
  if (!base || base.includes('%')) return '';
  return base.charAt(0).toUpperCase() + base.slice(1);
}

function mediaOf(p: ProductData, names: string[]): Media[] {
  const out: Media[] = [];
  for (const a of Array.isArray(p.attributes) ? p.attributes : []) {
    if (!a || typeof a.name !== 'string' || !names.includes(a.name.trim().toLowerCase())) continue;
    for (const v of Array.isArray(a.values) ? a.values : []) {
      const m = typeof v === 'string' ? FILE_RE.exec(v.trim()) : null;
      if (!m) continue;
      const ext = m[1].toLowerCase();
      const kind = AUDIO.has(ext) ? 'audio' : VIDEO.has(ext) ? 'video' : ext === 'pdf' ? 'pdf' : null;
      if (kind && !out.some((x) => x.url === v.trim())) out.push({ url: v.trim(), kind, name: nameOf(v.trim()) });
    }
  }
  return out.slice(0, 12);
}

function Mono({ children }: { children?: ReactNode }) {
  return <span style={{ fontFamily: 'var(--uk-font-accent, var(--uk-font-mono))', fontSize: 11.5, fontWeight: 500, letterSpacing: '.06em', textTransform: 'uppercase', fontVariantNumeric: 'tabular-nums' }}>{children}</span>;
}

export default function MediaPreview(p: Props) {
  const { t } = p;
  const item = p.product && typeof p.product === 'object' ? p.product : null;
  if (!item) return null;
  const names = (p.attributes ?? '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  const all = mediaOf(item, names);
  if (!all.length) return null;
  const audio = all.filter((m) => m.kind === 'audio');
  const video = all.filter((m) => m.kind === 'video');
  const pdf = all.filter((m) => m.kind === 'pdf');
  const heading = p.heading || (audio.length ? t('preview.listen') : video.length ? t('preview.watch') : '');
  const dark = p.tone === 'dark';
  const label = (m: Media, i: number) => m.name || t('preview.track', { number: i + 1 });
  return (
    <section style={{ padding: 'var(--uk-section-sm) 0', background: dark ? 'var(--uk-color-heading)' : p.tone === 'muted' ? 'var(--uk-color-muted-bg)' : undefined, color: dark ? 'var(--uk-color-bg)' : undefined, ...sectionColours(p) }}>
      <Container>
        {p.eyebrow || heading ? (
          <div style={{ marginBottom: 'var(--uk-space-5)' }}>
            {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
            {heading ? (dark ? <h2 style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-heading-lg)', fontWeight: 700, letterSpacing: '-.03em', lineHeight: 1.05, color: 'var(--uk-color-bg)' }}>{heading}</h2> : <Heading>{heading}</Heading>) : null}
          </div>
        ) : null}
        <div style={{ display: 'grid', gap: 'var(--uk-space-6)' }}>
          {audio.length ? (
            <ol style={{ display: 'grid', gap: 0, margin: 0, padding: 0, listStyle: 'none', borderTop: dark ? '1px solid rgba(255,255,255,.18)' : '1px solid var(--uk-color-line)' }}>
              {audio.map((m, i) => (
                <li key={m.url} style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '10px 20px', padding: '14px 0', borderBottom: dark ? '1px solid rgba(255,255,255,.18)' : '1px solid var(--uk-color-line)' }}>
                  <span style={{ width: 28, flex: 'none', opacity: 0.7 }}><Mono>{String(i + 1).padStart(2, '0')}</Mono></span>
                  <span style={{ flex: '1 1 200px', minWidth: 0, fontWeight: 600, overflowWrap: 'anywhere' }}>{label(m, i)}</span>
                  <audio controls preload="none" src={m.url} aria-label={label(m, i)} style={{ flex: '1 1 300px', maxWidth: '100%', height: 40 }} />
                </li>
              ))}
            </ol>
          ) : null}
          {video.length ? (
            <ul style={{ display: 'grid', gridTemplateColumns: video.length > 1 ? 'repeat(auto-fit, minmax(min(100%, 420px), 1fr))' : 'minmax(0, 1fr)', gap: 'var(--uk-space-4)', margin: 0, padding: 0, listStyle: 'none' }}>
              {video.map((m, i) => (
                <li key={m.url} style={{ display: 'grid', gap: 8 }}>
                  <video controls preload="none" playsInline src={m.url} poster={item.image ? item.image.url : undefined} aria-label={label(m, i)} style={{ width: '100%', aspectRatio: '16 / 9', borderRadius: 'var(--uk-radius-image, var(--uk-radius-md))', background: '#000', objectFit: 'contain' }} />
                  {video.length > 1 || m.name ? <span style={{ fontSize: 'var(--uk-text-sm)', fontWeight: 600 }}>{label(m, i)}</span> : null}
                </li>
              ))}
            </ul>
          ) : null}
          {pdf.length && t('preview.sample') ? (
            <ul style={{ display: 'flex', flexWrap: 'wrap', gap: 12, margin: 0, padding: 0, listStyle: 'none' }}>
              {pdf.map((m, i) => (
                <li key={m.url}>
                  <a className={dark ? 'uk-button uk-button--inverse' : 'uk-button uk-button--secondary'} href={m.url} target="_blank" rel="noopener">
                    {t('preview.sample')}
                    {pdf.length > 1 ? <span style={{ fontWeight: 400 }}>{` · ${label(m, i)}`}</span> : null}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
