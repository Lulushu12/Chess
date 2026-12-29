import { useCallback, useEffect, useRef } from "react";

// Going Home goes back to the Home you came from instead of stacking a new one
// on top, so the phone's back button can't walk into a finished game or an old
// review. Each history entry records how many entries sit under it (`depth`).
export function useHomeNav({ nav: push, replace }) {
  // useHistoryNav rewrites the current entry on load, so read its depth first.
  const loaded = useRef(undefined);
  if (loaded.current === undefined) loaded.current = window.history.state?.depth || 0;
  useEffect(() => mark(loaded.current), []);

  return useCallback(
    (view) => {
      const { depth = 0, __backGuard } = window.history.state || {};
      const guarded = __backGuard != null;
      // A guarded screen (a game under way) reads any step back as "leave?",
      // so there a new entry goes on top, as for every other screen.
      if (view.screen !== "home" || guarded) {
        push(view);
        mark(depth + (guarded ? 2 : 1)); // the guard's own entry stays underneath
        return;
      }
      const land = () => {
        replace(view); // the bottom entry isn't Home when the app reopened elsewhere
        mark(0);
      };
      if (depth === 0) return land();
      window.addEventListener("popstate", land, { once: true });
      window.history.go(-depth);
    },
    [push, replace]
  );
}

function mark(depth) {
  window.history.replaceState({ ...window.history.state, depth }, "");
}
