import type { ReactNode } from 'react';
import { Container, Eyebrow, Heading, sectionColours, Text } from 'ui-kit';
import type { ProductData, TextBlock, Translate } from 'ui-kit';

// A course's curriculum, read from the product's own description: each heading is a module, the list under it its
// lessons (a paragraph between them is the module's summary); a time at the end of a lesson ("(6 min)", "12:40") is set
// apart.
// Above the modules: how many modules and lessons, and the course's facts from its attributes (Duration, Level, Access:
// the names listed). The first module starts open. Nothing for a description without lists. With the product page's
// description set to its opening, the two never repeat each other.
export const schema = {
  label: 'Course outline',
  fields: [
    { id: 'product', type: 'product', label: 'Product', default: 'current' },
    { id: 'eyebrow', type: 'text', label: 'Eyebrow' },
    { id: 'heading', type: 'text', label: 'Heading', default: 'What you\'ll learn' },
    { id: 'intro', type: 'textarea', label: 'Intro' },
    { id: 'facts', type: 'text', label: 'Facts (attribute names, comma separated)', default: 'Duration, Level, Access' },
    { id: 'open', type: 'select', label: 'Modules open at first', options: ['first', 'all', 'none'], default: 'first' },
    { id: 'background_colour', type: 'color', label: 'Background colour' },
    { id: 'text_colour', type: 'color', label: 'Text colour' },
    { id: 'accent_colour', type: 'color', label: 'Accent colour' },
  ],
} as const;

type Props = {
  t: Translate; product?: ProductData | null; eyebrow?: string; heading?: string; intro?: string; facts?: string; open?: string;
  background_colour?: string; text_colour?: string; accent_colour?: string;
};

type Lesson = { text: string; time: string };
type Module = { title: string; summary: string; lessons: Lesson[] };

const TIME_RE = /\s*[([]?\s*(\d{1,2}:\d{2}(?::\d{2})?|\d+(?:[.,]\d+)?\s?(?:min|mins|minutes|h|hr|hrs|hours|sec|s))\s*[)\]]?\s*$/i;

function lessonOf(b: TextBlock): Lesson {
  const m = TIME_RE.exec(b.text);
  const text = (m ? b.text.slice(0, m.index) : b.text).replace(/[\s\u2013\u2014-]+$/, '').trim() || b.text;
  return { text, time: m ? m[1] : '' };
}

// The modules: a heading opens one; its first paragraph is the summary; list items are lessons. Lists before any heading
// form a module without a title.
function modulesOf(blocks: TextBlock[]): Module[] {
  const out: Module[] = [];
  let cur: Module | null = null;
  for (const b of Array.isArray(blocks) ? blocks : []) {
    if (!b || typeof b.text !== 'string') continue;
    if (b.kind === 'h') {
      cur = { title: b.text.trim(), summary: '', lessons: [] };
      out.push(cur);
    } else if (b.kind === 'li' && b.text.trim()) {
      if (!cur) {
        cur = { title: '', summary: '', lessons: [] };
        out.push(cur);
      }
      cur.lessons.push(lessonOf(b));
    } else if (b.kind === 'p' && cur && !cur.lessons.length && !cur.summary) cur.summary = b.text.trim();
  }
  return out.filter((m) => m.lessons.length).slice(0, 30);
}

function Mono({ children, muted = false }: { children?: ReactNode; muted?: boolean }) {
  return <span style={{ fontFamily: 'var(--uk-font-accent, var(--uk-font-mono))', fontSize: 11.5, fontWeight: 500, letterSpacing: '.06em', textTransform: 'uppercase', color: muted ? 'var(--uk-color-text-subtle)' : 'inherit', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' }}>{children}</span>;
}

function PlayGlyph() {
  return (
    <svg viewBox="0 0 24 24" width={18} height={18} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none' }}>
      <circle cx="12" cy="12" r="8.5" /><path d="M10 8.8v6.4l5.2-3.2z" />
    </svg>
  );
}

export default function CourseOutline(p: Props) {
  const { t } = p;
  const item = p.product && typeof p.product === 'object' ? p.product : null;
  if (!item) return null;
  const modules = modulesOf(item.description ?? []);
  if (!modules.length) return null;
  const lessons = modules.reduce((n, m) => n + m.lessons.length, 0);
  const wanted = (p.facts ?? '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  const attrs = Array.isArray(item.attributes) ? item.attributes : [];
  const facts = wanted.flatMap((w) => {
    const a = attrs.find((x) => x && typeof x.name === 'string' && x.name.trim().toLowerCase() === w && Array.isArray(x.values) && x.values.length);
    return a ? [{ name: a.name, value: a.values.join(', ') }] : [];
  });
  const counts = [modules.length > 1 ? t('course.modules', { count: modules.length }) : '', t('course.lessons', { count: lessons })].filter(Boolean);
  return (
    <section style={{ padding: 'var(--uk-section-sm) 0', ...sectionColours(p) }}>
      <Container>
        <div className="uk-split" style={{ gridTemplateColumns: 'minmax(0, 0.8fr) minmax(0, 1.6fr)', alignItems: 'start', gap: 'var(--uk-space-7)' }}>
          <div style={{ display: 'grid', gap: 'var(--uk-space-4)' }}>
            <div>
              {p.eyebrow ? <Eyebrow>{p.eyebrow}</Eyebrow> : null}
              {p.heading ? <Heading>{p.heading}</Heading> : null}
              {p.intro ? <Text tone="muted">{p.intro}</Text> : null}
            </div>
            <div style={{ display: 'grid', gap: 'var(--uk-space-4)', paddingTop: 'var(--uk-space-4)', borderTop: '1px solid var(--uk-color-line)' }}>
              <p style={{ margin: 0, fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-heading-sm)', fontWeight: 700, letterSpacing: '-.02em', color: 'var(--uk-color-heading)' }}>{counts.join(' · ')}</p>
              {facts.length ? (
                <dl style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))', gap: 'var(--uk-space-4)', margin: 0 }}>
                  {facts.map((f, i) => (
                    <div key={i} style={{ display: 'grid', gap: 2 }}>
                      <dt><Mono muted>{f.name}</Mono></dt>
                      <dd style={{ margin: 0, fontWeight: 600, color: 'var(--uk-color-heading)', overflowWrap: 'anywhere' }}>{f.value}</dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </div>
          </div>
          <ol style={{ margin: 0, padding: 0, listStyle: 'none', borderTop: '1px solid var(--uk-color-line)' }}>
            {modules.map((m, i) => (
              <li key={i}>
                <details className="uk-disclosure" open={p.open === 'all' || (p.open !== 'none' && i === 0)}>
                  <summary style={{ alignItems: 'baseline', padding: 'var(--uk-space-5) 0' }}>
                    <span style={{ display: 'flex', alignItems: 'baseline', gap: 16, minWidth: 0 }}>
                      <Mono muted>{String(i + 1).padStart(2, '0')}</Mono>
                      <span style={{ fontFamily: 'var(--uk-font-heading)', fontSize: 'var(--uk-text-xl)', fontWeight: 700, letterSpacing: '-.02em', lineHeight: 1.2, color: 'var(--uk-color-heading)', overflowWrap: 'anywhere' }}>{m.title || p.heading || t('course.lessons', { count: m.lessons.length })}</span>
                    </span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 'none' }}>
                      <Mono muted>{t('course.lessons', { count: m.lessons.length })}</Mono>
                      <svg viewBox="0 0 24 24" width={18} height={18} aria-hidden="true" className="uk-icon" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"><path d="M6 9.5l6 6 6-6" /></svg>
                    </span>
                  </summary>
                  <div style={{ margin: '0 0 var(--uk-space-5)', paddingLeft: 'clamp(0px, 4vw, 44px)', color: 'var(--uk-color-ink)' }}>
                    {m.summary ? <p style={{ margin: '0 0 var(--uk-space-4)', maxWidth: '62ch', color: 'var(--uk-color-text-muted)' }}>{m.summary}</p> : null}
                    <ol style={{ display: 'grid', gap: 0, margin: 0, padding: 0, listStyle: 'none' }}>
                      {m.lessons.map((l, j) => (
                        <li key={j} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderTop: j ? '1px dashed var(--uk-color-line)' : undefined }}>
                          <span style={{ color: 'var(--uk-color-text-subtle)' }}><PlayGlyph /></span>
                          <span style={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>{l.text}</span>
                          {l.time ? <Mono muted>{l.time}</Mono> : null}
                        </li>
                      ))}
                    </ol>
                  </div>
                </details>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
