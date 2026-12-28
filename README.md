# Chess

Offline-first chess app on local Stockfish 16 NNUE (WASM): bot personas with
adjustable strength and banter, Game Review with move classification and
accuracy, analysis board, opening explorer, lessons, puzzles, pass & play.
Installable as a PWA and as an Android APK; all data stays on the device.

- **Web:** https://lulushu12.github.io/Chess/
- **Android:** [chess.apk](https://github.com/Lulushu12/Chess/releases/download/chess-latest/chess.apk), rebuilt on every push to `main`

Part of the Life Architecture app suite: it is built on
[LA-Shared](https://github.com/Lulushu12/LA-Shared) and shares its origin, so
its storage, with the other apps at `lulushu12.github.io`. It moved here from
`apps/chess` in [life-architecture](https://github.com/Lulushu12/life-architecture)
with its history.

## Development

```sh
npm install
npm run dev        # http://localhost:5173/Chess/
npm test           # unit tests (vitest)
npm run test:lessons
npx playwright test   # browser flows against the production build
python3 tools/brand-sweep/check.py . --config brand.json
npm run apk        # debug APK via Capacitor (needs the Android SDK)
```

`test/README.md` describes the test suites, `scripts/README.md` the
maintenance scripts, and `docs/chess-replica/` the design and plan documents.

## Deployment

- `deploy.yml` builds and publishes to the `gh-pages` branch on every push to
  `main`, after the tests pass.
- `android.yml` builds the APK and attaches it to the `chess-latest` Release.
  Without the `ANDROID_KEYSTORE_*` secrets it builds a debug APK.

## Credits

- Engine: Stockfish 16 NNUE, GPLv3 (`public/engine/LICENSE-GPL3.txt`)
- Pieces: 14 sets from lichess, authors and licences in `src/pieces/LICENSES.md`
- Sounds: Kenney, CC0 (`public/sounds/LICENSE-kenney-*.txt`)
- Openings: lichess-org/chess-openings
