import { describe, expect, it } from 'vitest';
import { formatDate } from './format';

describe('formatDate', () => {
  it('formats valid ISO dates', () => {
    expect(formatDate('2026-12-12T00:00:00.000Z')).toBe('12 Dec 2026');
  });

  it('returns an empty string for invalid dates', () => {
    expect(formatDate('not-a-date')).toBe('');
  });
});
