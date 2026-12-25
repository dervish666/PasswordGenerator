import { useState, useCallback, useEffect } from 'react';
import PassphraseDisplay from './components/PassphraseDisplay';
import RangeSlider from './components/RangeSlider';
import RequirementsToggles from './components/RequirementsToggles';
import GenerateButton from './components/GenerateButton';
import NotificationBanner from './components/NotificationBanner';
import { copyText } from './clipboard';
import { generatePassphrase } from './passphrase';
import { getWordList } from './wordListUtils';

const LENGTH_LIMITS = { min: 12, max: 64 };
const COPIED_MS = 2000;

function App() {
  const [passphrase, setPassphrase] = useState({ password: '', bits: 0 });
  const [minLength, setMinLength] = useState(32);
  const [maxLength, setMaxLength] = useState(48);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');
  const [copiedText, setCopiedText] = useState('');
  const [animationKey, setAnimationKey] = useState(0);
  const [requirements, setRequirements] = useState({ capital: false, number: false, special: false });

  const { password, bits } = passphrase;
  // Compared with the phrase on screen, so a new phrase never shows as already copied.
  const copied = password !== '' && copiedText === password;

  // Load the word list early so the first click is instant.
  useEffect(() => {
    getWordList().catch((err) => {
      console.warn('Word list did not preload, will retry on generate', err);
    });
  }, []);

  useEffect(() => {
    if (!copiedText) return;
    const timer = setTimeout(() => setCopiedText(''), COPIED_MS);
    return () => clearTimeout(timer);
  }, [copiedText]);

  // Moving one slider past the other pushes the other along.
  const handleMinChange = useCallback((val) => {
    setMinLength(val);
    setMaxLength((max) => Math.max(max, val));
  }, []);

  const handleMaxChange = useCallback((val) => {
    setMaxLength(val);
    setMinLength((min) => Math.min(min, val));
  }, []);

  const generate = useCallback(async () => {
    if (generating) return;
    setGenerating(true);
    setError('');

    try {
      setPassphrase(await generatePassphrase(minLength, maxLength, requirements));
      setAnimationKey((k) => k + 1);
    } catch (err) {
      console.error('Generating a passphrase failed', err);
      setError('Could not generate a passphrase. Check your connection and try again.');
    } finally {
      setGenerating(false);
    }
  }, [minLength, maxLength, generating, requirements]);

  const copy = useCallback(async () => {
    if (await copyText(password)) {
      setCopiedText(password);
      setError('');
    } else {
      setCopiedText('');
      setError('Copy failed. Select the passphrase and copy it by hand.');
    }
  }, [password]);

  return (
    <main className="app-container app-fade-in">
      <a href="#passphrase-panel" className="skip-link">Skip to passphrase</a>
      <h1 className="app-title">Password Generator</h1>
      <p className="app-tagline">A daft phrase to remember, random words to keep it safe.</p>

      <PassphraseDisplay
        password={password}
        bits={bits}
        minLength={minLength}
        maxLength={maxLength}
        copied={copied}
        onCopy={copy}
        onGenerate={generate}
        animationKey={animationKey}
      />

      <NotificationBanner message={error} severity="error" />

      <RangeSlider
        label="Min characters"
        ariaLabel="Minimum character length"
        value={minLength}
        min={LENGTH_LIMITS.min}
        max={LENGTH_LIMITS.max}
        onChange={handleMinChange}
      />

      <RangeSlider
        label="Max characters"
        ariaLabel="Maximum character length"
        value={maxLength}
        min={LENGTH_LIMITS.min}
        max={LENGTH_LIMITS.max}
        onChange={handleMaxChange}
      />

      <RequirementsToggles
        requirements={requirements}
        onChange={(key) => setRequirements(r => ({ ...r, [key]: !r[key] }))}
      />

      <GenerateButton loading={generating} onClick={generate} />

      <p className="trust-footer">Generated locally. Never stored or transmitted.</p>
    </main>
  );
}

export default App;
