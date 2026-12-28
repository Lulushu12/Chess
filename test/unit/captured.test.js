import { describe, expect, it } from "vitest";
import { capturedPieces } from "../../src/core/position.js";

describe("capturedPieces", () => {
  it("is empty at the start", () => {
    expect(capturedPieces("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1")).toEqual({ w: [], b: [] });
  });

  it("lists what each side lost, worth most first", () => {
    // White lost the queen and a pawn; Black lost a knight.
    const fen = "r1bqkbnr/pppppppp/8/8/8/8/PPPP1PPP/RNB1KBNR w KQkq - 0 1";
    expect(capturedPieces(fen)).toEqual({ w: ["q", "p"], b: ["n"] });
  });

  it("counts a promotion as a lost pawn and skips the extra queen", () => {
    const fen = "4k3/8/8/8/8/8/8/QQ2K3 w - - 0 1";
    const { w } = capturedPieces(fen);
    expect(w.filter((t) => t === "q")).toHaveLength(0);
    expect(w.filter((t) => t === "p")).toHaveLength(8);
  });
});
