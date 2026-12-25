import { Container, Eyebrow, Heading, Image, sectionColours, Text } from 'ui-kit';
import type { ImageData, ProductData } from 'ui-kit';

// Before and after, from the product's own photos (presets, retouching actions, templates applied to real work): pairs of
// its photos side by side, the first photo of each pair labeled with the merchant's "before" word and the second with
// "after". Which photos pair up is the merchant's choice (default: the 2nd and 3rd, after the cover; or every photo after
// the cover, two by two). Side by side on every width, so the difference reads at a glance. Nothing without a pair.
export const schema = {
  label: 'Before and after',
  fields: [
    { id: 'product', type: 'product', label: 'Product', default: 'current' },
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Before and after' },
    { id: 'intro', type: 'textarea', label: 'Intro' },
    { id: 'pairs', type: 'select', label: 'Photos to pair', options: ['2 and 3', 'every photo after the cover', '1 and 2'], default: '2 and 3' },
    { id: 'before_label', type: 'text', label: 'Before label', default: 'Before' },
    { id: 'after_label', type: 'text', label: 'After label', default: 'After' },
    { id: 'ratio', type: 'select', label: 'Photo shape', options: ['square', 'portrait', 'landscape'], default: 'portrait' },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Props = {
  product?: ProductData | null; eyebrow?: string; heading?: string; intro?: string; pairs?: string; before_label?: string; after_label?: string; ratio?: string; tone?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

const RATIOS: Record<string, string> = { square: '1 / 1', portrait: '4 / 5', landscape: '4 / 3' };

function Half({ image, label, after, ratio }: { image: ImageData; label: string; after: boolean; ratio: string }) {
  return (
    <figure style={{ position: 'relative', margin: 0, minWidth: 0 }}>
      <span className="uk-media" style={{ display: 'grid', aspectRatio: ratio, borderRadius: 'var(--uk-radius-image, var(--uk-radius-md))' }}>
        <Image image={image} sizes="(max-width: 900px) 50vw, 600px" />
      </span>
      {label ? (
        <figcaption style={{ position: 'absolute', insetInlineStart: 10, top: 10, padding: '6px 10px', borderRadius: 'var(--uk-radius-sm)', background: after ? 'var(--uk-color-highlight)' : 'var(--uk-color-surface)', color: after ? '#151515' : 'var(--uk-color-heading)', fontFamily: 'var(--uk-font-accent, var(--uk-font-mono))', fontSize: 11, fontWeight: 600, letterSpacing: '.06em', textTransform: 'uppercase' }}>
          {label}
        </figcaption>
      ) : null}
    </figure>
  );
}

export default function BeforeAfter(p: Props) {
  const item = p.product && typeof p.product === 'object' ? p.product : null;
  const photos = (item && Array.isArray(item.images) ? item.images : []).filter((x) => x && typeof x.url === 'string');
  const picked = p.pairs === '1 and 2' ? photos.slice(0, 2) : p.pairs === 'every photo after the cover' ? photos.slice(1, 9) : photos.slice(1, 3);
  const pairs: [ImageData, ImageData][] = [];
  for (let i = 0; i + 1 < picked.length; i += 2) {
    const next = i + 1;
    pairs.push([picked[i], picked[next]]);
  }
  if (!pairs.length) return null;
  const key = typeof p.ratio === 'string' ? p.ratio : 'portrait';
  const ratio = Object.hasOwn(RATIOS, key) ? RATIOS[key] : RATIOS.portrait;
  return (
    <section style={{ overflowWrap: 'anywhere', padding: 'var(--uk-section-sm) 0', background: p.tone === 'muted' ? 'var(--uk-color-muted-bg)' : undefined, ...sectionColours(p) }}>
      <Container>
        {p.eyebrow || p.heading || p.intro ? (
          <div style={{ maxWidth: 720, marginBottom: 'var(--uk-space-6)' }}>
            {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
            {p.heading ? <Heading>{p.heading}</Heading> : null}
            {p.intro ? <Text tone="muted">{p.intro}</Text> : null}
          </div>
        ) : null}
        <ul style={{ display: 'grid', gap: 'var(--uk-space-6)', margin: 0, padding: 0, listStyle: 'none' }}>
          {pairs.map(([a, b], i) => (
            <li key={i} style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 'clamp(6px, 1.4vw, 16px)', maxWidth: 980 }}>
              <Half image={a} label={p.before_label ?? ''} after={false} ratio={ratio} />
              <Half image={b} label={p.after_label ?? ''} after ratio={ratio} />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
