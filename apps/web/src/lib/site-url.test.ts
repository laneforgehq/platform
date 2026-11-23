import { describe, expect, it } from 'vitest';
import { publicOrigin } from './site-url';

describe('publicOrigin', () => {
  it('returns the first non-loopback domain as an https origin', () => {
    expect(publicOrigin(['localhost', 'bluemango.com'])).toBe('https://bluemango.com');
    expect(publicOrigin(['bluemango.com', 'www.bluemango.com'])).toBe('https://bluemango.com');
  });

  it('ignores loopback hosts and returns undefined when only those exist', () => {
    expect(publicOrigin(['localhost:3001', '127.0.0.1', '[::1]'])).toBeUndefined();
    expect(publicOrigin([])).toBeUndefined();
  });
});
