export interface GreetingLetter {
  char: string;
  index: number;
  isSpace: boolean;
}

/** Tokenise a line into sequential letters, keeping spaces as real break opportunities. */
export function splitGreeting(text: string): GreetingLetter[] {
  return Array.from(text).map((char, index) => ({ char, index, isSpace: char === ' ' }));
}
