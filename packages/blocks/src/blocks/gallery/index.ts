import { defineBlock } from '../../types';
import { Gallery } from './gallery';
import { gallerySchema, type GalleryProps } from './schema';

export const galleryBlock = defineBlock({
  type: 'gallery',
  schema: gallerySchema,
  component: Gallery,
});
export { Gallery, gallerySchema };
export type { GalleryProps };
