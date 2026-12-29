import { describe, expect, it } from "vitest";
import { applyPremoves, piecesOf, premoveDests } from "../../src/core/premove.js";
import { mateSettled } from "../../src/engine.js";

const START = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR b KQkq - 0 1";
const dests = (fen, color, from, queue = []) => {
  const board = applyPremoves(piecesOf(fen), queue, color);
  return (premoveDests(board, color, fen.split(" ")[2], queue).get(from) || []).sort();
};

describe("premoves", () => {
  it("offers pawn captures onto squares that are still empty", () => {
    expect(dests(START, "w", "e2")).toEqual(["d3", "e3", "e4", "f3"]);
  });

  it("stops at your own pieces but looks past the enemy's", () => {
    // Rook a1, own pawn d1 blocks; enemy pawn a5 may be gone by then.
    const fen = "4k3/8/8/p7/8/8/8/R2PK3 b - - 0 1";
    const to = dests(fen, "w", "a1");
    expect(to).toEqual(["a2", "a3", "a4", "a5", "a6", "a7", "a8", "b1", "c1"]);
  });

  it("allows a recapture where the enemy can take, and only there", () => {
    // Black's e6 pawn hits d5; nothing attacks b3.
    const fen = "4k3/8/4p3/3P4/2P5/1P6/8/4K3 b - - 0 1";
    expect(dests(fen, "w", "c4")).toContain("d5");
    const safe = "4k3/8/8/3P4/2P5/1P6/8/4K3 b - - 0 1";
    expect(dests(safe, "w", "c4")).not.toContain("d5");
  });

  it("builds each premove on the ones before it", () => {
    const queue = [{ from: "e2", to: "e4" }, { from: "f1", to: "c4" }];
    expect(dests(START, "w", "g1", [...queue, { from: "g1", to: "f3" }])).toEqual([]);
    expect(dests(START, "w", "c4", queue)).toContain("f7");
    expect(dests(START, "w", "e1", [...queue, { from: "g1", to: "f3" }])).toContain("g1");
  });

  it("won't castle once the king or rook has moved in the queue", () => {
    const fen = "4k3/8/8/8/8/8/8/4K2R b K - 0 1";
    expect(dests(fen, "w", "e1")).toContain("g1");
    expect(dests(fen, "w", "e1", [{ from: "h1", to: "h2" }, { from: "h2", to: "h1" }])).not.toContain("g1");
  });

  it("shows castling, promotion and skips a piece that has been taken", () => {
    const castled = applyPremoves(piecesOf("4k3/P7/8/8/8/8/8/4K2R b K - 0 1"), [
      { from: "e1", to: "g1" }, { from: "a7", to: "a8" }, { from: "c3", to: "c4" },
    ], "w");
    expect(castled).toEqual({ e8: "bK", g1: "wK", f1: "wR", a8: "wQ" });
  });

  it("moves an underpromoted pawn on as the piece you chose", () => {
    const queue = [{ from: "a7", to: "a8", promotion: "n" }];
    expect(dests("4k3/P7/8/8/8/8/8/4K3 b - - 0 1", "w", "a8", queue)).toEqual(["b6", "c7"]);
  });
});

describe("mateSettled", () => {
  it("stops at once on mate in one, later on longer mates", () => {
    expect(mateSettled({ mate: 1, depth: 1 })).toBe(true);
    expect(mateSettled({ mate: 1, depth: 1 }, true)).toBe(true);
    expect(mateSettled({ mate: 3, depth: 8 })).toBe(false);
    expect(mateSettled({ mate: 3, depth: 12 })).toBe(true);
    expect(mateSettled({ mate: -2, depth: 10 })).toBe(true);
    expect(mateSettled({ mate: -2, depth: 10 }, true)).toBe(false);
    expect(mateSettled({ mate: null, cp: 900, depth: 40 })).toBe(false);
  });
});
