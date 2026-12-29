import { describe, expect, it } from "vitest";
import { PERSONAS } from "../../src/personas.js";
import { COACH_VOICE, coachLine, coachMoment } from "../../src/coachVoice.js";

describe("bots as coaches", () => {
  it("every personality has its own line for every moment", () => {
    const seen = new Set();
    for (const p of PERSONAS)
      for (const moment of ["check", "slip", "blunder", "praise", "prompt"]) {
        const lines = COACH_VOICE[p.personalityId]?.[moment];
        expect(lines?.length, `${p.personalityId} ${moment}`).toBeGreaterThanOrEqual(2);
      }
    for (const [who, voice] of Object.entries(COACH_VOICE))
      for (const line of Object.values(voice).flat()) {
        expect(seen.has(line), `${who}: "${line}" is used twice`).toBe(false);
        seen.add(line);
      }
  });

  it("keeps its line for the same ply and changes for the next move", () => {
    const p = PERSONAS[0];
    expect(coachLine(p, "blunder", 10)).toBe(coachLine(p, "blunder", 11));
    expect(coachLine(p, "blunder", 10)).not.toBe(coachLine(p, "blunder", 12));
    expect(coachLine(p, "hint", 10)).toBeNull();
  });

  it("puts the most urgent thing first", () => {
    const warn = { kind: "warn", cls: "mistake" };
    expect(coachMoment({})).toBeNull();
    expect(coachMoment({ nudge: {}, note: warn }).moment).toBe("check");
    expect(coachMoment({ note: warn, prompt: "x" }).moment).toBe("blunder");
    expect(coachMoment({ note: { kind: "warn", cls: "inaccuracy" } }).moment).toBe("slip");
    expect(coachMoment({ note: { kind: "praise", cls: "best" }, prompt: "x" }).moment).toBe("prompt");
  });
});
