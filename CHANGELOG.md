# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/).

## [2.6.0] - 2026-12-25

### Security
- **Much stronger passphrases.** The default is now a two-word joke plus three independent random words, at least 54 bits even for the likeliest phrase. The same measure for the old default was under 15 (about 21 on average), and one result in five was only two words. **Replace any passphrase made with v2.4.0 to v2.5.1 that protects something important**
- Updated the vulnerable dev packages, so `npm audit` is clean. None of them reached the built app

### Added
- **Click the box to generate, click again to copy**
- **Strength in bits** beside the length, with a warning under 50 bits. Replaces "Meets range", which went green for very weak phrases
- **471 new comedy words** across all 11 categories. The word list the random words come from grew by 401

### Changed
- Default length is 32 to 48 characters, up from 16 to 32, to fit the extra words. The sliders start at 12 instead of 8
- Moving one slider past the other now pushes it along. Before, the move was ignored
- The word list loads with the page, so the first click is instant
- **Dependency updates**: `react`/`react-dom` 19.3.1, `vite` 8.4.4, `vitest` 5.1.2, `jsdom` 31.3.0, `eslint` 10.17.0, `@peculiar/webcrypto` 2.0.0 (via Dependabot)

### Fixed
- **Copy over plain http.** v2.5.1 removed the fallback it needed, and the button said "Copied!" without copying. The button now only says so when the copy worked, and an error shows when it did not
- "Copied!" no longer carries over to a new passphrase
- Setting min equal to max with Number or Special on no longer fails every time
- Every slider position now works, including minimums of 61 to 64
- The passphrase no longer flashes for one frame before the word-by-word reveal
- The Generate button keeps keyboard focus while loading

## [2.5.1] - 2026-06-20

### Added
- **SVG favicon** — self-contained vector favicon matching the dark theme, replacing `favicon.ico`/`logo192.png`

### Changed
- **Dependency updates** — `react`/`react-dom` 19.2.5 → 19.2.6, `vite` 8.0.10 → 8.0.16, `vitest` 4.1.5 → 4.1.7, `@vitejs/plugin-react` 6.0.1 → 6.0.2 (all via Dependabot)
- **CI actions bumped to v5** — `actions/checkout` and `actions/setup-node` v4 → v5 (Node 24 runtime, clears the Node 20 deprecation warnings)
- **Clipboard copy** — uses the Clipboard API directly; dropped the legacy `document.execCommand('copy')` fallback
- **App.jsx handlers memoized** — `useCallback`/`useMemo` with functional `setState` updates

### Fixed
- **Min/max slider stale closure** — slider handlers now read the latest bound via functional `setState`, preventing a stale comparison
- **Misplaced import in `humorEngine.js`** — `secureRandomInt` import hoisted to the top of the module
- **Toggle "on" state** — renders a checkmark in the switch thumb when enabled

## [2.5.0] - 2026-05-14

### Fixed
- **nginx security headers on static assets** — `add_header` in the static assets `location` block was silently stripping CSP, X-Frame-Options, X-Content-Type-Options, and Referrer-Policy from JS/CSS/font responses
- **Requirements length overflow** — enabling Number and/or Special char toggles no longer pushes the passphrase past the max length constraint
- **Error notification styling** — error banners now display with a red left border, visually distinct from amber warnings

### Added
- **ESLint** — flat config with React Hooks plugin, `npm run lint` script, zero warnings
- **Self-hosted fonts** — Inter and JetBrains Mono served from `public/fonts/` instead of Google Fonts CDN (eliminates IP leak to Google)
- **Skip-to-content link** — hidden link for keyboard/screen-reader users
- **Tests** — 15 new tests for `humorEngine.js`, `RequirementsToggles`, and `ErrorBoundary` (68 → 83 total)
- **GitHub Actions CI** — lint, test, and build on push/PR to main
- **Dependabot** — weekly npm dependency update checks
- **Shared `crypto.js` module** — `secureRandomInt` extracted from duplicated implementations in `wordListUtils.js` and `humorEngine.js`

### Changed
- **Dockerfile** — uses `npm ci` instead of `npm install` for reproducible builds
- **CSP tightened** — removed `fonts.googleapis.com` and `fonts.gstatic.com` allowances (no longer needed)
- **Removed unnecessary React imports** — React 19 auto-JSX transform doesn't require them
- **README.md rewritten** — updated from MUI/CRA-era docs to reflect current stack (Vite, custom CSS, humor engine, requirements toggles, Node 22)
- **Structure YAML updated** — all file extensions, component listings, and descriptions now accurate

### Removed
- `project-plan.md` — archived to `docs/archive/` (stale v1.0 planning document)

## [2.4.0] - 2026-05-14

### Added
- **Humor engine** — passphrases now use incongruity-based word pairing for memorable, funny combinations. 600+ words tagged across 11 categories (animals, foods, grand adjectives, silly adjectives, body parts, dramatic actions, mundane actions, mundane objects, fancy objects, nature, sounds) with 29 templates that cross categories for maximum absurdity
- **34 bonus words** added to the wordlist — comedy staples missing from the EFF list (noodle, turnip, llama, kazoo, spatula, hedgehog, etc.)

### Changed
- Passphrase generation now defaults to humor-aware word selection, falling back to fully random if length constraints can't be met with tagged words

## [2.3.0] - 2026-05-05

### Changed
- **Bumped Docker base image** from `node:18-alpine` to `node:22-alpine` — Vite 8 requires Node 20.19+ and was failing the build
- **React 18 → 19** (`react`, `react-dom` to ^19.2.5) — no app code changes needed
- **Vite 8.0.0 → 8.0.10**
- **Vitest 4.1.0 → 4.1.5**
- **jsdom 29.0.0 → 29.1.1**
- **@peculiar/webcrypto 1.5.0 → 1.7.1**

### Security
- Resolved moderate-severity `yaml` advisory (GHSA-48c2-rrv3-qjmp) via `npm audit fix`

## [2.2.0] - 2026-05-05

### Added
- **Character requirement toggles** — Capital letter, Number, and Special char options for sites that demand them. The passphrase words stay readable; extras are appended at the start (capital) or end (digit, symbol)

### Changed
- Rewrote `CLAUDE.md` for clarity — condensed architecture overview, added design tokens, removed structure index

### Fixed
- `.gitignore` — split malformed `*.swo.superpowers/` line and added `.superpowers/` for local tooling

## [2.1.0] - 2026-03-18

### Changed
- **Migrated from Create React App to Vite** — faster dev server, faster builds, modern toolchain
- **Migrated from Jest to Vitest** — same test API, runs on Vite infrastructure
- Renamed `.js` → `.jsx` for all files containing JSX
- Entry point renamed from `src/index.js` to `src/main.jsx`
- `index.html` moved from `public/` to project root (Vite convention)

### Security
- **Resolved all 26 npm vulnerabilities** — all were in `react-scripts` transitive dependencies (jest 27, jsdom, webpack-dev-server, postcss, svgo, serialize-javascript, underscore)

### Removed
- `react-scripts` dependency and all CRA tooling

## [2.0.1] - 2026-03-17

### Changed
- Widened app container from 480px to 560px so three-word passphrases (~20 chars) display on one line

## [2.0.0] - 2026-03-17

### Changed
- **Full visual redesign** — "The Terminal" dark theme with electric cyan accent, replacing the default Material UI light theme
- **Dropped Material UI** — replaced with custom CSS design system and 5 new React components (CopyButton, RangeSlider, GenerateButton, NotificationBanner, PassphraseDisplay)
- **Typography** — switched from Roboto to Inter (UI) and JetBrains Mono (passphrase display)
- **Passphrase display** — hero panel with per-word staggered reveal animation, monospace font at 2rem
- **Copy button** — accent-colored pill with "Copy" / "Copied!" states and scale pulse animation
- **Generate button** — full-width accent button with CSS shimmer animation during loading
- **Notifications** — inline banner replacing MUI Snackbar, with auto-dismiss for warnings
- **Sliders** — custom-styled range inputs with accent fill track

### Added
- `prefers-reduced-motion` support — disables all animations for users who prefer reduced motion
- WCAG AA contrast compliance on all text (verified ratios in spec)
- `aria-live="polite"` on passphrase display for screen reader announcements
- Visible focus rings on all interactive elements

### Removed
- `@mui/material`, `@mui/icons-material`, `@emotion/react`, `@emotion/styled` dependencies
- `LinearProgress` bar (replaced by status text)

## [1.0.0] - 2026-03-16

### Added
- Initial release — passphrase generator with EFF diceware wordlist, Material UI interface
