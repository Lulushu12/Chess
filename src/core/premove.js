// Premoves: moves queued while the opponent is thinking. Everything here works
// on a plain map of square -> piece code ("wP"), because the positions in the
// middle of a queue aren't legal chess positions.

const FILES = "abcdefgh";
const DIAG = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const LINE = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const JUMPS = [[1, 2], [2, 1], [-1, 2], [-2, 1], [1, -2], [2, -1], [-1, -2], [-2, -1]];
const RAYS = { B: DIAG, R: LINE, Q: [...DIAG, ...LINE] };

const at = (f, r) => (f >= 0 && f < 8 && r >= 0 && r < 8 ? FILES[f] + (r + 1) : null);
const step = (sq, [df, dr], n = 1) => at(FILES.indexOf(sq[0]) + df * n, Number(sq[1]) - 1 + dr * n);

export function piecesOf(fen) {
  const map = {};
  fen.split(" ")[0].split("/").forEach((row, i) => {
    let f = 0;
    for (const ch of row) {
      if (/\d/.test(ch)) f += Number(ch);
      else map[at(f++, 7 - i)] = (ch === ch.toUpperCase() ? "w" : "b") + ch.toUpperCase();
    }
  });
  return map;
}

/** The board as it will look if every queued move goes through. */
export function applyPremoves(map, queue, color) {
  if (!queue?.length) return map;
  const out = { ...map };
  for (const { from, to, promotion } of queue) {
    const code = out[from];
    if (!code || code[0] !== color) continue; // captured in the meantime
    delete out[from];
    out[to] = code[1] === "P" && (to[1] === "8" || to[1] === "1") ? color + (promotion || "q").toUpperCase() : code;
    if (code[1] === "K" && from[0] === "e" && (to[0] === "g" || to[0] === "c")) {
      const rook = (to[0] === "g" ? "h" : "a") + from[1];
      if (out[rook] === color + "R") {
        delete out[rook];
        out[(to[0] === "g" ? "f" : "d") + from[1]] = color + "R";
      }
    }
  }
  return out;
}

function attacks(map, color, target) {
  const has = (sq, kinds) => sq && map[sq]?.[0] === color && kinds.includes(map[sq][1]);
  if (JUMPS.some((d) => has(step(target, d), "N"))) return true;
  if (RAYS.Q.some((d) => has(step(target, d), "K"))) return true;
  const back = color === "w" ? -1 : 1;
  if (has(step(target, [1, back]), "P") || has(step(target, [-1, back]), "P")) return true;
  for (const [dirs, kinds] of [[DIAG, "BQ"], [LINE, "RQ"]])
    for (const d of dirs)
      for (let n = 1, sq; (sq = step(target, d, n)); n++) {
        if (!map[sq]) continue;
        if (has(sq, kinds)) return true;
        break;
      }
  return false;
}

/**
 * Where each piece may be premoved, as Map(from -> [to]). Wider than the legal
 * moves, since the reply can change the board: enemy pieces may move away, a
 * pawn may capture on a square that's still empty, and your own piece's square
 * is allowed when the enemy could take it there (a recapture). Your own pieces
 * still block: taking one only leaves an enemy piece in the way.
 */
export function premoveDests(map, color, castling = "-", queue = []) {
  const enemy = color === "w" ? "b" : "w";
  const up = color === "w" ? 1 : -1;
  const out = new Map();
  const mine = (sq) => map[sq]?.[0] === color;
  for (const from of Object.keys(map)) {
    if (!mine(from)) continue;
    const kind = map[from][1];
    const to = [];
    const add = (sq) => {
      if (sq && (!mine(sq) || (map[sq][1] !== "K" && attacks(map, enemy, sq)))) to.push(sq);
    };
    if (kind === "N") JUMPS.forEach((d) => add(step(from, d)));
    else if (kind === "P") {
      const one = step(from, [0, up]);
      if (one && !mine(one)) {
        to.push(one);
        const two = step(from, [0, up], 2);
        if (from[1] === (color === "w" ? "2" : "7") && !mine(two)) to.push(two);
      }
      add(step(from, [1, up]));
      add(step(from, [-1, up]));
    } else if (kind === "K") {
      RAYS.Q.forEach((d) => add(step(from, d)));
      const rank = color === "w" ? "1" : "8";
      if (from === "e" + rank)
        for (const [right, rook, between, dest] of [["k", "h", "fg", "g"], ["q", "a", "bcd", "c"]]) {
          const letter = color === "w" ? right.toUpperCase() : right;
          const moved = queue.some((m) => m.from === from || m.from === rook + rank);
          if (castling.includes(letter) && !moved && map[rook + rank] === color + "R" && ![...between].some((f) => mine(f + rank)))
            to.push(dest + rank);
        }
    } else
      for (const d of RAYS[kind])
        for (let n = 1, sq; (sq = step(from, d, n)); n++) {
          add(sq);
          if (mine(sq)) break;
        }
    if (to.length) out.set(from, to);
  }
  return out;
}
