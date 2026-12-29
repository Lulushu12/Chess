import { useEffect, useRef, useState } from "react";

const MS_PER_CHAR = 18;
/** How long a line takes to type out. */
export const sayMs = (text) => text.length * MS_PER_CHAR + 250;
const calm = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/**
 * What a bot says, in a speech bubble that types itself out. The words already
 * there when the screen opens (a resumed game) just show. The whole line keeps
 * its space from the start, so nothing under the bubble moves.
 */
export default function Speech({ text }) {
  const opened = useRef(text);
  const [n, setN] = useState(Infinity);
  useEffect(() => {
    if (!text || text === opened.current || calm()) {
      setN(Infinity);
      return undefined;
    }
    opened.current = null;
    let i = 0;
    setN(0);
    const timer = setInterval(() => {
      i += 1;
      setN(i);
      if (i >= text.length) clearInterval(timer);
    }, MS_PER_CHAR);
    return () => clearInterval(timer);
  }, [text]);
  return (
    <div className={"plate-say" + (text ? "" : " empty")} aria-live="polite">
      {text && (
        <>
          <span className="sr-only">{text}</span>
          <span aria-hidden="true">
            {text.slice(0, n)}
            <span className="untyped">{n < text.length ? text.slice(n) : ""}</span>
          </span>
        </>
      )}
    </div>
  );
}
