import { describe, it, expect } from "vitest";
import { PIECE_SETS, PIECE_SET_NAMES, scopeSvg } from "../../src/Board.jsx";

const CODES = ["wK", "wQ", "wR", "wB", "wN", "wP", "bK", "bQ", "bR", "bB", "bN", "bP"];

describe("piece sets", () => {
  it("are exactly the named sets, each with all twelve pieces", () => {
    expect(Object.keys(PIECE_SETS).sort()).toEqual(Object.keys(PIECE_SET_NAMES).sort());
    for (const [id, set] of Object.entries(PIECE_SETS)) expect(Object.keys(set).sort(), id).toEqual([...CODES].sort());
  });

  it("carry no scripts, event handlers or outside links", () => {
    for (const set of Object.values(PIECE_SETS))
      for (const svg of Object.values(set)) expect(svg).not.toMatch(/<script|\son[a-z]+=|javascript:|<foreignObject|href="http/i);
  });

  it("never share an internal id or style class between two pieces once inlined", () => {
    const seen = new Map();
    for (const [id, set] of Object.entries(PIECE_SETS))
      for (const [code, svg] of Object.entries(set)) {
        const names = [
          ...[...svg.matchAll(/\bid="([^"]+)"/g)].map((m) => "#" + m[1]),
          ...[...svg.matchAll(/\bclass="([^"]+)"/g)].flatMap((m) => m[1].split(/\s+/).map((c) => "." + c)),
        ];
        for (const n of new Set(names)) {
          const owner = `${id}/${code}`;
          if (seen.has(n)) expect(seen.get(n), `${n} in ${owner}`).toBe(owner);
          seen.set(n, owner);
        }
      }
  });
});

describe("scopeSvg", () => {
  it("prefixes ids and every reference to them", () => {
    const svg = '<svg><defs><linearGradient id="a"/></defs><path fill="url(#a)"/><use href="#a"/><use xlink:href="#a"/></svg>';
    expect(scopeSvg(svg, "p")).toBe('<svg><defs><linearGradient id="p-a"/></defs><path fill="url(#p-a)"/><use href="#p-a"/><use xlink:href="#p-a"/></svg>');
  });

  it("prefixes style classes and their uses, leaving colours alone", () => {
    const svg = '<svg><style>.st1{fill:#010101}.st2{fill:#6d6e6e;opacity:.5}</style><path class="st1 st2"/></svg>';
    expect(scopeSvg(svg, "p")).toBe('<svg><style>.p-st1{fill:#010101}.p-st2{fill:#6d6e6e;opacity:.5}</style><path class="p-st1 p-st2"/></svg>');
  });

  it("leaves an svg with no ids or styles as it was", () => {
    const svg = '<svg viewBox="0 0 45 45"><path d="M1 1"/></svg>';
    expect(scopeSvg(svg, "p")).toBe(svg);
  });
});
