import { z } from 'zod';
import { linkSchema } from '../../link';

export const ctaSchema = z.object({
  heading: z.string(),
  body: z.string().optional(),
  action: linkSchema,
});

export type CtaProps = z.infer<typeof ctaSchema>;
