import { audio } from "@shared/audio.js";
import { vibrate } from "@shared/haptics.js";

const tone = audio.tone;

// Recorded sounds (public/sounds, CC0 from Kenney: see the LICENSE files
// there). They're decoded into the shared AudioContext once it exists; until
// then, or if a file fails, the synthesized tone below plays instead.
const SAMPLES = ["move", "move2", "capture", "check", "win", "wrong", "chat"];
const buffers = {};
let loading = null;

function loadSamples(ctx) {
  if (loading || typeof fetch === "undefined") return;
  const base = (import.meta.env?.BASE_URL || "/") + "sounds/";
  loading = Promise.all(
    SAMPLES.map((name) =>
      fetch(base + name + ".mp3")
        .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status))))
        .then((data) => new Promise((ok, no) => ctx.decodeAudioData(data, ok, no)))
        .then((buf) => {
          buffers[name] = buf;
        })
        .catch(() => {}),
    ),
  );
}

/** Play a recorded sound; false if it isn't ready, so the caller can fall back. */
function sample(name, { when = 0, gain = 1, rate = 1 } = {}) {
  const ctx = audio.ensure();
  if (!ctx) return false;
  loadSamples(ctx);
  const buf = buffers[name];
  if (!buf) return false;
  try {
    const src = ctx.createBufferSource();
    const g = ctx.createGain();
    src.buffer = buf;
    src.playbackRate.value = rate;
    g.gain.value = gain;
    src.connect(g).connect(ctx.destination);
    src.start(ctx.currentTime + when);
    return true;
  } catch {
    return false;
  }
}

// The synthesized originals, kept as the fallback.
const synth = {
  move: () => tone(420, 0.07, { type: "triangle", gain: 0.12, attack: 0.008 }),
  capture: () => {
    tone(300, 0.06, { type: "square", gain: 0.1, attack: 0.008 });
    tone(180, 0.09, { type: "triangle", gain: 0.14, when: 0.02, attack: 0.008 });
  },
  check: () => {
    tone(660, 0.09, { gain: 0.14, attack: 0.008 });
    tone(880, 0.12, { gain: 0.12, when: 0.08, attack: 0.008 });
  },
  castle: () => {
    tone(420, 0.06, { type: "triangle", gain: 0.12, attack: 0.008 });
    tone(400, 0.07, { type: "triangle", gain: 0.12, attack: 0.008, when: 0.09 });
  },
  promote: () => {
    tone(420, 0.06, { type: "triangle", gain: 0.12, attack: 0.008 });
    tone(630, 0.07, { type: "triangle", gain: 0.12, attack: 0.008, when: 0.09 });
  },
  chat: () => tone(760, 0.05, { gain: 0.06, attack: 0.008 }),
  gameEnd: audio.success,
  lose: audio.fail,
};

export const sounds = {
  move: () => sample("move") || synth.move(),
  capture: () => sample("capture") || synth.capture(),
  // two pieces land: king, then rook
  castle: () => (sample("move") && sample("move2", { when: 0.11 })) || synth.castle(),
  check: () => (sample("move") && sample("check", { when: 0.04, gain: 0.9 })) || synth.check(),
  // the pawn lands, then the new piece: a second, higher knock
  promote: () => (sample("move") && sample("move2", { when: 0.09, gain: 0.9, rate: 1.5 })) || synth.promote(),
  chat: () => sample("chat", { gain: 0.8 }) || synth.chat(),
  gameEnd: () => sample("win") || synth.gameEnd(),
  lose: () => sample("wrong") || synth.lose(),
  lowTime: audio.lowTime,
};

if (typeof document !== "undefined") {
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") audio.ensure();
  });
  // Browsers only start audio inside a tap; the first tap anywhere unlocks it
  // and loads the recordings, so even the first move sounds right.
  const unlock = () => {
    const ctx = audio.ensure();
    if (ctx) loadSamples(ctx);
  };
  document.addEventListener("pointerdown", unlock, { once: true, capture: true });
  document.addEventListener("keydown", unlock, { once: true, capture: true });
}

export function play(store, name) {
  if (store.settings.sounds) sounds[name]?.();
}

/** The blip when a bot says something: off unless asked for in Settings. */
export function playChat(store) {
  if (store.settings.chatSound) play(store, "chat");
}

export function buzz(store, pattern = 15) {
  vibrate(pattern, { enabled: store.settings.haptics });
}

// Move cues are played by the board itself (Board.jsx, via moveFeedback.js),
// which has no store: App keeps these preferences in step with Settings.
let cuePrefs = { sounds: true, haptics: true };
export function setCuePrefs(settings) {
  cuePrefs = { sounds: settings?.sounds !== false, haptics: settings?.haptics !== false };
}

const CUE_BUZZ = { move: 12, capture: 22, castle: 18, promote: [15, 40, 15], check: [20, 50, 20] };

/** The sound and buzz for one move: "move", "capture", "check", "castle" or "promote". */
export function moveCue(kind) {
  if (cuePrefs.sounds) (sounds[kind] || sounds.move)();
  vibrate(CUE_BUZZ[kind] ?? 12, { enabled: cuePrefs.haptics });
}
