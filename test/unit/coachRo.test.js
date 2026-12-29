// @vitest-environment node
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { PHRASES, phrase, fromOpponent } from "../../src/core/coach/phrases.js";
import { PHRASES_RO } from "../../src/core/coach/phrases.ro.js";
import { explainReviewMove } from "../../src/core/coach/index.js";
import { hintIdea, blunderCheck, tacticPrompt } from "../../src/core/coach/live.js";

const corpus = JSON.parse(gunzipSync(readFileSync(new URL("../fixtures/coach-corpus.json.gz", import.meta.url))).toString());

describe("the coach in Romanian", () => {
  it("has every phrase the English table has", () => {
    for (const [type, variants] of Object.entries(PHRASES)) expect(PHRASES_RO[type]?.length, type).toBe(variants.length);
    expect(Object.keys(PHRASES_RO).length).toBe(Object.keys(PHRASES).length);
  });

  it("words every fact from 25 real games, with no English or gaps left in", () => {
    const seen = new Map();
    for (const g of corpus.slice(0, 25)) {
      const review = { moves: g.moves, evals: g.evals, pvs: g.pvs12 };
      g.moves.forEach((m, i) => {
        for (const f of explainReviewMove(review, i)?.facts || [])
          for (const say of PHRASES_RO[f.type]) {
            const text = say(f);
            expect(text, f.type).not.toMatch(/undefined|null|NaN|\b(your|their|the|this|knight|queen|rook|bishop|pawn|king)\b| {2}|\.\./);
            expect(text, f.type).toMatch(/^\S.*[.!]$/);
            seen.set(f.type, text);
          }
      });
    }
    expect(seen.size).toBeGreaterThan(15);
  });

  it("gets the gender right", () => {
    const hang = (piece) => PHRASES_RO.hangs_piece[0]({ piece, square: "g5", free: true, reply: "Qxg5" });
    expect(hang("n")).toBe("Îți lași calul de pe g5 neapărat, iar Qxg5 îl ia pe gratis.");
    expect(hang("q")).toBe("Îți lași dama de pe g5 neapărată, iar Qxg5 o ia pe gratis.");
    expect(PHRASES_RO.hangs_piece[2]({ piece: "q", square: "d5", moved: true, by: "p" })).toBe("Dama pe care tocmai ai mutat-o pe d5 poate fi luată de pionul meu.");
  });

  it("translates hints, prompts and the blunder check", () => {
    expect(hintIdea("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1", ["e2e4"], 20, null, "ro")).toBe("Pionul marcat are un câmp mai bun. Unde e cel mai util?");
    expect(hintIdea("4k3/8/8/8/8/8/8/3QK3 w - - 0 1", ["d1d4"], 20, null, "ro")).toBe("Dama marcată are un câmp mai bun. Unde e cea mai utilă?");
    expect(tacticPrompt("6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", ["a1a8"], 9999, null, "ro")).toMatch(/mat forțat/);
    const FEN = "r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3";
    const at = (lang) => blunderCheck({ fenBefore: FEN, san: "Ng5", cpBefore: 40, cpAfter: -300, replyPv: ["d8g5"], ply: 4, lang }).text;
    expect(at("ro")).toBe("E în siguranță calul tău de pe g5? Uită-te întâi la dama mea.");
    expect(at("en")).toBe("Is your knight on g5 safe? Look at my queen first.");
  });
});

describe("an English bot talks about its own pieces", () => {
  it("says my and me, but leaves your pieces alone", () => {
    expect(fromOpponent("Their queen can take it, and they must answer. This lets them force mate.")).toBe("My queen can take it, and I must answer. This lets me force mate.");
    expect(fromOpponent("The queen is out before your minor pieces. Develop them first and keep her safe.")).toMatch(/Develop them first/);
    for (const variants of Object.values(PHRASES)) for (const v of variants) expect(() => fromOpponent(String(v))).not.toThrow();
    expect(phrase({ type: "missed_win", best: "Rxd5", piece: "q" }, "a", "en")).not.toMatch(/their/);
  });
});
