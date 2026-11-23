import { blockRegistry, resolveBlock } from '@laneforge/blocks';
import { describe, expect, it } from 'vitest';

import { bluemango } from './content';

const EXPECTED_PATHS = ['/', '/services', '/about', '/faq', '/contact'];

describe('bluemango content', () => {
  it('defines the five expected pages', () => {
    expect(bluemango.pages.map((p) => p.path)).toEqual(EXPECTED_PATHS);
  });

  it('only uses block types known to the registry', () => {
    for (const page of bluemango.pages) {
      for (const block of page.blocks) {
        expect(Object.keys(blockRegistry), `${page.path}: ${block.type}`).toContain(block.type);
      }
    }
  });

  it('validates every block of every page against its registry schema', () => {
    for (const page of bluemango.pages) {
      expect(page.blocks.length, page.path).toBeGreaterThan(0);
      for (const block of page.blocks) {
        const def = resolveBlock(block.type);
        expect(def, `${page.path}: unknown block '${block.type}'`).toBeDefined();
        const result = def?.schema.safeParse(block.props);
        expect(
          result?.success,
          `${page.path}: invalid '${block.type}' ${JSON.stringify(result?.error?.issues)}`,
        ).toBe(true);
      }
    }
  });

  it('links every navigation item to a defined page', () => {
    const paths = bluemango.pages.map((p) => p.path);
    for (const item of bluemango.navigation.items) {
      expect(paths).toContain(item.href);
    }
  });
});
