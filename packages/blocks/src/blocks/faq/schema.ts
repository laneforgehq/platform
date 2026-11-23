import { z } from 'zod';

export const faqSchema = z.object({
  heading: z.string().optional(),
  items: z.array(z.object({ question: z.string(), answer: z.string() })).min(1),
});

export type FaqProps = z.infer<typeof faqSchema>;
