# Chess.com vs Lichess: what makes one feel alive

Date: 2026-12-29. Asked for: "more lively", from an audit of the two.

**Method:** both mobile websites, used by hand at 375 × 812 without an account: chess.com's bot picker, a short bot game (one move, then resigned), its puzzle and lesson home; Lichess's home, computer setup, puzzle, puzzle themes, Learn and Storm. Not covered: either Android app, anything behind a login, a finished puzzle or a full game review. The chess.com app is covered from public sources in `02-recon.md`. Effects on ratings come from your own review study (`ux-ranking/UX-PRINCIPLES.md`).

## Verdict

**Lichess is better at getting out of the way. Chess.com is better at being good company.** The difference isn't polish in general; it's that chess.com always has *someone there*. Your app already had the cast for that (150 bots with their own lines) and showed it as small grey text.

## Side by side

| | Chess.com | Lichess | Taken from |
|---|---|---|---|
| Opponent | A big portrait with a white speech bubble. It introduces itself in the picker, greets you, and answers when you resign. Lines type out letter by letter | "Strength 1 to 8" | Chess.com |
| Main action | One tall green button per screen; everything else is dark grey | Several equal grey rows | Chess.com |
| Colour | Each section has its own coloured object: orange puzzle piece, blue cap | Near-monochrome, one blue and one green | Chess.com, toned down |
| Progress | Puzzles are steps on an illustrated path | A plain bar, "Progress: 0%" | Neither: your bars and streaks stay |
| Start | A pop-up explains each section before you can use it, on top of a cookie notice | A puzzle is on the board as the page opens | Lichess |
| Board | On a phone, the picker pushes it off the screen | First thing on every playing screen | Lichess |
| End of game | A pop-up over the board with New Game and a "Remove Ads" link | Not tested | Neither: yours stays under the board |
| Setup | Side and options beside Play | Side, strength and time on one card; Random is the default side | Lichess (done earlier today) |

## What changed

1. **Bots speak in a real speech bubble** that types itself out, and the avatar hops when it talks. On Home, your last opponent asks for the rematch in its own words.
2. **A game ends with a result:** "You won" in large type, your record against that bot, and the bot drooping or hopping about it.
3. **One colour per area, everywhere:** gold = daily, coral = puzzles, blue = learning, plum = playing, green = your own games. This reverses "no colour-coding every section" in `06-design-audit.md`: the colour is on four tiles and small icons, and the long list keeps its grey background.
4. **Level colours, easy to hard,** in the bot picker and the training sets.
5. **Button tiers:** main = solid accent, secondary (Rematch) = solid dark accent, minor = grey, destructive = red.
6. **Short motion only when something happens.** All of it is off when the phone asks for reduced motion.

7. **Every bot has a drawn face** (added after the first version), with its emoji kept as a badge. Moods follow the board only, never the evaluation.

## Left out on purpose

- **Pop-ups before a section, ads, streak nagging.** Interruptions cost 0.84★ and dark patterns 1.50★ in your study.
- **The illustrated puzzle path and scene backgrounds.** They're chess.com's identity, and they push the board and the list down.
- **An extra step before a bot game.** Chess.com has you pick, then press Play; here one tap still starts the game.
