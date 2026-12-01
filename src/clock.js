// Chess clock: two countdowns for a game over a real board. Ported from the
// Games app's clock (life-architecture apps/games/src/chessClock.js), which
// moved here when Games became Puzzles.
//
// A clock in the store (`clock`):
//   minutesPerSide, incrementSec, delaySec, delayMode ("none" | "bronstein" |
//   "simple"), presetLabel, timeLeft [top, bottom] in ms at the start of the
//   running turn, turnStartedAt, turnBase (ms of the turn spent before a
//   pause), moves [top, bottom], started, paused, activeSide (0 top, 1 bottom),
//   flagged (the side whose time ran out), createdAt, updatedAt.
// Remaining time is always worked out from timestamps, so a clock left
// running keeps counting while the app is closed, like a real one.
//
// Preferences (`clockPrefs`): last control, lastCustom control, favourites
// [control], sound, vibrate, tenthsSec. A control is
// { minutes, bonus: "none" | "fischer" | "bronstein" | "simple", bonusSec }.

export const DELAY_MODES = ["none", "fischer", "bronstein", "simple"];

export const BONUS_LABELS = {
  none: "None",
  fischer: "Increment",
  bronstein: "Bronstein",
  simple: "Delay",
};

export const PRESETS = [
  { minutes: 1, bonus: "none", bonusSec: 0 },
  { minutes: 3, bonus: "none", bonusSec: 0 },
  { minutes: 3, bonus: "fischer", bonusSec: 2 },
  { minutes: 5, bonus: "none", bonusSec: 0 },
  { minutes: 5, bonus: "fischer", bonusSec: 3 },
  { minutes: 10, bonus: "none", bonusSec: 0 },
  { minutes: 15, bonus: "fischer", bonusSec: 10 },
  { minutes: 30, bonus: "none", bonusSec: 0 },
];

export const LOW_TIME_MS = 20000; // the face turns amber below this
export const BEEP_TIME_MS = 10000; // a beep each second below this
export const TENTHS_OPTIONS = [0, 10, 20, 30, 60]; // seconds; 0 = never show tenths

const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

export function normalizeControl(c) {
  const minutes = Math.min(180, Math.max(1, Math.round(Number(c?.minutes) || 5)));
  const bonus = DELAY_MODES.includes(c?.bonus) ? c.bonus : "none";
  const bonusSec = bonus === "none" ? 0 : Math.min(120, Math.max(0, Math.round(Number(c?.bonusSec) || 0)));
  return { minutes, bonus: bonusSec === 0 ? "none" : bonus, bonusSec };
}

export function controlLabel(c) {
  const { minutes, bonus, bonusSec } = normalizeControl(c);
  if (bonus === "fischer") return `${minutes}+${bonusSec}`;
  if (bonus === "bronstein") return `${minutes} B${bonusSec}`;
  if (bonus === "simple") return `${minutes} d${bonusSec}`;
  return `${minutes}+0`;
}

export function sameControl(a, b) {
  return !!a && !!b && controlLabel(a) === controlLabel(b);
}

export function freshClock(control, now = Date.now()) {
  const c = normalizeControl(control);
  const ms = c.minutes * 60000;
  const delayed = c.bonus === "bronstein" || c.bonus === "simple";
  return {
    minutesPerSide: c.minutes,
    incrementSec: c.bonus === "fischer" ? c.bonusSec : 0,
    delaySec: delayed ? c.bonusSec : 0,
    delayMode: delayed ? c.bonus : "none",
    presetLabel: controlLabel(c),
    timeLeft: [ms, ms],
    moves: [0, 0],
    started: false,
    paused: false,
    activeSide: null,
    turnStartedAt: null,
    turnBase: 0,
    flagged: null,
    createdAt: now,
    updatedAt: now,
  };
}

export const other = (side) => (side === 0 ? 1 : 0);

export function isRunning(g) {
  return !!g && g.started && !g.paused && g.flagged == null && g.activeSide != null && g.turnStartedAt != null;
}

/** Whether a clock has been started and nobody has flagged yet (running or paused). */
export function inProgress(g) {
  return !!g && g.started && g.flagged == null;
}

// Time taken off the clock for `elapsed` ms of thinking: simple delay waits
// out the delay before counting down.
function charged(g, elapsed) {
  if (g.delayMode === "simple") return Math.max(0, elapsed - (g.delaySec || 0) * 1000);
  return elapsed;
}

export function turnElapsed(g, now) {
  return (g.turnBase || 0) + (isRunning(g) ? Math.max(0, now - g.turnStartedAt) : 0);
}

/** [top, bottom] ms left at `now`. */
export function remainingMs(g, now) {
  const tl = [...g.timeLeft];
  if (g.started && g.flagged == null && g.activeSide != null) {
    tl[g.activeSide] = Math.max(0, tl[g.activeSide] - charged(g, turnElapsed(g, now)));
  }
  return tl;
}

/** What is left of the simple delay in the running turn, in ms. */
export function delayLeftMs(g, now) {
  if (g.delayMode !== "simple" || !g.started || g.flagged != null || g.activeSide == null) return 0;
  return Math.max(0, (g.delaySec || 0) * 1000 - turnElapsed(g, now));
}

/**
 * A press of `side`'s button. The first press starts the other side's clock;
 * after that only the side to move can press, which ends their turn and adds
 * the increment (Fischer) or refunds the time used up to the delay (Bronstein).
 */
export function pressClock(g, side, now) {
  if (g.flagged != null || g.paused) return g;
  if (!g.started) {
    return { ...g, started: true, activeSide: other(side), turnStartedAt: now, turnBase: 0 };
  }
  if (g.activeSide !== side) return g;
  const elapsed = turnElapsed(g, now);
  const left = g.timeLeft[side] - charged(g, elapsed);
  const timeLeft = [...g.timeLeft];
  if (left <= 0) {
    timeLeft[side] = 0;
    return { ...g, timeLeft, flagged: side, turnStartedAt: null, turnBase: 0 };
  }
  const bonus =
    (g.incrementSec || 0) * 1000 + (g.delayMode === "bronstein" ? Math.min(elapsed, (g.delaySec || 0) * 1000) : 0);
  timeLeft[side] = left + bonus;
  const moves = [...(g.moves || [0, 0])];
  moves[side] += 1;
  return { ...g, timeLeft, moves, activeSide: other(side), turnStartedAt: now, turnBase: 0 };
}

/** Flags the side to move when their time is gone; otherwise returns `g` unchanged. */
export function flagIfOut(g, now) {
  if (!isRunning(g)) return g;
  if (remainingMs(g, now)[g.activeSide] > 0) return g;
  const timeLeft = [...g.timeLeft];
  timeLeft[g.activeSide] = 0;
  return { ...g, timeLeft, flagged: g.activeSide, turnStartedAt: null, turnBase: 0 };
}

export function togglePause(g, now) {
  if (g.flagged != null || !g.started) return g;
  if (g.paused) return { ...g, paused: false, turnStartedAt: now };
  return { ...g, paused: true, turnBase: turnElapsed(g, now), turnStartedAt: null };
}

export function pauseClock(g, now) {
  return isRunning(g) ? togglePause(g, now) : g;
}

export function resetClock(g) {
  const ms = g.minutesPerSide * 60000;
  return {
    ...g,
    timeLeft: [ms, ms],
    moves: [0, 0],
    started: false,
    paused: false,
    activeSide: null,
    turnStartedAt: null,
    turnBase: 0,
    flagged: null,
  };
}

/** m:ss (h:mm:ss from an hour), or 0:ss.t below `tenthsMs`. */
export function fmtClock(ms, tenthsMs = LOW_TIME_MS) {
  if (ms <= 0) return tenthsMs > 0 ? "0:00.0" : "0:00";
  if (ms < tenthsMs) {
    const tenths = Math.ceil(ms / 100);
    const s = Math.floor(tenths / 10);
    return `0:${String(s).padStart(2, "0")}.${tenths % 10}`;
  }
  const total = Math.ceil(ms / 1000);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = String(total % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${s}` : `${m}:${s}`;
}

// ---- stored shapes ----

export function defaultClockPrefs() {
  return {
    last: null,
    lastCustom: { minutes: 5, bonus: "fischer", bonusSec: 3 },
    favourites: [],
    sound: true,
    vibrate: true,
    tenthsSec: 20,
  };
}

export function normalizeClockPrefs(p) {
  const d = defaultClockPrefs();
  if (!isObj(p)) return d;
  const favourites = [];
  for (const f of Array.isArray(p.favourites) ? p.favourites : []) {
    if (!isObj(f)) continue;
    const c = normalizeControl(f);
    if (!favourites.some((x) => sameControl(x, c))) favourites.push(c);
  }
  return {
    last: isObj(p.last) ? normalizeControl(p.last) : null,
    lastCustom: normalizeControl(isObj(p.lastCustom) ? p.lastCustom : d.lastCustom),
    favourites,
    sound: p.sound !== false,
    vibrate: p.vibrate !== false,
    tenthsSec: TENTHS_OPTIONS.includes(p.tenthsSec) ? p.tenthsSec : d.tenthsSec,
  };
}

export function normalizeClockGame(g) {
  if (!isObj(g)) return null;
  if (!Array.isArray(g.timeLeft) || g.timeLeft.length !== 2 || !g.timeLeft.every(Number.isFinite)) return null;
  const minutes = Number(g.minutesPerSide);
  if (!Number.isFinite(minutes) || minutes <= 0) return null;
  const delayMode = g.delayMode === "bronstein" || g.delayMode === "simple" ? g.delayMode : "none";
  const activeSide = g.activeSide === 0 || g.activeSide === 1 ? g.activeSide : null;
  return {
    ...g,
    incrementSec: Number(g.incrementSec) || 0,
    delaySec: Number(g.delaySec) || 0,
    delayMode,
    moves: Array.isArray(g.moves) && g.moves.length === 2 ? g.moves.map((n) => Number(n) || 0) : [0, 0],
    turnBase: Number(g.turnBase) || 0,
    turnStartedAt: Number.isFinite(g.turnStartedAt) ? g.turnStartedAt : null,
    activeSide,
    flagged: g.flagged === 0 || g.flagged === 1 ? g.flagged : null,
    presetLabel: String(g.presetLabel || `${minutes}+${Number(g.incrementSec) || 0}`),
  };
}

// ---- one-time import from the Games app ----

// The Games app's store. On the web it shares this origin, so it may hold
// clock preferences from before the clock moved here. Only ever read.
export const GAMES_STORE_KEY = "games-v1";

/**
 * Clock preferences from the Games app's raw store text, or null when there
 * is nothing usable. Takes the `chessPrefs` record (last and custom control,
 * favourites, sound, vibrate) and the tenths threshold from its settings.
 * Games version 2 mirrors sound and vibration into `settings.sound` and
 * `settings.haptics`; those win when present, as they did in Games.
 */
export function gamesClockPrefs(raw) {
  if (typeof raw !== "string" || !raw) return null;
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isObj(data) || !isObj(data.chessPrefs)) return null;
  const prefs = { ...data.chessPrefs };
  const settings = isObj(data.settings) ? data.settings : {};
  if (typeof settings.sound === "boolean") prefs.sound = settings.sound;
  if (typeof settings.haptics === "boolean") prefs.vibrate = settings.haptics;
  if (settings.tenthsSec !== undefined) prefs.tenthsSec = settings.tenthsSec;
  return normalizeClockPrefs(prefs);
}
