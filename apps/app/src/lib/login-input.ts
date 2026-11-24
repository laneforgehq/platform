// Login form input, validated at the boundary (conventions §7). Kept pure/IO-free so it unit-tests.
import { z } from 'zod';

export const loginInputSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export type LoginInput = z.infer<typeof loginInputSchema>;
