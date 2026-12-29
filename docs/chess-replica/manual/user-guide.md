---
title: Chess User Guide
---

# About this guide

This is Part 1 of the chess app's manual: how to use it. It describes the app as it stands after the replica plan (items 1 to 16), on `main` as of 14 October 2026.

**This is a sample edition.** Every chapter opens with a short overview and how to get there, then covers **one feature in full**. The chapter's other features are listed at the end under **To come**. Once the format is settled, those get written the same way.

How to read it:

- **Bold text** is exactly what the app shows on screen: a button, a heading, a label.
- **Watch out** lists cover behaviour that is easy to miss or likely to surprise you. Some of these are probably bugs; the last chapter collects those.
- **Code** lines name the source files under `src/` that implement the feature. Start there when something misbehaves.
- The app runs in two places: in a browser as an installable web app (the **web** version, at `/Chess/` on GitHub Pages), and as an **Android** app (the APK). They are the same app; where they differ, the guide says so.

Everything runs on the device. There are no accounts and no server. Stockfish 16 NNUE plays and analyses locally, and your data lives in the app's own storage until you back it up (chapter 15).

# 1. Home

Home is the screen the app opens on. It shows what you were doing, what's waiting for you today, and a list of everything else. The **‹** back arrow on most screens returns here. From Home, the phone's back button leaves the app; it doesn't go back through the screens you had open, unless you left a bot game or a Pass & play game under way.

The app also remembers the last screen you had open, so reopening it can land you there instead of on Home.

## The Home screen (sample)

From top to bottom, Home has a title (**Chess.**), a large card, four tiles, and a list headed **Everything else**. Each area has its own colour throughout the app: gold for the daily puzzle and the clock, coral for puzzles, blue for learning, plum for playing, green for your own games. Buttons are coloured by importance: solid accent for the main one, dark accent for the second, grey for the rest, red for the ones that drop or delete something. On a wide screen (from 1000px) the large card and tiles sit on the left and **Everything else** on the right.

### The large card

Which card you see depends on your state. The app picks the first that applies:

1. **A game is in progress.** The card shows the live position on a small board.
   - Bot game: **Your move** or **Their move**, then **vs {bot name}**, with the bot's rating, your help level and the move number.
   - Pass & play game: **Pass & play**, then **White to move** or **Black to move**.
   - **Resume game** takes you back to it.
2. **No game in progress, but you've played a bot before.** A finished bot game counts as over as soon as you leave it. The card shows **Last game: won/lost/drawn** and **Play again vs {bot name}**, with that bot's rating, your record against it (wins-draws-losses), your help level, and a line from the bot asking for the game.
   - **Play again** starts a new game at once against the same bot, with the same colour as last time and your saved help level.
3. **First run.** **Welcome / Play your first game**, with the line "Pick a bot from 800 up; help is on until you turn it off." Tapping it opens the bot picker.

### The four tiles

| Tile | Big number | Line underneath | Opens |
|---|---|---|---|
| **Daily puzzle** | your streak in days | **New today · 5 hearts**, **N hearts left**, **Solved today ✓** or **Out of hearts today** | today's daily puzzle |
| **Due for review** | puzzles due today | **puzzles you missed** | the review queue |

When nothing is due, the second tile becomes **Rated puzzles** instead: your puzzle rating as the big number, **picked near your rating** underneath, and it opens rated puzzles.
| **Next lesson** | lessons done / total | the next lesson's title, or **all done** | that lesson |
| **Play bots** | your last opponent's avatar | **last: {name} · W-D-L**, or **choose an opponent** | the bot picker |

### Everything else

In order: **Puzzles · rating N**, **Pass & play**, **Clock** (chapter 16), **Lessons**, **Openings**, **Analysis**, **Game archive**, **Stats**, **Import games**, **Pro games**, **Custom position**, **Engine match**, **Settings & themes**.

While a chess clock is in progress, the **Clock** row shows its time control and whether it's running or paused, for example **Clock · 5+3 paused**.

The footer reads "Everything runs on this phone, Stockfish 16 NNUE included." The web version adds that the first visit downloads the 39 MB engine net once, and after that it works fully offline.

### Shortcuts

On the installed web app, long-pressing the icon offers three shortcuts: **Play a bot**, **Puzzles** and **Analysis board**. They open those screens directly. The Android app has no shortcuts.

### Banners and messages

A red banner at the top of every screen warns about storage. Only one shows at a time:

- **Storage full: changes are not being saved.** Saving has failed. Nothing you do is kept until you free space. Export and delete old games in the Archive.
- **Saved data was unreadable and has been reset.** The app couldn't read its data on startup and started fresh. The unreadable copy is kept in storage under `chess-v1.corrupt`.
- **Storage nearly full: about X of 5 MB used.** Your games and puzzles are over 85% of a 5 MB budget.

You may also see:

- **Update available**, with **Reload** (web only): a new version is ready.
- **Archive full: N old games were removed. Star games to keep them.** The archive holds 50 games (chapter 6).

### Watch out

- **Play again** on Home keeps your colour. **Rematch** at the end of a game swaps colours. Same bot, different behaviour.
- The 5 MB storage figure only counts games, puzzles and events you added in Pro games (chapter 10), not everything the app stores. The real limit is the browser's and can be hit before the banner says "nearly full".
- On the web, the chess app shares its storage with the other Life Architecture apps on the same site.

**Code:** `Home.jsx`, `App.jsx` (`StorageBanner`, shortcut `ACTIONS`), `public/manifest.json`.

#### To come

- Resuming a game after closing the app
- What "clean" and "assisted" mean on the cards

# 2. Play vs Bot

You play against one of 150 bots, all driven by the local Stockfish. There are two casts of 75, one speaking Romanian and one English, from 800 to 3200 in steps of 100, with three bots at each level. Each bot has a personality that shows in its chat and, at low levels, in how it plays.

Reach it from the **Play bots** tile, the Home card's **Play again** or **Resume game**, or the shortcut.

## Starting a bot game (sample)

Starting a game happens on the **Choose your opponent** screen.

The three settings (**Bots speak**, **You play**, **Help**) are pinned under the title, so they stay in view while you scroll through the bots. On a phone they're packed into two rows without their labels; the labels show on wider screens. The line describing the help level sits above the bot list and scrolls away.

### Step by step

1. **Bots speak:** choose **Română** or **English**. The default is Română. This switches which 75 bots you see and the language they chat in. The coach in a game speaks the bot's language too; Game Review and the puzzles are in English.
2. **You play:** choose **White**, **Black** or **Random**. Random is the default, decided when the game starts. From a set position (an analysis, a lesson, the editor), the default is the side to move.
3. **Help:** choose **On my own**, **Some help** or **Full help**. The default is whatever you used last, or **Some help** the first time. You can change it during the game.
4. **Pick a bot.** Bots are grouped by rating (800 to 3200), coloured from green (easiest) through blue, plum and coral to gold (hardest). Each shows its face, an emoji badge and its name (no two bots look the same), your record against it, and **✓ N clean** if you've beaten it without help. **Recent opponents** at the top lists the last three you played. The list opens scrolled to your last opponent's level.
5. **Tapping a bot starts the game immediately.** There's no confirm step.

### Strength

There's no separate strength slider; the bot's rating is its strength.

- **800 to 1300:** a short search plus deliberate mistakes, about 14% of moves at 800, falling to about 3% at 1300. Aggressive personalities prefer captures and checks.
- **1320 to 2999:** Stockfish's own rating limiter.
- **3000 and up:** full-strength Stockfish, 0.9 seconds a move.

### Help levels

| | Eval bar | Threat arrows | Blunder check | Best-move arrow | Coach |
|---|---|---|---|---|---|
| **On my own** | off | off | off | off | off |
| **Some help** | on | on | on | off | off |
| **Full help** | on | on | on | on | on |

- **Threat arrows:** on your turn, up to two red arrows show what the bot would do if it could move again. Only threats worth at least 10 points of win chance are drawn.
- **Blunder check:** if the move you're about to play drops your win chance by 15 points or more, it's held back. A strip says **Before you play {move}:** with a nudge such as "Is your knight on f6 safe?". Choose **Pick another move** or **Play it anyway**. Moves that give checkmate are never held.
- **Best-move arrow:** a green arrow on your turn shows the engine's move.
- **Coach:** comments after moves that matter (a grade such as **Mistake**, with **Take it back**), praises good finds, and sometimes prompts you before your move ("There's a forced mate here. Can you find it?"). Your opponent does the coaching: its face leans in, it says something in its own voice and language, and the explanation follows in the same language. While the coach is on it doesn't gloat about your blunders. With **Bot chat** muted you get the explanation only.

During the game, **Help** (or the level chip on your side of the board) opens **Help in this game**. There you can switch levels, set each aid separately (a mix shows as **Custom**), mute **Bot chat**, turn on **Auto-hide panels**, or **Resign**. The top bar reads **Serious game** on **On my own** and **Casual game** otherwise.

### Clean and assisted games

Every bot game is recorded as clean or assisted, and your record against each bot keeps both.

A game is **clean** only if it was played on **On my own** from start to finish with no hint, no takeback, and no replaying from an earlier move. The first reason a game becomes assisted sticks: switching back to **On my own** later doesn't make it clean again. The end-of-game card says which it was: **Counted as a clean game: no help, hints or takebacks.** or **Counted as assisted:** followed by the reason.

### Watch out

- **The 3000, 3100 and 3200 bots play at exactly the same strength.** All three use full Stockfish at 0.9 s a move.
- Starting a new game replaces the one in progress. The picker warns you when it's a bot game, but **not** when it's a Pass & play game, which is replaced just the same.
- Bot taglines show on the cards on a wide screen, but on a phone only as a hover tooltip, so there you never see them.
- **Hint** is available at every help level, including **On my own**. Using it makes the game assisted.
- With the blunder check holding a move, trying the same move again doesn't play it. You have to press **Play it anyway**.
- There's no draw offer. Draws come from the rules only.
- The on-screen **‹** leaves the game paused and resumable. The phone's own Back key asks **Resign this game?**.

**Code:** `PlayBot.jsx` (`BotPicker`, `BotGame`), `bot.js`, `botGame.js`, `helpLevels.js`, `records.js`, `personas.js`, `core/coach/live.js`, `core/threats.js`.

#### To come

- The game screen: plates, eval bar, move list, chat
  - Each plate shows the pieces that player has captured, small, in your piece set. On a phone the move list is a panel that fills the space down to the action bar and scrolls inside it.
  - **Auto-hide panels** (Help sheet, off by default, kept for every game): touching the board fades everything except the board and eval bar. Tap outside the board, move the mouse off it, or press a key to bring it all back; it fades again after 4 seconds, or as soon as you touch the board. The board never moves or resizes. The blunder check, the end of the game and browsing an earlier move always stay visible.
- Hint and Show move
- Takeback
- Browsing earlier moves and branching
- Premoves
  - While the bot is thinking (or the blunder check is running), move as usual to queue a move. Queue as many as you like: each piece is drawn where it will land, on tinted squares, and the next premove starts from there.
  - One plays per turn, about a tenth of a second after the bot's move. If one isn't legal by then, it and the rest are dropped.
  - You can premove a capture on a square that's still empty, past enemy pieces, or a recapture on your own piece when the bot could take it. A pawn premoved to the last rank asks what it becomes. If the bot answers while you're choosing, your choice still plays; if it takes the pawn, the choice closes.
  - To drop the queue, tap **✕ Cancel premoves** next to your name (it takes the help level's place while moves are queued), tap an empty square with nothing selected, or right-click the board. Taking back, or a blunder-check warning, also drops it. Premoves themselves skip the blunder check.
- What the bot says appears in a speech bubble under its name, typed out letter by letter.
- The bot's face reacts: it looks away while thinking, is startled by a check or when you take a piece, smirks when it does the same to you, and is sad or happy at the end. It only goes by what's on the board, never the engine's view, so it gives nothing away in a clean game.
- Game end: Review game, Rematch, New game
  - A result card says **You won**, **You lost** or **Draw**, how it ended, and your record against that bot.
  - Winning a game sets off a short confetti burst over the board (a soft glow instead if your device asks for reduced motion).
- Live AI banter

# 3. Pass & Play

Two people play on one device. There's no engine, hint or coach while you play; you can review the game afterwards.

Reach it from Home → **Pass & play**, which always opens the setup screen. To return to a game in progress, use **Resume game** on Home.

## A two-player game, start to finish (sample)

### Setup

The screen is titled **Pass & play**, **Two players, one phone**.

**Players:** a name box for White (♙) and one for Black (♟), up to 24 characters each. Left empty, they're just **White** and **Black**. They start filled in with the names from your last saved Pass & play game. **⇅ Swap colours** swaps the two names.

| Option | Choices | Default |
|---|---|---|
| **Flip board each move** | on / off | on |
| **Use clock** | on / off | off |
| **Minutes per side** (clock on) | 3, 5, 10, 15 | 10 |
| **Increment (s)** (clock on) | 0, 2, 5, 10 | 0 |

The options aren't remembered between games. Press **Start game**. Games always start from the normal position.

### Playing

- Tap or drag to move. A picker appears when a pawn promotes.
- A plate above and below the board shows each player's name, colour, material lead (**+2**) and the pieces they've captured. The side to move has its plate lit, with **to move**.
- With **Flip board each move** on, the side to move is always at the bottom. With it off, White stays at the bottom. **Flip** in the bar at the bottom turns the board round either way.
- The move list sits under the board. On a phone it fills the space down to the bar and scrolls.
- The screen stays awake during play.
- The bar at the bottom has **Undo** (takes back one move), **Flip** and **End**.

### The clock

- Each player's time is on the right of their plate. The running one is highlighted.
- The increment is added after each move.
- Under 10 seconds, the chip turns red and the phone sounds and vibrates once per turn.
- Reaching zero loses the game on time.

### Ending and saving

- The game ends by itself on checkmate, any rules draw, or time. There's no resign or draw-offer button.
- When it ends, the title shows the result and the bar is replaced by:
  - **Review game**: saves it to the archive and opens Game Review.
  - **Save & close**: saves it and goes back to Home.
  - **Rematch, colours swapped**: saves it and starts a new game with the names swapped, the same flip setting and the same clock.
  - **↩ Undo the last move**: reopens the game.
- Saved games keep the players' names, which Game Review shows.

### Watch out

- **A finished game is only saved by Review game, Save & close or Rematch.** Leaving with ‹ or the back button loses it.
- **End** (during play) asks **End this game?** and then discards the game.
- White's clock doesn't start until White's first move.
- The clock has no pause. It runs on real time, so it keeps going if you switch to Home or close the app.
- Running out of time always loses, even when the other side couldn't possibly checkmate.
- The move list can't be tapped to look at earlier positions during play.
- Pass & play games don't make puzzles, and the review grades both sides equally.

**Code:** `PassPlay.jsx` (`Setup`, `Game`).

#### To come

- Undo after the game ends, in detail
- Reviewing a Pass & play game

# 4. Game Review

Game Review runs Stockfish over every position of a finished game. It grades each move, works out each side's accuracy, explains the important moments in words, and lets you retry your mistakes. The first review of a game takes a little while; after that it's saved and opens instantly.

Ways in: **Review game** at the end of a game, tapping a game in the **Game archive**, **Import games**, **Pro games**, or an engine match's **Save & review**.

## The review flow (sample)

A review goes summary first, then move by move.

### 1. Analysis

The screen shows **Reviewing…**, a progress bar, and **Analyzing position X of Y…**. How long each position gets is set in Settings → **Game review** → **Time per position**: **Fast** (0.2 s), **Balanced** (0.4 s, the default) or **Deep** (1 s). Moves that look like a **Mistake** or worse get a second look at three times the time, which fills the last part of the bar.

### 2. The summary

The title is **Game review**, with the opening and result underneath.

- **Coach:** one paragraph on the game. For a game where you're one of the players, for example: "The turning point was 23. Nxe5: … It was one of N big errors." A clean game gets "A clean game: no mistakes or blunders, X% accuracy."
- **Accuracy cards** for White and Black: the percentage, one line per phase (**Opening 40%**, **Middlegame 72%**, **Endgame not reached**), and counts of each grade.
- **Key moments:** up to three chips for the biggest swings, each with how much win chance was lost, for example **-23%**.
- **Eval graph:** tap or drag on it to jump to that move. Dots mark mistakes, blunders and misses.
- **Start review** goes to the first key moment.

### 3. Move by move

For each move, a box shows **{move}: {grade}** in the grade's colour, a sentence from the coach ("This leaves your knight on f6 unprotected, and Bxf6 takes it for free."), and **Best was X**.

When your move wasn't the best:

- **Show best move** draws a green arrow.
- For an Inaccuracy, Mistake, Miss or Blunder, you also get **Retry** and **More…**. **More…** opens a sheet with **Show the reply** (the engine's punishing answer), **Play it out vs a bot**, and **Show the best line** when the coach has no specific reason to give.

Below that, up to five engine lines. Tap one to play it out on the board as a side line. Until they arrive, the stored line shows as **Engine's best line: … (eval)**.

Getting around: **‹ Key moment** and **Next key moment ›** jump between the important moves; **‹ Prev** and **Next ›** step one move; you can also tap any move in the list. **Summary** at the top returns to the summary.

Key moments are: the last book move, and every Inaccuracy, Mistake, Blunder, Miss, Great and Brilliant. When the game is yours (a bot game, or an import where your username matched), only your moves count.

### 4. Retry

**Retry** puts you back before the move with **Retry · find a better move than {move}**.

- A try succeeds if it's the engine's move, gives checkmate, or is within 0.30 pawns of the best of the engine's top three moves: **✓ {move}. That's the engine's move.** or **Just as good as the engine's move.**
- A wrong try shows **Not quite.** with the reason, and a red arrow for how the opponent would answer.
- **Hint** highlights the piece; pressing again shows the move. **Give up** shows it outright.

### The grades

"Drop" is how much the mover's chance of winning falls, in points out of 100. A move gets the first grade in this list that fits.

| Grade | When |
|---|---|
| **Book** 📖 | A known opening move in the first 20 half-moves that doesn't drop 5 or more. Book ends at the first move by either side that drops 10 or more. Never used for games from a custom position. |
| **Forced** □ | The only legal move. |
| **Brilliant** !! | The best move, clearly better than any other, and a real sacrifice the opponent can actually take. |
| **Great** ! | The best move, not a recapture, where the second-best move would have been 10 or more worse. |
| **Best** ★ | The engine's top move. |
| **Miss** ✗ | Your opponent just blundered and you let them off, dropping 10 or more. |
| **Excellent** | Drop under 2. |
| **Good** | Drop 2 to 5. |
| **Inaccuracy** ?! | Drop 5 to 10. |
| **Mistake** ? | Drop 10 to 20. |
| **Blunder** ?? | Drop 20 or more. |

**Accuracy** uses the same formula as lichess: each move scores from 100 down according to its drop, and a player's accuracy is the average over their moves (forced moves left out). The opening is the first 20 half-moves; after that a move counts as endgame once 12 or fewer pieces are left on the board, kings and pawns included.

In bot games and imported games, your Mistakes, Blunders and Misses also become puzzles for you (chapter 7).

### Watch out

- **Leaving the review while it's analysing cancels it.** Coming back starts from the beginning.
- **Switching to another tab or app doesn't stop the analysis.** It keeps going in the background, so you can leave a long review to finish. On Android the system can still pause the app (the review carries on when you come back) or close it (the unfinished review is lost and you start it again).
- **Play it out vs a bot** on a game that wasn't a bot game always gives you **Mimi, the 800 English bot**. The code meant to pick a middle-strength bot; this is a bug.
- A game played out from review counts toward that bot's record but has no help level, so its aids follow the old Settings option **Eval bar in casual games**.
- Side lines you play during a review aren't saved.
- When the grading rules change in an update, saved reviews are re-graded automatically on startup. Grades on old games can change.

**Code:** `ReviewScreen.jsx`, `review.js`, `reviewFlow.js`, `core/classify.js`, `core/coach/`.

#### To come

- Variations during a review
- Threats, Flip, Export PGN, Copy FEN
- Reviewing many games at once
- Importing: until there's something to act on, a line under each button says what's missing (**Type your Lichess username…**, **Paste a game above…**, **Tick the games you want to import.**).
- Play it out vs a bot, in detail

# 5. Analysis

A free board where you play moves for both sides while Stockfish grades each move and shows its best lines. You can paste in a position or game, branch into side lines, save your work, or start a bot game from any position.

Reach it from Home → **Analysis**, the **Analysis board** shortcut, **🔬 Analyse** in the Custom position editor, **🔬 Analysis** after a puzzle, or a saved analysis in the archive.

## Using the analysis board (sample)

### The screen

The title is **Analysis board**. Underneath is the opening name if your moves follow one, otherwise the engine's search depth (**engine depth N**), otherwise **Move either side freely**. **⇅ Flip** is at the top right. The first time on the web, a banner says **Loading engine (first time: ~39 MB)…**.

### Playing moves

- Tap a piece then a square, or drag. Both sides can be moved.
- Long-press and drag (or right-click on a computer) draws your own planning arrows; releasing on the same square draws a circle. The next tap clears them.
- Under the board: **↩ Undo**, **💾 Save**, **▶ Play from here** and **More…**. Until you've made a move, a line says **Make a move on the board to undo, save or export it.**
- **↩ Undo** removes the last move. **More… → Reset the board** clears everything back to the start, with an undo in the toast.

### What the engine shows

- **Eval bar:** always on here. It shows White's winning chance, labelled in pawns (**0.3**) or **M** / **-M** for a forced mate.
- **Engine lines:** up to five, each with an evaluation and up to 8 moves. The top line's first move is drawn as an arrow. Tap a line to play its first move.
- **Verdict on your move:** for example **e4: Mistake · best was Nf3 (0.8)**. **show me** shows the position before your move with the best move drawn.
- **Threats** (on by default; switch it in **More… → Show threats**): up to two red arrows for real threats.

Each position gets one search of 0.6 seconds, so the depth depends on how fast your phone is. The engine keeps running while the app is in the background or in another browser tab, though on Android the system can still pause or close the app.

### Side lines

Go back to an earlier move (tap it in the list) and play something different. The old continuation is kept as a chip, **⑂ move N: …**. Tap a chip to swap back. Up to 8 are kept.

### Loading a position or game

Tap **More… → Paste FEN/PGN**, paste, and tap **Load** (or **Cancel**). A position (FEN) or a whole game (PGN) both work; a game loads its main line.

### Saving and continuing

- **💾 Save** stores the analysis in the Game archive under **Analyses**, named after the opening. After that the button reads **💾 Update**. Up to 30 analyses are kept.
- **▶ Play from here** opens the bot picker from the current position. You play the side to move by default.
- **More… → ⤓ Export PGN** and **More… → Copy FEN** share the line.

### Watch out

- **An unsaved board is lost when you leave the screen.**
- **Side lines are never saved or exported.** Only the main line is.
- A move only gets a verdict if the engine had finished with the position before you moved. Move fast and you get none.
- Loading a pasted FEN or PGN replaces the board with no undo.
- After opening a saved analysis, pasting something new and pressing **Update** overwrites the saved one.
- Going over 30 saved analyses silently drops the oldest.

**Code:** `Analysis.jsx`, `engine.js`, `Board.jsx` (`EvalBar`), `core/classify.js`.

#### To come

- Keyboard navigation
- Threat arrows in detail
- Export PGN

# 6. Archive

Every finished game lands here, along with your saved analyses. From the archive you can filter, star, delete and export games, and open any game in Game Review.

Reach it from Home → **Game archive**.

## Tabs, filters and the 50-game limit (sample)

### Tabs and filters

The title is **Game archive**, with **N of 50 games** underneath (and how many are starred).

- **Tabs:** **All**, **Starred**, **Bots**, **Imported**, **Analyses**. **Imported** includes pasted games. Pass & play games and engine matches only appear under **All** (or **Starred**).
- **Result filter:** **Any result**, **Won**, **Drawn**, **Lost**, judged from your side.

Each game shows a small board of the final position, who played, a **Won** / **Drawn** / **Lost** chip, the date and length, and either its accuracy or **tap to review**. Tap it to open Game Review.

### Starring and deleting

- ☆ / ★ stars a game. **Starred games are never removed automatically.**
- ✕ deletes a game. The **Game deleted** message has an undo.

### The 50-game limit

The archive keeps 50 games. When a new game would make 51, the app removes one:

1. the oldest game you've already **reviewed** and not starred;
2. if there are none, the oldest unreviewed game that isn't starred.

It never removes starred games, the game you're looking at, the game in progress, or the newest game. You see **Archive full: N old games were removed. Star games to keep them.** At the limit, a banner explains the rule. Saved analyses have their own limit of 30 and don't count here.

### Exporting games

1. Tap **Select** (top right).
2. Tick games, or use **Select all** / **Select none**. These apply to whatever the current filter shows.
3. Tap **Export selected**, then **Copy**, **Share** or **Download** (web only).

### Watch out

- **Won / Drawn / Lost only works for games where the app knows which side was you.** Pass & play games, engine matches, pasted games, and imports where your username wasn't one of the players never match those filters.
- If 50 or more games are starred, the archive can grow past 50, since nothing can be removed.
- Stats only see games still in the archive, so pruned games drop out of your stats (chapter 13).
- The move count on a game counts half-moves; the import list counts full moves.

**Code:** `Archive.jsx`, `archive.js`, `storage.js` (`GAME_CAP`, `capGames`), `pgn.js`.

#### To come

- Importing games from Lichess or Chess.com
- Pasting a PGN
- Reviewing all unreviewed games
- The Analyses tab

# 7. Puzzles

Tactics training from 7,200 bundled lichess puzzles in six difficulty sets, plus puzzles made from your own mistakes. Everything works offline.

Reach the puzzle hub from Home → **Puzzles · rating N**, or the **Daily puzzle** and **Due for review** tiles. The hub shows **Your puzzle rating: N**, marked **(provisional)** for your first 10 rated puzzles.

## The daily puzzle (sample)

One puzzle a day, five hearts, and a streak. It doesn't change your puzzle rating.

### How the day's puzzle is chosen

The first time you open the daily puzzle on a given day, the app picks one near your rating and locks it in for that day. Puzzles that were already a daily are never repeated. The day changes at midnight on your phone.

### Solving it

The screen shows the date and the puzzle's rating, your five hearts, and **🔥 N days**. The board faces the side you're playing, and the prompt says, for example, **White to move. Find the best move.**

1. Play the move you think is best. The other side's replies play automatically, and the prompt says **Keep going, the line continues.**
2. **A wrong move** costs a heart and isn't played; you try again. A **Coach** strip says what your move would have allowed (a mate, a hanging piece, a fork, losing material) and gives a nudge such as "Look for a move that attacks two things at once." It never gives away the answer.
3. **💡 Hint (costs a heart)** highlights the piece to move. You can't use it on your last heart.
4. Solve it: **✓ Solved with N hearts left**, with a short confetti burst. Run out: **Out of hearts. The streak starts again tomorrow.** An arrow then shows the answer, and **Play it** steps through the solution.

Afterwards, **More puzzles** takes you to rated puzzles.

A calendar sits under the board, with **Best streak: N days**. Days solved on the day are filled in the app colour, failed days are red, and days solved late (see below) are outlined. Today has a ring; the day you're looking at has a gold outline.

### Earlier days

Tap any past day on the calendar to open its puzzle. Use **‹** to go back a month; there's no limit on how far.

- **A day you missed** opens as **Daily puzzle · late**, with five hearts. Its puzzle is picked the first time you open it, near your rating at that moment, and never one another daily already used. If you'd opened that day's puzzle on the day and left it unfinished, you carry on with it and the hearts you had left. Solving it shows **✓ Solved late with N hearts left** and outlines the day on the calendar.
- **A day you already finished**, on time or late, opens as **Daily puzzle · practice**. A line says how you did originally. You play it again with fresh hearts, **Try again** restarts it, and nothing is saved: the calendar keeps the original result.
- **Today's puzzle** goes back to today.

### The streak

Your streak is the number of days in a row you've solved the daily on the day. Today's unsolved puzzle doesn't break it until the day is over. A failed day or a skipped day resets it to zero. **Solving a missed day later doesn't count and doesn't repair the streak.**

### Watch out

- Only the puzzle's own solution is accepted, plus any move that gives checkmate. A different move that's just as good still counts as wrong.
- Leaving partway through keeps your hearts but restarts the puzzle from its first move. That goes for late days too.
- A late day's puzzle depends on your rating when you first open it, so it isn't the puzzle you'd have had on the day.
- Days solved late are in your backups, like everything else.

**Code:** `Daily.jsx`, `daily.js`, `core/coach/puzzle.js`, `PuzzleSets.jsx` (`useWrongMoveTip`).

#### To come

- Rated puzzles and your puzzle rating
- Training sets: Starter, Easy, Medium, Hard, Brutal, Expert
- Puzzle Rush
- Streak
- My blunders
- Due today (spaced review)
  - The **Due today** card only shows when at least one puzzle is due.
- The rating and theme filter

# 8. Openings and Drill

**Openings** is a browsable tree of 3,704 named opening lines, with their codes (ECO), how often they're played, and the engine's evaluation. **Drill** makes you play a line from memory against an opponent who sticks to the book.

Reach Openings from Home → **Openings**. Drill is started from inside Openings.

## The opening drill (sample)

### Choosing a line

1. In Openings, get to a named position by playing moves, tapping continuations, or searching (for example "Najdorf", "B90" or "London").
2. Once you've played at least two moves and the position has a name, **🎯 Drill this line** appears, with **as White** or **as Black** and how many times you've mastered it.
3. **The side you drill is the side at the bottom of the board.** To drill as Black, press **⇅ Flip** first.

### A drill run

The screen is titled **Drill: {opening}**.

- The opponent's moves play automatically after a short pause.
- Within your line, you must play the line's move: **Your move: play the book move.**
- After the line ends, the run goes on for up to 8 more half-moves of book play. The opponent varies its replies by how popular they are, so no two runs are quite the same. You must play the **most popular** reply: **Past the named line: play the most popular reply.**
- The run ends after those 8 moves, or when the book runs out.

### Mistakes

Any move other than the expected one is a miss, even another good book move ("X is book too, but this line continues differently."). The wrong move isn't played. After one miss the piece to move is highlighted; after two, an arrow shows the move. **Show move** jumps straight to the arrow and counts as a miss.

### Scoring

A run with no misses shows **Clean run: line mastered +1**. Otherwise you see **Line complete with N misses**. Every finished run counts toward your total runs. Progress is kept per line and per colour. At the end: **Drill again**, or **♟ Play from here** to play a bot from that position.

### Watch out

- The line you drill is exactly the moves on the board, including any you played past the named opening.
- **Restart** and switching colour mid-run don't count as runs.
- Leaving the drill resets Openings to the start position.

**Code:** `Drill.jsx`, `drillScore.js`, `Openings.jsx`, `openingdb.js`, `openings.js`.

#### To come

- Searching openings
- Walking the opening tree
- The opening card: evaluation, verdict, popularity
- Play from here

# 9. Lessons

72 interactive lessons on the app's normal board, in three categories: **Concepts** (30), **Openings** (29) and **Endgames** (13). Some moves play by themselves with commentary; at key points you have to find the move yourself.

Reach them from the **Next lesson** tile on Home (straight into your next lesson) or Home → **Lessons**.

## The lesson path (sample)

The path is the order the app suggests you take the lessons in.

### How the path is ordered

- All **Beginner** lessons (24), then **Intermediate** (36), then **Advanced** (12).
- Within each level, the categories take turns: a concept, then an endgame, then an opening, and round again.
- Within a category, topics come in a fixed order. Concepts start with tactics and mates; endgames start with basic mates; openings start with the Italian Game.

With the current lessons, the path begins: 1 "Pins: Absolute and Relative", 2 "King and queen mate", 3 "Italian Game: Main Ideas", 4 "Forks and Double Attacks". New lessons join the path in the right place automatically.

**See the whole path ›** on the Lessons screen shows it in full, grouped by level, with the next one marked **Next**.

### Which lesson is "next"

1. If you've started a lesson and not finished it, it's the earliest one of those on the path. "Started" means you moved past step 1 or solved at least one of its quizzes.
2. Otherwise, it's the first lesson on the path you haven't finished.
3. When everything is done, Lessons shows **Path complete** and the Home tile says **all done**.

### Inside a lesson

- A strip of numbered dots across the top; tap one to jump to that step. Quiz steps show **?**.
- **‹ Back** and **Next ›** move through the steps. On the last step, **Next ›** becomes **Finish lesson**.
- **Quizzes:** play the move on the board. A wrong move says "{move} isn't it, try again", and you can try as often as you like. A right move shows **✓** with an explanation.
- **Show me** draws the answer. The button then becomes **Continue anyway**.
- **♟ Play from here** starts a bot game from the lesson's position.

### When a lesson counts as done

**Every quiz in the lesson must be solved by you, without Show me.** If you press **Finish lesson** with quizzes left, a panel says how many, with **Go to quiz N** or **Leave for now**. Your progress so far is kept either way.

When it's done: a short confetti burst, **✓ Lesson complete**, the next lesson's title, and **Next lesson ›**.

### Watch out

- A quiz you used **Show me** on doesn't count, even if you then play the move. Go back and solve it yourself.
- **Next lesson ›** at the end of a lesson picks the next unfinished one *after this one* on the path. The Home tile instead favours any lesson you've started. The two can point at different lessons.
- The back arrow inside a lesson goes to that lesson's category, not to wherever you came from.
- Reopening a finished lesson starts at step 1. Replaying it never un-finishes it.

**Code:** `Lessons.jsx`, `lessonRunner.js` (`pathOrder`, `nextLesson`), `lessons/index.js`, `lessons/format.md`.

#### To come

- Browsing by category and level
- Lessons you've started
- What a lesson step can show
- Playing on from a lesson position

# 10. Pro games

A library of 87,068 master games from 983 events, from 1851 to 2026; a shelf of 36 famous games, each with its story; and live tournaments relayed from lichess.org.

Reach it from Home → **Pro games**.

## Browsing and opening games (sample)

### The library

The hub has six entries:

- **🌟 Famous games:** 36 games every player should see, from "The Immortal Game" (1851) to Gukesh vs Ding. Each opens with its story under the board.
- **📡 Live tournaments:** see "To come" below.
- **👑 World Championship:** 60 events, 2,980 games, 1886 to 2026. The 2026 match (Sindarov vs Gukesh) comes from the lichess.org broadcast; everything older is from pgnmentor.com.
- **🪜 Candidates & World Cups:** 64 events, 11,289 games, 1948 to 2024.
- **🏛️ Tournament archive:** 859 events, 72,799 games, grouped into series such as Hastings (74 editions), the USSR Championship (58) and Wijk aan Zee (57).
- **➕ Add an event:** see "To come" below.

Event lists run newest first. An event shows its games as **White – Black**, with round, opening code, year and result. Big events show the first 200 games, then **Show more (N left)** adds 400 at a time.

### Searching

Only the **Tournament archive** has a search box. It matches event names, so "Linares", "Zurich 1953" or "Tata" all work. It shows up to 60 results.

### Watching a game

Games open at the starting position. Step through with **‹ Prev** / **Next ›**, jump with **|‹** and **›|**, or press **▶** to auto-play at 1.2 seconds a move. **⇅** flips the board. You can also tap any move in the list.

**🔬 Review with engine** copies the game into your Game archive and opens Game Review on it.

### Offline use

- **Android:** the whole library is inside the app and works offline.
- **Web:** each event downloads the first time you open it, then works offline. Open **Pro games** once while online so the catalogue is saved. To save everything in one go (about 40 MB), use **⬇ Download everything for offline** on the hub.

### Watch out

- **There's no search by player.** Search only covers event names in the Tournament archive.
- Library games have no player ratings.
- **Review with engine** puts the game in your archive, where it counts toward the 50-game limit.

**Code:** `GamesDB.jsx`, `gamesdb.js`, `public/games/`.

#### To come

- Live tournaments
- Downloading the library for offline use (web)
- Adding your own event
  - **➕ Add an event** takes an event name, a shelf (**World Championship**, **Candidates & World Cups** or **Tournament archive**) and the games as PGN, pasted or loaded with **Load a .pgn file**. Up to 500 games per event; set-up positions and Chess960 games are skipped. The event shows on that shelf marked **yours**, is kept on this device and in backups, and has **Delete this event** at the bottom.

# 11. Custom position

Build any position by hand, then analyse it, play a bot from it, or start an engine match from it.

Reach it from Home → **Custom position**, or **✎ Build a position** in Engine match.

## Setting up a position (sample)

The editor opens with the last position you used from it, or the normal start position the first time. The header says **Ready** when the position is valid, or **N to fix**.

### Placing pieces

1. Pick a piece from the palette: a White row and a Black row, each with king, queen, rook, bishop, knight and pawn. The white pawn is selected to begin with.
2. Tap a square to put that piece there. Tapping a square that already has the same piece removes it.
3. Pick **⌫ Erase** and tap squares to clear them.

**Clear** empties the board. **Start position** sets up a normal game. **⇅ Flip** only turns the view.

### Side to move and castling

- **To move:** **White** or **Black**.
- **Castling:** four chips, **White O-O**, **White O-O-O**, **Black O-O**, **Black O-O-O**. A chip can only be switched while that king and rook are on their starting squares.

### FEN

The first box shows the position as a FEN; tap it to select it for copying. To load one, paste into **…or paste a FEN to load it** and press **Load pasted FEN**.

### When the position isn't valid

A card lists what to fix:

- **White needs a king.** / **White has more than one king.** (and the same for Black)
- **A pawn can't stand on {square}.** (pawns on the first or last rank)
- **The side not to move is in check, that position can't arise.**

### Using the position

Once it's valid, **Use this position** offers **🔬 Analyse**, **♟ Play a bot** and **⚔ Engine match**. Each one also saves the position so the editor reopens with it.

### Watch out

- **Leaving with the back arrow doesn't save the position.** Only the three **Use this position** buttons do.
- **Castling rights aren't removed when you move the king or rook away.** The chip stays on (greyed out) and stays in the FEN. Turn castling off before moving those pieces, or press **Clear**.
- Pasting a FEN drops its en passant square and move numbers.
- Piece counts aren't checked: nine pawns or eight queens are accepted.

**Code:** `PositionEditor.jsx` (`problems`).

#### To come

- Loading a position from Analysis

# 12. Engine match

Watch Stockfish play itself: one side using its neural-net evaluation, the other its older hand-written one, or any pairing you choose, each with its own thinking time. A "match" here is a single game.

Reach it from Home → **Engine match**, or **⚔ Engine match** in Custom position.

## Running a match (sample)

### Setting up

For each side, choose:

- **Evaluation:** **Neural net** or **Classical**.
- **Thinking time per move:** 0.1 s, 0.5 s, 1 s, 3 s or 10 s.

The defaults are White **Neural net, 1s** and Black **Classical, 1s**. Neither side is weakened.

Starting position:

- **Initial position** (the default). Two equal engines mostly draw from here.
- **✎ Build a position** goes to the Custom position editor.
- **🎲 Random sharp opening** picks a named gambit or a lopsided line, so the engines have to fight.

**Call it once a side is winning by 9 pawns** (on by default) ends the game when one side has been 9 pawns or more ahead for the last 8 half-moves.

### Running it

1. Press **▶ Start match**. If either side uses the neural net, the web version downloads it the first time.
2. **White (NNUE) is thinking…** shows who's on move. Each side's badge shows its own latest evaluation and depth, for example **+0.35 d18**.
3. **⏸ Pause** and **▶ Resume** stop and continue.

### How it ends

Checkmate, stalemate, a rules draw, adjudication (**adjudicated, White winning**), or after 200 moves (**stopped after 200 moves**). The result shows in a card and in the subtitle.

Afterwards: **📊 Save & review** saves the game to your archive (players named like "NNUE 1s" and "HCE 1s") and opens Game Review. **↺ Replay this position** starts over with the same setup.

### Watch out

- **Settings can only be changed before the first move.** Use **↺ Replay this position** to change them.
- **Leaving the screen discards the match.** Nothing is saved unless you press **Save & review**, and that only appears once the game has a result.
- Side settings go back to the defaults each time you open the screen.

**Code:** `EngineMatch.jsx`.

#### To come

- Random sharp openings in detail
- Reading the two evaluations

# 13. Stats

A read-only summary of how you're doing: results, an estimated rating, accuracy and blunder trends, how often the blunder check saved you, puzzles, and lessons.

Reach it from Home → **Stats**.

## What each stat means (sample)

### Which games count

Stats use **your games**: bot games, plus imports from Lichess or Chess.com where your username matched one of the players. Pasted games, Pass & play games, engine matches and Pro games don't count. Only games still in the archive count.

### Results

A coloured bar and **Won**, **Drawn**, **Lost** with percentages. Below it:

- **Clean (no help, hints or takebacks) W-D-L · with help W-D-L**, splitting your bot games (chapter 2).
- A count of all archived games by type, for example "12 vs bots · 3 imported · 1 pass & play".

### Performance rating

An estimate from your last 20 bot games: the average rating of the bots you played, plus 400 × (wins − losses) ÷ games. Clean and assisted games both count. The caption shows the sum, for example "Last 20 bot games: 11/20 against an average bot rating of 1450."

### Accuracy and blunders

- **Accuracy, last N reviewed games:** a line of your accuracy in your last 20 reviewed games, with the latest value. When the second half of those games averages more than 5 points better or worse than the first, it adds **trend improving** or **trend slipping**.
- **Blunders per game:** a bar for each of those games, counting only moves graded **Blunder**.

Games you never reviewed aren't in either chart.

### Blunder checks that saved you

How often the blunder check (chapter 2) stopped a bad move: **this week**, **played anyway**, and **all time**, plus a bar chart of the last 8 weeks. Weeks start on Monday.

### Puzzles and lessons

Your puzzle rating with its recent history, your **Rush best** and **Streak best**, and how many lessons you've completed.

### Watch out

- **Stats forget games the archive has removed.** Your record against each bot (on Home and in the picker) is kept separately and never shrinks, so the two sets of numbers can differ. Star games you want to keep counting.
- **played anyway** is this week's count, even though its label doesn't say so.
- Games from before the clean/assisted split have neither label, so clean plus assisted can add up to less than your total.
- The performance rating isn't capped and can swing a lot over 20 games.

**Code:** `Stats.jsx`, `records.js`, `checkStats.js`, `archive.js` (`outcomeOf`).

#### To come

- Empty state

# 14. Settings and appearance

The app's look, board and pieces, game options, review depth, the optional AI chat, backups, and version info.

Reach it from Home → **Settings & themes**. **App colour** and **Display font** are always at the top; everything else is in groups you tap to open. **Board and pieces** starts open.

## Changing the look (sample)

Every change applies straight away and is saved automatically. There's no Save button.

### App colour

Four choices: **Teal** (the default), **Plum**, **Copper** and **Brass**. It recolours buttons, highlights and tints across the app.

### Display font

Used for headings and big numbers; body text keeps the system font. Choose **Sora** (the default) or **System**, or add your own:

1. Tap **Add a font file**.
2. Pick a .woff2, .woff, .ttf or .otf file of 2 MB or less.
3. It's added, selected, and listed with a **Remove** link.

Removing the font you're using switches back to Sora.

### Board theme and piece style

- **Board theme:** 34 boards, plain or textured (wood, speckle, linen, marble). The default is **Walnut**.
- The chosen board and piece set are named next to each heading, for example **Board theme · Walnut**.
- **Piece style:** 14 hand-drawn sets from lichess: **Maestro** (the default), Merida, Classic (lichess), Fresca, Cardinal, Staunty, Tatiana, Gioco, California, Chessnut, Fantasy, Celtic, Papercut and Kosal. Their authors are credited under **Version and updates**.

### Board colours and coordinates

A small preview updates as you go.

| Setting | What it does |
|---|---|
| **Light squares**, **Dark squares** | Your own square colours, on top of the theme's texture. **Default** goes back to the theme's colours. |
| **Coordinate color** | Colour of the a–h and 1–8 labels. |
| **Coordinate font** | **Default**, **Serif**, **Mono** or **Narrow**. |

### Arrow colours

**Engine / best move** (green), **Your drawn plans** (orange) and **Opponent threats** (red). **Reset arrow colors** restores all three.

Until December 2026 the defaults were Lichess's own, **Brown (lichess)** and **Classic (lichess)**. If you were still on both, the app moved you to Walnut and Maestro once; any other choice was left alone, and you can pick Brown and Classic again. The 30 generated piece sets the app used to offer (Staunton, Outline, Pebble, Slim, Blade, Prism, Letter and Orbit) were replaced by the hand-drawn ones; if you used one, you were moved to Maestro.

The app itself is a warm dark brown-grey, and its main buttons have a raised edge that presses down when tapped.

### Watch out

- **Board and piece names only show as a hover tooltip**, so on a phone you pick by looks alone.
- **Your own square colours stay when you change theme.** Only the texture changes. Tap **Default** to go back to the theme's colours.
- **Added fonts aren't in backups.** They're kept separately on the device. Restoring a backup on another phone that doesn't have the font falls back to Sora.
- The coordinate colour picker shows a light grey even when you haven't set one; the real default comes from the theme.

**Code:** `Settings.jsx`, `appearance.js`, `fontStore.js`, `Board.jsx` (`BOARD_THEMES`), `pieces/`.

#### To come

- Game: Sounds, Sound when a bot talks, Haptics, Eval bar in casual games, Piece animation speed
  - With **Sounds** on, every board in the app plays a recorded wooden knock for a move, a heavier one for a capture, two for castling, a second, higher knock for a promotion, and a short ping on top for a check, including stepping through a game in Game Review and Pro games. Wins and solved puzzles play a chime and losses a low tone. **Haptics** gives a light buzz for each move, stronger for captures and checks. The sounds are CC0 recordings by Kenney.
  - **Sound when a bot talks** adds a short blip for each chat line. It's off by default, and shows only while **Sounds** is on.
- Game review: Time per position
- Live AI banter (optional)
- Version and updates
  - The APK shows its version, "Version 1.N", before the build id and date; N goes up with every APK build. The web version shows only the build id and date.

# 15. Backups

All your data lives in the app's own storage. On Android, uninstalling deletes it; on the web, clearing the site's data deletes it. A backup copies everything to a file or text that you can restore later.

Reach it from Home → **Settings & themes** → **Backup and restore**.

## Exporting and restoring a backup (sample)

**Last backup:** shows when you last saved one: **never**, **today**, **yesterday** or **N days ago**.

### Exporting

1. Tap **Export backup**. A card shows the backup's size and its full text.
2. Choose how to keep it:
   - **Save backup file** (Android only): writes `Documents/Chess/chess-backup-{date}-{time}.json`, reads it back to check it, and confirms with **✓ Saved and checked**. This folder survives uninstalling the app.
   - **Copy to clipboard.**
   - **Share**, where your phone supports it.
   - **Download file** (web only).

For a backup over about 100,000 characters, the card warns that the clipboard can cut it short on some phones, and suggests saving a file instead.

### What's in a backup

Everything: settings, your record against each bot, the game in progress, all archived games and reviews, saved analyses, your mistake puzzles, puzzle progress and rating, lesson and drill progress, the blunder-check log, the daily puzzle log, the custom position, the chess clock with its settings and favourites (chapter 16), and events you added in Pro games (chapter 10).

Left out on purpose: your AI key, your box address and token. Also not included: fonts you added, and the "last backup" date.

### Restoring

Tap **Import from file** and choose the file, or paste the text into the box and tap **Restore from pasted text**. Success says **Backup restored.**

Errors you might see:

- **That isn't valid JSON.**
- **That doesn't look like a backup of this app.**
- **This backup is incomplete: it stops after N characters, probably cut off when it was copied.** The pasted text was cut short. Use a file instead.

### Watch out

- **Restoring replaces everything and doesn't ask first.** Your current data is swapped for the backup's straight away; nothing is merged. Your AI key and box settings on this device are kept.
- The data you had just before restoring is kept in storage under `chess-v1.prerestore`, but there's no button to bring it back.
- A restore goes through the same rules as normal use: damaged games are skipped, the 50-game limit applies, and old reviews are re-graded.
- **Last backup** only updates when you actually save, copy, share or download. Opening the export card doesn't count.

**Code:** `BackupPanel.jsx` and `backup.js` in [LA-Shared](https://github.com/Lulushu12/LA-Shared) (`src/`), `backupFile.js`, `Settings.jsx` (`onRestore`).

#### To come

- Backup to your box (Android only, not yet running: the receiver, `ops/la-backup/` in the life-architecture repo, hasn't been set up on the box)
- Getting a backup back from the box

# 16. Clock

A chess clock for a game on a real board: two big buttons that fill the screen, one per player. It used to be part of the Games app and moved here when Games became Puzzles.

Reach it from Home → **Clock**. With no clock set up it opens the setup screen; otherwise it opens the clock as you left it.

## Setting up and running a clock (sample)

### Choosing a time control

The setup screen is titled **Clock**, **Choose a time control**.

- **Favourites** appear once you've saved one, each with a star. **Edit** turns them into remove buttons; removing one offers **Undo**. **Done** stops editing.
- **Presets:** **1+0**, **3+0**, **3+2**, **5+0**, **5+3**, **10+0**, **15+10**, **30+0**, and **Custom**.
- **Custom** opens a card with **Minutes per side** (1 to 180), **Bonus** and, unless the bonus is **None**, **Seconds** (1 to 120).

| Bonus | Shown as | What it does |
|---|---|---|
| **None** | 5+0 | No time added. |
| **Increment** | 5+3 | The seconds are added after every move. |
| **Bronstein** | 5 B3 | After each move you get back the time you used, up to the seconds set. Your time never goes up. |
| **Delay** | 5 d3 | Each turn, your time only starts counting down once the seconds have passed. The face shows **Delay N.N** meanwhile. |

Below the presets, **Save 5+3 as favourite** adds the selected control to Favourites; for one that's already there it reads **5+3 is a favourite**.

**Sound and display** holds the clock's own settings, saved as soon as you change them:

| Setting | Choices | Default |
|---|---|---|
| **Sounds** (tap clicks, low-time beeps, flag alarm) | on / off | on |
| **Vibration** | on / off | on |
| **Show tenths of a second below** | **Never**, **10s**, **20s**, **30s**, **60s** | 20s |

**Start 5+3** (named after the selected control) sets up the clock. The app remembers the last control you started, and your last custom one, and selects them next time. The first time, **5+0** is selected.

### Running the clock

- **Layout.** Held upright, one button is at the top and one at the bottom, with the top one's numbers upside down for the player across the table. On a phone or tablet lying on its side, the buttons sit side by side and each face turns towards its player. In a desktop browser window they sit side by side, upright.
- **Starting.** Nothing runs until the first tap. Tapping your button starts your opponent's time, so the player with Black taps first to start White's clock. Before that, each face reads **Tap to start top clock** or **Tap to start bottom clock**.
- **Moving.** After that only the player whose time is running can tap. A tap ends your move: your time stops, any bonus is added, and the other side's time starts. The running side is filled with the app colour. Each face counts **Moves N**. With a keyboard, Space presses the running side's button.
- **Low time.** Under 20 seconds the time turns amber, and the running side's time pulses. Under the **Show tenths** threshold it shows tenths of a second. Under 10 seconds the clock beeps once a second, if **Sounds** is on.
- **Flag.** At zero that side turns red and reads **Flag fell**; the other reads **Wins on time**. An alarm sounds and the phone gives a long vibration.

The strip between the two buttons shows the time control and has these buttons. The player at the top gets their own copy of **Pause**, turned to face them, with the move number (**#N**); it's hidden when the buttons sit side by side.

| Button | What it does |
|---|---|
| **Home** (house) | Back to Home. |
| **Reset** (circular arrow) | Puts both sides back to full time. Asks **Reset the clock?** first if the clock is in progress. |
| **Pause** / **Resume** | Stops and restarts the running side. A paused clock reads **Paused** on both faces. |
| **Time control and settings** (sliders) | Opens the setup screen. Starting from there replaces the clock. |

The screen stays awake while the clock runs.

### Watch out

- **Leaving pauses the clock first.** While it runs, **Home**, **Time control and settings** and the back button only pause it ("Clock paused. Tap again to leave." or "...Press back again to leave."). Tap again to go.
- **Switching to another app doesn't pause it.** The clock runs on real time and keeps counting while the app is in the background or closed, like a real clock.
- **Starting a new clock discards the one in progress.** The setup screen warns "Starting a new clock discards the one in progress." and **Start** asks **Start a new clock?** first.
- The clock's **Sounds** and **Vibration** are its own. The **Sounds** and **Haptics** settings in Settings don't affect it, and these don't affect games.
- No results are kept: there's no clock history or stats.
- Web only: the first time you open Chess after the clock arrived, your clock settings from the Games app (favourites, last and custom controls, sounds, vibration and the tenths setting) are copied over once. A clock in progress in the Games app is not. The Games app's own data is left untouched. The Android app can't see the Games app's data, so there it starts fresh.

**Code:** `Clock.jsx` (`ClockSetup`, `ClockFace`), `clock.js`, `storage.js` (`importGamesClock`).

#### To come

- Bronstein and delay worked through with examples
- The clock and Pass & play (Pass & play has its own, simpler clock; chapter 3)

# Known issues found while writing

Things this guide describes that look like bugs rather than design. None of them have been fixed.

| Chapter | Issue |
|---|---|
| 2 | The 3000, 3100 and 3200 bots play identically (full Stockfish, 0.9 s a move). Confirmed in `bot.js`. |
| 2 | The picker's "Starting a new game abandons the current one" warning doesn't show when the game in progress is a Pass & play game, though it still gets replaced. |
| 3 | The Pass & play clock keeps running when you leave the app. |
| 4 | **Play it out vs a bot** on a non-bot game always uses Mimi (800). `ReviewScreen.jsx` takes the middle of the bot list, which is where the English cast starts. Confirmed. |
| 11 | Castling rights stay set after the king or rook leaves its square. |
| 13 | The **played anyway** tile is this week only but isn't labelled that way. |
| 15 | The box backup's address check accepts `http://`, but the Android app probably blocks plain-HTTP traffic. Untested. |
