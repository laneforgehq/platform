import { z } from 'zod';

export const serviceGridSchema = z.object({
  heading: z.string(),
  items: z.array(z.object({ title: z.string(), description: z.string().optional() })).min(1),
});

export type ServiceGridProps = z.infer<typeof serviceGridSchema>;
