import { copyText } from './clipboard';

const setClipboard = (value) =>
  Object.defineProperty(navigator, 'clipboard', { value, configurable: true });

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
  delete navigator.clipboard;
  delete document.execCommand;
});

test('uses the Clipboard API when the browser offers it', async () => {
  const writeText = vi.fn().mockResolvedValue(undefined);
  setClipboard({ writeText });
  expect(await copyText('soggy otter')).toBe(true);
  expect(writeText).toHaveBeenCalledWith('soggy otter');
});

test('reports failure when the browser refuses', async () => {
  setClipboard({ writeText: vi.fn().mockRejectedValue(new Error('NotAllowedError')) });
  expect(await copyText('soggy otter')).toBe(false);
  expect(console.error).toHaveBeenCalled();
});

describe('over plain http, where navigator.clipboard is missing', () => {
  test('copies the exact text from a temporary field, then tidies up', async () => {
    const button = document.body.appendChild(document.createElement('button'));
    button.focus();
    let selected;
    document.execCommand = vi.fn(() => {
      const field = document.activeElement;
      selected = field.value.slice(field.selectionStart, field.selectionEnd);
      return true;
    });

    expect(await copyText('soggy otter')).toBe(true);
    expect(document.execCommand).toHaveBeenCalledWith('copy');
    expect(selected).toBe('soggy otter');
    expect(document.querySelector('textarea')).toBeNull();
    expect(document.activeElement).toBe(button);
    button.remove();
  });

  test('reports failure when execCommand does not copy', async () => {
    document.execCommand = vi.fn(() => false);
    expect(await copyText('soggy otter')).toBe(false);
  });
});
