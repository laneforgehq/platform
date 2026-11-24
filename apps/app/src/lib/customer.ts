// The customer shape + its validation, kept free of server-only imports so it unit-tests on its
// own (auth.ts, which uses it, pulls in next/headers and pg).
import { z } from 'zod';

export const customerSchema = z.object({
  id: z.union([z.string(), z.number()]).transform(String),
  email: z.string(),
  name: z.string().optional(),
  tenantId: z.string(),
  role: z.string(),
});

export type Customer = z.infer<typeof customerSchema>;
