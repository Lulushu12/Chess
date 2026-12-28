import { useEffect, useMemo, useState } from "react";
import { Chess } from "chess.js";
import Board from "./Board.jsx";
import { TopBar } from "./ui.jsx";
import { play as sfx, buzz } from "./audio.js";
import { celebrate } from "./celebrate.js";
import { emitEvent } from "@shared/bridge.js";
import { todayKey } from "@shared/store.js";
import { acceptsMove, isMateUci, getRating, allPuzzles } from "./puzzledb.js";
import { HEARTS, pickDaily, dailyStreak, bestStreak, monthGrid, usedDailies, dailyDay, dayLabel } from "./daily.js";
import { themeTip } from "./core/coach/puzzle.js";
import { legalDests, promotionCheck } from "./core/position.js";
import { uciToSan } from "./review.js";
import { useDb, boardLook, applyUci, useWrongMoveTip, TipStrip } from "./PuzzleSets.jsx";
import { ChevronLeft, ChevronRight, Flame, Heart } from "lucide-react";

// The daily puzzle (plan item 11). Wrong moves and hints cost a heart; the
// streak counts days solved on the day. Unrated.
//
// Any past day can be opened from the calendar. A day you missed is played
// "late": its puzzle is picked when you first open it, the result is kept in
// dailyPast and shown on the calendar, but it never counts toward the streak.
// A day you already finished opens as practice: nothing is saved.
export default function DailyPuzzle({ store, setStore, nav, view }) {
  const today = todayKey();
  const date = typeof view?.date === "string" && view.date < today ? view.date : today;
  const [db, error] = useDb();
  const open = (day) => nav("puzzles", day === today ? { set: "daily" } : { set: "daily", date: day });
  const shared = { store, setStore, nav, db, today, open };

  if (error) return <Shell nav={nav}><p className="warn">Couldn't load the puzzles: {error}</p></Shell>;
  if (!db) return <Shell nav={nav}><p className="hint">Loading…</p></Shell>;
  return date === today ? <TodayDaily key="today" {...shared} /> : <PastDaily key={date} {...shared} date={date} />;
}

function Shell({ nav, children, sub }) {
  return (
    <div className="page">
      <TopBar title="Daily puzzle" sub={sub} onBack={() => nav("puzzles")} />
      {children}
    </div>
  );
}

const findPuzzle = (db, key, id) =>
  (key ? (db.puzzles[key] || []).find((p) => p.i === id) : null) || allPuzzles(db).find((p) => p.i === id) || null;

function TodayDaily({ store, setStore, nav, db, today, open }) {
  const daily = store.daily?.date === today ? store.daily : null;

  // Pick today's puzzle on first open, and keep it for the day.
  useEffect(() => {
    if (daily) return;
    const pick = pickDaily(db, today, getRating(store).r, usedDailies(store));
    if (pick) setStore((s) => (s.daily?.date === today ? s : { ...s, daily: { date: today, ...pick, hearts: HEARTS, result: null } }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db, daily, today]);

  const puzzle = useMemo(() => (daily ? findPuzzle(db, daily.key, daily.id) : null), [db, daily]);
  if (!puzzle) return <Shell nav={nav}><p className="hint">Loading…</p></Shell>;

  const setHearts = (hearts) => setStore((s) => (s.daily?.date === today ? { ...s, daily: { ...s.daily, hearts } } : s));
  const finish = (result, hearts) => {
    setStore((s) => {
      if (s.daily?.date !== today || s.daily.result) return s;
      const dailyLog = { ...(s.dailyLog || {}), [today]: { id: daily.id, result, hearts } };
      return { ...s, daily: { ...s.daily, result, hearts }, dailyLog };
    });
    const nextLog = { ...(store.dailyLog || {}), [today]: { id: daily.id, result, hearts } };
    emitEvent({ app: "chess", type: "chess.daily", value: { result, hearts, streak: dailyStreak(nextLog, today) } });
  };

  return (
    <DailyBoard
      store={store}
      nav={nav}
      puzzle={puzzle}
      rec={daily}
      mode="today"
      date={today}
      today={today}
      open={open}
      setHearts={setHearts}
      finish={finish}
    />
  );
}

function PastDaily({ store, setStore, nav, db, today, open, date }) {
  const onDay = store.dailyLog?.[date]?.result ? store.dailyLog[date] : null;
  const late = store.dailyPast?.[date] || null;
  // Practice only for a day that was already finished when you opened it;
  // finishing a late day here keeps showing that result.
  const [finishedBefore] = useState(() => !!(onDay || late?.result));
  const practice = finishedBefore ? { original: onDay || late, wasLate: !onDay } : null;

  // A missed day gets its puzzle the first time you open it. If you'd opened
  // that day's daily on the day and left it unfinished, it carries on.
  useEffect(() => {
    if (practice || late) return;
    const left = store.daily?.date === date && !store.daily.result ? store.daily : null;
    const pick = left
      ? { key: left.key, id: left.id, r: left.r, hearts: left.hearts }
      : { ...pickDaily(db, date, getRating(store).r, usedDailies(store)), hearts: HEARTS };
    if (pick.id == null) return;
    setStore((s) =>
      s.dailyPast?.[date] || s.dailyLog?.[date]?.result
        ? s
        : { ...s, dailyPast: { ...(s.dailyPast || {}), [date]: { ...pick, result: null } } }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db, date, !!practice, !!late]);

  // Practice runs keep their hearts here and are never saved.
  const [run, setRun] = useState({ n: 0, hearts: HEARTS, result: null });

  const source = practice ? practice.original : late;
  const puzzle = useMemo(() => (source ? findPuzzle(db, source.key, source.id) : null), [db, source?.key, source?.id]);
  if (!puzzle) {
    return (
      <Shell nav={nav} sub={dayLabel(date)}>
        <p className="hint">{source ? "That puzzle isn't in this version of the app." : "Loading…"}</p>
        <DailyCalendar store={store} today={today} selected={date} onPick={open} />
      </Shell>
    );
  }

  if (practice) {
    return (
      <DailyBoard
        key={run.n}
        store={store}
        nav={nav}
        puzzle={puzzle}
        rec={run}
        mode="practice"
        practice={practice}
        date={date}
        today={today}
        open={open}
        setHearts={(hearts) => setRun((r) => ({ ...r, hearts }))}
        finish={(result, hearts) => setRun((r) => ({ ...r, result, hearts }))}
        retry={() => setRun((r) => ({ n: r.n + 1, hearts: HEARTS, result: null }))}
      />
    );
  }

  const save = (patch) =>
    setStore((s) => {
      const e = s.dailyPast?.[date];
      if (!e || e.result) return s;
      return { ...s, dailyPast: { ...s.dailyPast, [date]: { ...e, ...patch } } };
    });
  return (
    <DailyBoard
      store={store}
      nav={nav}
      puzzle={puzzle}
      rec={late}
      mode="late"
      date={date}
      today={today}
      open={open}
      setHearts={(hearts) => save({ hearts })}
      finish={(result, hearts) => save({ result, hearts })}
    />
  );
}

const hearts = (n) => `${n} ${n === 1 ? "heart" : "hearts"}`;

function DailyBoard({ store, nav, puzzle, rec, mode, practice, date, today, open, setHearts, finish, retry }) {
  const moves = useMemo(() => puzzle.m.split(" "), [puzzle]);
  const over = rec.result != null;
  // ply = index into the solution; a finished daily shows its last position
  const [ply, setPly] = useState(over ? moves.length : 1);
  const [hint, setHint] = useState(false);
  const [showing, setShowing] = useState(false); // stepping through the solution after a fail
  const tip = useWrongMoveTip();

  const chess = useMemo(() => {
    const c = new Chess(puzzle.f);
    for (let i = 0; i < ply && i < moves.length; i++) applyUci(c, moves[i]);
    return c;
  }, [puzzle, moves, ply]);
  const solverColor = useMemo(() => {
    const c = new Chess(puzzle.f);
    applyUci(c, moves[0]);
    return c.turn();
  }, [puzzle, moves]);
  const expected = moves[ply];
  const streak = dailyStreak(store.dailyLog || {}, today);

  const end = (result, left) => {
    finish(result, left);
    if (result === "solved") {
      sfx(store, "gameEnd");
      buzz(store, [30, 40, 30]);
      celebrate();
    } else {
      sfx(store, "lose");
      buzz(store, 60);
    }
  };

  const loseHeart = () => {
    const left = Math.max(0, rec.hearts - 1);
    setHearts(left);
    if (left === 0) end("failed", 0);
    return left;
  };

  const tryMove = (from, to, promotion) => {
    if (over) return;
    const played = from + to + (promotion || "");
    if (!acceptsMove(chess.fen(), played, expected)) {
      buzz(store, 60);
      const left = loseHeart();
      if (left > 0) {
        sfx(store, "lose");
        tip.explain(chess.fen(), played, puzzle.t);
      } else tip.clear();
      return;
    }
    tip.clear();
    setHint(false);
    if (ply + 2 >= moves.length || isMateUci(chess.fen(), played)) {
      setPly(moves.length);
      end("solved", rec.hearts);
    } else setPly(ply + 2);
  };

  const takeHint = () => {
    if (hint || rec.hearts <= 1) return;
    loseHeart();
    setHint(true);
  };

  const failed = rec.result === "failed";
  const solved = rec.result === "solved";
  const arrow = expected && (failed || showing) ? [expected.slice(0, 2), expected.slice(2, 4)] : null;
  const title = mode === "today" ? "Daily puzzle" : mode === "practice" ? "Daily puzzle · practice" : "Daily puzzle · late";

  return (
    <div className="page gamepage">
      <TopBar title={title} sub={`${dayLabel(date)} · puzzle ${puzzle.r}`} onBack={() => nav("puzzles")} />
      <div className="dailyhead">
        <span className="hearts" aria-label={`${rec.hearts} of ${HEARTS} hearts left`}>
          {Array.from({ length: HEARTS }, (_, i) => (
            <Heart key={i} aria-hidden="true" className={i < rec.hearts ? "full" : "empty"} />
          ))}
        </span>
        <span className="dailystreak">
          <Flame aria-hidden="true" /> {streak} day{streak === 1 ? "" : "s"}
        </span>
      </div>

      {mode === "practice" && (
        <p className="hint small center">
          {practice.original.result === "solved"
            ? `You solved this ${practice.wasLate ? "late" : "on the day"} with ${hearts(practice.original.hearts)} left.`
            : `You ran out of hearts on this one${practice.wasLate ? " (played late)" : ""}.`}{" "}
          This is practice: the calendar keeps that result.
        </p>
      )}
      {mode === "late" && !over && (
        <p className="hint small center">A missed day, played late. Your result goes on the calendar but doesn't count toward the streak.</p>
      )}

      <Board
        fen={chess.fen()}
        orientation={solverColor}
        dests={over ? null : legalDests(chess)}
        onMove={tryMove}
        arrow={failed && ply < moves.length ? arrow : null}
        highlightSquares={hint && !over && expected ? [expected.slice(0, 2)] : null}
        needsPromotion={promotionCheck(chess)}
        {...boardLook(store)}
      />

      {!over && (
        <>
          <p className="hint center small">
            {solverColor === "w" ? "White" : "Black"} to move. {ply > 1 ? "Keep going, the line continues." : "Find the best move."}
          </p>
          {tip.text && <TipStrip text={tip.text} />}
          {hint && !tip.text && <TipStrip text={themeTip(puzzle.t) || "The highlighted piece moves."} />}
          <div className="btnrow toolrow">
            <button className="linkbtn" onClick={takeHint} disabled={hint || rec.hearts <= 1}>
              💡 Hint (costs a heart)
            </button>
          </div>
        </>
      )}

      {solved && (
        <p className="okmsg center">
          {mode === "practice"
            ? `✓ Solved with ${hearts(rec.hearts)} left (practice)`
            : mode === "late"
              ? `✓ Solved late with ${hearts(rec.hearts)} left`
              : `✓ Solved with ${hearts(rec.hearts)} left`}
        </p>
      )}
      {failed && (
        <>
          <p className="warn center">
            {mode === "today" ? "Out of hearts. The streak starts again tomorrow." : "Out of hearts."}
          </p>
          {ply < moves.length && (
            <div className="btnrow toolrow">
              <span className="hint small">The arrow shows {uciToSan(chess.fen(), expected) || expected}.</span>
              <button
                className="linkbtn"
                onClick={() => {
                  setShowing(true);
                  setPly((p) => Math.min(p + 2, moves.length));
                }}
              >
                Play it
              </button>
            </div>
          )}
        </>
      )}

      {over && (
        <div className="btnrow endrow">
          {mode === "practice" && (
            <button className="bigbtn" onClick={retry}>
              Try again
            </button>
          )}
          {mode === "today" ? (
            <>
              <button className="bigbtn" onClick={() => nav("puzzles", { set: "mix" })}>
                More puzzles
              </button>
              <span className="hint small">A new daily puzzle tomorrow.</span>
            </>
          ) : (
            <button className={mode === "practice" ? "linkbtn" : "bigbtn"} onClick={() => open(today)}>
              Today's puzzle
            </button>
          )}
        </div>
      )}

      <DailyCalendar store={store} today={today} selected={date} onPick={open} />
    </div>
  );
}

export function DailyCalendar({ store, today, selected, onPick }) {
  const log = store.dailyLog || {};
  const [y0, m0] = (selected || today).split("-").map(Number);
  const [ty, tm] = today.split("-").map(Number);
  const [offset, setOffset] = useState(0);
  const d = new Date(y0, m0 - 1 + offset, 1, 12);
  const atThisMonth = d.getFullYear() === ty && d.getMonth() === tm - 1;
  const weeks = monthGrid(d.getFullYear(), d.getMonth());
  const best = bestStreak(log);
  return (
    <div className="card dailycal">
      <div className="cal-head">
        <button type="button" className="iconbtn" aria-label="Previous month" onClick={() => setOffset((o) => o - 1)}>
          <ChevronLeft aria-hidden="true" />
        </button>
        <span>{d.toLocaleDateString(undefined, { month: "long", year: "numeric" })}</span>
        <button type="button" className="iconbtn" aria-label="Next month" disabled={atThisMonth} onClick={() => setOffset((o) => o + 1)}>
          <ChevronRight aria-hidden="true" />
        </button>
      </div>
      <div className="cal-grid">
        {["M", "T", "W", "T", "F", "S", "S"].map((l, i) => (
          <span key={i} className="cal-dow">
            {l}
          </span>
        ))}
        {weeks.flat().map((day, i) => {
          if (!day) return <span key={i} className="cal-day pad" />;
          const { kind, result } = dailyDay(store, day, today);
          const cls =
            "cal-day" +
            (result ? " " + result : "") +
            (kind === "late" ? " late" : "") +
            (day === today ? " today" : "") +
            (day === selected ? " sel" : "");
          if (kind === "future") return <span key={i} className={cls + " future"}>{Number(day.slice(8))}</span>;
          const what = result ? (kind === "late" ? `${result} late` : result) : kind === "late" ? "started" : "not played";
          return (
            <button
              key={i}
              type="button"
              className={cls}
              aria-label={`${dayLabel(day)}: ${what}`}
              aria-current={day === selected ? "date" : undefined}
              onClick={() => onPick(day)}
            >
              {Number(day.slice(8))}
            </button>
          );
        })}
      </div>
      <p className="hint small">
        Tap any day to play its puzzle. Filled: solved on the day. Outlined: solved late, which doesn't count toward the
        streak.
      </p>
      <p className="hint small">Best streak: {best} day{best === 1 ? "" : "s"}</p>
    </div>
  );
}
