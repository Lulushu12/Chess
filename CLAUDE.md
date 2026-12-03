# Notes for Claude

## Chess: keep the manual current

The chess app has a manual in `docs/chess-replica/manual/`.
`user-guide.md` is the source; `user-guide.html` is generated from it and
must never be edited by hand.

Any change to the app that a user would notice (a new or removed screen,
button, setting, label, limit or default, or a change in how a feature
behaves) updates `user-guide.md` in the same commit. If the change touches a
chapter that is still marked "to come", add a line under that chapter's
headings instead of writing the whole chapter. Then regenerate the HTML with
`docs/chess-replica/manual/build.sh` (needs pandoc) and republish it to the
same artifact, https://claude.ai/artifact/6MmqseJwsbt4PwDudr1Zy1, by passing
that URL. Say in the commit message which chapters changed.

The guide ends with a "Known issues" table. When a fix lands for one of
them, remove its row and correct the chapter's "Watch out" list.

Pure refactors, tests and build changes don't need a manual update.

## The app

Offline chess on local Stockfish 16 NNUE (WASM): bots, Game Review, analysis,
openings and drill, lessons, puzzles, pass & play, a chess clock, backups.
Web at `/Chess/` (GitHub Pages from `gh-pages`), APK on the `chess-latest`
Release. Data lives in localStorage under `chess-v1` (backups export the
whole store). The Clock imports the user's clock favourites once, on the
web, from Puzzles' `games-v1.chessPrefs`; Puzzles keeps those keys for it.

## Checks before pushing

- `npm test`. The box-backup round trip runs against the real receiver in
  life-architecture (`ops/la-backup/server.py`): point `LA_BACKUP_SERVER` at
  a checkout of it, or the round trip is skipped locally. CI checks that
  folder out from LA's `main` and fails if it's missing.
- `npm run test:lessons`
- `python3 tools/brand-sweep/check.py . --config brand.json` (then delete
  `tools/brand-sweep/__pycache__`)
- `CI=1 npx playwright test` (production build, real Stockfish; see the
  Playwright note below)
- Desktop layout changes: screenshot the board screens at desktop sizes
  (e.g. 1440x900) as well as a phone.

## Part of a suite

This app is one of several personal apps that used to live together in
`Lulushu12/life-architecture` (LA) and now each have their own repo:
Chess, Ortho, Whist, Puzzles and Food, plus LA itself (Life Architecture,
Breathe, Focus). They share:

- **LA-Shared** (`Lulushu12/LA-Shared`): UI, store, backup panel, event
  ledger and the service-worker Vite plugin, installed from a git tag
  (`"@lulushu12/la-shared": "github:Lulushu12/LA-Shared#vX.Y.Z"` in
  `package.json`) and aliased as `@shared`. Change shared code in LA-Shared,
  tag a new version there, then bump the tag here; don't copy shared code in.
- **One origin**, `lulushu12.github.io`, so localStorage and CacheStorage are
  shared by every app. Never clear caches by a name prefix you don't own, and
  never assume a storage key is private to this app.
- **Cross-repo changes** (LA-Shared bumps, signing keys, moving apps) are
  coordinated from one place rather than from each app's thread. If a task
  needs another repo, say so instead of reaching into it.

## Working here (Claude Code cloud sessions)

- The network proxy blocks `*.github.io`, so the live site can't be loaded
  from here. Check a deploy with
  `gh api "repos/Lulushu12/<repo>/deployments?environment=github-pages&per_page=1"`
  and its `/statuses`.
- These are refused from here and need the user: creating tags, deleting
  branches, changing repo settings (Pages, visibility, default branch),
  reading or setting Actions secrets, the Pages API.
- Chromium is pre-installed at `/opt/pw-browsers/chromium`. If the pinned
  `@playwright/test` can't find its browser, copy `playwright.config.js` to a
  temporary config outside the repo with
  `launchOptions: { executablePath: "/opt/pw-browsers/chromium" }`. Never run
  `playwright install`. Plain `require('playwright')` scripts work as is.
- `vite build --mode android` overwrites `dist/` without a service worker;
  rebuild for the web before serving `dist/` to test offline behaviour.

## Android

Capacitor wraps the same web build. `android.yml` builds the APK on every
push to `main` and attaches it to the `<app>-latest` Release (a fixed URL).
The version comes from the workflow run number. Builds are signed with the
suite's one release key when the four `ANDROID_KEYSTORE_*` repository
secrets are set, otherwise with a throwaway debug key (and then an update
can't install over the previous APK: the user has to back up, uninstall,
reinstall and restore).
