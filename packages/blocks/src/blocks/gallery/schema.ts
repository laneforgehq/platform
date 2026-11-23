import { z } from 'zod';
import { srcSchema } from '../../link';

export const gallerySchema = z.object({
  heading: z.string().optional(),
  // `alt` is required (may be "" for purely decorative images) — accessibility + image SEO.
  images: z.array(z.object({ src: srcSchema, alt: z.string() })).min(1),
});

export type GalleryProps = z.infer<typeof gallerySchema>;
