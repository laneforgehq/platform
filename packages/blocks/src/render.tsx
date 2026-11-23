// Resolve page config → React nodes. Fail-safe by contract: a malformed entry, an unknown block
// type, or props that don't satisfy the block's schema are skipped (and reported), never thrown,
// so one bad block can't take down a whole server-rendered page.
import { createElement, type ReactNode } from 'react';
import { resolveBlock } from './registry';
import type { BlockInstance } from './types';

export type BlockSkipReason = 'malformed' | 'unknown-type' | 'invalid-props';

export interface BlockSkip {
  index: number;
  type: string;
  reason: BlockSkipReason;
  issues?: unknown;
}

export interface RenderOptions {
  onSkip?: (info: BlockSkip) => void;
}

// Surface skips during development even when the caller passes no handler, so a dropped block is
// never silent. Quiet in production and tests.
function defaultReport(info: BlockSkip): void {
  if (typeof process !== 'undefined' && process.env?.NODE_ENV === 'development') {
    // Dev-only diagnostic; the renderer (ticket 04) passes its own `onSkip` wired to a logger.
    // eslint-disable-next-line no-console
    console.warn(`[blocks] skipped block #${info.index} (${info.type}): ${info.reason}`);
  }
}

/** Render one block instance to a node, or `null` if it is malformed, unknown, or invalid. */
export function renderBlock(
  instance: BlockInstance,
  index: number,
  opts: RenderOptions = {},
): ReactNode {
  const report = opts.onSkip ?? defaultReport;

  // Config arrives from JSONB, so an entry may be null or shaped wrong at runtime.
  const candidate = instance as { type?: unknown; props?: unknown } | null | undefined;
  if (!candidate || typeof candidate !== 'object' || typeof candidate.type !== 'string') {
    report({ index, type: String(candidate?.type ?? 'unknown'), reason: 'malformed' });
    return null;
  }

  const def = resolveBlock(candidate.type);
  if (!def) {
    report({ index, type: candidate.type, reason: 'unknown-type' });
    return null;
  }

  const parsed = def.schema.safeParse(candidate.props);
  if (!parsed.success) {
    report({ index, type: candidate.type, reason: 'invalid-props', issues: parsed.error.issues });
    return null;
  }

  return createElement(def.component, { key: index, ...parsed.data });
}

/** Render an ordered list of block instances, dropping any that are malformed, unknown or invalid. */
export function renderBlocks(instances: BlockInstance[], opts?: RenderOptions): ReactNode[] {
  return instances
    .map((instance, index) => renderBlock(instance, index, opts))
    .filter((node): node is ReactNode => node !== null);
}
