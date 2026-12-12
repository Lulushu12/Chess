// Turning an event's PGN into Pro games records. Shared by the library build
// (scripts/build-games-db.mjs) and the in-app "Add an event" screen, so a game
// you add yourself is checked exactly like a bundled one.
//
// A record is { w, b, m, res?, d?, rd?, eco?, we?, be? }: player names, the
// moves as space-separated SAN, and the optional result, date, round, ECO code
// and ratings.

import { Chess } from "chess.js";

/** Split a multi-game PGN into { headers: {}, moveText } records. */
export function splitGames(text) {
  const games = [];
  let headers = null;
  let moves = [];
  const flush = () => {
    if (headers) games.push({ headers, moveText: moves.join(" ") });
    headers = null;
    moves = [];
  };
  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line.startsWith("[") && /^\[\s*\w+\s+"/.test(line)) {
      if (moves.length) flush();
      headers = headers || {};
      const m = line.match(/^\[\s*(\w+)\s+"(.*)"\s*\]/);
      if (m) headers[m[1]] = m[2].replace(/\\"/g, '"').replace(/\\\\/g, "\\");
    } else if (line) {
      if (!headers) continue; // stray text before any header
      moves.push(line);
    }
  }
  flush();
  return games;
}

/** Strip comments, variations and NAGs; return bare move tokens. */
export function tokenize(moveText) {
  let t = moveText;
  t = t.replace(/\{[^}]*\}/g, " "); // {comments}
  t = t.replace(/;[^\n]*/g, " "); // ; comments
  // nested (variations) — repeat innermost-first
  let prev;
  do {
    prev = t;
    t = t.replace(/\([^()]*\)/g, " ");
  } while (t !== prev);
  t = t.replace(/\$\d+/g, " "); // NAGs
  return t
    .split(/\s+/)
    .filter(Boolean)
    .filter((tok) => !/^\d+\.+$/.test(tok)) // move numbers
    .filter((tok) => !["1-0", "0-1", "1/2-1/2", "*"].includes(tok))
    .map((tok) => tok.replace(/^\d+\.+/, "")) // "12.e4" glued numbers
    .filter((tok) => tok !== "..." && tok !== "");
}

/** Replay tokens through chess.js. Returns SAN array or null if invalid. */
export function validate(tokens) {
  const c = new Chess();
  const sans = [];
  for (const tok of tokens) {
    let mv = null;
    try {
      mv = c.move(tok, { strict: false });
    } catch {
      return null;
    }
    if (!mv) return null;
    sans.push(mv.san);
  }
  return sans;
}

const RESULT = { "1-0": "1-0", "0-1": "0-1", "1/2-1/2": "=" };

export function toRecord(headers, sans) {
  const g = {
    w: headers.White || "?",
    b: headers.Black || "?",
    m: sans.join(" "),
  };
  const res = RESULT[headers.Result];
  if (res) g.res = res;
  if (headers.Date && headers.Date !== "????.??.??") g.d = headers.Date;
  if (headers.Round && headers.Round !== "?") g.rd = headers.Round;
  if (headers.ECO && /^[A-E]\d\d$/.test(headers.ECO)) g.eco = headers.ECO;
  const we = parseInt(headers.WhiteElo, 10);
  const be = parseInt(headers.BlackElo, 10);
  if (we) g.we = we;
  if (be) g.be = be;
  return g;
}

/**
 * Every game in an event PGN that the library can show. Chess960 games and
 * games from a set-up position are skipped (the viewer always starts from the
 * normal position); games whose moves don't replay, or that have fewer than
 * two moves, are dropped.
 *
 * Returns { games, skipped, dropped, year }, where year is the first year
 * found in a Date header, or null.
 */
export function parseEventPgn(text) {
  const games = [];
  let skipped = 0;
  let dropped = 0;
  let year = null;
  for (const { headers, moveText } of splitGames(String(text || ""))) {
    if ((headers.Variant || "").match(/960|from position/i) || headers.FEN) {
      skipped++;
      continue;
    }
    const sans = validate(tokenize(moveText));
    if (!sans || sans.length < 2) {
      dropped++;
      continue;
    }
    const g = toRecord(headers, sans);
    if (year == null && g.d) {
      const y = parseInt(g.d.slice(0, 4), 10);
      if (y >= 1000 && y <= 9999) year = y;
    }
    games.push(g);
  }
  return { games, skipped, dropped, year };
}
