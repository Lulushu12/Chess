import { describe, expect, it } from "vitest";
import { personasByLang } from "../../src/personas.js";

describe("bot faces", () => {
  for (const lang of ["en", "ro"]) {
    it(`no two ${lang} bots share an emoji`, () => {
      const list = personasByLang(lang);
      expect(list.length).toBeGreaterThan(50);
      const seen = new Map();
      for (const p of list) {
        expect(seen.get(p.avatar), `${p.name} and ${seen.get(p.avatar)} share ${p.avatar}`).toBeUndefined();
        seen.set(p.avatar, p.name);
      }
    });
  }
});
