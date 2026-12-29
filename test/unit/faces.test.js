import { describe, expect, it } from "vitest";
import { Chess } from "chess.js";
import { PERSONAS } from "../../src/personas.js";
import { FACES, COLOURS, faceOf } from "../../src/faces.js";
import { moodAfter } from "../../src/mood.js";

const KNOWN = new Set([
  "kid", "old", "glasses", "round", "shades", "monocle", "moustache", "beard", "longbeard", "goatee", "stubble",
  "lashes", "lipstick", "earrings", "freckles", "scar", "stern", "flat", "smirk", "headset", "crown",
]);

describe("bot faces", () => {
  it("every bot has one, and none are left over", () => {
    expect(Object.keys(FACES).sort()).toEqual(PERSONAS.map((p) => p.id).sort());
  });

  it("no two bots look the same", () => {
    const looks = Object.values(FACES);
    expect(new Set(looks).size).toBe(looks.length);
  });

  it("every word means something", () => {
    for (const [id, words] of Object.entries(FACES)) {
      const f = faceOf(id);
      for (const word of f.is) expect(KNOWN.has(word), `${id}: ${word}`).toBe(true);
      for (const word of words.split(" ")) {
        const [key, value] = word.split(":");
        if (value && !["robot", "eyes"].includes(key)) expect(COLOURS[value], `${id}: ${word}`).toBeTruthy();
      }
    }
  });
});

describe("moods", () => {
  const after = (moves, color = "w", outcome) => {
    const c = new Chess();
    moves.forEach((m) => c.move(m));
    return moodAfter(c, color, outcome);
  };
  it("follows what's on the board", () => {
    expect(after([])).toBe("calm");
    expect(after(["e4"])).toBe("think");
    expect(after(["e4", "e5"])).toBe("calm");
    expect(after(["e4", "d5", "exd5"])).toBe("think"); // a pawn is no drama
    expect(after(["e4", "Nf6", "e5", "a6", "exf6"])).toBe("shock");
    expect(after(["f3", "e5", "g4", "Qh4#"])).toBe("smug");
  });
  it("ends sad when you win and happy when you lose", () => {
    expect(after(["e4"], "w", "won")).toBe("sad");
    expect(after(["e4"], "w", "lost")).toBe("happy");
  });
});
