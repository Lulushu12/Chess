// Romanian wording for the coach during a game, one table entry per fact type
// in phrases.js. A Romanian bot is the one talking, so its own pieces are "ai
// mei": "dama mea", not "dama lor". Moves keep the letters the board uses.

//          bare      a / the                       feminine?
const PIECE = {
  p: ["pion", "un pion", "pionul"],
  n: ["cal", "un cal", "calul"],
  b: ["nebun", "un nebun", "nebunul"],
  r: ["turn", "un turn", "turnul"],
  q: ["damă", "o damă", "dama", true],
  k: ["rege", "un rege", "regele"],
};
const of = (t) => PIECE[t] || ["piesă", "o piesă", "piesa", true];
const fem = (t) => !!of(t)[3];
const g = (t, m, f) => (fem(t) ? f : m); // agreement
const bare = (t) => of(t)[0];
const a = (t) => of(t)[1];
export const the = (t) => of(t)[2];
export const yours = (t) => `${the(t)} ${g(t, "tău", "ta")}`;
export const mine = (t) => `${the(t)} ${g(t, "meu", "mea")}`;
const it = (t) => g(t, "îl", "o");
export const cap = (s) => s[0].toUpperCase() + s.slice(1);
const list = (items) => (items.length <= 1 ? items.join("") : `${items.slice(0, -1).join(", ")} și ${items[items.length - 1]}`);
const line = (f) => f.line.join(" ");

const VALUES = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };
const cheaper = (f) => f.by && f.by !== "k" && VALUES[f.by] < VALUES[f.piece];

export const PHRASES_RO = {
  checkmate: [() => "Șah-mat. Ai jucat bine."],
  allows_mate: [
    (f) => (f.n === 1 ? `Așa îți dau mat imediat${f.reply ? `: ${f.reply}` : ""}.` : `Așa intri într-un mat forțat în ${f.n}${f.reply ? `, începând cu ${f.reply}` : ""}.`),
    (f) => (f.n === 1 ? `După asta, ${f.reply ? `${f.reply} e mat` : "e mat"}.` : `Așa pot forța matul în ${f.n}.`),
  ],
  hangs_piece: [
    (f) =>
      f.free
        ? `Îți lași ${the(f.piece)} de pe ${f.square} ${g(f.piece, "neapărat", "neapărată")}${f.reply ? `, iar ${f.reply} ${it(f.piece)} ia pe gratis` : ""}.`
        : cheaper(f)
          ? `${cap(mine(f.by))} îți poate lua ${the(f.piece)} de pe ${f.square}${f.reply ? ` (${f.reply})` : ""}, și chiar dacă recapturezi, rămâi în pierdere.`
          : `${cap(yours(f.piece))} de pe ${f.square} e ${g(f.piece, "atacat", "atacată")} de mai multe ori decât e ${g(f.piece, "apărat", "apărată")}, așa că ${it(f.piece)} pot câștiga.`,
    (f) =>
      f.free
        ? `După mutarea asta nimic nu-ți mai apără ${the(f.piece)} de pe ${f.square}${f.reply ? `. ${f.reply} ${it(f.piece)} câștigă` : ""}.`
        : cheaper(f)
          ? `${cap(a(f.piece))} pentru ${a(f.by)}: ${f.reply || mine(f.by)} ${it(f.piece)} ia pe ${f.square} și nu recuperezi destul.`
          : `Numără atacatorii și apărătorii de pe ${f.square}: ${yours(f.piece)} nu e destul de ${g(f.piece, "apărat", "apărată")}.`,
    (f) =>
      f.moved
        ? `${cap(the(f.piece))} pe care tocmai ${g(f.piece, "l-ai mutat", "ai mutat-o")} pe ${f.square} poate fi ${g(f.piece, "luat", "luată")}${f.free ? " pe gratis" : cheaper(f) ? ` de ${mine(f.by)}` : " cu profit"}.`
        : `Uită-te ce atacă ${f.square}: ${yours(f.piece)} de acolo poate fi ${g(f.piece, "câștigat", "câștigată")}.`,
  ],
  allows_fork: [
    (f) => `Asta permite ${f.reply}: ${mine(f.by)} de pe ${f.square} îți atacă deodată ${list(f.targets.map((t) => the(t.type)))}.`,
    (f) => `Atenție la ${f.square}. După ${f.reply}, ${mine(f.by)} îți prinde în furculiță ${list(f.targets.map((t) => the(t.type)))}.`,
  ],
  allows_pin: [
    (f) => `Asta permite ${f.reply}, care îți leagă ${the(f.front.type)} de pe ${f.front.square} de ${bare(f.back.type)}.`,
    (f) => `După ${f.reply}, ${yours(f.front.type)} e ${g(f.front.type, "legat", "legată")}: dacă ${it(f.front.type)} muți, îți descoperi ${the(f.back.type)}.`,
  ],
  allows_skewer: [
    (f) => `Asta permite ${f.reply}: ${yours(f.front.type)} trebuie să fugă, iar ${the(f.back.type)} din spate cade.`,
    (f) => `${f.reply} îți ia în linie ${the(f.front.type)} și ${the(f.back.type)}; când pleacă din față ${the(f.front.type)}, pierzi ${the(f.back.type)}.`,
  ],
  loses_material: [
    (f) => `Cel mai bun răspuns al meu, ${line(f)}, ${f.piece === "p" ? "câștigă material" : `îți câștigă ${the(f.piece)}`}${f.deep ? " câteva mutări mai târziu" : ""}.`,
    (f) => `Asta te costă ${f.piece === "p" ? "material" : a(f.piece)}${f.deep ? " mai încolo" : ""}: uită-te la ${line(f)}.`,
  ],
  sacrifice: [
    (f) => (f.mate ? `Un sacrificiu: pierzi ${the(f.piece)}, dar ${line(f)} e mat.` : `Un sacrificiu, nu o gafă: după ${line(f)} îți recuperezi ${the(f.piece)}${f.gain > 0 ? " cu dobândă" : ""}.`),
    (f) => (f.mate ? `Asta e ideea, să dai ${the(f.piece)}: ${line(f)} e mat.` : `Dai ${the(f.piece)} intenționat; ${line(f)} ${it(f.piece)} recuperează.`),
  ],
  lost_advantage: [
    (f) => `Câștigai, iar asta dă avantajul înapoi.${f.best ? ` ${f.best} îl păstra.` : ""}`,
    (f) => `Așa îți scapă din mână o poziție câștigată.${f.best ? ` Cu ${f.best} păstrai controlul.` : ""}`,
  ],
  best_promotes: [
    (f) => `Cu ${f.best} obții ${a(f.piece)} ${g(f.piece, "nou", "nouă")}.`,
    (f) => `Pionul era gata: ${f.best} îl transformă.`,
  ],
  missed_mate: [
    (f) => `Aveai mat în ${f.n}, începând cu ${f.best}.`,
    (f) => `${f.best} era ${f.n === 1 ? "mat" : `începutul unui mat forțat în ${f.n}`}.`,
  ],
  missed_win: [
    (f) => `${f.best} mi-ar fi câștigat ${the(f.piece)}.`,
    (f) => `Aici puteai câștiga ${a(f.piece)}: ${f.best}.`,
  ],
  missed_pawn: [
    (f) => `${f.best} ar fi câștigat un pion.`,
    (f) => `${f.best} făcea cât un pion.`,
  ],
  loses_pawn: [
    (f) => `Asta pierde un pion: ${line(f)}.`,
    (f) => `După ${line(f)} ai un pion mai puțin.`,
  ],
  best_tempo: [
    (f) => `${f.best} îmi ataca ${the(f.piece)} de pe ${f.square}, așa că trebuia întâi să mă ocup de asta.`,
    (f) => `${f.best} îmi lovea ${the(f.piece)} de pe ${f.square} și câștiga timp: trebuia să răspund.`,
  ],
  best_check: [
    (f) => `${f.best} dă șah și mă obligă să răspund la amenințările tale.`,
    (f) => `${f.best}, cu șah, preia inițiativa.`,
  ],
  castle_first: [
    (f) => `Întâi rocada (${f.best}): regele e în siguranță, iar turnul intră în joc.`,
    (f) => `Era timpul pentru ${f.best}: fă rocada înainte de orice altceva.`,
  ],
  develop_first: [
    (f) => `${f.best} mai scoate o piesă. Adu întâi caii și nebunii în joc.`,
    (f) => `Întâi dezvoltarea: ${f.best} pune o piesă la treabă.`,
  ],
  decided_win: [
    (f) => `Câștigi ușor oricum${f.best ? `; ${f.best} câștigă mai repede` : ""}.`,
    (f) => `Tot câștigi clar, dar ${f.best || "mutarea motorului"} era calea mai curată.`,
  ],
  decided_loss: [
    (f) => `Partida era deja greu de salvat${f.best ? `; ${f.best} ar fi rezistat mai mult` : ""}.`,
    (f) => `Poziție grea oricum${f.best ? `, dar ${f.best} opunea mai multă rezistență` : ""}.`,
  ],
  missed_punish: [
    (f) => `Ultima mea mutare a fost o greșeală, iar tu mă lași să scap.${f.best ? ` Cu ${f.best} mă pedepseai.` : ""}`,
    (f) => `Tocmai greșisem.${f.best ? ` ${f.best} m-ar fi costat.` : ""}`,
  ],
  early_queen: [
    () => "Dacă scoți dama așa devreme, eu mă dezvolt alungând-o. Întâi caii și nebunii.",
    () => "Dama a ieșit înaintea pieselor ușoare. Dezvoltă-le întâi și ține-o în siguranță.",
  ],
  king_walk: [
    () => "Dacă muți regele, pierzi rocada definitiv. Fă întâi rocada, e mai sigur.",
    () => "Cu regele mutat așa devreme, nu mai poți face rocada.",
  ],
  generic_inaccuracy: [
    (f) => `Nu e cea mai precisă.${f.best ? ` ${f.best} păstra mai mult din avantaj.` : ""}`,
    (f) => `O mică scăpare.${f.best ? ` ${f.best} era puțin mai bună.` : ""}`,
  ],
  generic_mistake: [
    (f) => `Asta îți strică o bună parte din poziție.${f.best ? ` ${f.best} era mai puternică.` : ""}`,
    (f) => `O greșeală adevărată.${f.best ? ` ${f.best} era mutarea de găsit.` : ""}`,
  ],
  generic_blunder: [
    (f) => `Asta îți dărâmă poziția.${f.best ? ` Era nevoie de ${f.best}.` : ""}`,
    (f) => `O eroare gravă.${f.best ? ` ${f.best} mai ținea poziția.` : ""}`,
  ],
  praise_brilliant: [() => "Un sacrificiu adevărat, și chiar merge. Genial.", () => "Ai dat material, iar motorul zice că ai făcut bine. Ce viziune!"],
  praise_great: [() => "Singura mutare bună de aici, și ai găsit-o.", () => "Toate celelalte erau mai slabe. Bine văzut."],
  praise_best: [() => "Exact prima alegere a motorului.", () => "La fix: cea mai bună mutare.", () => "Chiar asta voia și motorul."],
  praise_excellent: [() => "O mutare puternică, foarte aproape de cea mai bună.", () => "Foarte bine: aproape alegerea motorului."],
  praise_good: [(f) => `O mutare decentă.${f.best ? ` ${f.best} era puțin mai bună.` : ""}`],
  praise_book: [() => "Teorie de deschidere: o mutare cunoscută aici.", () => "O mutare din carte."],
  praise_forced: [() => "Singura mutare legală."],
  wins_material: [(f) => `Îmi câștigi ${the(f.piece)}.`, (f) => `Bună captură: mi-ai luat ${the(f.piece)}.`],
  takes_back: [(f) => `Recapturezi ${the(f.piece)}.`, () => "Recaptura firească."],
};
