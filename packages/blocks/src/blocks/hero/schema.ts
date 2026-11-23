import { z } from 'zod';
import { linkSchema } from '../../link';

export const heroSchema = z.object({
  title: z.string(),
  subtitle: z.string().optional(),
  cta: linkSchema.optional(),
});

export type HeroProps = z.infer<typeof heroSchema>;
