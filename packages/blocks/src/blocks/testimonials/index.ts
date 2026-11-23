import { defineBlock } from '../../types';
import { Testimonials } from './testimonials';
import { testimonialsSchema, type TestimonialsProps } from './schema';

export const testimonialsBlock = defineBlock({
  type: 'testimonials',
  schema: testimonialsSchema,
  component: Testimonials,
});
export { Testimonials, testimonialsSchema };
export type { TestimonialsProps };
