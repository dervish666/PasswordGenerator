// The word list is a static file, fetched once and kept in memory.
let pendingWordList = null;

const loadWordList = async () => {
  const response = await fetch('/wordlist.txt');
  if (!response.ok) {
    throw new Error(`Failed to fetch word list: ${response.status}`);
  }

  const lines = (await response.text()).split('\n').map((line) => line.trim().toLowerCase());
  const words = [...new Set(lines.filter((word) => /^[a-z]+$/.test(word)))];
  if (words.length === 0) {
    throw new Error('Word list is empty after filtering');
  }
  return words;
};

/**
 * Returns the unique, lowercase words in the word list. Calls share one request,
 * and a failed request is forgotten so the next call tries again.
 * @returns {Promise<string[]>}
 */
export const getWordList = () => {
  pendingWordList ??= loadWordList().catch((err) => {
    pendingWordList = null;
    throw err;
  });
  return pendingWordList;
};

/** Clears the cached word list (for tests). */
export const clearWordListCache = () => {
  pendingWordList = null;
};
