// @laneforge/blocks — the SEO-aware block registry and the config→nodes render path.
export { blockRegistry, blockTypes, resolveBlock } from './registry';
export {
  renderBlock,
  renderBlocks,
  type RenderOptions,
  type BlockSkip,
  type BlockSkipReason,
} from './render';
export { JsonLd, SCHEMA_ORG } from './json-ld';
export { linkSchema, hrefSchema, srcSchema, type Link } from './link';
export {
  defineBlock,
  type BlockInstance,
  type BlockDefinition,
  type AnyBlockDefinition,
} from './types';

export { Hero, heroBlock, heroSchema, type HeroProps } from './blocks/hero';
export { RichText, richTextBlock, richTextSchema, type RichTextProps } from './blocks/rich-text';
export {
  ServiceGrid,
  serviceGridBlock,
  serviceGridSchema,
  type ServiceGridProps,
} from './blocks/service-grid';
export { Faq, faqBlock, faqSchema, type FaqProps } from './blocks/faq';
export { Cta, ctaBlock, ctaSchema, type CtaProps } from './blocks/cta';
export {
  Testimonials,
  testimonialsBlock,
  testimonialsSchema,
  type TestimonialsProps,
} from './blocks/testimonials';
export { Gallery, galleryBlock, gallerySchema, type GalleryProps } from './blocks/gallery';
export {
  Form,
  formBlock,
  formSchema,
  FORM_ACTION_PATH,
  FORM_FIELD_TYPES,
  FIELD_NAME_PATTERN,
  type FormProps,
  type FormFieldType,
} from './blocks/form';
