import type { SectionContext } from 'ui-kit';
import { sectionProduct } from 'ui-kit';

// A product section's block: chips of the product's own values for the attributes named (formats, software), in
// order, each once, at most eight. Nothing without any.
export const schema = {
  label: 'Chips',
  icon: 'tag',
  fields: [
    { id: 'names', type: 'text', label: 'Attributes shown as chips', help: 'Separate names with commas.', default: 'Format, Software' },
  ],
} as const;

type Props = { section?: SectionContext; names?: string };

export default function ProductChips({ section, names }: Props) {
  const item = sectionProduct(section);
  if (!item) return null;
  const wanted = (names ?? '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean).slice(0, 4);
  const attrs = Array.isArray(item.attributes) ? item.attributes : [];
  const chips: string[] = [];
  for (const n of wanted) {
    const a = attrs.find((x) => x && typeof x.name === 'string' && x.name.trim().toLowerCase() === n);
    for (const v of a && Array.isArray(a.values) ? a.values : []) if (typeof v === 'string' && v.trim() && !/^https?:/i.test(v.trim()) && !chips.includes(v.trim())) chips.push(v.trim());
  }
  if (!chips.length) return null;
  return (
    <ul style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: 0, padding: 0, listStyle: 'none' }}>
      {chips.slice(0, 8).map((c) => (
        <li key={c} style={{ padding: '5px 10px', borderRadius: 'var(--uk-radius-sm)', boxShadow: 'inset 0 0 0 1px var(--uk-color-line-strong)', color: 'var(--uk-color-ink)' }}>
          <span style={{ fontFamily: 'var(--uk-font-accent, var(--uk-font-mono))', fontSize: 11, fontWeight: 500, letterSpacing: '.06em', textTransform: 'uppercase' }}>{c}</span>
        </li>
      ))}
    </ul>
  );
}
