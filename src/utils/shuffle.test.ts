import { describe, it, expect } from 'vitest';
import { shuffle } from './shuffle';

describe('shuffle', () => {
  it('returns same length array', () => {
    const input = [1, 2, 3, 4, 5];
    const result = shuffle(input);
    expect(result.length).toBe(input.length);
  });

  it('contains all original elements', () => {
    const input = [1, 2, 3, 4, 5];
    const result = shuffle(input);
    expect(result.sort()).toEqual(input.sort());
  });

  it('does not modify the original array', () => {
    const input = [1, 2, 3, 4, 5];
    const original = [...input];
    shuffle(input);
    expect(input).toEqual(original);
  });

  it('produces different orderings (statistical test)', () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
    const results = new Set<string>();

    for (let i = 0; i < 100; i++) {
      results.add(shuffle(input).join(','));
    }

    // With 10 elements, we should get many different orderings
    expect(results.size).toBeGreaterThan(50);
  });

  it('handles empty array', () => {
    const result = shuffle([]);
    expect(result).toEqual([]);
  });

  it('handles single element', () => {
    const result = shuffle([1]);
    expect(result).toEqual([1]);
  });

  it('works with strings', () => {
    const input = ['a', 'b', 'c'];
    const result = shuffle(input);
    expect(result.sort()).toEqual(['a', 'b', 'c']);
  });
});
