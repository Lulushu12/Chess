import { describe, it, expect, beforeEach } from "vitest";
import { chessStore, validateBackup, STORAGE_KEY } from "../../src/storage.js";
import { withMyEvents, myEventSeries, yearIn, isMyEventId } from "../../src/gamesdb.js";

const g = (extra = {}) => ({ w: "A", b: "B", m: "e4 e5", ...extra });
const ev = (extra = {}) => ({ id: "u-1", name: "Tata Steel 2027", cat: "tour", year: 2027, added: 1, games: [g()], ...extra });

beforeEach(() => localStorage.clear());

describe("events you add in Pro games, in the store", () => {
  it("start empty", () => {
    expect(chessStore.load().proEvents).toEqual([]);
  });

  it("keep good events and drop broken ones and broken games", () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        version: 1,
        settings: {},
        games: [],
        proEvents: [
          ev({ games: [g(), { w: "A", b: "B" }, g({ m: "" }), null] }),
          ev({ id: "WorldChamp2026" }), // not one of ours
          ev({ id: "u-2", cat: "nope" }),
          ev({ id: "u-3", games: [{ junk: true }] }), // no games left
          ev({ id: "u-4", year: "2027" }),
          "junk",
        ],
      })
    );
    const s = chessStore.load();
    expect(s.proEvents.map((e) => e.id)).toEqual(["u-1", "u-4"]);
    expect(s.proEvents[0].games).toEqual([g()]);
    expect(s.proEvents[1].year).toBe(null);
  });

  it("come back with a backup", () => {
    const r = validateBackup({ settings: {}, games: [], proEvents: [ev()] });
    expect(r.data.proEvents).toEqual([ev()]);
  });
});

describe("showing your events on the shelves", () => {
  const idx = { v: 1, events: [{ id: "WijkaanZee2024", name: "Wijk aan Zee 2024", series: "Wijk aan Zee", year: 2024, cat: "tour", n: 91 }] };

  it("adds them as catalogue rows marked as yours", () => {
    const out = withMyEvents(idx, [ev({ name: "Wijk aan Zee 2027", games: [g(), g()] })]);
    expect(out.events).toHaveLength(2);
    expect(out.events[1]).toEqual({ id: "u-1", name: "Wijk aan Zee 2027", series: "Wijk aan Zee", year: 2027, cat: "tour", n: 2, mine: true });
    expect(idx.events).toHaveLength(1); // the cached catalogue isn't changed
  });

  it("leaves the catalogue alone when you have none", () => {
    expect(withMyEvents(idx, [])).toBe(idx);
    expect(withMyEvents(null, [ev()])).toBe(null);
  });

  it("works out the series and the year from the name", () => {
    expect(myEventSeries("Tata Steel 2027")).toBe("Tata Steel");
    expect(myEventSeries("Club championship")).toBe("Club championship");
    expect(myEventSeries("2027")).toBe("2027");
    expect(yearIn("Tata Steel 2027")).toBe(2027);
    expect(yearIn("Round 1234")).toBe(null);
    expect(yearIn("Club")).toBe(null);
  });

  it("tells your event ids from the library's", () => {
    expect(isMyEventId("u-abc")).toBe(true);
    expect(isMyEventId("WorldChamp2026")).toBe(false);
    expect(isMyEventId(undefined)).toBe(false);
  });
});
