import { useEffect, useState } from "react";
import Face from "./Face.jsx";
import { coachLine, coachMoment, COACH_WORDS } from "./coachVoice.js";
import { sayMs } from "./Speech.jsx";
import { CLASSIFICATIONS } from "./review.js";

/**
 * Your opponent as your coach: its face, a line in its own voice, then the
 * explanation. With the bot's chat muted there's no line, only the coaching.
 */
export default function CoachStrip({ persona, muted, ply, nudge, hint, note, prompt, onTakeback, onPickAnother, onPlayAnyway }) {
  const words = COACH_WORDS[persona.lang] || COACH_WORDS.en;
  const now = coachMoment({ nudge, hint, note, prompt });
  // a comment on your move keeps its line while the bot answers
  const at = now && ["slip", "blunder", "praise"].includes(now.moment) ? note.ply : ply;
  const line = now && !muted ? coachLine(persona, now.moment, at) : null;
  const [talking, setTalking] = useState(false);
  useEffect(() => {
    if (!line) return undefined;
    setTalking(true);
    const timer = setTimeout(() => setTalking(false), sayMs(line));
    return () => {
      clearTimeout(timer);
      setTalking(false);
    };
  }, [line, now?.moment, at]);

  if (!now) {
    return (
      <div className="coachstrip quiet" aria-live="polite">
        <span className="coachtag">{words.coach}</span>
        <p>{words.quiet}</p>
      </div>
    );
  }
  const { moment, mood } = now;
  const info = note && CLASSIFICATIONS[note.cls];
  const kind = { check: "cs-check", hint: "", prompt: "cs-prompt", praise: "cs-praise" }[moment] ?? "cs-warn";
  const tag = { check: words.check, hint: words.hint }[moment] || (kind === "cs-warn" && info ? words[note.cls] || info.label : words.coach);
  return (
    <div className={`coachstrip withface ${kind}`} role={nudge ? "alert" : undefined} aria-live="polite" style={{ "--cls": info?.color }}>
      <span key={moment + at} className="coach-ava">
        <Face persona={persona} mood={mood} talking={talking} />
      </span>
      <div className="coachbody">
        <span className="coachtag">{tag}</span>
        {line && <p className="coachsay">{line}</p>}
        <p>
          {moment === "check" && `${words.before(nudge.san)} ${nudge.text}`}
          {moment === "hint" && (hint.step === 1 ? hint.text : words.arrow)}
          {moment === "prompt" && prompt}
          {["slip", "blunder", "praise"].includes(moment) && note.text}
          {kind === "cs-warn" && prompt && <span className="cs-also"> {prompt}</span>}
        </p>
        {moment === "check" && (
          <div className="checkbtns">
            <button type="button" className="chip sel" onClick={onPickAnother}>
              {words.another}
            </button>
            <button type="button" className="linkbtn" onClick={onPlayAnyway}>
              {words.anyway}
            </button>
          </div>
        )}
        {kind === "cs-warn" && onTakeback && (
          <button type="button" className="linkbtn" onClick={onTakeback}>
            {words.back}
          </button>
        )}
      </div>
    </div>
  );
}
