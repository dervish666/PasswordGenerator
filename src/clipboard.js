const legacyCopy = (text) => {
  const previousFocus = document.activeElement;
  const field = document.createElement('textarea');
  field.value = text;
  field.readOnly = true;
  field.style.cssText = 'position:fixed;top:0;opacity:0';
  document.body.append(field);
  field.focus({ preventScroll: true });
  field.select();
  try {
    return document.execCommand('copy');
  } finally {
    field.remove();
    previousFocus?.focus({ preventScroll: true });
  }
};

/**
 * Copies text and reports whether it worked. Browsers only offer
 * navigator.clipboard on https and localhost, and this app is served over plain
 * http on the LAN, so the deprecated execCommand route is still needed.
 * @returns {Promise<boolean>}
 */
export const copyText = async (text) => {
  try {
    if (!navigator.clipboard) return legacyCopy(text);
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Copy failed', err);
    return false;
  }
};
