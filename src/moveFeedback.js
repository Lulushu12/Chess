// Sound and a light buzz for every move shown on a board, whichever screen
// shows it. The board calls moveFeedback(prevFen, nextFen) when its position
// changes; this finds the move (or the two moves, when a puzzle plays your
// move and the reply together) that leads from one to the other, and plays
// the right sound for each. Jumps of more than two moves (loading a game,
// going back to the start) stay silent.

import { Chess } from "chess.js";

// Piece placement and side to move: castling rights, en passant and the move
// counters can differ between screens for the same position.
const key = (fen) => String(fen).split(" ").slice(0, 2).join(" ");

function movesFrom(fen) {
  try {
    return new Chess(fen).moves({ verbose: true });
  } catch {
    return [];
  }
}

/** The one or two moves from prevFen to nextFen, or null. */
export function findMoves(prevFen, nextFen) {
  if (!prevFen || !nextFen || key(prevFen) === key(nextFen)) return null;
  const target = key(nextFen);
  const first = movesFrom(prevFen);
  for (const m of first) if (key(m.after) === target) return [m];
  for (const m of first) for (const n of movesFrom(m.after)) if (key(n.after) === target) return [m, n];
  return null;
}

/** "check", "castle", "promote", "capture" or "move", most telling first. */
export function kindOf(move) {
  let check = false;
  try {
    check = new Chess(move.after).inCheck();
  } catch {
    /* an odd position: treat as a plain move */
  }
  if (check) return "check";
  if (/[kq]/.test(move.flags)) return "castle";
  if (move.promotion) return "promote";
  if (move.captured) return "capture";
  return "move";
}

/** The sounds for the step from prevFen to nextFen: [] when there is none. */
export function feedbackFor(prevFen, nextFen) {
  const moves = findMoves(prevFen, nextFen);
  return moves ? moves.map(kindOf) : [];
}
