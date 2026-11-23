import { describe, expect, it } from 'vitest';
import { navTag, pageTag } from './cache-tags';

describe('cache tags', () => {
  it('namespaces page tags by tenant and path', () => {
    expect(pageTag('bluemango', '/about')).toBe('page:bluemango:/about');
    expect(pageTag('acme', '/about')).not.toBe(pageTag('bluemango', '/about'));
  });

  it('namespaces nav tags by tenant', () => {
    expect(navTag('bluemango')).toBe('nav:bluemango');
    expect(navTag('acme')).not.toBe(navTag('bluemango'));
  });
});
