import { describe, it, expect, beforeEach } from "vitest";
import {
  PRESETS,
  controlLabel,
  defaultClockPrefs,
  delayLeftMs,
  flagIfOut,
  fmtClock,
  freshClock,
  gamesClockPrefs,
  inProgress,
  isRunning,
  normalizeClockGame,
  normalizeClockPrefs,
  normalizeControl,
  pauseClock,
  pressClock,
  remainingMs,
  resetClock,
  sameControl,
  togglePause,
} from "../../src/clock.js";
import { chessStore, importGamesClock, validateBackup, STORAGE_KEY } from "../../src/storage.js";

const TOP = 0;
const BOTTOM = 1;
const T0 = 1_000_000;

// A clock where the bottom player has pressed, so the top player's time runs from T0.
function started(control) {
  return pressClock(freshClock(control, T0), BOTTOM, T0);
}

describe("time controls", () => {
  it("labels each kind of bonus", () => {
    expect(controlLabel({ minutes: 5, bonus: "none", bonusSec: 0 })).toBe("5+0");
    expect(controlLabel({ minutes: 3, bonus: "fischer", bonusSec: 2 })).toBe("3+2");
    expect(controlLabel({ minutes: 10, bonus: "bronstein", bonusSec: 5 })).toBe("10 B5");
    expect(controlLabel({ minutes: 10, bonus: "simple", bonusSec: 5 })).toBe("10 d5");
    expect(PRESETS.map(controlLabel)).toEqual(["1+0", "3+0", "3+2", "5+0", "5+3", "10+0", "15+10", "30+0"]);
  });

  it("clamps minutes and seconds, and drops a zero bonus", () => {
    expect(normalizeControl({ minutes: 999, bonus: "fischer", bonusSec: 500 })).toEqual({ minutes: 180, bonus: "fischer", bonusSec: 120 });
    expect(normalizeControl({ minutes: 0.2, bonus: "simple", bonusSec: 0 })).toEqual({ minutes: 1, bonus: "none", bonusSec: 0 });
    expect(normalizeControl({ minutes: "x", bonus: "weird", bonusSec: 4 })).toEqual({ minutes: 5, bonus: "none", bonusSec: 0 });
    expect(sameControl({ minutes: 5, bonus: "fischer", bonusSec: 3 }, PRESETS[4])).toBe(true);
    expect(sameControl(null, PRESETS[4])).toBe(false);
  });

  it("builds a fresh clock from a control", () => {
    const g = freshClock({ minutes: 10, bonus: "bronstein", bonusSec: 5 }, T0);
    expect(g).toMatchObject({
      minutesPerSide: 10,
      incrementSec: 0,
      delaySec: 5,
      delayMode: "bronstein",
      presetLabel: "10 B5",
      timeLeft: [600000, 600000],
      moves: [0, 0],
      started: false,
      activeSide: null,
      flagged: null,
    });
    expect(freshClock(PRESETS[2], T0)).toMatchObject({ incrementSec: 2, delaySec: 0, delayMode: "none" });
  });
});

describe("pressing the clock", () => {
  it("the first press starts the other side's time", () => {
    const g = started(PRESETS[3]);
    expect(g.started).toBe(true);
    expect(g.activeSide).toBe(TOP);
    expect(isRunning(g)).toBe(true);
    expect(remainingMs(g, T0 + 4000)).toEqual([300000 - 4000, 300000]);
  });

  it("only the side to move can press, and a press counts a move", () => {
    const g = started(PRESETS[3]);
    expect(pressClock(g, BOTTOM, T0 + 1000)).toBe(g);
    const h = pressClock(g, TOP, T0 + 7000);
    expect(h.activeSide).toBe(BOTTOM);
    expect(h.moves).toEqual([1, 0]);
    expect(h.timeLeft).toEqual([300000 - 7000, 300000]);
  });

  it("Fischer increment adds the bonus after every move", () => {
    const g = started({ minutes: 3, bonus: "fischer", bonusSec: 2 });
    const h = pressClock(g, TOP, T0 + 5000);
    expect(h.timeLeft[TOP]).toBe(180000 - 5000 + 2000);
    // a quick move gains time
    const k = pressClock(pressClock(h, BOTTOM, T0 + 6000), TOP, T0 + 6500);
    expect(k.timeLeft[TOP]).toBe(180000 - 5000 + 2000 - 500 + 2000);
  });

  it("Bronstein refunds the time used, up to the delay", () => {
    const g = started({ minutes: 10, bonus: "bronstein", bonusSec: 5 });
    // 3 s used: all of it comes back
    const quick = pressClock(g, TOP, T0 + 3000);
    expect(quick.timeLeft[TOP]).toBe(600000);
    // 8 s used: only the 5 s delay comes back
    const slow = pressClock(g, TOP, T0 + 8000);
    expect(slow.timeLeft[TOP]).toBe(600000 - 3000);
    // while thinking, the full time used shows
    expect(remainingMs(g, T0 + 8000)[TOP]).toBe(600000 - 8000);
  });

  it("simple delay waits before counting down, and shows what's left of it", () => {
    const g = started({ minutes: 10, bonus: "simple", bonusSec: 5 });
    expect(remainingMs(g, T0 + 3000)[TOP]).toBe(600000);
    expect(delayLeftMs(g, T0 + 3000)).toBe(2000);
    expect(remainingMs(g, T0 + 8000)[TOP]).toBe(600000 - 3000);
    expect(delayLeftMs(g, T0 + 8000)).toBe(0);
    expect(pressClock(g, TOP, T0 + 4000).timeLeft[TOP]).toBe(600000);
    expect(pressClock(g, TOP, T0 + 9000).timeLeft[TOP]).toBe(600000 - 4000);
    // no delay readout for other controls
    expect(delayLeftMs(started(PRESETS[3]), T0 + 1000)).toBe(0);
  });
});

describe("pause and reset", () => {
  it("pausing freezes the running side and resuming carries on from there", () => {
    const g = started(PRESETS[3]);
    const p = togglePause(g, T0 + 4000);
    expect(p.paused).toBe(true);
    expect(isRunning(p)).toBe(false);
    expect(remainingMs(p, T0 + 60000)[TOP]).toBe(300000 - 4000);
    expect(pressClock(p, TOP, T0 + 60000)).toBe(p); // no presses while paused
    const r = togglePause(p, T0 + 60000);
    expect(remainingMs(r, T0 + 61000)[TOP]).toBe(300000 - 5000);
    expect(pressClock(r, TOP, T0 + 61000).timeLeft[TOP]).toBe(300000 - 5000);
  });

  it("a pause keeps the simple delay already used", () => {
    const g = started({ minutes: 1, bonus: "simple", bonusSec: 5 });
    const p = togglePause(g, T0 + 3000);
    const r = togglePause(p, T0 + 50000);
    expect(delayLeftMs(r, T0 + 50000)).toBe(2000);
    expect(remainingMs(r, T0 + 54000)[TOP]).toBe(60000 - 2000);
  });

  it("can't pause a clock that hasn't started, and pauseClock leaves a paused one alone", () => {
    const fresh = freshClock(PRESETS[0], T0);
    expect(togglePause(fresh, T0)).toBe(fresh);
    const p = pauseClock(started(PRESETS[0]), T0 + 1000);
    expect(pauseClock(p, T0 + 2000)).toBe(p);
  });

  it("reset puts both sides back to the start of the control", () => {
    const g = pressClock(started(PRESETS[2]), TOP, T0 + 9000);
    const r = resetClock(g);
    expect(r).toMatchObject({ timeLeft: [180000, 180000], moves: [0, 0], started: false, activeSide: null, flagged: null });
    expect(r.presetLabel).toBe("3+2");
  });
});

describe("running out of time", () => {
  it("flags the side to move once their time is gone", () => {
    const g = started(PRESETS[0]); // 1+0
    expect(flagIfOut(g, T0 + 59999)).toBe(g);
    const f = flagIfOut(g, T0 + 60000);
    expect(f.flagged).toBe(TOP);
    expect(f.timeLeft[TOP]).toBe(0);
    expect(isRunning(f)).toBe(false);
    expect(inProgress(f)).toBe(false);
  });

  it("a press after the time is gone flags instead of adding the increment", () => {
    const g = started({ minutes: 1, bonus: "fischer", bonusSec: 10 });
    const f = pressClock(g, TOP, T0 + 61000);
    expect(f.flagged).toBe(TOP);
    expect(f.timeLeft[TOP]).toBe(0);
    expect(f.moves).toEqual([0, 0]);
  });

  it("simple delay holds the flag off for the length of the delay", () => {
    const g = started({ minutes: 1, bonus: "simple", bonusSec: 5 });
    expect(flagIfOut(g, T0 + 64000).flagged).toBe(null);
    expect(flagIfOut(g, T0 + 65000).flagged).toBe(TOP);
  });

  it("nothing moves after a flag", () => {
    const f = flagIfOut(started(PRESETS[0]), T0 + 70000);
    expect(pressClock(f, TOP, T0 + 71000)).toBe(f);
    expect(pressClock(f, BOTTOM, T0 + 71000)).toBe(f);
    expect(togglePause(f, T0 + 71000)).toBe(f);
    expect(remainingMs(f, T0 + 99000)).toEqual([0, 60000]);
  });
});

describe("the time display", () => {
  it("shows minutes, hours, and tenths below the threshold", () => {
    expect(fmtClock(300000)).toBe("5:00");
    expect(fmtClock(299001)).toBe("5:00");
    expect(fmtClock(3600000 * 2 + 61000)).toBe("2:01:01");
    expect(fmtClock(19950)).toBe("0:20.0");
    expect(fmtClock(9050)).toBe("0:09.1");
    expect(fmtClock(9050, 0)).toBe("0:10");
    expect(fmtClock(0)).toBe("0:00.0");
    expect(fmtClock(0, 0)).toBe("0:00");
  });
});

describe("stored clock data", () => {
  it("fills preferences, de-duplicates favourites and rejects a bad tenths value", () => {
    expect(normalizeClockPrefs(undefined)).toEqual(defaultClockPrefs());
    const p = normalizeClockPrefs({
      last: { minutes: 3, bonus: "fischer", bonusSec: 2 },
      favourites: [{ minutes: 5, bonus: "fischer", bonusSec: 3 }, { minutes: 5, bonus: "fischer", bonusSec: 3 }, "junk"],
      sound: false,
      tenthsSec: 7,
    });
    expect(p.favourites).toEqual([{ minutes: 5, bonus: "fischer", bonusSec: 3 }]);
    expect(p.sound).toBe(false);
    expect(p.vibrate).toBe(true);
    expect(p.tenthsSec).toBe(20);
  });

  it("drops a broken clock and repairs a damaged one", () => {
    expect(normalizeClockGame(null)).toBe(null);
    expect(normalizeClockGame({ timeLeft: [1, "x"], minutesPerSide: 5 })).toBe(null);
    const g = normalizeClockGame({ timeLeft: [1000, 2000], minutesPerSide: 5, delayMode: "fischer", activeSide: 7, moves: "x" });
    expect(g).toMatchObject({ delayMode: "none", activeSide: null, moves: [0, 0], flagged: null, presetLabel: "5+0" });
  });

  it("keeps the clock and its preferences in a backup", () => {
    const clock = started(PRESETS[4]);
    const r = validateBackup({ settings: {}, games: [], clock, clockPrefs: { favourites: [PRESETS[2]], sound: false } });
    expect(r.ok).toBe(true);
    expect(r.data.clock.presetLabel).toBe("5+3");
    expect(r.data.clock.activeSide).toBe(TOP);
    expect(r.data.clockPrefs.favourites).toEqual([PRESETS[2]]);
    expect(r.data.clockPrefs.sound).toBe(false);
  });
});

// ---- one-time import from the Games app ----

const GAMES_V2 = {
  version: 2,
  chess: { minutesPerSide: 5, timeLeft: [100, 200], started: true },
  chessPrefs: {
    last: { minutes: 10, bonus: "simple", bonusSec: 4 },
    lastCustom: { minutes: 10, bonus: "simple", bonusSec: 4 },
    favourites: [{ minutes: 3, bonus: "fischer", bonusSec: 2 }, { minutes: 25, bonus: "bronstein", bonusSec: 10 }],
    sound: true,
    vibrate: true,
  },
  settings: { sound: false, haptics: false, tenthsSec: 10, keepAwake: true },
  sudoku: null,
};

function fakeStorage(entries) {
  const map = new Map(Object.entries(entries));
  return { getItem: (k) => (map.has(k) ? map.get(k) : null) };
}

describe("importing clock preferences from the Games app", () => {
  beforeEach(() => localStorage.clear());

  it("reads chessPrefs, with sound, vibration and tenths from Games' settings", () => {
    expect(gamesClockPrefs(JSON.stringify(GAMES_V2))).toEqual({
      last: { minutes: 10, bonus: "simple", bonusSec: 4 },
      lastCustom: { minutes: 10, bonus: "simple", bonusSec: 4 },
      favourites: [
        { minutes: 3, bonus: "fischer", bonusSec: 2 },
        { minutes: 25, bonus: "bronstein", bonusSec: 10 },
      ],
      sound: false,
      vibrate: false,
      tenthsSec: 10,
    });
  });

  it("takes sound and vibration from chessPrefs in an old Games store without them in settings", () => {
    const v1 = { version: 1, chessPrefs: { last: null, favourites: [], sound: false, vibrate: true } };
    const p = gamesClockPrefs(JSON.stringify(v1));
    expect(p.sound).toBe(false);
    expect(p.vibrate).toBe(true);
    expect(p.tenthsSec).toBe(20);
  });

  it("ignores a missing, unreadable or unrelated Games store", () => {
    expect(gamesClockPrefs(null)).toBe(null);
    expect(gamesClockPrefs("{not json")).toBe(null);
    expect(gamesClockPrefs(JSON.stringify({ sudoku: null }))).toBe(null);
    expect(gamesClockPrefs(JSON.stringify([1, 2]))).toBe(null);
  });

  it("applies only while Chess has no clock preferences of its own", () => {
    const store = { settings: {}, clockPrefs: defaultClockPrefs() };
    const games = JSON.stringify(GAMES_V2);
    // first run: no Chess data yet
    expect(importGamesClock(store, fakeStorage({ "games-v1": games })).clockPrefs.favourites).toHaveLength(2);
    // Chess data from before the clock existed
    const old = JSON.stringify({ version: 1, settings: {}, games: [] });
    expect(importGamesClock(store, fakeStorage({ [STORAGE_KEY]: old, "games-v1": games })).clockPrefs.favourites).toHaveLength(2);
    // Chess already has its own: left alone
    const own = JSON.stringify({ version: 1, settings: {}, games: [], clockPrefs: defaultClockPrefs() });
    expect(importGamesClock(store, fakeStorage({ [STORAGE_KEY]: own, "games-v1": games }))).toBe(store);
    // no Games store (or the Android app): nothing to do
    expect(importGamesClock(store, fakeStorage({}))).toBe(store);
    expect(importGamesClock(store, null)).toBe(store);
  });

  it("happens once on load, skips the clock in progress, and never touches the Games store", () => {
    const games = JSON.stringify(GAMES_V2);
    localStorage.setItem("games-v1", games);
    const first = chessStore.load();
    expect(first.clockPrefs.favourites.map(controlLabel)).toEqual(["3+2", "25 B10"]);
    expect(first.clockPrefs.last).toEqual({ minutes: 10, bonus: "simple", bonusSec: 4 });
    expect(first.clock).toBe(null);
    expect(chessStore.save(first).ok).toBe(true);

    // later changes on either side don't re-import over the user's own choices
    const mine = { ...first, clockPrefs: { ...first.clockPrefs, favourites: [] } };
    chessStore.save(mine);
    localStorage.setItem("games-v1", JSON.stringify({ ...GAMES_V2, chessPrefs: { ...GAMES_V2.chessPrefs, favourites: [PRESETS[0]] } }));
    expect(chessStore.load().clockPrefs.favourites).toEqual([]);

    localStorage.setItem("games-v1", games);
    chessStore.load();
    expect(localStorage.getItem("games-v1")).toBe(games);
  });

  it("starts with the defaults when there is nothing to import", () => {
    const s = chessStore.load();
    expect(s.clock).toBe(null);
    expect(s.clockPrefs).toEqual(defaultClockPrefs());
  });
});
