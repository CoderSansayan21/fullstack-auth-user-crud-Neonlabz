import { describe, expect, it } from 'vitest';
import { buildUpdatePayload, isProfileUnchanged } from './profile';

const original = { name: 'Ada Lovelace', email: 'ada@example.com' };

describe('profile helpers', () => {
  it('returns only changed fields with normalized values', () => {
    expect(buildUpdatePayload(original, { name: ' Grace ', email: 'GRACE@EXAMPLE.COM' })).toEqual({
      name: 'Grace',
      email: 'grace@example.com',
    });
    expect(buildUpdatePayload(original, { name: ' Grace ', email: original.email })).toEqual({ name: 'Grace' });
    expect(buildUpdatePayload(original, { name: original.name, email: ' ADA@EXAMPLE.COM ' })).toEqual({});
  });

  it('treats whitespace-only differences as unchanged', () => {
    expect(buildUpdatePayload(original, { name: ' Ada Lovelace ', email: ' ADA@EXAMPLE.COM ' })).toEqual({});
    expect(isProfileUnchanged(original, { name: ' Ada Lovelace ', email: ' ADA@EXAMPLE.COM ' })).toBe(true);
    expect(isProfileUnchanged(original, { name: 'Different', email: original.email })).toBe(false);
  });
});
