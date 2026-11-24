import { describe, expect, it } from 'vitest';
import { customerSchema } from './customer';

describe('customerSchema', () => {
  it('parses a Payload customer, coercing a numeric id to a string', () => {
    const parsed = customerSchema.parse({
      id: 1,
      email: 'asha@bluemango.example',
      name: 'Asha',
      tenantId: 'bluemango',
      role: 'member',
    });
    expect(parsed.id).toBe('1');
    expect(parsed.tenantId).toBe('bluemango');
  });

  it('rejects a response missing tenantId or role', () => {
    expect(customerSchema.safeParse({ id: '1', email: 'a@b.co', role: 'member' }).success).toBe(
      false,
    );
    expect(
      customerSchema.safeParse({ id: '1', email: 'a@b.co', tenantId: 'bluemango' }).success,
    ).toBe(false);
  });
});
