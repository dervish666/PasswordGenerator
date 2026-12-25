import { render, screen, fireEvent } from '@testing-library/react';
import CopyButton from './CopyButton';

test('offers to copy', () => {
  const onClick = vi.fn();
  render(<CopyButton copied={false} onClick={onClick} />);
  fireEvent.click(screen.getByLabelText('Copy passphrase to clipboard'));
  expect(screen.getByText('Copy')).toBeInTheDocument();
  expect(onClick).toHaveBeenCalledTimes(1);
});

test('shows when the passphrase was copied', () => {
  render(<CopyButton copied onClick={() => {}} />);
  expect(screen.getByLabelText('Passphrase copied')).toHaveTextContent('Copied!');
});
