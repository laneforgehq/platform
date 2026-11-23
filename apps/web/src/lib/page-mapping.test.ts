import { describe, expect, it } from 'vitest';
import { toNavItems, toPageContent, type PageRow } from './page-mapping';

const row = (over: Partial<PageRow> = {}): PageRow => ({
  title: 'Home',
  seo_meta_title: null,
  seo_meta_description: null,
  blocks: [],
  ...over,
});

describe('toPageContent', () => {
  it('maps title and omits empty SEO fields', () => {
    const page = toPageContent(row());
    expect(page.title).toBe('Home');
    expect(page.seo).toEqual({});
  });

  it('includes SEO fields when present', () => {
    const page = toPageContent(row({ seo_meta_title: 'T', seo_meta_description: 'D' }));
    expect(page.seo).toEqual({ metaTitle: 'T', metaDescription: 'D' });
  });

  it('maps ordered blocks and defaults missing props to {}', () => {
    const page = toPageContent(
      row({ blocks: [{ type: 'hero', props: { title: 'Hi' } }, { type: 'faq' }] }),
    );
    expect(page.blocks).toEqual([
      { type: 'hero', props: { title: 'Hi' } },
      { type: 'faq', props: {} },
    ]);
  });

  it('drops malformed block entries and non-array blocks', () => {
    expect(toPageContent(row({ blocks: [null, 'x', { props: {} }] })).blocks).toEqual([]);
    expect(toPageContent(row({ blocks: 'nope' })).blocks).toEqual([]);
  });
});

describe('toNavItems', () => {
  it('keeps well-formed items and drops the rest', () => {
    expect(
      toNavItems([{ label: 'Home', href: '/' }, { label: 'x' }, null, { href: '/a' }]),
    ).toEqual([{ label: 'Home', href: '/' }]);
    expect(toNavItems(undefined)).toEqual([]);
  });
});
