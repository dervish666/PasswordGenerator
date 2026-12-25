import { render, screen, fireEvent, act, waitFor } from '@testing-library/react';
import App from './App';
import { clearWordListCache } from './wordListUtils';
import { mockWordList } from './testWordList';

const setClipboard = (value) =>
  Object.defineProperty(navigator, 'clipboard', { value, configurable: true });

let writeText;

beforeEach(() => {
  clearWordListCache();
  mockWordList();
  writeText = vi.fn().mockResolvedValue(undefined);
  setClipboard({ writeText });
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  delete navigator.clipboard;
  delete document.execCommand;
});

const panel = () => screen.getByTestId('passphrase-display').parentElement;
const shownPhrase = () => screen.getByTestId('passphrase-display').textContent;
const click = (element) => act(async () => { fireEvent.click(element); });
const slider = (name) => screen.getByLabelText(`${name} character length`);
const slide = (name, value) => fireEvent.change(slider(name), { target: { value: String(value) } });

const generate = async () => {
  const before = shownPhrase();
  await click(screen.getByText('Generate Passphrase'));
  await waitFor(() => expect(shownPhrase()).not.toBe(before));
};

test('starts empty, at 32 to 48 characters', () => {
  render(<App />);
  expect(screen.getByText('Click here for a passphrase')).toBeInTheDocument();
  expect(slider('Minimum')).toHaveValue('32');
  expect(slider('Maximum')).toHaveValue('48');
});

test('the panel generates on the first click and copies on the next', async () => {
  render(<App />);
  await click(panel());
  await screen.findByText(/\d+ bits/);
  expect(writeText).not.toHaveBeenCalled();

  const phrase = shownPhrase();
  await click(panel());
  expect(writeText).toHaveBeenCalledExactlyOnceWith(phrase);
  expect(shownPhrase()).toBe(phrase);
  expect(screen.getByText('Copied!')).toBeInTheDocument();
});

test('generates within the sliders and toggles', async () => {
  render(<App />);
  slide('Minimum', 40);
  slide('Maximum', 40);
  await click(screen.getByLabelText('Require Number'));
  await click(screen.getByLabelText('Require Special char'));
  await generate();
  expect(shownPhrase()).toHaveLength(40);
  expect(shownPhrase()).toMatch(/[1-9][!@#$%&*?]$/);
  expect(screen.getByText('Good')).toBeInTheDocument();
});

test('sliders push each other along', () => {
  render(<App />);
  slide('Maximum', 20);
  expect(slider('Minimum')).toHaveValue('20');
  slide('Minimum', 50);
  expect(slider('Maximum')).toHaveValue('50');
});

describe('Copy button', () => {
  test('goes back to Copy after two seconds', async () => {
    render(<App />);
    await generate();
    vi.useFakeTimers();
    await click(screen.getByText('Copy'));
    expect(screen.getByText('Copied!')).toBeInTheDocument();
    act(() => { vi.advanceTimersByTime(2000); });
    expect(screen.getByText('Copy')).toBeInTheDocument();
  });

  test('does not claim a new passphrase was copied', async () => {
    render(<App />);
    await generate();
    await click(screen.getByText('Copy'));
    expect(screen.getByText('Copied!')).toBeInTheDocument();
    await generate();
    expect(screen.queryByText('Copied!')).toBeNull();
  });

  test('works over plain http, where navigator.clipboard is missing', async () => {
    setClipboard(undefined);
    document.execCommand = vi.fn(() => true);
    render(<App />);
    await generate();
    await click(screen.getByText('Copy'));
    expect(document.execCommand).toHaveBeenCalledWith('copy');
    expect(screen.getByText('Copied!')).toBeInTheDocument();
  });

  test('says so when copying fails, even just after it worked', async () => {
    render(<App />);
    await generate();
    await click(screen.getByText('Copy'));
    writeText.mockRejectedValue(new Error('NotAllowedError'));
    await click(screen.getByText('Copied!'));
    expect(screen.getByRole('alert')).toHaveTextContent('Copy failed');
    expect(screen.queryByText('Copied!')).toBeNull();
  });
});

test('shows an error when the word list will not load, then recovers', async () => {
  globalThis.fetch = vi.fn().mockRejectedValue(new Error('offline'));
  render(<App />);
  await click(screen.getByText('Generate Passphrase'));
  expect(await screen.findByRole('alert')).toHaveTextContent('Could not generate a passphrase');

  mockWordList();
  await generate();
  expect(screen.queryByRole('alert')).toBeNull();
});
