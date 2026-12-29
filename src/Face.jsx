import { memo } from "react";
import { faceOf } from "./faces.js";

// A bot's face, drawn from the words in faces.js on a 100 x 100 grid. The mood
// changes the eyes, brows and mouth; styles.css adds the blink and the talking.
//   calm | happy | sad | shock | smug | think | concern

const INK = "#2b211c";
const mix = (hex, k) => {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k)));
  return `rgb(${c((n >> 16) & 255)},${c((n >> 8) & 255)},${c(n & 255)})`;
};

const CAP = "M29 43C27 22 38 15 50 15S73 22 71 43C69 34 63 27 50 26 37 27 31 34 29 43Z";
const CENTRE = "M29 48C26 23 39 16 50 16S74 23 71 48C69 37 61 30 50 25 39 30 31 37 29 48Z";
const HAIR_BACK = {
  afro: <circle cx="50" cy="37" r="30" />,
  bob: <path d="M26 44C23 18 39 12 50 12S77 18 74 44L75 64C70 70 30 70 25 64Z" />,
  long: <path d="M26 44C23 18 39 12 50 12S77 18 74 44L78 84C66 90 34 90 22 84Z" />,
  waves: <path d="M26 42C22 18 39 11 50 11S78 18 74 42C80 48 74 54 79 60 82 68 74 74 70 74H30C26 74 18 68 21 60 26 54 20 48 26 42Z" />,
  bun: <circle cx="50" cy="12" r="10" />,
  pony: <path d="M66 20C84 18 88 40 80 66 76 58 74 40 66 32Z" />,
  pigtails: <><circle cx="22" cy="44" r="10" /><circle cx="78" cy="44" r="10" /></>,
  braids: <>{[50, 60, 70, 80].map((y, i) => <g key={y}><circle cx="27" cy={y} r={6 - i * 0.6} /><circle cx="73" cy={y} r={6 - i * 0.6} /></g>)}</>,
};
const HAIR_FRONT = {
  balding: <><path d="M31 34C25 36 26 48 31 50Z" /><path d="M69 34C75 36 74 48 69 50Z" /></>,
  buzz: <path d="M30 38C30 24 40 18 50 18S70 24 70 38C66 30 60 26 50 26S34 30 30 38Z" />,
  short: <path d="M29 44C26 22 38 14 50 14S74 22 71 44C70 37 67 32 63 29 54 33 42 32 37 28 33 32 30 37 29 44Z" />,
  side: <path d="M29 44C25 20 41 12 54 14 69 15 74 28 71 44 70 37 68 33 64 30 53 32 43 28 40 23 38 30 31 35 29 44Z" />,
  slick: <path d="M30 41C27 19 44 12 57 14 70 17 73 28 70 41 67 30 60 25 51 24S34 29 30 41Z" />,
  messy: <path d="M28 44C24 36 26 26 32 24 30 18 38 14 42 17 46 10 56 11 57 16 64 12 71 18 69 24 76 28 75 38 71 44 70 37 67 33 63 31 58 34 54 30 50 33 46 30 41 34 37 31 33 34 30 38 28 44Z" />,
  spiky: <path d="M28 42 25 28 33 29 33 16 42 22 48 9 54 21 64 13 65 25 75 24 72 42C69 36 66 32 62 31 52 34 42 33 37 31 33 34 30 38 28 42Z" />,
  curly: <>{[[31, 36, 6], [32, 27, 7], [39, 20, 7], [48, 17, 7.5], [58, 18, 7], [66, 24, 7], [69, 33, 6]].map(([x, y, r]) => <circle key={x + "-" + y} cx={x} cy={y} r={r} />)}</>,
  afro: <path d={CAP} />,
  bob: <path d="M29 48C27 22 39 15 50 15S73 22 71 48C70 40 69 36 67 33H33C31 36 30 40 29 48Z" />,
  long: <path d={CENTRE} />,
  waves: <path d="M29 48C25 21 40 14 52 15 70 16 74 28 71 48 70 38 66 32 60 29 52 34 40 34 36 32 32 37 30 42 29 48Z" />,
  bun: <path d={CAP} />,
  pony: <path d={CAP} />,
  pigtails: <path d={CENTRE} />,
  braids: <path d={CENTRE} />,
};

function Hat({ kind, c }) {
  const dark = mix(c, -0.28);
  switch (kind) {
    case "cap":
      return <><path fill={c} d="M28 33C27 16 39 11 50 11S73 16 72 33Z" /><path fill={dark} d="M27 31H70C80 31 86 35 84 38 72 36 44 35 27 36Z" /></>;
    case "flatcap":
      return <><path fill={c} d="M25 32C24 17 42 12 57 13 72 15 80 24 77 33 60 27 40 28 25 32Z" /><path fill={dark} d="M26 33C40 28 60 28 77 33 66 35 38 35 26 37Z" /></>;
    case "beanie":
      return <><circle cx="50" cy="8" r="5" fill={mix(c, 0.35)} /><path fill={c} d="M28 32C27 14 39 9 50 9S73 14 72 32Z" /><rect x="26" y="27" width="48" height="8" rx="4" fill={dark} /></>;
    case "fedora":
      return <><path fill={c} d="M33 28C33 9 42 7 50 11 58 7 67 9 67 28Z" /><rect x="33" y="22" width="34" height="6" fill={dark} /><ellipse cx="50" cy="29.500" rx="31" ry="4.500" fill={c} /></>;
    case "straw":
      return <><path fill={c} d="M34 27C34 11 41 9 50 9S66 11 66 27Z" /><rect x="34" y="20" width="32" height="6" fill="#a8442f" /><ellipse cx="50" cy="28.500" rx="36" ry="5.500" fill={mix(c, 0.2)} /></>;
    case "bucket":
      return <><path fill={c} d="M34 26C34 12 41 10 50 10S66 12 66 26Z" /><path fill={dark} d="M34 24H66L76 35C62 31 38 31 24 35Z" /></>;
    case "tophat":
      return <><rect x="34" y="0" width="32" height="28" rx="2" fill={c} /><rect x="34" y="20" width="32" height="6" fill="#7b2f3a" /><ellipse cx="50" cy="28.500" rx="27" ry="4" fill={mix(c, 0.12)} /></>;
    case "beret":
      return <><path fill={c} d="M26 30C22 16 44 8 62 12 78 15 82 26 72 30Z" /><rect x="29" y="27" width="42" height="5" rx="2.500" fill={dark} /></>;
    case "scarf":
      return (
        <>
          <path fill={c} fillRule="evenodd" d="M50 9C32 9 23 24 24 46 25 64 36 76 50 78 64 76 75 64 76 46 77 24 68 9 50 9ZM50 25C62 25 68 34 68 46 68 60 60 69 50 69S32 60 32 46C32 34 38 25 50 25Z" />
          <path fill={dark} d="M44 75 50 71 56 75 60 88 50 82 40 88Z" />
          {[[36, 20], [50, 15.5], [64, 20], [28, 34], [72, 34], [28, 52], [72, 52]].map(([x, y]) => <circle key={x + "-" + y} cx={x} cy={y} r="1.900" fill={mix(c, 0.6)} />)}
        </>
      );
    case "hood":
      return <path fill={c} fillRule="evenodd" d="M50 4C28 6 18 28 20 52 22 72 32 84 50 88 68 84 78 72 80 52 82 28 72 6 50 4ZM50 21C63 21 70 32 70 46 70 62 61 71 50 71S30 62 30 46C30 32 37 21 50 21Z" />;
    case "ninja":
      return <path fill={c} fillRule="evenodd" d="M50 14C35 14 27 26 28 46 29 62 38 72 50 72S71 62 72 46C73 26 65 14 50 14ZM33 37H67C69 42 69 47 67 50H33C31 47 31 42 33 37Z" />;
    default:
      return null;
  }
}

const EYE_X = [41.5, 58.5];

function Eyes({ mood, is, y }) {
  const look = mood === "think" ? [1.6, -1.8] : [0, 0];
  const big = is.has("kid") ? 1.25 : 1;
  const wide = mood === "shock" ? 1.3 : 1;
  return (
    <g className="face-eyes" style={{ transformOrigin: `50px ${y}px` }}>
      {EYE_X.map((x, i) =>
        mood === "happy" ? (
          <path key={x} d={`M${x - 4} ${y + 1.5}Q${x} ${y - 4} ${x + 4} ${y + 1.5}`} fill="none" stroke={INK} strokeWidth="2.200" strokeLinecap="round" />
        ) : (
          <g key={x}>
            <ellipse cx={x} cy={y} rx={4.4 * big} ry={3.9 * big * wide} fill="#fffdf8" />
            <circle cx={x + look[0]} cy={y + look[1]} r={2.5 * big} fill={INK} />
            <circle cx={x + look[0] + 0.9} cy={y + look[1] - 0.9} r="0.800" fill="#fff" />
            {(mood === "smug" || is.has("flat")) && mood !== "shock" && <rect x={x - 5.5} y={y - 5.5} width="11" height="4.200" fill="var(--face-skin)" />}
            {is.has("lashes") && <path d={i ? `M${x + 3} ${y - 3}l3.200-2` : `M${x - 3} ${y - 3}l-3.200-2`} stroke={INK} strokeWidth="1.600" strokeLinecap="round" />}
          </g>
        )
      )}
    </g>
  );
}

function Brows({ mood, is, y, colour }) {
  // [outer lift, inner lift]: up is positive
  const [o, n] =
    { sad: [-1.5, 2.5], shock: [3, 3], smug: [0, 0], think: [1, 2], concern: [-0.5, 3], happy: [2, 2] }[mood] || (is.has("stern") ? [2, -1.5] : [0.5, 0.5]);
  const extra = mood === "smug" || (is.has("smirk") && mood === "calm") ? 2.5 : 0; // one brow up
  return (
    <g fill="none" stroke={colour} strokeWidth="2.300" strokeLinecap="round">
      <path d={`M36.500 ${y - o}Q41 ${y - 2 - (o + n) / 2} 45.500 ${y - n}`} />
      <path d={`M54.500 ${y - n - extra}Q59 ${y - 2 - (o + n) / 2 - extra} 63.500 ${y - o - extra}`} />
    </g>
  );
}

function Mouth({ mood, is, y }) {
  const line = (d) => <path d={d} fill="none" stroke={is.has("lipstick") ? "#b03446" : "#7a3b30"} strokeWidth={is.has("lipstick") ? 2.8 : 2.2} strokeLinecap="round" />;
  let shape;
  if (mood === "happy") shape = <path d={`M42 ${y - 1.5}H58C57.500 ${y + 6} 42.500 ${y + 6} 42 ${y - 1.5}Z`} fill="#7a2e2a" stroke="#7a2e2a" strokeLinejoin="round" />;
  else if (mood === "shock") shape = <ellipse cx="50" cy={y + 1} rx="3.200" ry="4" fill="#7a2e2a" />;
  else if (mood === "sad") shape = line(`M43.500 ${y + 3}Q50 ${y - 2.5} 56.500 ${y + 3}`);
  else if (mood === "concern") shape = line(`M45 ${y + 1.8}Q50 ${y - 0.8} 55 ${y + 1.8}`);
  else if (mood === "smug" || is.has("smirk")) shape = line(`M44 ${y + 1}Q52 ${y + 3} 57.500 ${y - 2}`);
  else if (is.has("flat") || is.has("stern") || mood === "think") shape = line(`M44.500 ${y + 0.5}H55.500`);
  else shape = line(`M43 ${y - 0.5}Q50 ${y + 5} 57 ${y - 0.5}`);
  return (
    <>
      <g className="face-mouth">{shape}</g>
      <ellipse className="face-mouth-open" cx="50" cy={y + 1} rx="4.200" ry="3.200" fill="#7a2e2a" />
    </>
  );
}

function Person({ f, mood }) {
  const { is, skin, hair, wear } = f;
  const kid = is.has("kid");
  const white = "#f1ede4";
  const beardless = f.hat === "ninja";
  const mouthY = kid ? 58 : 59.5;
  const covered = ["scarf", "hood", "ninja"].includes(f.hat);
  const back = !covered && HAIR_BACK[f.style];
  const front = covered ? null : HAIR_FRONT[f.style];
  return (
    <g style={{ "--face-skin": skin[0] }}>
      {f.hat === "hood" && <path fill={mix(f.hatColour, -0.4)} d="M50 8C30 10 24 30 25 50L30 78H70L75 50C76 30 70 10 50 8Z" />}
      {back && <g fill={mix(hair, -0.16)}>{back}</g>}
      <path fill={wear} d="M12 102C12 82 30 76 50 76S88 82 88 102Z" />
      <path fill={skin[1]} d="M42 60H58V77C58 84 42 84 42 77Z" />
      {!covered && <path fill={wear === "#e4d5b7" || wear === "#ece8e0" ? mix(wear, -0.15) : white} d="M41 77 50 86 59 77 62 80 50 93 38 80Z" />}
      <circle cx="29.500" cy="46" r="4.500" fill={skin[1]} />
      <circle cx="70.500" cy="46" r="4.500" fill={skin[1]} />
      {is.has("earrings") && <><circle cx="28.500" cy="53" r="2.200" fill="#e8c25a" /><circle cx="71.500" cy="53" r="2.200" fill="#e8c25a" /></>}
      <path fill={skin[0]} d={kid ? "M29 44C29 26 38 20 50 20S71 26 71 44C71 60 62 68 50 68S29 60 29 44Z" : "M30 42C30 26 39 20 50 20S70 26 70 42C70 60 61 71 50 71S30 60 30 42Z"} />
      {(kid || is.has("lashes")) && <g fill="#e2705f" opacity="0.280"><circle cx="37" cy="54" r="4.200" /><circle cx="63" cy="54" r="4.200" /></g>}
      {is.has("freckles") && <g fill={skin[1]}>{[[36, 51], [39.500, 53], [35, 54.500], [60.500, 53], [64, 51], [65, 54.500]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="0.900" />)}</g>}
      {is.has("old") && <g fill="none" stroke={skin[1]} strokeWidth="1.400" strokeLinecap="round"><path d="M42 31Q50 29 58 31" /><path d="M35.500 50.500Q38 52.500 41 52" /><path d="M64.500 50.500Q62 52.500 59 52" /></g>}
      {is.has("scar") && <path d="M61 34 65 51" stroke={skin[1]} strokeWidth="1.800" strokeLinecap="round" />}
      {is.has("stubble") && !beardless && <path fill={hair} opacity="0.220" d="M31 50C32 64 41 71 50 71S68 64 69 50C65 57 59 55 50 55S35 57 31 50Z" />}
      {is.has("beard") && !beardless && <path fill={hair} d="M29.500 45C29 66 38 77 50 77S71 66 70.500 45C68 54 63 54 57 53 53 52 47 52 43 53 37 54 32 54 29.500 45Z" />}
      {is.has("longbeard") && <path fill={hair} d="M29.500 45C28 66 36 92 50 97 64 92 72 66 70.500 45C68 54 63 54 57 53 53 52 47 52 43 53 37 54 32 54 29.500 45Z" />}
      {is.has("goatee") && <path fill={hair} d="M44 64Q50 61.500 56 64C57 71 54 75 50 75S43 71 44 64Z" />}
      {!beardless && <path d="M50 47Q52.500 52 49 52.500" fill="none" stroke={skin[1]} strokeWidth="1.900" strokeLinecap="round" />}
      {!beardless && <Mouth mood={mood} is={is} y={mouthY} />}
      {is.has("moustache") && <path fill={mix(hair, -0.1)} d="M37.500 57C41 52 47 52 50 54.500 53 52 59 52 62.500 57 58 59.500 53 58.500 50 57 47 58.500 42 59.500 37.500 57Z" />}
      <Eyes mood={mood} is={is} y={44} />
      {!is.has("shades") && <Brows mood={mood} is={is} y={kid ? 36.5 : 37} colour={mix(hair, hair === "#ece8e0" ? -0.2 : -0.12)} />}
      {front && <g fill={hair}>{front}</g>}
      {is.has("glasses") && <g fill="rgba(255,255,255,.14)" stroke="#38302b" strokeWidth="1.800"><rect x="34.500" y="38.500" width="13" height="11" rx="3" /><rect x="52.500" y="38.500" width="13" height="11" rx="3" /><path d="M47.500 43H52.500" /></g>}
      {is.has("round") && <g fill="rgba(255,255,255,.14)" stroke="#7a5a2c" strokeWidth="1.700"><circle cx="41.500" cy="44" r="6.800" /><circle cx="58.500" cy="44" r="6.800" /><path d="M48.300 43Q50 41.500 51.700 43" /></g>}
      {is.has("shades") && <g fill="#1d1a19"><path d="M32 39H68V41C68 52 53 52 51.500 43H48.500C47 52 32 52 32 41Z" /><path d="M36 41.500 41 41.500 38 46Z" fill="#fff" opacity="0.250" /></g>}
      {is.has("monocle") && <g fill="rgba(255,255,255,.14)" stroke="#d2a13c" strokeWidth="1.800"><circle cx="58.500" cy="44" r="6.800" /><path d="M64 49Q70 62 66 78" strokeWidth="1.100" fill="none" /></g>}
      {f.hat && <Hat kind={f.hat} c={f.hatColour} />}
      {is.has("headset") && <><path d="M28 44C26 8 74 8 72 44" fill="none" stroke="#1f1f23" strokeWidth="4.500" /><rect x="23" y="38" width="9" height="16" rx="4" fill="#d24b4b" /><rect x="68" y="38" width="9" height="16" rx="4" fill="#d24b4b" /></>}
    </g>
  );
}

const GLOW = { calm: "#7fe3ff", think: "#ffd873", happy: "#8df0a0", smug: "#8df0a0", sad: "#7a93c9", shock: "#ff8a75", concern: "#ffb45e" };

function Robot({ f, mood }) {
  const m = f.metal || "#a9b4c0";
  const dark = mix(m, -0.35);
  const glow = GLOW[mood];
  const [x, y, w, h, r] = { box: [25, 24, 50, 44, 8], screen: [20, 22, 60, 44, 10], round: [24, 20, 52, 50, 25], tall: [31, 14, 38, 56, 14] }[f.shape];
  const eye = mood === "happy" || mood === "smug" ? 2.6 : mood === "shock" ? 6.4 : 4.8;
  const lift = mood === "think" ? -2.5 : mood === "sad" ? 2 : 0;
  return (
    <g>
      <path d={`M50 ${y}V${y - 9}`} stroke={dark} strokeWidth="3" />
      <circle cx="50" cy={y - 10} r="4" fill={glow} />
      <path fill={dark} d="M18 102C18 86 32 80 50 80S82 86 82 102Z" />
      <rect x="43" y="64" width="14" height="18" fill={mix(m, -0.5)} />
      <rect x={x - 5} y="40" width="7" height="14" rx="3" fill={dark} />
      <rect x={x + w - 2} y="40" width="7" height="14" rx="3" fill={dark} />
      <rect x={x} y={y} width={w} height={h} rx={r} fill={m} />
      <rect x={x + 5} y={y + 7} width={w - 10} height={h - 14} rx={Math.max(4, r - 6)} fill="#171b22" />
      <g className="face-eyes" fill={glow} style={{ transformOrigin: "50px 42px" }}>
        {f.eyes === "one" && <><circle cx="50" cy={42 + lift} r={eye + 3} opacity="0.350" /><circle cx="50" cy={42 + lift} r={eye} /></>}
        {f.eyes === "bar" && <rect x="37" y={42 + lift - eye / 1.6} width="26" height={eye * 1.25} rx="3" />}
        {f.eyes === "dots" && <><circle cx="42" cy={42 + lift} r={eye} /><circle cx="58" cy={42 + lift} r={eye} /></>}
        {f.eyes === "cross" && [42, 58].map((c) => <path key={c} d={`M${c - eye + 1} ${42 + lift}H${c + eye - 1}M${c} ${41 + lift - eye + 2}V${43 + lift + eye - 2}`} stroke={glow} strokeWidth="3" strokeLinecap="round" />)}
      </g>
      <g className="face-mouth" fill="none" stroke={glow} strokeWidth="2.200" strokeLinecap="round">
        <path d={{ happy: "M43 53Q50 59 57 53", smug: "M44 55Q52 57 57 52", sad: "M43 57Q50 51 57 57", shock: "M46 55H54", concern: "M45 56.500Q50 53 55 56.500" }[mood] || "M44 55H56"} />
      </g>
      <path className="face-mouth-open" d="M42 55H46M48.500 52V58M52 53.500V56.500M55 55H58" stroke={glow} strokeWidth="2.200" strokeLinecap="round" />
    </g>
  );
}

function Shade({ f, mood }) {
  const tilt = { sad: 14, shock: 0, happy: -4 }[mood] ?? -12;
  const open = mood === "shock" ? 4.6 : mood === "happy" ? 1.8 : 2.8;
  return (
    <g>
      <path fill="#26222b" d="M8 102C10 78 26 70 50 70S90 78 92 102Z" />
      <path fill="#322d3a" d="M50 6C28 8 18 30 20 54 22 74 34 86 50 90 66 86 78 74 80 54 82 30 72 8 50 6Z" />
      <path fill="#0f0d13" d="M50 22C36 22 30 34 30 48 30 64 39 74 50 76 61 74 70 64 70 48 70 34 64 22 50 22Z" />
      <g className="face-eyes" fill={f.glow} style={{ transformOrigin: "50px 47px" }}>
        {[-1, 1].map((s) => {
          const x = 50 + s * 8.5;
          return (
            <g key={s} transform={`rotate(${-tilt * s} ${x} 47)`}>
              <ellipse cx={x} cy="47" rx="6.500" ry={open + 2} opacity="0.250" />
              <ellipse cx={x} cy="47" rx="4.800" ry={open} />
            </g>
          );
        })}
      </g>
      <path className="face-mouth-open" d="M44 62Q50 66 56 62" fill="none" stroke={f.glow} strokeWidth="2" strokeLinecap="round" />
      {f.is.has("crown") && <path fill="#dcaa3e" stroke="#a87a22" strokeWidth="1.200" strokeLinejoin="round" d="M30 20 26 0 39 10 50-3 61 10 74 0 70 20Z" />}
    </g>
  );
}

/** `prop` shows the bot's emoji as a small badge. */
export default memo(function Face({ persona, mood = "calm", talking = false, prop = false }) {
  const f = faceOf(persona.id);
  const Kind = { person: Person, robot: Robot, shade: Shade }[f.kind];
  // so a page of faces doesn't blink in unison
  const delay = -([...persona.id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 997, 7) / 100);
  return (
    <span className={"face" + (talking ? " talking" : "")} data-mood={mood} aria-hidden="true">
      <svg viewBox="9 -4 82 86" style={{ "--blink": `${delay}s` }}>
        <Kind f={f} mood={mood} />
      </svg>
      {prop && <span className="face-prop">{persona.avatar}</span>}
    </span>
  );
});
