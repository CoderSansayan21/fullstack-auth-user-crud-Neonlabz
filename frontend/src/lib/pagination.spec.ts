import { describe, expect, it } from 'vitest';
import { parsePageParam } from './pagination';

describe('parsePageParam', () => {
  it.each([
    [undefined, 1],
    [['5', '6'], 5],
    ['1', 1],
    ['5', 5],
    ['0', 1],
    ['-1', 1],
    ['2.5', 1],
    ['abc', 1],
    ['', 1],
    [' 3 ', 3],
    ['99999999999999999999', 1],
  ])('parses %s as %s', (value, expected) => {
    expect(parsePageParam(value as string | string[] | undefined)).toBe(expected);
  });
});
