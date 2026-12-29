import { createStore, newId as sharedNewId } from "@shared/store.js";
import { defaultClockPrefs, gamesClockPrefs, normalizeClockGame, normalizeClockPrefs, GAMES_STORE_KEY } from "./clock.js";

export const STORAGE_KEY = "chess-v1";
export const GAME_CAP = 50;

export const DEFAULT_SETTINGS = {
  theme: "walnut", // board theme id
  accent: "teal", // app colour, see appearance.js
  displayFont: "sora", // headings and big numbers: "sora" | "system" | "custom:<id>"
  pieces: "maestro", // piece set id
  // board/coordinate overrides; null = the theme's (or app's) own default
  boardCustom: { light: null, dark: null, coordColor: null, coordFont: null },
  arrowColors: { hint: "#15803d", plan: "#e58f2a", threat: "#d02a2a" },
  botLang: "ro", // bot roster language: "ro" | "en"
  sounds: true,
  chatSound: false, // a blip when a bot says something
  haptics: true,
  evalBar: true, // default for casual games; serious mode always hides it
  animMs: 200, // piece-slide animation duration; 0 = instant, no animation
  autoHide: false, // bot games: fade everything but the board while you play (Help sheet)
  reviewMovetime: 400, // ms per position in game review
  ai: { baseUrl: "", apiKey: "", model: "" }, // optional OpenAI-compatible endpoint for live bot banter
  box: { enabled: false, url: "", token: "" }, // one-way backup to your own box (plan item 14); never exported
};

function freshStore() {
  return {
    settings: { ...DEFAULT_SETTINGS },
    botRecords: {}, // personaId -> {w,l,d}
    current: null, // in-progress game (any mode), see PlayBot/PassPlay for shape
    games: [], // archive entries {id,date,mode,personaId,playerColor,result,sans,startFen,review,favourite}
    puzzles: [], // {id,fen,bestSan,playedSan,personaId,date,solved}
    puzzleProgress: {}, // tierKey -> [solved puzzle ids] for the bundled sets
    lessonProgress: {}, // lessonId -> {step, completed, completedAt}
    editor: null, // last position built in the custom-position editor: {fen}
    capHits: 0, // how many games the 50-game cap has pruned so far
    puzzleRating: { r: 1200, n: 0, history: [] },
    puzzleBests: { rush: 0, streak: 0 },
    puzzleSrs: {},
    drillProgress: {},
    blunderChecks: [], // {t, saved}: each time the blunder check stopped a move
    daily: null, // today's daily puzzle: {date, key, id, r, hearts, result}
    dailyLog: {}, // date -> {id, result: "solved"|"failed", hearts}, played on the day
    dailyPast: {}, // date -> {key, id, r, hearts, result}, a missed day played later; never in the streak
    analyses: [], // saved analyses {id, date, name, startFen, sans}, apart from the game cap
    clock: null, // the chess clock (Clock screen), see clock.js for shape
    clockPrefs: defaultClockPrefs(), // clock time controls, favourites, sound, vibration, tenths
    proEvents: [], // events added in Pro games: {id: "u-…", name, cat, year, added, games: [{w,b,m,…}]}
  };
}

const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

function validGame(g) {
  return isObj(g) && g.id != null && Array.isArray(g.sans) && g.sans.every((s) => typeof s === "string");
}

const PRO_EVENT_CATS = new Set(["wcc", "cycle", "tour"]);

function normalizeProEvents(list) {
  return (Array.isArray(list) ? list : [])
    .filter((e) => isObj(e) && typeof e.id === "string" && e.id.startsWith("u-") && typeof e.name === "string" && PRO_EVENT_CATS.has(e.cat) && Array.isArray(e.games))
    .map((e) => ({
      ...e,
      year: Number.isInteger(e.year) ? e.year : null,
      games: e.games.filter((g) => isObj(g) && typeof g.w === "string" && typeof g.b === "string" && typeof g.m === "string" && g.m.length > 0),
    }))
    .filter((e) => e.games.length > 0);
}

function validReview(r) {
  return isObj(r) && Array.isArray(r.moves) && Array.isArray(r.evals) && isObj(r.accuracy) && isObj(r.counts);
}

// Pruning order: reviewed games first (their review can be regenerated, the
// player already saw it), oldest first; favourites and protected ids never go.
export function capGames(games, protectedIds = []) {
  if (games.length <= GAME_CAP) return { games, pruned: 0 };
  const keep = new Set(protectedIds.filter((x) => x != null));
  const candidates = games
    .filter((g) => !g.favourite && !keep.has(g.id))
    .sort((a, b) => {
      const ra = a.review ? 0 : 1;
      const rb = b.review ? 0 : 1;
      if (ra !== rb) return ra - rb;
      return (a.date || 0) - (b.date || 0);
    });
  const drop = new Set(candidates.slice(0, games.length - GAME_CAP).map((g) => g.id));
  if (!drop.size) return { games, pruned: 0 };
  return { games: games.filter((g) => !drop.has(g.id)), pruned: drop.size };
}

export function capStore(s, protectedIds = []) {
  if (!Array.isArray(s.games) || s.games.length <= GAME_CAP) return s;
  const newest = s.games.reduce((a, g) => ((g.date || 0) > (a?.date || 0) ? g : a), null);
  const { games, pruned } = capGames(s.games, [...protectedIds, s.current?.id, newest?.id]);
  if (!pruned) return s;
  return { ...s, games, capHits: (s.capHits || 0) + pruned };
}

// The 30 generated piece sets removed in store version 3.
const REMOVED_PIECE_SETS = /^(blade|letter|orbit|outline|pebble|prism|slim|staunton)-/;

// Looks nobody chose move to the current defaults once; any other choice is
// kept, and picking an old default again later sticks.
// - Version 2 (December 2026): the defaults were Lichess's own, the Brown
//   board and cburnett pieces. A store still on both moves to the new ones.
// - Version 3: version 2 gave out Walnut and Merida; that pair moves to
//   Maestro pieces. The generated piece sets are gone, so a store on one of
//   them moves to Maestro too.
function migrate(s, from) {
  if (from >= 3 || !isObj(s)) return s;
  const settings = isObj(s.settings) ? { ...s.settings } : {};
  if (from < 2) {
    if ((settings.theme ?? "brown") === "brown" && (settings.pieces ?? "cburnett") === "cburnett") {
      settings.theme = "walnut";
      settings.pieces = "maestro";
    }
  } else if (settings.theme === "walnut" && settings.pieces === "merida") {
    settings.pieces = "maestro";
  }
  if (REMOVED_PIECE_SETS.test(settings.pieces || "")) settings.pieces = "maestro";
  return { ...s, settings };
}

function normalize(s) {
  const fresh = freshStore();
  const settings = isObj(s.settings) ? s.settings : {};
  const out = {
    ...s,
    settings: {
      ...fresh.settings,
      ...settings,
      ai: { ...fresh.settings.ai, ...(isObj(settings.ai) ? settings.ai : {}) },
      box: { ...fresh.settings.box, ...(isObj(settings.box) ? settings.box : {}) },
      arrowColors: { ...fresh.settings.arrowColors, ...(isObj(settings.arrowColors) ? settings.arrowColors : {}) },
      boardCustom: { ...fresh.settings.boardCustom, ...(isObj(settings.boardCustom) ? settings.boardCustom : {}) },
    },
    botRecords: isObj(s.botRecords) ? s.botRecords : {},
    games: (Array.isArray(s.games) ? s.games : [])
      .filter(validGame)
      .map((g) => (g.review && !validReview(g.review) ? { ...g, review: null } : g)),
    puzzles: (Array.isArray(s.puzzles) ? s.puzzles : []).filter((p) => isObj(p) && typeof p.fen === "string"),
    puzzleProgress: isObj(s.puzzleProgress) ? s.puzzleProgress : {},
    lessonProgress: isObj(s.lessonProgress) ? s.lessonProgress : {},
    current: isObj(s.current) && Array.isArray(s.current.sans) ? s.current : null,
    capHits: Number(s.capHits) || 0,
    puzzleRating: isObj(s.puzzleRating) && Number.isFinite(s.puzzleRating.r) ? s.puzzleRating : fresh.puzzleRating,
    puzzleBests: { ...fresh.puzzleBests, ...(isObj(s.puzzleBests) ? s.puzzleBests : {}) },
    puzzleSrs: isObj(s.puzzleSrs) ? s.puzzleSrs : {},
    drillProgress: isObj(s.drillProgress) ? s.drillProgress : {},
    blunderChecks: (Array.isArray(s.blunderChecks) ? s.blunderChecks : []).filter((c) => isObj(c) && Number.isFinite(c.t)),
    daily: isObj(s.daily) && typeof s.daily.date === "string" ? s.daily : null,
    dailyLog: isObj(s.dailyLog) ? s.dailyLog : {},
    dailyPast: Object.fromEntries(
      Object.entries(isObj(s.dailyPast) ? s.dailyPast : {}).filter(
        ([d, e]) => /^\d{4}-\d{2}-\d{2}$/.test(d) && isObj(e) && e.id != null && typeof e.key === "string" && Number.isFinite(e.hearts)
      )
    ),
    analyses: (Array.isArray(s.analyses) ? s.analyses : []).filter((a) => isObj(a) && a.id != null && Array.isArray(a.sans)),
    clock: normalizeClockGame(s.clock),
    clockPrefs: normalizeClockPrefs(s.clockPrefs),
    proEvents: normalizeProEvents(s.proEvents),
  };
  return capStore(out);
}

const baseStore = createStore({ key: STORAGE_KEY, version: 3, defaults: freshStore, migrate, normalize });

function readKey(storage, key) {
  try {
    return storage?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

/**
 * The one-time import of clock preferences from the Games app, whose clock
 * moved here. On the web the two apps share an origin, so the Games store
 * may sit next to ours. It applies only while our saved data has no
 * clockPrefs yet: once the store is saved with them (straight after the first
 * load), it never runs again. The Games store is only read, never changed;
 * its clock in progress is left there. The APKs have separate storage, so on
 * Android there is nothing to find.
 */
export function importGamesClock(store, storage) {
  const own = readKey(storage, STORAGE_KEY);
  // Saved stores are JSON.stringify output, where this exact text only
  // appears as a key; inside a string value the quotes would be escaped.
  if (own != null && own.includes('"clockPrefs":')) return store;
  const prefs = gamesClockPrefs(readKey(storage, GAMES_STORE_KEY));
  return prefs ? { ...store, clockPrefs: prefs } : store;
}

export const chessStore = {
  ...baseStore,
  load: () => importGamesClock(baseStore.load(), typeof localStorage === "undefined" ? null : localStorage),
};

export function validateBackup(d) {
  if (!isObj(d) || !isObj(d.settings) || !Array.isArray(d.games)) return false;
  const games = d.games.filter(validGame);
  return { ok: true, dropped: d.games.length - games.length, data: normalize({ ...freshStore(), ...d, games }) };
}

export const newId = sharedNewId;
