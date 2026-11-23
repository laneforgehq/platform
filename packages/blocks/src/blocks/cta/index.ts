import { defineBlock } from '../../types';
import { Cta } from './cta';
import { ctaSchema, type CtaProps } from './schema';

export const ctaBlock = defineBlock({ type: 'cta', schema: ctaSchema, component: Cta });
export { Cta, ctaSchema };
export type { CtaProps };
