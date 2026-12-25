import { clearWordListCache, getWordList } from './wordListUtils';
import { mockWordList, wordListText } from './testWordList';

beforeEach(() => clearWordListCache());

describe('getWordList', () => {
  test('cleans up the file: lowercase, unique, letters only', async () => {
    mockWordList('apple\nTRUE\ngrape123\nbanana\napple\ne-mail\n\n mango ');
    expect(await getWordList()).toEqual(['apple', 'true', 'banana', 'mango']);
  });

  test('fetches once, even for calls made at the same time', async () => {
    mockWordList();
    await Promise.all([getWordList(), getWordList()]);
    await getWordList();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  test('tries again after a failed request', async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new Error('Network error'));
    await expect(getWordList()).rejects.toThrow('Network error');

    mockWordList('apple\nbanana');
    expect(await getWordList()).toEqual(['apple', 'banana']);
  });

  test('throws on an HTTP error', async () => {
    globalThis.fetch = vi.fn().mockResolvedValue({ ok: false, status: 404 });
    await expect(getWordList()).rejects.toThrow('Failed to fetch word list: 404');
  });

  test('throws when no usable words are left', async () => {
    mockWordList('123\n@#$\n---');
    await expect(getWordList()).rejects.toThrow('Word list is empty');
  });
});

describe('wordlist.txt', () => {
  const lines = wordListText.replace(/\n$/, '').split('\n');

  test('has one lowercase word per line, three letters or longer', () => {
    expect(lines.filter((line) => !/^[a-z]{3,}$/.test(line))).toEqual([]);
  });

  test('has no duplicates', () => {
    expect(new Set(lines).size).toBe(lines.length);
  });

  test('has at least the 7,772 EFF words, for about 12.9 bits each', () => {
    expect(lines.length).toBeGreaterThanOrEqual(7772);
  });
});
