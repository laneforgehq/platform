import { z } from 'zod';

export const testimonialsSchema = z.object({
  heading: z.string().optional(),
  items: z
    .array(z.object({ quote: z.string(), author: z.string(), role: z.string().optional() }))
    .min(1),
});

export type TestimonialsProps = z.infer<typeof testimonialsSchema>;
