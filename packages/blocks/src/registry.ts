// The block registry: maps a config `type` → its definition. A brand-new block type is the
// one thing that needs a code change + deploy (platform-architecture §4); everything else is
// config. Adding a block = add its folder and list it here.
import type { AnyBlockDefinition } from './types';
import { heroBlock } from './blocks/hero';
import { richTextBlock } from './blocks/rich-text';
import { serviceGridBlock } from './blocks/service-grid';
import { faqBlock } from './blocks/faq';
import { ctaBlock } from './blocks/cta';
import { testimonialsBlock } from './blocks/testimonials';
import { galleryBlock } from './blocks/gallery';
import { formBlock } from './blocks/form';

const definitions: AnyBlockDefinition[] = [
  heroBlock,
  richTextBlock,
  serviceGridBlock,
  faqBlock,
  ctaBlock,
  testimonialsBlock,
  galleryBlock,
  formBlock,
];

export const blockRegistry: Record<string, AnyBlockDefinition> = Object.fromEntries(
  definitions.map((def) => [def.type, def]),
);

/** The set of known block `type` values — the vocabulary page config may use. */
export const blockTypes: string[] = definitions.map((def) => def.type);

/** Look up a block definition by its config `type`, or `undefined` if unknown. */
export function resolveBlock(type: string): AnyBlockDefinition | undefined {
  return blockRegistry[type];
}
