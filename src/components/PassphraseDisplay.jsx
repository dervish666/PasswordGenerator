import { Fragment, useRef } from 'react';
import CopyButton from './CopyButton';
import { TARGET_BITS } from '../passphrase';

const STRONG_BITS = 60;
const WORD_DELAY_MS = 120;
const DRAG_PX = 4;

const getStatus = (length, bits, minLength, maxLength) => {
  if (length < minLength) return { text: 'Below minimum', tone: 'warning' };
  if (length > maxLength) return { text: 'Exceeds maximum', tone: 'warning' };
  if (bits < TARGET_BITS) return { text: 'Weak, allow more characters', tone: 'warning' };
  return { text: bits < STRONG_BITS ? 'Good' : 'Strong', tone: 'success' };
};

export default function PassphraseDisplay({
  password, bits, minLength, maxLength, copied, onCopy, onGenerate, animationKey,
}) {
  // A mouse and touch shortcut. The Generate and Copy buttons do the same jobs
  // for keyboards and screen readers.
  const pressedAt = useRef(null);
  const handleMouseDown = (e) => {
    pressedAt.current = { x: e.clientX, y: e.clientY };
  };
  const handlePanelClick = (e) => {
    if (e.target.closest('button')) return;
    // Dragging and double clicking select text, so neither counts as a click.
    const { x, y } = pressedAt.current ?? { x: e.clientX, y: e.clientY };
    if (e.detail > 1 || Math.hypot(e.clientX - x, e.clientY - y) > DRAG_PX) return;
    if (password) onCopy();
    else onGenerate();
  };

  const status = getStatus(password.length, bits, minLength, maxLength);

  return (
    <div
      id="passphrase-panel"
      className="passphrase-panel"
      onMouseDown={handleMouseDown}
      onClick={handlePanelClick}
    >
      <div data-testid="passphrase-display" aria-live="polite">
        {password ? (
          <div className="passphrase-text">
            {password.split(' ').map((word, i) => (
              <Fragment key={`${animationKey}-${i}`}>
                {i > 0 && ' '}
                <span className="passphrase-word" style={{ animationDelay: `${i * WORD_DELAY_MS}ms` }}>
                  {word}
                </span>
              </Fragment>
            ))}
          </div>
        ) : (
          <div className="passphrase-placeholder">
            Click here for a passphrase
          </div>
        )}
      </div>

      {password && (
        <div className="status-row">
          <span className="status-text">
            {password.length} chars, {bits} bits
            {' '}
            <span className={`status-text--${status.tone}`}>{status.text}</span>
          </span>
          <CopyButton copied={copied} onClick={onCopy} />
        </div>
      )}
    </div>
  );
}
