import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseEventPgn } from "../../src/pgnEvent.js";

const GAMES = resolve(process.cwd(), "public/games");
const ev = (id) => JSON.parse(readFileSync(`${GAMES}/ev/${id}.json`, "utf8"));
const index = () => JSON.parse(readFileSync(`${GAMES}/index.json`, "utf8"));

describe("parseEventPgn", () => {
  it("reads headers, moves, comments and variations into library records", () => {
    const pgn = `[Event "Test"]
[White "Carlsen, Magnus"]
[Black "Caruana, Fabiano"]
[Result "1-0"]
[Date "2018.11.09"]
[Round "1"]
[ECO "B33"]
[WhiteElo "2835"]
[BlackElo "2832"]

1. e4 {best by test} c5 (1... e5 2. Nf3) 2. Nf3 $1 Nc6 3.d4 1-0

[Event "Test"]
[White "A"]
[Black "B"]
[Result "1/2-1/2"]

1. d4 d5 1/2-1/2
`;
    const r = parseEventPgn(pgn);
    expect(r).toMatchObject({ skipped: 0, dropped: 0, year: 2018 });
    expect(r.games).toEqual([
      { w: "Carlsen, Magnus", b: "Caruana, Fabiano", m: "e4 c5 Nf3 Nc6 d4", res: "1-0", d: "2018.11.09", rd: "1", eco: "B33", we: 2835, be: 2832 },
      { w: "A", b: "B", m: "d4 d5", res: "=" },
    ]);
  });

  it("skips set-up and Chess960 games and drops games that don't replay", () => {
    const pgn = `[White "A"]
[Black "B"]
[FEN "8/8/8/8/8/8/8/K6k w - - 0 1"]

1. Kb1 *

[White "A"]
[Black "B"]
[Variant "Chess960"]

1. e4 e5 *

[White "A"]
[Black "B"]

1. e4 e4 *

[White "A"]
[Black "B"]

1. e4 *
`;
    expect(parseEventPgn(pgn)).toEqual({ games: [], skipped: 2, dropped: 2, year: null });
  });

  it("finds nothing in empty or junk text", () => {
    expect(parseEventPgn("")).toEqual({ games: [], skipped: 0, dropped: 0, year: null });
    expect(parseEventPgn("hello")).toEqual({ games: [], skipped: 0, dropped: 0, year: null });
  });
});

describe("the 2026 World Championship in the library", () => {
  it("is listed with the other World Championships and holds the whole match", () => {
    const row = index().events.find((e) => e.id === "WorldChamp2026");
    expect(row).toEqual({ id: "WorldChamp2026", name: "World Championship 2026", series: "World Championship", year: 2026, cat: "wcc", n: 13 });
    const { games } = ev("WorldChamp2026");
    expect(games).toHaveLength(13);
    let sindarov = 0;
    for (const g of games) {
      const pts = g.res === "=" ? 0.5 : (g.res === "1-0") === (g.w === "Sindarov,J") ? 1 : 0;
      sindarov += pts;
    }
    expect(sindarov).toBe(7.5);
  });
});
