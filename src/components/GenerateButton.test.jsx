import { render, screen, fireEvent } from '@testing-library/react';
import GenerateButton from './GenerateButton';

test('renders "Generate Passphrase" text', () => {
  render(<GenerateButton loading={false} onClick={() => {}} />);
  expect(screen.getByText('Generate Passphrase')).toBeInTheDocument();
});

test('shows "Generating..." when loading', () => {
  render(<GenerateButton loading={true} onClick={() => {}} />);
  expect(screen.getByText('Generating...')).toBeInTheDocument();
});

test('is marked disabled but keeps focus when loading', () => {
  const { rerender } = render(<GenerateButton loading={false} onClick={() => {}} />);
  screen.getByRole('button').focus();
  rerender(<GenerateButton loading={true} onClick={() => {}} />);
  expect(screen.getByRole('button')).toHaveAttribute('aria-disabled', 'true');
  expect(screen.getByRole('button')).not.toBeDisabled();
  expect(screen.getByRole('button')).toHaveFocus();
});

test('calls onClick when clicked', () => {
  const onClick = vi.fn();
  render(<GenerateButton loading={false} onClick={onClick} />);
  fireEvent.click(screen.getByRole('button'));
  expect(onClick).toHaveBeenCalledTimes(1);
});

test('does not call onClick when loading', () => {
  const onClick = vi.fn();
  render(<GenerateButton loading={true} onClick={onClick} />);
  fireEvent.click(screen.getByRole('button'));
  expect(onClick).not.toHaveBeenCalled();
});
