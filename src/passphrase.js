import { pickRandom, secureRandomInt } from './crypto';
import { drawJoke, jokeBits, jokeOdds, jokeSizes } from './humorEngine';
import { joinOdds, oddsWithin, wordOdds } from './lengthOdds';
import { getWordList } from './wordListUtils';

/** Entropy every passphrase should reach when the length range has room for it. */
export const TARGET_BITS = 50;

const MIN_WORDS = 2;
const MAX_WORDS = 8; // enough to fill 64 characters
const MIN_RANDOM_AFTER_JOKE = 3;

// Recipes that fit the range less often than this need too many redraws.
const MIN_ODDS = 1 / 2000;

const SPECIAL_CHARS = '!@#$%&*?';

/** Every mix of joke words and random words, with its length odds and entropy. */
const listRecipes = (wordList) => {
  const bitsPerWord = Math.log2(wordList.length);
  const oneWord = wordOdds(wordList);
  const recipes = [];

  const extend = (joke, odds, bits, fewestRandom) => {
    for (let random = 1; joke + random <= MAX_WORDS; random++) {
      odds = odds ? joinOdds(odds, oneWord) : oneWord;
      if (random >= fewestRandom) {
        recipes.push({ joke, random, odds, bits: bits + random * bitsPerWord });
      }
    }
  };

  extend(0, null, 0, MIN_WORDS);
  jokeSizes.forEach((size) => extend(size, jokeOdds(size), jokeBits(size), MIN_RANDOM_AFTER_JOKE));
  return recipes;
};

const wordCount = (recipe) => recipe.joke + recipe.random;

/**
 * Picks the recipes to draw from. Strength comes first, then the joke, then the
 * fewest words that fit the range comfortably (at least half the time, or as
 * often as possible in a tight range). If nothing reaches TARGET_BITS, the
 * strongest recipe that fits wins.
 *
 * Throwing away phrases of the wrong length makes the rest easier to guess, so
 * each recipe loses log2(1 / chance of fitting) bits.
 */
export const chooseRecipes = (wordList, min, max) => {
  const fitting = listRecipes(wordList)
    .map((r) => ({ ...r, chance: oddsWithin(r.odds, min, max) }))
    .filter((r) => r.chance >= MIN_ODDS)
    .map((r) => ({ ...r, bits: r.bits + Math.log2(r.chance) }));

  const strong = fitting.filter((r) => r.bits >= TARGET_BITS);
  if (strong.length === 0) {
    return fitting.sort((a, b) => b.bits - a.bits).slice(0, 1);
  }

  const funny = strong.filter((r) => r.joke > 0);
  const pool = funny.length > 0 ? funny : strong;
  const comfortable = Math.min(0.5, Math.max(...pool.map((r) => r.chance)));
  const fewestWords = Math.min(...pool.filter((r) => r.chance >= comfortable).map(wordCount));
  return pool.filter((r) => wordCount(r) === fewestWords);
};

// Random words are drawn independently, like dice rolls, so a repeat is possible.
const drawWords = ({ joke, random }, wordList) => [
  ...(joke > 0 ? drawJoke(joke) : []),
  ...Array.from({ length: random }, () => pickRandom(wordList)),
];

const drawPhrase = (recipe, wordList, min, max) => {
  // Enough redraws that a working random source fails about once in e^40 runs.
  const maxDraws = Math.ceil(40 / recipe.chance);
  for (let i = 0; i < maxDraws; i++) {
    const phrase = drawWords(recipe, wordList).join(' ');
    if (phrase.length >= min && phrase.length <= max) return phrase;
  }
  throw new Error(`No phrase of ${min} to ${max} characters after ${maxDraws} draws`);
};

export const applyRequirements = (phrase, { capital, number, special }) => {
  let result = capital ? phrase.charAt(0).toUpperCase() + phrase.slice(1) : phrase;
  if (number) result += secureRandomInt(9) + 1;
  if (special) result += pickRandom(SPECIAL_CHARS);
  return result;
};

/**
 * Generates a passphrase of min to max characters, including any added digit or symbol.
 * `bits` is the entropy of the most guessable result, for an attacker who has this
 * code and knows the settings. It leaves out the few bits a digit or symbol adds.
 *
 * @returns {Promise<{password: string, bits: number}>}
 */
export const generatePassphrase = async (min, max, requirements = {}) => {
  const wordList = await getWordList();
  const extras = (requirements.number ? 1 : 0) + (requirements.special ? 1 : 0);
  const recipes = chooseRecipes(wordList, min - extras, max - extras);
  if (recipes.length === 0) {
    throw new RangeError(`No passphrase fits ${min} to ${max} characters`);
  }

  const phrase = drawPhrase(pickRandom(recipes), wordList, min - extras, max - extras);
  return {
    password: applyRequirements(phrase, requirements),
    bits: Math.floor(Math.min(...recipes.map((r) => r.bits))),
  };
};
