import { describe, expect, it } from 'vitest';
import { splitGreeting } from './greeting';

describe('splitGreeting', () => {
  it('splits "Merry Christmas" into sequential letter tokens with one space', () => {
    const tokens = splitGreeting('Merry Christmas');
    expect(tokens).toHaveLength(15);
    expect(tokens.map((t) => t.char).join('')).toBe('Merry Christmas');
    expect(tokens.filter((t) => t.isSpace)).toHaveLength(1);
    expect(tokens.map((t) => t.index)).toEqual([...Array(15).keys()]);
  });

  it('preserves punctuation and apostrophes exactly', () => {
    expect(splitGreeting("I've come!").map((t) => t.char).join('')).toBe("I've come!");
  });

  it('preserves repeated spaces', () => {
    const tokens = splitGreeting('A  B');
    expect(tokens.map((t) => t.char).join('')).toBe('A  B');
    expect(tokens.filter((t) => t.isSpace)).toHaveLength(2);
  });

  it('returns no tokens for an empty string', () => {
    expect(splitGreeting('')).toEqual([]);
  });
});
