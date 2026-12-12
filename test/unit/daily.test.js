import { describe, it, expect } from "vitest";
import { pickDaily, dailyStreak, bestStreak, monthGrid, HEARTS, usedDailies, dailyDay } from "../../src/daily.js";
import { validateBackup } from "../../src/storage.js";

const db = {
  puzzles: {
    starter: Array.from({ length: 40 }, (_, i) => ({ i: `s${i}`, r: 700 + i * 10, f: "", m: "", t: "" })),
    easy: Array.from({ length: 40 }, (_, i) => ({ i: `e${i}`, r: 1050 + i * 10, f: "", m: "", t: "" })),
  },
};

describe("daily puzzle (plan item 11)", () => {
  it("gives the same puzzle for the same date, a different one another day", () => {
    const a = pickDaily(db, "2026-10-09", 950);
    expect(pickDaily(db, "2026-10-09", 950)).toEqual(a);
    const days = new Set(["2026-10-10", "2026-10-11", "2026-10-12", "2026-10-13"].map((d) => pickDaily(db, d, 950).id));
    expect(days.size).toBeGreaterThan(1);
  });

  it("picks a little above your rating and never repeats an old daily", () => {
    const p = pickDaily(db, "2026-10-09", 950);
    expect(p.r).toBeGreaterThanOrEqual(800);
    expect(p.r).toBeLessThanOrEqual(1200);
    const again = pickDaily(db, "2026-10-09", 950, { "2026-10-01": { id: p.id, result: "solved" } });
    expect(again.id).not.toBe(p.id);
  });

  it("counts the streak back from today, or from yesterday while today is open", () => {
    const log = {
      "2026-10-06": { result: "solved" },
      "2026-10-07": { result: "solved" },
      "2026-10-08": { result: "solved" },
    };
    expect(dailyStreak(log, "2026-10-09")).toBe(3); // today still open
    expect(dailyStreak({ ...log, "2026-10-09": { result: "solved" } }, "2026-10-09")).toBe(4);
    expect(dailyStreak({ ...log, "2026-10-09": { result: "failed" } }, "2026-10-09")).toBe(3);
    expect(dailyStreak(log, "2026-10-10")).toBe(0); // a day missed
    expect(bestStreak({ ...log, "2026-10-01": { result: "solved" } })).toBe(3);
  });

  it("lays a month out Monday first", () => {
    const w = monthGrid(2026, 9); // October 2026 starts on a Thursday
    expect(w[0]).toEqual([null, null, null, "2026-10-01", "2026-10-02", "2026-10-03", "2026-10-04"]);
    expect(w.flat().filter(Boolean)).toHaveLength(31);
    expect(HEARTS).toBe(5);
  });
});

describe("earlier daily puzzles", () => {
  const today = "2026-12-12";
  const store = {
    dailyLog: { "2026-12-10": { id: "s1", result: "solved", hearts: 5 }, "2026-12-09": { id: "s2", result: "failed", hearts: 0 } },
    dailyPast: { "2026-12-11": { key: "starter", id: "s3", r: 720, hearts: 4, result: "solved" }, "2026-12-08": { key: "starter", id: "s4", r: 730, hearts: 5, result: null } },
    daily: { date: today, key: "starter", id: "s5", r: 740, hearts: 5, result: null },
  };

  it("never picks a puzzle any daily already used, on time, late or still open", () => {
    const used = Object.values(usedDailies(store)).map((e) => e.id).sort();
    expect(used).toEqual(["s1", "s2", "s3", "s4", "s5"]);
    for (const day of ["2026-11-01", "2026-11-02", "2026-11-03", "2026-11-04"]) {
      expect(["s1", "s2", "s3", "s4", "s5"]).not.toContain(pickDaily(db, day, 800, usedDailies(store)).id);
    }
  });

  it("says what each calendar day holds", () => {
    expect(dailyDay(store, "2026-12-13", today)).toEqual({ kind: "future", result: null });
    expect(dailyDay(store, today, today)).toEqual({ kind: "today", result: null });
    expect(dailyDay(store, "2026-12-11", today)).toEqual({ kind: "late", result: "solved" });
    expect(dailyDay(store, "2026-12-10", today)).toEqual({ kind: "onday", result: "solved" });
    expect(dailyDay(store, "2026-12-09", today)).toEqual({ kind: "onday", result: "failed" });
    expect(dailyDay(store, "2026-12-08", today)).toEqual({ kind: "late", result: null });
    expect(dailyDay(store, "2026-12-07", today)).toEqual({ kind: "open", result: null });
  });

  it("keeps late days out of the streak", () => {
    // 10th on the day, 11th late: the streak ending today is 0, not 2
    expect(dailyStreak(store.dailyLog, today)).toBe(0);
    expect(bestStreak(store.dailyLog)).toBe(1);
  });

  it("keeps late days in backups and drops broken ones", () => {
    const r = validateBackup({
      settings: {},
      games: [],
      dailyPast: { ...store.dailyPast, "2026-12-01": { id: "x" }, nope: { key: "starter", id: "s9", hearts: 5 } },
    });
    expect(r.data.dailyPast).toEqual(store.dailyPast);
  });
});
