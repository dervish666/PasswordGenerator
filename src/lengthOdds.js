// Odds of each possible text length. odds[n] is the chance that the words come to
// n characters, counting one trailing space per word.

export const wordOdds = (words) => {
  const odds = [];
  for (const { length } of words) {
    odds[length + 1] = (odds[length + 1] ?? 0) + 1 / words.length;
  }
  return Array.from(odds, (p) => p ?? 0);
};

/** Odds for the words of `a` followed by the words of `b`. */
export const joinOdds = (a, b) => {
  const odds = new Array(a.length + b.length - 1).fill(0);
  a.forEach((p, i) => b.forEach((q, j) => { odds[i + j] += p * q; }));
  return odds;
};

/** Odds when one of several equally likely distributions is picked first. */
export const averageOdds = (list) =>
  Array.from({ length: Math.max(...list.map((odds) => odds.length)) }, (_, n) =>
    list.reduce((sum, odds) => sum + (odds[n] ?? 0), 0) / list.length);

/** Chance that a phrase joined by single spaces is between min and max characters. */
export const oddsWithin = (odds, min, max) =>
  odds.slice(min + 1, max + 2).reduce((sum, p) => sum + p, 0);
