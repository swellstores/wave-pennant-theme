import type { SectionContext, TextBlock } from 'ui-kit';
import { RichText, sectionProduct } from 'ui-kit';

// A product section's block: the opening of the product's description, its text before the first heading (all of it
// when it has none), for a page whose other sections show the rest (a course outline). Nothing without one.
export const schema = { label: 'Description (opening)', icon: 'text', fields: [] } as const;

type Props = { section?: SectionContext };

function opening(blocks: TextBlock[]): TextBlock[] {
  const at = blocks.findIndex((b) => b && b.kind === 'h');
  return at > 0 ? blocks.slice(0, at) : at === 0 ? [] : blocks;
}

export default function DescriptionOpening({ section }: Props) {
  const text = opening(sectionProduct(section)?.description ?? []);
  if (!text.length) return null;
  return <div style={{ fontSize: 'var(--uk-text-md)', color: 'var(--uk-color-text-muted)', maxWidth: '64ch' }}><RichText value={text} /></div>;
}
