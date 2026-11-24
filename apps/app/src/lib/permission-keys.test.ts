import { describe, expect, it } from 'vitest';
import { toPermissionKeys } from './permission-keys';

describe('toPermissionKeys', () => {
  it('keeps string entries and drops the rest', () => {
    expect(toPermissionKeys(['menu:team', 42, null, 'clients:export'])).toEqual([
      'menu:team',
      'clients:export',
    ]);
  });

  it('returns an empty array for non-arrays', () => {
    expect(toPermissionKeys(undefined)).toEqual([]);
    expect(toPermissionKeys('nope')).toEqual([]);
  });
});
