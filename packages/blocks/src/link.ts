import { z } from 'zod';

// Allow only hrefs that are safe to render into an anchor: absolute http(s), root/relative,
// fragment, mailto and tel. Rejects `javascript:`, `data:` and other script-bearing schemes so
// tenant-authored config can't introduce an XSS vector.
const SAFE_HREF = /^(https?:\/\/|\/|\.\/|\.\.\/|#|mailto:|tel:)/i;

export const hrefSchema = z.string().refine((h) => SAFE_HREF.test(h), {
  message: 'href must be http(s), relative, fragment, mailto or tel',
});

/** A labelled link — the shape shared by CTA actions and hero buttons. */
export const linkSchema = z.object({ label: z.string(), href: hrefSchema });

export type Link = z.infer<typeof linkSchema>;
