import fs from 'fs';
import { vi } from 'vitest';

/** The word list as shipped, for tests. */
export const wordListText = fs.readFileSync('public/wordlist.txt', 'utf-8');

export const mockWordList = (text = wordListText) => {
  globalThis.fetch = vi.fn(async () => ({ ok: true, text: async () => text }));
};
