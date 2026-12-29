// What each bot looks like, as words that Face.jsx draws. Order doesn't
// matter. Skin s1 (fairest) to s6; hair style and colour; then whatever else:
// kid, old, glasses, moustache, a hat, "w:colour" for clothes.
export const FACES = {
  // Romanian cast
  picu: "s2 messy brown kid freckles w:yellow",
  "ro-800-1": "s2 side dark w:blue",
  "ro-800-2": "s1 bun grey old round w:plum lashes",
  "ro-900-1": "s2 short blond kid w:red",
  "ro-900-2": "s1 long red lashes w:green",
  "ro-900-3": "s2 scarf:coral grey old w:cream lashes",
  "ro-1000-1": "s2 curly brown w:green stubble",
  "ro-1000-2": "s1 waves white old w:teal lashes earrings",
  "ro-1000-3": "s3 flatcap:grey black moustache w:navy",
  mirela: "s2 bob brown lashes w:coral",
  "ro-1100-1": "s2 bun white old glasses w:navy lashes",
  "ro-1100-2": "s2 fedora:brown grey old moustache w:grey",
  "ro-1200-1": "s3 scarf:red dark old w:brown lashes",
  "ro-1200-2": "s3 flatcap:brown grey old beard w:green",
  "ro-1200-3": "s2 short dark shades w:black stubble",
  "ro-1300-1": "s1 scarf:plum white old round w:plum lashes",
  "ro-1300-2": "s3 beanie:green grey old beard w:brown",
  "ro-1300-3": "s3 bucket:green grey old moustache w:teal",
  "nea-fanica": "s2 straw:gold grey old moustache w:white",
  "ro-1400-1": "s2 cap:navy grey old beard w:navy",
  "ro-1400-2": "s3 balding black moustache w:red",
  "ro-1500-1": "s1 balding white old glasses w:brown",
  "ro-1500-2": "s3 bucket:cream white old beard w:blue",
  "ro-1500-3": "s2 spiky red goatee w:red",
  dorel: "s2 messy black moustache w:coral",
  "ro-1600-1": "s2 bucket:brown brown old w:green moustache",
  "ro-1600-2": "s2 flatcap:navy grey w:cream stubble",
  "ro-1700-1": "s3 slick black goatee w:black",
  "ro-1700-2": "s3 beanie:blue white old moustache w:grey",
  "ro-1700-3": "s1 side brown glasses w:blue",
  "ro-1800-1": "s2 spiky dark stubble scar w:grey",
  "ro-1800-2": "s3 cap:gold dark w:navy moustache",
  "ro-1800-3": "s1 pony dark round lashes w:cream",
  "antrenorul-barbu": "s2 short grey old moustache stern w:navy",
  "ro-1900-1": "s2 curly dark goatee w:plum",
  "ro-1900-2": "s1 long brown glasses lashes w:teal",
  "ro-2000-1": "s2 pony blond lashes stern w:red",
  "ro-2000-2": "s2 messy black round w:green",
  "ro-2000-3": "s1 bob black lashes flat w:blue",
  "ro-2100-1": "s3 buzz grey stern w:green moustache",
  "ro-2100-2": "s2 waves red lashes glasses w:plum",
  "ro-2100-3": "s1 slick blond flat w:grey",
  "ileana-gheata": "s1 long white lashes flat w:blue lipstick",
  "ro-2200-1": "s2 balding grey glasses stern w:grey",
  "ro-2200-2": "s2 bun dark lashes w:coral",
  "ro-2300-1": "s1 bob silver lashes flat w:navy earrings",
  "ro-2300-2": "s3 short black stern beard w:gold",
  "ro-2300-3": "s1 balding white old moustache w:brown",
  "ro-2400-1": "s1 waves blond lashes flat w:white",
  "ro-2400-2": "s2 bald white old beard w:plum",
  "ro-2400-3": "s2 short brown glasses stubble w:navy",
  "maestrul-sever": "s1 slick white old monocle moustache stern w:black",
  "ro-2500-1": "s1 bun black lashes flat w:black",
  "ro-2500-2": "robot:box steel eyes:dots",
  "ro-2600-1": "s1 side white old glasses w:green",
  "ro-2600-2": "s2 bob dark lashes flat w:teal lipstick",
  "ro-2600-3": "robot:screen slate eyes:bar",
  "ro-2700-1": "s2 long grey old beard w:grey",
  "ro-2700-2": "robot:round copper eyes:one",
  "ro-2700-3": "s2 braids brown lashes flat w:white",
  "ro-2800-1": "s1 beret:brown grey old goatee w:brown",
  "ro-2800-2": "robot:box green eyes:cross",
  "ro-2800-3": "s1 beanie:white blond long lashes flat w:blue",
  "ro-2900-1": "robot:round gold eyes:dots",
  "ro-2900-2": "s2 messy grey old round beard w:brown",
  "ro-2900-3": "s1 pony silver lashes flat w:teal",
  "ro-3000-1": "robot:tall white eyes:bar",
  "ro-3000-2": "s3 bald dark beard flat w:coral",
  "ro-3000-3": "s1 long silver lashes flat w:plum earrings lipstick",
  "ro-3100-1": "robot:screen navy eyes:cross",
  "ro-3100-2": "s2 long white old beard w:green",
  "ro-3100-3": "s1 waves white lashes flat w:navy",
  "strateg-9": "robot:tall steel eyes:one",
  "ro-3200-1": "robot:round black eyes:one",
  "ro-3200-2": "robot:box red eyes:bar",

  // English cast
  "en-800-1": "s3 pigtails black kid lashes w:yellow",
  "en-800-2": "s5 afro black lashes w:coral",
  "en-800-3": "s4 messy black w:green stubble",
  "en-900-1": "s1 pigtails blond kid lashes w:red",
  "en-900-2": "s3 waves brown lashes w:green",
  "en-900-3": "s2 cap:red brown freckles w:grey",
  "en-1000-1": "s2 spiky brown kid w:blue",
  "en-1000-2": "s2 bob black lashes w:coral",
  "en-1000-3": "s2 beanie:gold red messy freckles w:brown",
  "en-1100-1": "s2 bob red kid freckles lashes w:teal",
  "en-1100-2": "s4 short black glasses w:cream",
  "en-1100-3": "s3 curly plum lashes w:gold",
  "en-1200-1": "s4 braids black kid lashes w:plum",
  "en-1200-2": "s1 bun white old round lashes w:red",
  "en-1200-3": "s2 messy dark headset w:black stubble",
  "en-1300-1": "s5 short black kid w:green",
  "en-1300-2": "s3 curly black w:gold",
  "en-1300-3": "s2 spiky blue w:yellow",
  "en-1400-1": "s5 buzz black shades goatee smirk w:navy",
  "en-1400-2": "s3 slick black moustache w:red",
  "en-1400-3": "s1 cap:navy blond w:blue stubble",
  "en-1500-1": "s2 side black round w:brown",
  "en-1500-2": "s2 fedora:navy brown smirk w:white stubble",
  "en-1500-3": "s1 long red lashes lipstick w:red",
  "en-1600-1": "s3 bald black beard w:grey",
  "en-1600-2": "s2 bun black glasses lashes w:cream",
  "en-1600-3": "s4 fedora:black black goatee smirk w:plum",
  "en-1700-1": "s1 slick grey old moustache monocle w:red",
  "en-1700-2": "s2 bob blond lashes w:brown",
  "en-1700-3": "s1 side blond glasses w:navy",
  "en-1800-1": "s5 long black lashes lipstick smirk earrings w:gold",
  "en-1800-2": "s1 waves brown goatee w:plum",
  "en-1800-3": "s2 cap:green grey old w:cream stubble",
  "en-1900-1": "s2 pony black round lashes w:navy",
  "en-1900-2": "s3 slick black smirk w:black stubble",
  "en-1900-3": "s1 waves red lashes w:coral lipstick",
  "en-2000-1": "s2 bald grey old beard flat w:navy",
  "en-2000-2": "s1 balding white old round beard w:brown",
  "en-2000-3": "s2 short black shades smirk w:red",
  "en-2100-1": "s6 bun black lashes stern w:green",
  "en-2100-2": "s1 braids blond lashes flat w:blue",
  "en-2100-3": "s4 short grey beard w:brown",
  "en-2200-1": "s3 cap:red grey moustache stern w:red",
  "en-2200-2": "s4 slick dark long lashes flat w:grey",
  "en-2200-3": "s6 short grey beard round w:gold",
  "en-2300-1": "s1 long black lashes flat w:white",
  "en-2300-2": "s1 short blond glasses stern w:navy",
  "en-2300-3": "s4 waves black lashes w:teal",
  "en-2400-1": "s2 waves grey old glasses goatee w:plum",
  "en-2400-2": "s1 beanie:grey blond beard flat w:grey",
  "en-2400-3": "s2 pony black lashes stern w:coral",
  "en-2500-1": "s3 short grey stern stubble w:green",
  "en-2500-2": "s2 bald white old longbeard w:grey",
  "en-2500-3": "s1 bob white lashes flat w:navy",
  "en-2600-1": "s1 slick black flat w:black",
  "en-2600-2": "s4 hood:plum white old longbeard w:plum",
  "en-2600-3": "s1 buzz white old stern glasses w:red",
  "en-2700-1": "s2 hood:black black flat w:black",
  "en-2700-2": "shade:plum",
  "en-2700-3": "robot:box steel eyes:bar",
  "en-2800-1": "s1 side silver flat w:grey",
  "en-2800-2": "robot:screen slate eyes:dots",
  "en-2800-3": "robot:tall green eyes:cross",
  "en-2900-1": "s3 ninja:black black flat w:black",
  "en-2900-2": "s1 long black flat lashes w:plum lipstick",
  "en-2900-3": "robot:round copper eyes:bar",
  "en-3000-1": "shade:gold crown",
  "en-3000-2": "robot:round navy eyes:one",
  "en-3000-3": "robot:box plum eyes:dots",
  "en-3100-1": "s5 bald black flat goatee w:black",
  "en-3100-2": "s1 tophat:black grey flat w:black",
  "en-3100-3": "shade:teal",
  "en-3200-1": "s2 slick white old monocle flat w:navy",
  "en-3200-2": "robot:screen black eyes:one",
  "en-3200-3": "shade:red",
};

export const COLOURS = {
  black: "#2b2622", dark: "#40302a", brown: "#6f4a33", red: "#b4502e", blond: "#dcb060", grey: "#98948f",
  white: "#ece8e0", silver: "#c5ccd6", cream: "#e4d5b7", navy: "#34486b", blue: "#5b8fc4", teal: "#3a938a",
  green: "#5e8f63", yellow: "#ecc34e", gold: "#d9a43c", coral: "#db7d58", plum: "#8a6fb8",
  steel: "#a9b4c0", slate: "#66717f", copper: "#c27f52",
};

const SKINS = { s1: ["#f7dac8", "#e6b9a1"], s2: ["#eec4a3", "#d9a17e"], s3: ["#d9a47c", "#bd845c"], s4: ["#b67d55", "#96613e"], s5: ["#8b5a3c", "#6e4329"], s6: ["#65412c", "#4b2e1d"] };
const STYLES = ["bald", "balding", "buzz", "short", "side", "slick", "messy", "spiky", "curly", "afro", "bob", "long", "waves", "bun", "pony", "pigtails", "braids"];
const HATS = ["cap", "flatcap", "beanie", "fedora", "straw", "bucket", "tophat", "beret", "scarf", "hood", "ninja"];
const HAIR_COLOURS = ["black", "dark", "brown", "red", "blond", "grey", "white", "silver", "blue", "plum"];

/** The words for a bot turned into what Face.jsx draws. */
export function faceOf(id) {
  const words = (FACES[id] || "s2 short brown w:grey").split(" ");
  const f = { kind: "person", skin: SKINS.s2, style: null, hair: COLOURS.brown, wear: COLOURS.grey, hat: null, hatColour: null, is: new Set() };
  for (const word of words) {
    const [key, value] = word.split(":");
    if (SKINS[word]) f.skin = SKINS[word];
    else if (key === "robot") Object.assign(f, { kind: "robot", shape: value });
    else if (key === "eyes") f.eyes = value;
    else if (key === "shade") Object.assign(f, { kind: "shade", glow: COLOURS[value] });
    else if (key === "w") f.wear = COLOURS[value];
    else if (HATS.includes(key)) Object.assign(f, { hat: key, hatColour: COLOURS[value] });
    else if (STYLES.includes(word)) f.style = word;
    else if (f.kind === "robot" && COLOURS[word]) f.metal = COLOURS[word];
    else if (HAIR_COLOURS.includes(word)) f.hair = COLOURS[word];
    else f.is.add(word);
  }
  // under a hat, hair with no style shows only at the sides
  if (!f.style) f.style = f.hat ? "balding" : "short";
  return f;
}
