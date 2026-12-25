import { categories, drawJoke, jokeBits, jokeOdds, jokeSizes, templates } from './humorEngine';
import { wordListText } from './testWordList';

const jokeWords = Object.values(categories).flat();

test('no word appears twice, in one category or across two', () => {
  const repeats = jokeWords.filter((word, i) => jokeWords.indexOf(word) !== i);
  expect(repeats).toEqual([]);
});

test('every joke word is also in the word list', () => {
  const wordList = new Set(wordListText.split('\n'));
  expect(jokeWords.filter((word) => !wordList.has(word))).toEqual([]);
});

test('offers jokes of two, three and four words', () => {
  expect([...jokeSizes].sort()).toEqual([2, 3, 4]);
});

test.each(jokeSizes)('draws varied jokes of %i words from the categories', (size) => {
  const known = new Set(jokeWords);
  const jokes = Array.from({ length: 300 }, () => drawJoke(size));
  jokes.forEach((joke) => {
    expect(joke).toHaveLength(size);
    joke.forEach((word) => expect(known.has(word)).toBe(true));
  });
  expect(new Set(jokes.map((joke) => joke.join(' '))).size).toBeGreaterThan(280);
});

test.each(jokeSizes)('length odds for %i words add up to one', (size) => {
  expect(jokeOdds(size).reduce((a, b) => a + b)).toBeCloseTo(1, 10);
});

test('jokeBits is the exact entropy of the likeliest joke', () => {
  const pairs = templates.filter((t) => t.length === 2);
  const chances = new Map();
  for (const [first, second] of pairs) {
    const chance = 1 / (pairs.length * categories[first].length * categories[second].length);
    for (const a of categories[first]) {
      for (const b of categories[second]) {
        chances.set(`${a} ${b}`, (chances.get(`${a} ${b}`) ?? 0) + chance);
      }
    }
  }
  let likeliest = 0;
  for (const chance of chances.values()) likeliest = Math.max(likeliest, chance);
  expect(jokeBits(2)).toBeCloseTo(-Math.log2(likeliest), 10);
});
