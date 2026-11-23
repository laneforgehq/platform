import { describe, expect, it } from 'vitest';
import {
  isPagePath,
  isSafeHref,
  isTenantSlug,
  validateNavHref,
  validatePagePath,
  validateTenantSlug,
} from './validators';

describe('isTenantSlug', () => {
  it('accepts kebab-case slugs', () => {
    expect(isTenantSlug('bluemango')).toBe(true);
    expect(isTenantSlug('blue-mango-2')).toBe(true);
  });
  it('rejects non-kebab values', () => {
    for (const v of ['Blue', 'blue_mango', '-x', 'x-', 'a--b', 42, '']) {
      expect(isTenantSlug(v)).toBe(false);
    }
  });
});

describe('isPagePath', () => {
  it('accepts root and nested lowercase paths', () => {
    for (const v of ['/', '/about', '/services/booking']) expect(isPagePath(v)).toBe(true);
  });
  it('rejects paths without a leading slash or with bad chars', () => {
    for (const v of ['about', '/About', '/a//b', '/a ', 7]) expect(isPagePath(v)).toBe(false);
  });
});

describe('isSafeHref', () => {
  it('accepts http(s), relative, fragment, mailto, tel', () => {
    for (const v of ['https://x.com', '/about', '#top', 'mailto:a@b.co', 'tel:+1']) {
      expect(isSafeHref(v)).toBe(true);
    }
  });
  it('rejects script-bearing schemes', () => {
    for (const v of ['javascript:alert(1)', 'data:text/html,x', 'vbscript:x']) {
      expect(isSafeHref(v)).toBe(false);
    }
  });
});

describe('payload validate wrappers', () => {
  it('return true when valid and a message string when not', () => {
    expect(validateTenantSlug('bluemango')).toBe(true);
    expect(typeof validateTenantSlug('Nope')).toBe('string');
    expect(validatePagePath('/')).toBe(true);
    expect(typeof validatePagePath('nope')).toBe('string');
    expect(validateNavHref('/about')).toBe(true);
    expect(typeof validateNavHref('javascript:x')).toBe('string');
  });
});
