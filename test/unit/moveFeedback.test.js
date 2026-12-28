import { describe, it, expect } from "vitest";
import { Chess } from "chess.js";
import { findMoves, feedbackFor } from "../../src/moveFeedback.js";

const after = (fen, ...sans) => {
  const c = new Chess(fen);
  for (const s of sans) c.move(s);
  return c.fen();
};
const START = new Chess().fen();

describe("move sounds on the board", () => {
  it("finds the one move between two positions", () => {
    expect(findMoves(START, after(START, "e4")).map((m) => m.san)).toEqual(["e4"]);
  });

  it("finds two moves when a puzzle plays your move and the reply together", () => {
    expect(findMoves(START, after(START, "e4", "e5")).map((m) => m.san)).toEqual(["e4", "e5"]);
    expect(feedbackFor(START, after(START, "e4", "e5"))).toEqual(["move", "move"]);
  });

  it("stays silent for no change, bigger jumps and going backwards", () => {
    expect(feedbackFor(START, START)).toEqual([]);
    expect(feedbackFor(START, after(START, "e4", "e5", "Nf3"))).toEqual([]);
    expect(feedbackFor(after(START, "e4"), START)).toEqual([]);
    expect(feedbackFor(null, START)).toEqual([]);
  });

  it("tells captures, checks, castling and promotion apart", () => {
    const cap = after(START, "e4", "d5");
    expect(feedbackFor(cap, after(cap, "exd5"))).toEqual(["capture"]);
    const chk = after(START, "e4", "f5");
    expect(feedbackFor(chk, after(chk, "Qh5+"))).toEqual(["check"]);
    const castle = "r3k2r/pppppppp/8/8/8/8/PPPPPPPP/R3K2R w KQkq - 0 1";
    expect(feedbackFor(castle, after(castle, "O-O"))).toEqual(["castle"]);
    const promo = "8/4P1k1/8/8/8/8/8/4K3 w - - 0 1";
    expect(feedbackFor(promo, after(promo, "e8=Q"))).toEqual(["promote"]);
    const promoCheck = "k7/4P3/8/8/8/8/8/4K3 w - - 0 1";
    expect(feedbackFor(promoCheck, after(promoCheck, "e8=Q+"))).toEqual(["check"]);
  });

  it("ignores move counters and castling rights when matching", () => {
    const a = "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq - 0 1";
    const b = "rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w - - 9 9";
    expect(feedbackFor(a, b)).toEqual(["move"]);
  });
});
