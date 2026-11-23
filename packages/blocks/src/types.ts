// Core registry contracts. A block is a single-responsibility, SEO-aware component plus a
// Zod schema for its props; a page stores an ordered list of block instances as config
// (platform-architecture §4). Props arrive untyped (from Payload JSONB) and are validated
// by the schema before the component sees them.
import type { ComponentType } from 'react';
import type { ZodType } from 'zod';

/** One block as stored in page config: a registry `type` plus its (unvalidated) props. */
export interface BlockInstance {
  type: string;
  props: unknown;
}

/** A registered block: its config `type`, the Zod schema for its props, and the component. */
export interface BlockDefinition<P = unknown> {
  type: string;
  schema: ZodType<P>;
  component: ComponentType<P>;
}

/** Registry-stored definition with its prop type erased, so blocks of different prop shapes
 * can live in one map. The render path re-derives the type via the definition's own schema. */
export type AnyBlockDefinition = BlockDefinition<any>; // eslint-disable-line @typescript-eslint/no-explicit-any

/** Helper that preserves a block definition's prop type at its declaration site. */
export function defineBlock<P>(def: BlockDefinition<P>): BlockDefinition<P> {
  return def;
}
