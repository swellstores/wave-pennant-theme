import type { SectionContext, Translate } from 'ui-kit';
import { sectionProduct } from 'ui-kit';

// A product section's block: a bundle's items as ruled rows, each name (linked when sold on its own) with its count.
// Nothing for a product that isn't a bundle.
export const schema = { label: 'Bundle items', icon: 'package', fields: [] } as const;

type Props = { t: Translate; section?: SectionContext };

export default function BundleContents({ t, section }: Props) {
  const item = sectionProduct(section);
  if (!item?.bundle.length || !t('product.bundle')) return null;
  return (
    <div>
      <h2 style={{ margin: '0 0 var(--uk-space-2)', color: 'var(--uk-color-text-muted)' }}>
        <span style={{ fontFamily: 'var(--uk-font-accent, var(--uk-font-mono))', fontSize: 11.5, fontWeight: 500, letterSpacing: '.06em', textTransform: 'uppercase' }}>{t('product.bundle')}</span>
      </h2>
      <ul style={{ display: 'grid', gap: 0, margin: 0, padding: 0, listStyle: 'none', borderTop: '1px solid var(--uk-color-line)' }}>
        {item.bundle.map((b, i) => (
          <li key={i} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--uk-color-line)', fontSize: 'var(--uk-text-sm)' }}>
            {b.url ? <a href={b.url} style={{ color: 'var(--uk-color-ink)', fontWeight: 600, textUnderlineOffset: 3 }}>{b.name}</a> : <span style={{ fontWeight: 600 }}>{b.name}</span>}
            <span style={{ color: 'var(--uk-color-text-muted)', fontVariantNumeric: 'tabular-nums' }}>{`× ${b.quantity}`}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
