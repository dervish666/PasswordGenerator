import { pickRandom, secureRandomInt } from './crypto';

afterEach(() => vi.restoreAllMocks());

const mockRandomValues = (...values) => {
  vi.spyOn(window.crypto, 'getRandomValues').mockImplementation((array) => {
    array[0] = values.shift();
    return array;
  });
};

test('covers the whole range evenly', () => {
  const counts = new Array(10).fill(0);
  for (let i = 0; i < 20000; i++) counts[secureRandomInt(10)]++;
  // Expected 2000 each, standard deviation 42. Seven deviations either side.
  counts.forEach((n) => {
    expect(n).toBeGreaterThan(1700);
    expect(n).toBeLessThan(2300);
  });
});

test('redraws values that would favour the low numbers', () => {
  mockRandomValues(0xFFFFFFFF, 7);
  expect(secureRandomInt(10)).toBe(7);
});

test('uses crypto.getRandomValues, not Math.random', () => {
  const mathRandom = vi.spyOn(Math, 'random');
  const getRandomValues = vi.spyOn(window.crypto, 'getRandomValues');
  secureRandomInt(10);
  expect(getRandomValues).toHaveBeenCalled();
  expect(mathRandom).not.toHaveBeenCalled();
});

test('pickRandom returns the item at the drawn index', () => {
  mockRandomValues(2);
  expect(pickRandom(['a', 'b', 'c'])).toBe('c');
});
