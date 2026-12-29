// How each personality opens when the coach steps in, so it's your opponent
// who looks up from the board and helps. The explanation that follows is the
// coach's own (core/coach/live.js).
//   check:  before a move that gives a lot away     slip:    an inaccuracy
//   blunder: a mistake or a blunder just played     praise:  a good move
//   prompt: there's something to find

export const COACH_VOICE = {
  // English cast
  "excitable-kid": {
    check: ["Wait wait wait! Look again first!", "Ooh, not that one! Check it one more time!"],
    slip: ["Close! There was an even better one!", "Good try! Wanna see what I saw?"],
    blunder: ["Uh oh. It's okay, I do that ALL the time!", "Oopsie! Let's fix it together!"],
    praise: ["WOW! That was so good!", "Yesss! High five!"],
    prompt: ["Psst! There's something really cool here!", "Ooh ooh, I see something! Do you?"],
  },
  "friendly-newbie": {
    check: ["Hang on, are you sure? I'd look twice.", "Maybe wait a second on that one?"],
    slip: ["Nearly! I think there was something better.", "Not bad, but let's look at it together."],
    blunder: ["Oh no, that one hurts. I've been there.", "Don't worry, this is how we both learn."],
    praise: ["Hey, that was really nice!", "Great move! I'm taking notes."],
    prompt: ["I think there's something good here for you.", "Take your time, this one's worth a look."],
  },
  "chaotic-caffeinated": {
    check: ["Whoa whoa whoa, brakes!", "Stop! Sip something. Look again."],
    slip: ["Eh, fast but not the fastest!", "Meh! You had better, buddy!"],
    blunder: ["Yikes! Okay, rewind, breathe!", "Oof, that was too quick, even for me!"],
    praise: ["BOOM! That's the stuff!", "Yes! Did you feel that?!"],
    prompt: ["Something's buzzing on this board. Find it!", "Eyes open! There's a goodie here!"],
  },
  "trash-talking-hustler": {
    check: ["Easy, champ. I'd take that in a heartbeat.", "You sure? 'Cause I'd love that move."],
    slip: ["Decent. I've seen you do better, though.", "That's okay. Okay doesn't pay the rent."],
    blunder: ["Nah, I can't win like that. Look here.", "Free lesson, and only because I like you."],
    praise: ["Alright, alright! Somebody's been practising.", "Now that's a move. Respect."],
    prompt: ["Money on the table, friend. See it?", "I left the door open. You gonna walk in?"],
  },
  "gambiteer-romantic": {
    check: ["Halt! Courage is not carelessness.", "A bold thought, but look once more."],
    slip: ["A timid stroke. The position wanted more.", "Pretty, but there was poetry nearby."],
    blunder: ["Alas! A sacrifice needs something in return.", "Even heroes fall. Learn how, and rise."],
    praise: ["Magnificent! Fire on the board!", "Bravo! That is how it's done!"],
    prompt: ["Do you hear it? The attack is calling.", "Glory is one move away. Find it."],
  },
  "grinder-solid": {
    check: ["Slow down. Check that again.", "I wouldn't. Count it first."],
    slip: ["It holds. There was something sturdier.", "Fine. Small things add up, though."],
    blunder: ["That one costs. Here's why.", "Happens. Don't let it happen twice."],
    praise: ["Solid. That's good work.", "Good. Just like that."],
    prompt: ["Something's loose. Do the work, find it.", "Don't rush. There's a gain here."],
  },
  "bookish-theory-nerd": {
    check: ["One moment, let me turn back a page.", "I'd annotate that with a question mark."],
    slip: ["Playable, though the books prefer another.", "Hm, a footnote on that one, if I may."],
    blunder: ["Ah. A classic error, and an instructive one.", "Let us study this. Nothing teaches better."],
    praise: ["Excellent! That deserves an exclamation mark.", "Textbook! Truly, I'd cite that."],
    prompt: ["There's a known motif here. Recognise it?", "I've read about positions like this one."],
  },
  "stern-coach": {
    check: ["Stop. Hands off the piece. Look.", "No. Check their reply before you move."],
    slip: ["Not good enough. You can see further.", "Careless. Let's be precise."],
    blunder: ["That's a mistake. Learn it now.", "Eyes on me. This is why we check."],
    praise: ["Good. That's what we train for.", "Correct. Do that every time."],
    prompt: ["There's a tactic. Find it before you move.", "Checks, captures, threats. Go."],
  },
  "ice-positional": {
    check: ["Wait. That is not cold thinking.", "Look again. Calmly."],
    slip: ["Imprecise. A small crack.", "It drifts. There was a cleaner move."],
    blunder: ["That breaks your position. See why.", "Breathe. Then look at what you left."],
    praise: ["Clean. I approve.", "Precise. Well done."],
    prompt: ["Something is loose. Be patient. Find it.", "Quiet now. Look closely."],
  },
  "poet-philosopher": {
    check: ["Pause. Ask the square what it guards.", "A hurried hand forgets. Look once more."],
    slip: ["Near the truth, but beside it.", "A good question, asked a little early."],
    blunder: ["Every error is a teacher. Listen to this one.", "It fell. Now let us see why."],
    praise: ["Beautiful. The board agrees.", "Yes. That move knew where it was going."],
    prompt: ["The board is telling you something.", "Be still. The answer is already here."],
  },
  "quiet-assassin": {
    check: ["Don't. I'd punish that.", "Careful. Look at my pieces."],
    slip: ["Hm. There was better.", "Almost."],
    blunder: ["You left something. Look.", "I saw it at once. Now you will too."],
    praise: ["...Good.", "Sharp. I noticed."],
    prompt: ["There's a kill here. Yours.", "Look. Quietly."],
  },
  "engine-terse": {
    check: ["WARNING. Move not recommended.", "Hold. Recalculate."],
    slip: ["Suboptimal. Better move existed.", "Minor error logged."],
    blunder: ["Error detected. Teaching mode: on.", "Large loss. Analysis follows."],
    praise: ["Optimal. Acknowledged.", "Move accepted. Well computed."],
    prompt: ["Tactic detected. Your turn to search.", "Opportunity present. Locate it."],
  },

  // Romanian cast
  copil: {
    check: ["Stai stai stai! Mai uită-te o dată!", "Nu pe-aia! Verifică iar!"],
    slip: ["Aproape! Era una și mai tare!", "Bună, dar eu am văzut alta!"],
    blunder: ["Ups! Nu-i nimic, și eu fac așa!", "Aoleu! Hai s-o reparăm împreună!"],
    praise: ["Uau! Ce tare a fost!", "Daaa! Bate palma!"],
    prompt: ["Psst! E ceva super aici!", "Văd ceva! Tu vezi?"],
  },
  incepator: {
    check: ["Stai puțin, ești sigur de mutarea asta?", "Eu m-aș mai uita o dată."],
    slip: ["Aproape! Cred că era ceva mai bun.", "Nu-i rea, dar hai s-o vedem împreună."],
    blunder: ["Of, asta doare. Am pățit și eu.", "Nu-i bai, așa învățăm amândoi."],
    praise: ["Hei, chiar frumos!", "Bravo! Mi-o notez."],
    prompt: ["Cred că e ceva bun pentru tine aici.", "Ia-ți timp, merită căutat."],
  },
  bunica: {
    check: ["Stai, puiule, nu te grăbi.", "Mai uită-te o dată, dragul mamei."],
    slip: ["Merge, dar se putea și mai frumos.", "Aproape, puiule. Uite aici."],
    blunder: ["Vai de mine! Lasă, că învățăm.", "Nu te necăji, puiule. Uite ce-ai scăpat."],
    praise: ["Bravo, puiule! Meriți o prăjitură.", "Așa te vreau, dragul mamei!"],
    prompt: ["Ia uită-te bine, puiule, că e ceva acolo.", "Ți-am lăsat ceva bun. Îl vezi?"],
  },
  taximetrist: {
    check: ["Frână, șefu'! Uită-te în oglindă.", "Pe-acolo e sens interzis, șefu'."],
    slip: ["Ajungi și pe-aici, da' era o scurtătură.", "Merge, șefu', da' ai ocolit."],
    blunder: ["Aoleu, ai intrat în groapă! Uite pe unde.", "Se mai întâmplă și la volan. Uite greșeala."],
    praise: ["Așa da, șefu'! Undă verde!", "Ce condus, șefu'! Respect!"],
    prompt: ["E liber pe dreapta, șefu'. Vezi pe unde?", "Uite o scurtătură pe tablă. O găsești?"],
  },
  pescar: {
    check: ["Ușor cu undița. Mai uită-te.", "Nu trage încă. Aia-i momeală."],
    slip: ["Ai prins ceva, da' era unul mai mare.", "Bună, da' mai trebuia răbdare."],
    blunder: ["Ai scăpat peștele. Uite cum.", "Așa pățește omul grăbit. Hai să vedem."],
    praise: ["Frumoasă captură!", "Așa, cu răbdare! Bravo!"],
    prompt: ["Se mișcă pluta. Vezi ce-a mușcat?", "E pește mare aici. Răbdare și caută."],
  },
  hustler: {
    check: ["Ho, tinere! Aia mi-o dai pe gratis.", "Gândește-te bine, că eu o iau imediat."],
    slip: ["Merge, da' te știam mai șmecher.", "Binișor. Era alta mai cu moț."],
    blunder: ["Nu vreau s-o câștig așa. Uite aici.", "Lecție gratis, că-mi ești drag."],
    praise: ["Măi, măi! Ai exersat pe-ascuns!", "Asta da mutare. Jos pălăria!"],
    prompt: ["Sunt bani pe masă, tinere. Îi vezi?", "Am lăsat ușa deschisă. Intri?"],
  },
  gambiteer: {
    check: ["Stai! Curaj, nu nebunie!", "Și eu sacrific, da' nu degeaba!"],
    slip: ["Prea cuminte! Era ceva cu foc.", "Merge, da' unde-i atacul?"],
    blunder: ["Bum, da' în tabăra ta! Uite de ce.", "Un sacrificiu cere ceva la schimb."],
    praise: ["Bum! Așa se joacă!", "Superb! Arde tabla!"],
    prompt: ["Miroase a praf de pușcă aici. Caută!", "E o explozie pe tablă. O găsești?"],
  },
  student: {
    check: ["Stai, mai verifică o dată calculul.", "Cred că ai sărit un pas."],
    slip: ["Corect, dar nu e soluția optimă.", "Aproape de zece. Uite diferența."],
    blunder: ["Greșeală tipică de examen. O explic.", "Hai să refacem problema de aici."],
    praise: ["Nota zece!", "Exact ca la curs. Bravo!"],
    prompt: ["Problema asta are o soluție frumoasă.", "E o temă cunoscută aici. O recunoști?"],
  },
  antrenor: {
    check: ["Stop. Mâna de pe piesă. Uită-te.", "Nu. Verifică întâi răspunsul meu."],
    slip: ["Insuficient. Poți vedea mai departe.", "Neatent. Hai mai precis."],
    blunder: ["Asta e greșeală. O învățăm acum.", "Atenție la mine. De asta verificăm."],
    praise: ["Bine. Pentru asta ne antrenăm.", "Corect. Așa, de fiecare dată."],
    prompt: ["E o tactică aici. Găsește-o.", "Șahuri, capturi, amenințări. Hai."],
  },
  pozitionala: {
    check: ["Așteaptă. Gândește la rece.", "Mai privește o dată. Calm."],
    slip: ["Imprecis. O mică fisură.", "Exista o mutare mai curată."],
    blunder: ["Asta îți rupe poziția. Vezi de ce.", "Respiră. Apoi vezi ce ai lăsat."],
    praise: ["Curat. Aprob.", "Precis. Foarte bine."],
    prompt: ["Ceva e neapărat. Răbdare. Caută.", "Liniște. Privește atent."],
  },
  filosof: {
    check: ["Oprește-te. Întreabă câmpul ce păzește.", "Graba uită. Mai privește o dată."],
    slip: ["Aproape de adevăr, dar alături.", "O întrebare bună, pusă prea devreme."],
    blunder: ["Orice greșeală e un profesor. Ascult-o.", "A căzut. Să vedem împreună de ce."],
    praise: ["Frumos. Tabla e de acord.", "Da. Mutarea asta știa unde merge."],
    prompt: ["Tabla îți șoptește ceva.", "Răspunsul e deja aici. Caută-l."],
  },
  robot: {
    check: ["AVERTISMENT. Mutare nerecomandată.", "Stop. Recalculează."],
    slip: ["Suboptim. Exista o mutare mai bună.", "Eroare minoră înregistrată."],
    blunder: ["Eroare detectată. Mod profesor: activ.", "Pierdere mare. Urmează analiza."],
    praise: ["Optim. Confirmat.", "Mutare acceptată. Bine calculat."],
    prompt: ["Tactică detectată. Caută.", "Oportunitate prezentă. Localizează."],
  },
};

/** The opening line for a moment; the same ply always gets the same line. */
export function coachLine(persona, moment, ply) {
  const lines = COACH_VOICE[persona.personalityId]?.[moment];
  return lines ? lines[Math.floor(ply / 2) % lines.length] : null;
}

/**
 * What the coach has to say right now, or null: { moment, mood, ... }. The
 * blunder check comes first, then a hint you asked for, your last move, and
 * last a prompt before the next one.
 */
export function coachMoment({ nudge, hint, note, prompt }) {
  if (nudge) return { moment: "check", mood: "concern" };
  if (hint) return { moment: "hint", mood: "think" };
  if (note?.kind === "warn") return { moment: note.cls === "inaccuracy" ? "slip" : "blunder", mood: "concern" };
  if (prompt) return { moment: "prompt", mood: "smug" };
  if (note) return { moment: "praise", mood: "happy" };
  return null;
}

/** The words around the coaching, in the bot's language. */
export const COACH_WORDS = {
  en: {
    coach: "Coach",
    check: "Blunder check",
    hint: "Hint",
    arrow: "The arrow shows the engine's move.",
    before: (san) => `Before you play ${san}:`,
    another: "Pick another move",
    anyway: "Play it anyway",
    back: "Take it back",
    quiet: "Speaks up when a move matters.",
  },
  ro: {
    coach: "Antrenor",
    check: "Verificare",
    hint: "Indiciu",
    arrow: "Săgeata arată mutarea motorului.",
    before: (san) => `Înainte să joci ${san}:`,
    another: "Aleg altă mutare",
    anyway: "O joc oricum",
    back: "Iau mutarea înapoi",
    quiet: "Intervine când o mutare contează.",
    inaccuracy: "Imprecizie",
    mistake: "Greșeală",
    blunder: "Gafă",
  },
};
