import { describe, expect, it } from 'vitest';
import { moduleKeys, moduleRegistry, resolveModule } from './registry';

describe('module registry', () => {
  it('resolves every registered key to its definition', () => {
    expect(moduleKeys.length).toBeGreaterThan(0);
    for (const key of moduleKeys) expect(resolveModule(key)).toBe(moduleRegistry[key]);
  });
  it('returns undefined for unknown keys, including prototype names', () => {
    expect(resolveModule('nope')).toBeUndefined();
    expect(resolveModule('toString')).toBeUndefined();
  });
  it('has unique keys', () => {
    expect(new Set(moduleKeys).size).toBe(moduleKeys.length);
  });
});
