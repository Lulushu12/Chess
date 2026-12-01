import { useCallback, useEffect, useRef, useState } from "react";
import { NumInput, SettingRow, Toggle, useConfirm, useToast } from "@shared/ui.jsx";
import { useBackGuard } from "@shared/useHistoryNav.js";
import { useWakeLock } from "@shared/useWakeLock.js";
import { audio } from "@shared/audio.js";
import { vibrate } from "@shared/haptics.js";
import { House, Pause, Play, RotateCcw, SlidersHorizontal, Star, X } from "lucide-react";
import { TopBar } from "./ui.jsx";
import {
  BEEP_TIME_MS,
  BONUS_LABELS,
  DELAY_MODES,
  LOW_TIME_MS,
  PRESETS,
  TENTHS_OPTIONS,
  controlLabel,
  delayLeftMs,
  flagIfOut,
  fmtClock,
  freshClock,
  inProgress,
  isRunning,
  normalizeControl,
  pauseClock,
  pressClock,
  remainingMs,
  resetClock,
  sameControl,
  togglePause,
} from "./clock.js";

// The chess clock (moved here from the Games app): a setup screen with
// presets, favourites and a custom control, then two big buttons that fill
// the screen, the far one turned to face the other player.
export default function ClockScreen({ store, setStore, nav, view }) {
  const [confirm, confirmSheet] = useConfirm();
  const game = store.clock;

  const updateClock = useCallback(
    (fn) =>
      setStore((s) => {
        if (!s.clock) return s;
        const next = fn(s.clock);
        return next === s.clock ? s : { ...s, clock: { ...next, updatedAt: Date.now() } };
      }),
    [setStore]
  );
  const updatePrefs = useCallback((fn) => setStore((s) => ({ ...s, clockPrefs: fn(s.clockPrefs) })), [setStore]);

  const fromClock = !!view.setup && !!game;

  const start = async (control, { custom }) => {
    if (inProgress(game)) {
      const ok = await confirm({
        title: "Start a new clock?",
        message: "The current clock will be discarded.",
        confirmLabel: "New clock",
        danger: true,
      });
      if (!ok) return;
    }
    setStore((s) => ({
      ...s,
      clock: freshClock(control),
      clockPrefs: { ...s.clockPrefs, last: control, lastCustom: custom ? control : s.clockPrefs.lastCustom },
    }));
    if (fromClock) nav("clock");
  };

  const screen =
    !game || fromClock ? (
      <ClockSetup
        prefs={store.clockPrefs}
        onPrefs={updatePrefs}
        onStart={start}
        onBack={() => nav(fromClock ? "clock" : "home")}
        running={inProgress(game)}
      />
    ) : (
      <ClockFace
        game={game}
        prefs={store.clockPrefs}
        onChange={updateClock}
        onReset={() => updateClock(resetClock)}
        onSettings={() => nav("clock", { setup: true })}
        onHome={() => nav("home")}
        confirm={confirm}
      />
    );

  return (
    <>
      {screen}
      {confirmSheet}
    </>
  );
}

const BONUS_HINTS = {
  none: "No time added.",
  fischer: "Seconds added after every move.",
  bronstein: "Time used is refunded after each move, up to the delay.",
  simple: "The clock waits this long before counting down each move.",
};

function ClockSetup({ prefs, onPrefs, onStart, onBack, running }) {
  const toast = useToast();
  const isFavourite = (c) => prefs.favourites.some((f) => sameControl(f, c));
  const [custom, setCustom] = useState(
    () =>
      !!prefs.last &&
      sameControl(prefs.last, prefs.lastCustom) &&
      !PRESETS.some((p) => sameControl(p, prefs.last)) &&
      !prefs.favourites.some((f) => sameControl(f, prefs.last))
  );
  const [draft, setDraft] = useState(() => normalizeControl(prefs.lastCustom));
  const [picked, setPicked] = useState(() => normalizeControl(prefs.last || PRESETS[3]));
  const [editFav, setEditFav] = useState(false);

  const selected = custom ? normalizeControl(draft) : picked;
  const favSelected = isFavourite(selected);

  const choose = (c) => {
    setCustom(false);
    setPicked(normalizeControl(c));
  };

  const editDraft = (patch) => {
    setCustom(true);
    setDraft((d) => {
      const n = { ...d, ...patch };
      if (n.bonus !== "none" && !n.bonusSec) n.bonusSec = 2;
      return n;
    });
  };

  const saveFavourite = () => {
    if (favSelected) return;
    onPrefs((p) => ({ ...p, favourites: [...p.favourites, selected] }));
    toast(`${controlLabel(selected)} saved to favourites`);
  };

  const removeFavourite = (c, index) => {
    onPrefs((p) => ({ ...p, favourites: p.favourites.filter((f) => !sameControl(f, c)) }));
    toast.undo(`${controlLabel(c)} removed`, () =>
      onPrefs((p) => {
        if (p.favourites.some((f) => sameControl(f, c))) return p;
        const favourites = [...p.favourites];
        favourites.splice(Math.min(index, favourites.length), 0, c);
        return { ...p, favourites };
      })
    );
  };

  const start = () => {
    audio.ensure();
    onStart(selected, { custom });
  };

  const setPref = (key) => (v) => onPrefs((p) => ({ ...p, [key]: v }));
  const isSel = (c) => !custom && sameControl(picked, c);

  return (
    <div className="page clocksetup">
      <TopBar title="Clock" sub="Choose a time control" onBack={onBack} />

      {prefs.favourites.length > 0 && (
        <>
          <div className="clk-head">
            <h2>Favourites</h2>
            <button type="button" className="linkbtn" onClick={() => setEditFav((v) => !v)}>
              {editFav ? "Done" : "Edit"}
            </button>
          </div>
          <div className="chips">
            {prefs.favourites.map((f, i) =>
              editFav ? (
                <button
                  type="button"
                  key={controlLabel(f)}
                  className="chip clk-chip clk-remove"
                  onClick={() => removeFavourite(f, i)}
                  aria-label={`Remove ${controlLabel(f)} from favourites`}
                >
                  <X aria-hidden="true" /> {controlLabel(f)}
                </button>
              ) : (
                <button
                  type="button"
                  key={controlLabel(f)}
                  className={"chip clk-chip" + (isSel(f) ? " sel" : "")}
                  onClick={() => choose(f)}
                  aria-pressed={isSel(f)}
                >
                  <Star aria-hidden="true" /> {controlLabel(f)}
                </button>
              )
            )}
          </div>
        </>
      )}

      <h2>Presets</h2>
      <div className="chips">
        {PRESETS.map((p) => (
          <button
            type="button"
            key={controlLabel(p)}
            className={"chip clk-chip" + (isSel(p) ? " sel" : "")}
            onClick={() => choose(p)}
            aria-pressed={isSel(p)}
          >
            {controlLabel(p)}
          </button>
        ))}
        <button
          type="button"
          className={"chip clk-chip" + (custom ? " sel" : "")}
          onClick={() => setCustom(true)}
          aria-pressed={custom}
        >
          Custom {controlLabel(draft)}
        </button>
      </div>

      {custom && (
        <div className="card">
          <SettingRow label="Minutes per side">
            <NumInput
              value={draft.minutes}
              min={1}
              max={180}
              step={1}
              label="Minutes per side"
              onChange={(v) => editDraft({ minutes: v })}
            />
          </SettingRow>
          <div className="flabel">Bonus</div>
          <div className="chips">
            {DELAY_MODES.map((m) => (
              <button
                type="button"
                key={m}
                className={"chip" + (draft.bonus === m ? " sel" : "")}
                onClick={() => editDraft({ bonus: m })}
                aria-pressed={draft.bonus === m}
              >
                {BONUS_LABELS[m]}
              </button>
            ))}
          </div>
          <p className="hint small">{BONUS_HINTS[draft.bonus]}</p>
          {draft.bonus !== "none" && (
            <SettingRow label="Seconds">
              <NumInput
                value={draft.bonusSec}
                min={1}
                max={120}
                step={1}
                label="Bonus seconds"
                onChange={(v) => editDraft({ bonusSec: v })}
              />
            </SettingRow>
          )}
        </div>
      )}

      <div className="btnrow endrow">
        <button type="button" className="linkbtn" onClick={saveFavourite} disabled={favSelected} aria-pressed={favSelected}>
          <Star aria-hidden="true" className={favSelected ? "clk-starred" : undefined} />
          {favSelected ? `${controlLabel(selected)} is a favourite` : `Save ${controlLabel(selected)} as favourite`}
        </button>
      </div>

      <h2>Sound and display</h2>
      <div className="card">
        <SettingRow label="Sounds" hint="Tap clicks, low-time beeps, flag alarm">
          <Toggle label="Sounds" checked={prefs.sound} onChange={setPref("sound")} />
        </SettingRow>
        <SettingRow label="Vibration">
          <Toggle label="Vibration" checked={prefs.vibrate} onChange={setPref("vibrate")} />
        </SettingRow>
        <div className="flabel">Show tenths of a second below</div>
        <div className="chips" role="radiogroup" aria-label="Show tenths of a second below">
          {TENTHS_OPTIONS.map((n) => (
            <button
              type="button"
              key={n}
              role="radio"
              aria-checked={prefs.tenthsSec === n}
              className={"chip" + (prefs.tenthsSec === n ? " sel" : "")}
              onClick={() => setPref("tenthsSec")(n)}
            >
              {n === 0 ? "Never" : `${n}s`}
            </button>
          ))}
        </div>
      </div>

      {running && <p className="warn">Starting a new clock discards the one in progress.</p>}
      <button type="button" className="bigbtn start" onClick={start}>
        Start {controlLabel(selected)}
      </button>
    </div>
  );
}

const FLAG_BUZZ = [400, 120, 400, 120, 400];

function ClockFace({ game, prefs, onChange, onReset, onSettings, onHome, confirm }) {
  const toast = useToast();
  const [, setTick] = useState(0);
  const gameRef = useRef(game);
  gameRef.current = game;
  const prefsRef = useRef(prefs);
  prefsRef.current = prefs;
  const changeRef = useRef(onChange);
  changeRef.current = onChange;
  const beepRef = useRef({ side: null, sec: null });
  const flagRef = useRef(game.flagged);

  const running = isRunning(game);
  useWakeLock(running);

  // Redraw ten times a second while running; beep each second under 10 s,
  // and flag the side to move when their time is gone.
  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => {
      const g = gameRef.current;
      const now = Date.now();
      if (!isRunning(g)) return;
      const left = remainingMs(g, now)[g.activeSide];
      if (left <= 0) {
        changeRef.current((x) => flagIfOut(x, Date.now()));
        return;
      }
      if (left < BEEP_TIME_MS) {
        const sec = Math.ceil(left / 1000);
        const last = beepRef.current;
        if (last.side !== g.activeSide || last.sec !== sec) {
          beepRef.current = { side: g.activeSide, sec };
          audio.play("lowTime", { enabled: prefsRef.current.sound });
        }
      }
      setTick((t) => (t + 1) % 1000000);
    }, 100);
    return () => clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (flagRef.current == null && game.flagged != null) {
      audio.play("fail", { enabled: prefsRef.current.sound });
      vibrate(FLAG_BUZZ, { enabled: prefsRef.current.vibrate });
    }
    flagRef.current = game.flagged;
  }, [game.flagged]);

  const pause = useCallback(() => {
    const now = Date.now();
    changeRef.current((g) => pauseClock(g, now));
  }, []);

  // Back (browser or Android) while the clock runs pauses it first.
  useBackGuard(running, () => {
    pause();
    toast("Clock paused. Press back again to leave.");
  });

  const tap = useCallback((side) => {
    const g = gameRef.current;
    if (g.flagged != null || g.paused) return;
    if (g.started && g.activeSide !== side) return;
    const now = Date.now();
    audio.ensure();
    audio.play("click", { enabled: prefsRef.current.sound });
    vibrate("tap", { enabled: prefsRef.current.vibrate });
    changeRef.current((x) => pressClock(x, side, now));
  }, []);

  const onTogglePause = () => {
    audio.ensure();
    const now = Date.now();
    onChange((g) => togglePause(g, now));
  };

  // Space presses the running side's button, for a keyboard beside the board.
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== " " && e.code !== "Space") return;
      if (document.querySelector(".sheet-backdrop")) return;
      const g = gameRef.current;
      if (!isRunning(g)) return;
      e.preventDefault();
      tap(g.activeSide);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [tap]);

  const leaveOr = (fn) => () => {
    if (isRunning(gameRef.current)) {
      pause();
      toast("Clock paused. Tap again to leave.");
      return;
    }
    fn();
  };

  const reset = async () => {
    const g = gameRef.current;
    if (inProgress(g)) {
      if (isRunning(g)) pause();
      const ok = await confirm({
        title: "Reset the clock?",
        message: "Both sides go back to the start of this time control.",
        confirmLabel: "Reset",
        danger: true,
      });
      if (!ok) return;
    }
    onReset();
  };

  const tenthsMs = (prefs.tenthsSec ?? 20) * 1000;
  const now = Date.now();
  const times = remainingMs(game, now);
  const delayLeft = delayLeftMs(game, now);
  const moves = game.moves || [0, 0];

  const zone = (side) => {
    const ms = times[side];
    const active = game.started && game.flagged == null && game.activeSide === side;
    const classes = ["cc-zone", side === 0 ? "top" : "bottom"];
    if (game.flagged === side) classes.push("flagged");
    else if (game.flagged != null) classes.push("won");
    else if (active && !game.paused) classes.push("active");
    else if (active && game.paused) classes.push("waiting");
    if (game.started && game.flagged == null && ms < LOW_TIME_MS) {
      classes.push("low");
      if (active && !game.paused) classes.push("pulse");
    }
    let status = "";
    if (game.flagged === side) status = "Flag fell";
    else if (game.flagged != null) status = "Wins on time";
    else if (!game.started) status = side === 0 ? "Tap to start bottom clock" : "Tap to start top clock";
    else if (game.paused) status = "Paused";
    else if (active && delayLeft > 0) status = `Delay ${(delayLeft / 1000).toFixed(1)}`;
    return (
      <button
        type="button"
        className={classes.join(" ")}
        aria-label={`${side === 0 ? "Top" : "Bottom"} clock, ${fmtClock(ms, tenthsMs)}`}
        onPointerDown={(e) => {
          if (e.pointerType === "mouse" && e.button !== 0) return;
          tap(side);
        }}
        onClick={(e) => {
          // keyboard activation (Enter on a focused button) has no pointerdown
          if (e.detail === 0) tap(side);
        }}
        onContextMenu={(e) => e.preventDefault()}
      >
        <span className="cc-face">
          <span className="cc-time">{fmtClock(ms, tenthsMs)}</span>
          <span className="cc-meta">
            <span>Moves {moves[side]}</span>
            {status && <span className="cc-status">{status}</span>}
          </span>
        </span>
      </button>
    );
  };

  const pauseLabel = game.paused ? "Resume" : "Pause";
  const PauseIcon = game.paused ? Play : Pause;
  const pauseDisabled = !game.started || game.flagged != null;
  const moveNo = Math.max(moves[0], moves[1]) + (game.started ? 1 : 0);

  return (
    <div className="chessclock">
      {zone(0)}

      <div className="cc-mid">
        <div className="cc-strip cc-strip-top">
          <button
            type="button"
            className="iconbtn cc-btn"
            aria-label={`${pauseLabel} (top player)`}
            title={pauseLabel}
            onClick={onTogglePause}
            disabled={pauseDisabled}
          >
            <PauseIcon aria-hidden="true" />
          </button>
          <span className="cc-label">{game.presetLabel}</span>
          <span className="cc-count">#{moveNo}</span>
        </div>
        <div className="cc-strip">
          <button type="button" className="iconbtn cc-btn" aria-label="Home" title="Home" onClick={leaveOr(onHome)}>
            <House aria-hidden="true" />
          </button>
          <button type="button" className="iconbtn cc-btn" aria-label="Reset" title="Reset" onClick={reset}>
            <RotateCcw aria-hidden="true" />
          </button>
          <span className="cc-label">{game.presetLabel}</span>
          <button
            type="button"
            className="iconbtn cc-btn cc-pause"
            aria-label={pauseLabel}
            title={pauseLabel}
            onClick={onTogglePause}
            disabled={pauseDisabled}
          >
            <PauseIcon aria-hidden="true" />
          </button>
          <button
            type="button"
            className="iconbtn cc-btn"
            aria-label="Time control and settings"
            title="Time control and settings"
            onClick={leaveOr(onSettings)}
          >
            <SlidersHorizontal aria-hidden="true" />
          </button>
        </div>
      </div>

      {zone(1)}
    </div>
  );
}
