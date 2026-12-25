import { render, screen, fireEvent } from '@testing-library/react';
import PassphraseDisplay from './PassphraseDisplay';

const renderDisplay = (props) => {
  const handlers = { onCopy: vi.fn(), onGenerate: vi.fn() };
  render(
    <PassphraseDisplay
      password="alpha bravo charlie" bits={54} minLength={16} maxLength={32} copied={false} animationKey={1}
      {...handlers} {...props}
    />
  );
  return handlers;
};

afterEach(() => vi.restoreAllMocks());

describe('clicking the panel', () => {
  test('generates when it is empty', () => {
    const { onGenerate, onCopy } = renderDisplay({ password: '' });
    fireEvent.click(screen.getByText('Click here for a passphrase'));
    expect(onGenerate).toHaveBeenCalledTimes(1);
    expect(onCopy).not.toHaveBeenCalled();
  });

  test('copies when it holds a passphrase', () => {
    const { onGenerate, onCopy } = renderDisplay();
    fireEvent.click(screen.getByText('bravo'));
    expect(onCopy).toHaveBeenCalledTimes(1);
    expect(onGenerate).not.toHaveBeenCalled();
  });

  test('copies once, not twice, from the Copy button inside it', () => {
    const { onCopy } = renderDisplay();
    fireEvent.click(screen.getByRole('button'));
    expect(onCopy).toHaveBeenCalledTimes(1);
  });

  test('ignores a drag, which selects text', () => {
    const { onCopy } = renderDisplay();
    fireEvent.mouseDown(screen.getByText('alpha'), { clientX: 10, clientY: 10 });
    fireEvent.click(screen.getByText('alpha'), { clientX: 60, clientY: 10, detail: 1 });
    expect(onCopy).not.toHaveBeenCalled();
  });

  test('ignores the second half of a double click', () => {
    const { onCopy } = renderDisplay();
    fireEvent.click(screen.getByText('alpha'), { detail: 1 });
    fireEvent.click(screen.getByText('alpha'), { detail: 2 });
    expect(onCopy).toHaveBeenCalledTimes(1);
  });

  test('still copies when some text is already selected', () => {
    const { onCopy } = renderDisplay();
    window.getSelection().selectAllChildren(screen.getByText('alpha'));
    fireEvent.mouseDown(screen.getByText('alpha'), { clientX: 10, clientY: 10 });
    fireEvent.click(screen.getByText('alpha'), { clientX: 11, clientY: 10, detail: 1 });
    expect(onCopy).toHaveBeenCalledTimes(1);
  });
});

describe('status', () => {
  test('shows length and entropy', () => {
    renderDisplay();
    expect(screen.getByText('19 chars, 54 bits')).toBeInTheDocument();
  });

  test.each([
    [{ bits: 49 }, 'Weak, allow more characters'],
    [{ bits: 50 }, 'Good'],
    [{ bits: 60 }, 'Strong'],
    [{ minLength: 20 }, 'Below minimum'],
    [{ maxLength: 18 }, 'Exceeds maximum'],
  ])('%o reads %s', (props, text) => {
    renderDisplay(props);
    expect(screen.getByText(text)).toBeInTheDocument();
  });

  test('is hidden until there is a passphrase', () => {
    renderDisplay({ password: '' });
    expect(screen.queryByText(/bits/)).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
  });
});

test('announces the passphrase to screen readers', () => {
  renderDisplay();
  expect(screen.getByTestId('passphrase-display')).toHaveAttribute('aria-live', 'polite');
});
