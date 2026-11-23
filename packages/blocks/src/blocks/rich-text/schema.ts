import { z } from 'zod';

export const richTextSchema = z.object({
  heading: z.string().optional(),
  // Plain-text paragraphs rendered as <p> elements. Kept as text (not raw HTML) so tenant
  // content cannot inject markup; structured rich formatting can be layered on later.
  paragraphs: z.array(z.string()).min(1),
});

export type RichTextProps = z.infer<typeof richTextSchema>;
