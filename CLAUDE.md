# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A client-side React app that generates passphrases: a funny opener followed by random words from an 8,207-word list (EFF Large Diceware plus comedy extras). Users set min/max character length with sliders and the generator picks the word mix that fits. Built with Vite, custom CSS ("The Terminal" dark theme), and no component libraries. No backend — all generation happens in the browser using `crypto.getRandomValues()`.

## Commands

- `npm start` — Vite dev server on localhost:3000
- `npm run build` — production build to `build/`
- `npm test` — run all tests (Vitest)
- `npm run test:watch` — run tests in watch mode
- `npx vitest run src/components/CopyButton.test.jsx` — run a single test file
- `npx vitest run -t "goes back to Copy"` — run tests matching a name pattern
- `npm run preview` — preview production build locally
- `docker build -t password-generator .` — Docker build (node:22-alpine → nginx:alpine, serves on port 80)
- `docker run -p 8080:80 password-generator` — run the Docker container

## Architecture

Single-page React 19 app. State lives in `App.jsx`; components are presentational with callbacks.

**Data flow:** App.jsx holds all state (passphrase, sliders, toggles, generating, error, copied text) → passes props down to child components → receives callbacks up (onChange, onClick, onCopy, onGenerate). Clicking the passphrase panel generates when it is empty and copies when it is full.

**Passphrase generation:** `passphrase.js` builds every recipe (joke words + random words, 8 words at most), works out the exact chance each one fits the length range, and scores its entropy. Order of priority is 50 bits (`TARGET_BITS`), then the joke, then the fewest words that fit the range at least half the time. A joke always gets at least three random words. It then redraws whole phrases until one fits.
- The bits shown are for the *most guessable* phrase, not the average, and include the loss from discarding phrases of the wrong length. If you change how words are drawn, change the bits calculation with it.
- `humorEngine.js` holds the joke categories and templates. Each word may appear in one category only, and must also be in `public/wordlist.txt`. Tests check both.
- `wordListUtils.js` fetches `/wordlist.txt` once and shares it. It is a static asset, not bundled into JS.
- `crypto.js` is the only source of randomness.

**Copying:** the app is served over plain http, where `navigator.clipboard` does not exist. `clipboard.js` falls back to the deprecated `execCommand('copy')`. Do not remove it as dead code: localhost counts as secure, so copying would still work in dev and fail when deployed.

**Component tree:**
```
main.jsx → ErrorBoundary → App
  App → PassphraseDisplay → CopyButton
  App → NotificationBanner
  App → RangeSlider (×2: min + max)
  App → GenerateButton
```

**Styling:** Pure CSS in `src/index.css` using custom properties. No CSS-in-JS, no preprocessor. All animations are CSS keyframes with `prefers-reduced-motion` support.

## Design System Tokens

The visual theme is defined as CSS custom properties in `src/index.css`:

```
--bg: #0a0a0b          --accent: #00e5ff
--surface: #141416      --accent-glow: rgba(0, 229, 255, 0.15)
--text-primary: #e8e8e8 --success: #22c55e
--text-secondary: #919191 --warning: #f59e0b
--font-body: 'Inter'    --font-mono: 'JetBrains Mono'
```

Full design context and principles are in `.impeccable.md`.

## Testing

Tests use **Vitest** (not Jest). The API is nearly identical but mocking uses `vi` instead of `jest`:
- `vi.fn()`, `vi.spyOn()`, `vi.useFakeTimers()`, `vi.advanceTimersByTime()`
- Vitest globals (`describe`, `test`, `expect`) are enabled via `vite.config.js`
- Setup file: `src/setupTests.js` — imports `@testing-library/jest-dom` and polyfills `crypto.getRandomValues` for jsdom
- JSX test files use `.test.jsx` extension
- `src/testWordList.js` mocks `fetch` with the shipped word list

## Docker Deployment

Two-stage build: node:22-alpine builds the app, nginx:alpine serves `build/` with security headers (CSP, X-Frame-Options, X-Content-Type-Options, Referrer-Policy) defined in `nginx.conf`. The CSP allows only `'self'`, plus inline styles and `data:` images; fonts are self-hosted. Targeted at Unraid server deployment.
