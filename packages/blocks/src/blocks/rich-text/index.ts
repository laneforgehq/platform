import { defineBlock } from '../../types';
import { RichText } from './rich-text';
import { richTextSchema, type RichTextProps } from './schema';

export const richTextBlock = defineBlock({
  type: 'rich-text',
  schema: richTextSchema,
  component: RichText,
});
export { RichText, richTextSchema };
export type { RichTextProps };
