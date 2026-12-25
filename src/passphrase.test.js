import { applyRequirements, chooseRecipes, generatePassphrase, TARGET_BITS } from './passphrase';
import { categories } from './humorEngine';
import { clearWordListCache } from './wordListUtils';
import { mockWordList, wordListText } from './testWordList';

const wordList = wordListText.trim().split('\n');
const inWordList = new Set(wordList);
const jokeWords = new Set(Object.values(categories).flat());

beforeEach(() => {
  clearWordListCache();
  mockWordList();
});

afterEach(() => vi.restoreAllMocks());

const generateMany = (count, ...args) =>
  Promise.all(Array.from({ length: count }, () => generatePassphrase(...args)));

describe('default range', () => {
  test('is a two-word joke and three random words, at 50 bits or more', async () => {
    const recipes = chooseRecipes(wordList, 32, 48);
    expect(recipes.map(({ joke, random }) => ({ joke, random }))).toEqual([{ joke: 2, random: 3 }]);

    const results = await generateMany(500, 32, 48);
    results.forEach(({ password, bits }) => {
      const words = password.split(' ');
      expect(words).toHaveLength(5);
      words.slice(0, 2).forEach((word) => expect(jokeWords.has(word)).toBe(true));
      words.slice(2).forEach((word) => expect(inWordList.has(word)).toBe(true));
      expect(bits).toBeGreaterThanOrEqual(TARGET_BITS);
    });
  });

  test('random words come from the whole list, not only the joke words', async () => {
    const results = await generateMany(1000, 32, 48);
    const random = results.flatMap(({ password }) => password.split(' ').slice(2));
    // 3000 draws from over 8000 words should give about 2500 different ones.
    expect(new Set(random).size).toBeGreaterThan(2300);
    expect(random.filter((word) => jokeWords.has(word)).length).toBeLessThan(600);
  });

  test('does not repeat itself', async () => {
    const results = await generateMany(2000, 32, 48);
    expect(new Set(results.map((r) => r.password)).size).toBe(2000);
  });
});

describe('length range', () => {
  const toggles = [
    {},
    { number: true },
    { special: true },
    { capital: true, number: true, special: true },
  ];

  test.each([[12, 12], [16, 16], [16, 17], [20, 20], [24, 24], [48, 48], [60, 64], [64, 64], [12, 64]])(
    'the finished phrase fits %i to %i with any toggles',
    async (min, max) => {
      for (const requirements of toggles) {
        for (const { password } of await generateMany(10, min, max, requirements)) {
          expect(password.length).toBeGreaterThanOrEqual(min);
          expect(password.length).toBeLessThanOrEqual(max);
        }
      }
    },
  );

  test('every slider position has a recipe, even with two characters reserved', () => {
    const impossible = [];
    for (let min = 10; min <= 64; min++) {
      for (let max = min; max <= 64; max++) {
        if (chooseRecipes(wordList, min, max).length === 0) impossible.push([min, max]);
      }
    }
    expect(impossible).toEqual([]);
  });

  test('drops the joke before the strength when space is short', () => {
    const [recipe] = chooseRecipes(wordList, 20, 28);
    expect(recipe.joke).toBe(0);
    expect(recipe.bits).toBeGreaterThanOrEqual(TARGET_BITS);
  });

  test('raising the minimum never costs more than a couple of bits', () => {
    const bitsFor = (min) => Math.min(...chooseRecipes(wordList, min, 64).map((r) => r.bits));
    const start = bitsFor(32);
    for (let min = 33; min <= 56; min++) expect(bitsFor(min)).toBeGreaterThan(start - 2);
    expect(bitsFor(45)).toBeGreaterThanOrEqual(60);
  });

  test('reports fewer bits than the target when the range is too short', async () => {
    const { bits } = await generatePassphrase(12, 16);
    expect(bits).toBeLessThan(TARGET_BITS);
  });

  test('throws when nothing fits', async () => {
    await expect(generatePassphrase(2, 3)).rejects.toThrow('No passphrase fits');
  });

  test('gives up rather than hanging if the random source is stuck', async () => {
    vi.spyOn(window.crypto, 'getRandomValues').mockImplementation((array) => array.fill(0));
    await expect(generatePassphrase(12, 12)).rejects.toThrow(/after \d+ draws/);
  });
});

test('bits match a full count of the possible phrases', () => {
  const tinyList = ['elk', 'fox', 'crab', 'swan', 'eagle'];
  let possible = 0;
  for (const a of tinyList) {
    for (const b of tinyList) {
      const { length } = `${a} ${b}`;
      if (length >= 8 && length <= 9) possible++;
    }
  }
  const [recipe] = chooseRecipes(tinyList, 8, 9);
  expect(recipe).toMatchObject({ joke: 0, random: 2 });
  expect(recipe.bits).toBeCloseTo(Math.log2(possible), 10);
});

describe('applyRequirements', () => {
  const none = { capital: false, number: false, special: false };

  test('leaves the phrase alone when nothing is required', () => {
    expect(applyRequirements('soggy otter', none)).toBe('soggy otter');
  });

  test('capitalises the first letter', () => {
    expect(applyRequirements('soggy otter', { ...none, capital: true })).toBe('Soggy otter');
  });

  test('adds a digit', () => {
    expect(applyRequirements('soggy otter', { ...none, number: true })).toMatch(/^soggy otter[1-9]$/);
  });

  test('adds a symbol', () => {
    expect(applyRequirements('soggy otter', { ...none, special: true })).toMatch(/^soggy otter[!@#$%&*?]$/);
  });

  test('combines all three', () => {
    expect(applyRequirements('soggy otter', { capital: true, number: true, special: true }))
      .toMatch(/^Soggy otter[1-9][!@#$%&*?]$/);
  });
});
