import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { scopeSvg } from "../../src/pieceSvg.js";

const DIR = join(import.meta.dirname, "../../src/pieces");
const pieces = readdirSync(DIR).flatMap((set) =>
  readdirSync(join(DIR, set))
    .filter((f) => /^[wb][KQRBNP]\.svg$/.test(f))
    .map((f) => {
      const code = f.slice(0, 2);
      const raw = readFileSync(join(DIR, set, f), "utf8");
      return { set, code, raw, svg: scopeSvg(raw, `pc-${set}-${code}`) };
    }),
);

const namesIn = (svg) => {
  const out = new Set();
  for (const [, l] of svg.matchAll(/\bclass="([^"]*)"/g)) l.split(/\s+/).filter(Boolean).forEach((c) => out.add("." + c));
  for (const [, id] of svg.matchAll(/\bid="([^"]*)"/g)) out.add("#" + id);
  for (const [, css] of svg.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g))
    for (const [, sel] of css.matchAll(/([^{}]*)\{[^}]*\}/g))
      for (const [n] of sel.matchAll(/[.#]-?[A-Za-z_][\w-]*/g)) out.add(n);
  return out;
};

describe("piece SVG scoping", () => {
  it("no class or id name is shared by two different pieces once inlined", () => {
    const owner = new Map();
    for (const p of pieces)
      for (const n of namesIn(p.svg)) {
        const who = `${p.set}/${p.code}`;
        expect(owner.get(n) ?? who, `${n} in ${who} and ${owner.get(n)}`).toBe(who);
        owner.set(n, who);
      }
  });

  it("keeps Kosal's black pawn dark and white king light", () => {
    const bP = pieces.find((p) => p.set === "kosal" && p.code === "bP").svg;
    const wK = pieces.find((p) => p.set === "kosal" && p.code === "wK").svg;
    expect(bP).toContain(".pc-kosal-bP-st1{fill:#010101}");
    expect(bP).toContain('class="pc-kosal-bP-st1"');
    expect(wK).toContain(".pc-kosal-wK-st1{fill:#fff}");
  });

  it("rewrites gradient references with their ids", () => {
    const wB = pieces.find((p) => p.set === "merida" && p.code === "wB").svg;
    expect(wB).toContain('id="pc-merida-wB-a"');
    expect(wB).toContain("url(#pc-merida-wB-a)");
    expect(wB).not.toMatch(/url\(#a\)/);
  });

  it("leaves sets with no classes or ids byte-for-byte unchanged", () => {
    for (const p of pieces) if (!/\b(class|id)="|<style/.test(p.raw)) expect(p.svg).toBe(p.raw);
  });
});
