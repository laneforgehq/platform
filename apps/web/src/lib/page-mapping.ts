// Pure mapping from Payload page/navigation rows (read as JSON aggregates) to the typed shapes
// the renderer uses. No IO here, so it unit-tests on its own. Block props stay `unknown` — the
// block registry validates them at render time (fail-safe).
import type { BlockInstance } from '@laneforge/blocks';

export interface PageSeo {
  metaTitle?: string;
  metaDescription?: string;
}

export interface PageContent {
  title: string;
  seo: PageSeo;
  blocks: BlockInstance[];
}

export interface NavItem {
  label: string;
  href: string;
}

/** A page row joined with its ordered blocks as a json array. */
export interface PageRow {
  title: string;
  seo_meta_title: string | null;
  seo_meta_description: string | null;
  blocks: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function toBlocks(value: unknown): BlockInstance[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) => {
    if (isRecord(entry) && typeof entry.type === 'string') {
      return [{ type: entry.type, props: entry.props ?? {} }];
    }
    return [];
  });
}

export function toPageContent(row: PageRow): PageContent {
  return {
    title: row.title,
    seo: {
      ...(row.seo_meta_title ? { metaTitle: row.seo_meta_title } : {}),
      ...(row.seo_meta_description ? { metaDescription: row.seo_meta_description } : {}),
    },
    blocks: toBlocks(row.blocks),
  };
}

export function toNavItems(value: unknown): NavItem[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((entry) =>
    isRecord(entry) && typeof entry.label === 'string' && typeof entry.href === 'string'
      ? [{ label: entry.label, href: entry.href }]
      : [],
  );
}
