// The contract for the revalidate route: the auth header, the body shape, and a constant-time
// secret check. Validated at the boundary (conventions §7).
import { createHash, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';

/** Header carrying the shared secret. Mirrored by the CMS hook that calls the route. */
export const REVALIDATE_HEADER = 'x-revalidate-secret';

export const revalidateRequestSchema = z.discriminatedUnion('scope', [
  z.object({ scope: z.literal('page'), tenantId: z.string().min(1), path: z.string().min(1) }),
  z.object({ scope: z.literal('nav'), tenantId: z.string().min(1) }),
]);

export type RevalidateRequest = z.infer<typeof revalidateRequestSchema>;

/**
 * Constant-time secret check. Comparing SHA-256 digests keeps the lengths equal and the timing
 * independent of how many leading characters match, so the comparison can't leak the secret.
 * Fails closed when no secret is configured or none is provided.
 */
export function isRevalidateAuthorized(
  expected: string | undefined,
  provided: string | null,
): boolean {
  if (!expected || !provided) return false;
  const a = createHash('sha256').update(expected).digest();
  const b = createHash('sha256').update(provided).digest();
  return timingSafeEqual(a, b);
}
