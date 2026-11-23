import { defineBlock } from '../../types';
import { Faq } from './faq';
import { faqSchema, type FaqProps } from './schema';

export const faqBlock = defineBlock({ type: 'faq', schema: faqSchema, component: Faq });
export { Faq, faqSchema };
export type { FaqProps };
