import { renderToStaticMarkup } from 'react-dom/server';
import type { ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { blockRegistry, blockTypes, resolveBlock } from './registry';
import { renderBlock, renderBlocks } from './render';

describe('registry', () => {
  it('registers all core block types (kebab-case per conventions §3)', () => {
    expect(blockTypes.slice().sort()).toEqual([
      'cta',
      'faq',
      'form',
      'gallery',
      'hero',
      'rich-text',
      'service-grid',
      'testimonials',
    ]);
    for (const def of Object.values(blockRegistry)) {
      expect(def.schema).toBeDefined();
      expect(def.component).toBeDefined();
    }
  });

  it('resolves a known type and returns undefined for an unknown one', () => {
    expect(resolveBlock('hero')?.type).toBe('hero');
    expect(resolveBlock('nope')).toBeUndefined();
  });
});

describe('renderBlocks (fail-safe)', () => {
  it('renders valid blocks to HTML', () => {
    const nodes = renderBlocks([{ type: 'hero', props: { title: 'Hi' } }]);
    expect(nodes).toHaveLength(1);
    const html = renderToStaticMarkup(nodes[0] as ReactElement);
    expect(html).toContain('Hi');
  });

  it('skips an unknown block type and reports it, without throwing', () => {
    const onSkip = vi.fn();
    const nodes = renderBlocks([{ type: 'ghost', props: {} }], { onSkip });
    expect(nodes).toHaveLength(0);
    expect(onSkip).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'ghost', reason: 'unknown-type' }),
    );
  });

  it('skips a block whose props fail validation and reports it', () => {
    const onSkip = vi.fn();
    // hero requires `title`
    const nodes = renderBlocks([{ type: 'hero', props: { subtitle: 'no title' } }], { onSkip });
    expect(nodes).toHaveLength(0);
    expect(onSkip).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'hero', reason: 'invalid-props' }),
    );
  });

  it('keeps valid blocks and drops invalid ones in the same list', () => {
    const nodes = renderBlocks([
      { type: 'hero', props: { title: 'Keep' } },
      { type: 'hero', props: {} },
      { type: 'cta', props: { heading: 'Go', action: { label: 'x', href: '/x' } } },
    ]);
    expect(nodes).toHaveLength(2);
  });

  it('renderBlock returns null for an unknown type', () => {
    expect(renderBlock({ type: 'nope', props: {} }, 0)).toBeNull();
  });

  it('skips a malformed entry (null / missing type) without throwing', () => {
    const onSkip = vi.fn();
    const malformed = [null, { props: {} }, 'oops'] as unknown as Parameters<
      typeof renderBlocks
    >[0];
    const nodes = renderBlocks(malformed, { onSkip });
    expect(nodes).toHaveLength(0);
    expect(onSkip).toHaveBeenCalledTimes(3);
    expect(onSkip).toHaveBeenCalledWith(expect.objectContaining({ reason: 'malformed' }));
  });

  it('rejects an unsafe href (javascript:) as invalid props', () => {
    const onSkip = vi.fn();
    const nodes = renderBlocks(
      [
        {
          type: 'cta',
          props: { heading: 'x', action: { label: 'go', href: 'javascript:alert(1)' } },
        },
      ],
      { onSkip },
    );
    expect(nodes).toHaveLength(0);
    expect(onSkip).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'cta', reason: 'invalid-props' }),
    );
  });
});
