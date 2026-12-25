import { Container, Eyebrow, Heading, Image, sectionColours, Text } from 'ui-kit';
import type { ImageData } from 'ui-kit';

// Kind words the merchant collected (their own customers' quotes, with names and roles), as a wall of cards in columns
// that flow on any width. A reviews app's reviews would come through its own section; nothing here is invented: a new
// section has no quotes and shows nothing until the merchant adds one.
export const schema = {
  label: 'Kind words',
  fields: [
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'Kind words' },
    { id: 'intro', type: 'textarea', label: 'Intro' },
    {
      id: 'quotes', type: 'list', label: 'Quotes', max: 12,
      item: [
        { id: 'quote', type: 'textarea', label: 'Quote' },
        { id: 'name', type: 'text', label: 'Name' },
        { id: 'role', type: 'text', label: 'Role or product' },
        { id: 'image', type: 'image', label: 'Photo' },
      ],
      default: [],
    },
    { id: 'tone', type: 'select', label: 'Background', options: ['page', 'muted'], default: 'page' },
    { id: 'background_colour', type: 'color', label: 'Background color' },
    { id: 'text_colour', type: 'color', label: 'Text color' },
    { id: 'accent_colour', type: 'color', label: 'Accent color' },
  ],
} as const;

type Quote = { quote?: string; name?: string; role?: string; image?: ImageData | null };
type Props = { eyebrow?: string; heading?: string; intro?: string; quotes?: Quote[]; tone?: string; background_colour?: string; text_colour?: string; accent_colour?: string };

export default function QuoteWall(p: Props) {
  const quotes = (Array.isArray(p.quotes) ? p.quotes : []).filter((q) => q && q.quote && q.quote.trim());
  if (!quotes.length) return null;
  return (
    <section style={{ overflowWrap: 'anywhere', padding: 'var(--uk-section-md) 0', background: p.tone === 'muted' ? 'var(--uk-color-muted-bg)' : undefined, ...sectionColours(p) }}>
      <Container>
        {p.eyebrow || p.heading || p.intro ? (
          <div style={{ maxWidth: 720, marginBottom: 'var(--uk-space-6)' }}>
            {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
            {p.heading ? <Heading>{p.heading}</Heading> : null}
            {p.intro ? <Text tone="muted">{p.intro}</Text> : null}
          </div>
        ) : null}
        <ul style={{ columnWidth: 300, columnGap: 'var(--uk-space-4)', margin: 0, padding: 0, listStyle: 'none' }}>
          {quotes.map((q, i) => (
            <li key={i} style={{ breakInside: 'avoid', marginBottom: 'var(--uk-space-4)' }}>
              <figure style={{ display: 'grid', gap: 'var(--uk-space-4)', margin: 0, padding: 'var(--uk-space-5)', borderRadius: 'var(--uk-radius-lg)', background: i % 5 === 1 ? 'var(--uk-color-heading)' : 'var(--uk-color-surface)', color: i % 5 === 1 ? 'var(--uk-color-bg)' : 'var(--uk-color-ink)', boxShadow: i % 5 === 1 ? 'none' : 'inset 0 0 0 1px var(--uk-color-line)' }}>
                <span aria-hidden="true" style={{ fontFamily: 'var(--uk-font-heading)', fontSize: 48, fontWeight: 700, lineHeight: 0.6, color: 'var(--uk-color-highlight)' }}>“</span>
                <blockquote style={{ margin: 0, fontSize: i % 3 === 0 ? 'var(--uk-text-lg)' : 'var(--uk-text-md)', lineHeight: 1.5, whiteSpace: 'pre-line' }}>{q.quote}</blockquote>
                {q.name || q.role ? (
                  <figcaption style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    {q.image && q.image.url ? <span className="uk-media" style={{ width: 40, height: 40, flex: 'none', borderRadius: 'var(--uk-radius-pill)' }}><Image image={q.image} alt="" width={80} height={80} sizes="40px" /></span> : null}
                    <span style={{ display: 'grid', gap: 2 }}>
                      {q.name ? <span style={{ fontWeight: 600 }}>{q.name}</span> : null}
                      {q.role ? <span style={{ fontSize: 'var(--uk-text-sm)', opacity: 0.75 }}>{q.role}</span> : null}
                    </span>
                  </figcaption>
                ) : null}
              </figure>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
