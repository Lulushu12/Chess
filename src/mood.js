// How a bot looks after the last move, going only by what anyone can see on
// the board: captures, checks, promotions, whose turn it is and the result.
const VALUE = { p: 1, n: 3, b: 3, r: 5, q: 9 };

/** chess: the game so far; outcome: "won" | "lost" | "drawn" for you, once it's over. */
export function moodAfter(chess, playerColor, outcome = null) {
  if (outcome) return { won: "sad", lost: "happy", drawn: "calm" }[outcome];
  const last = chess.history({ verbose: true }).at(-1);
  if (!last) return "calm";
  const taken = VALUE[last.captured] || 0;
  if (last.color === playerColor) {
    if (chess.inCheck() || taken >= 3 || last.promotion) return "shock";
    return "think"; // the bot's turn
  }
  return chess.inCheck() || taken >= 3 || last.promotion ? "smug" : "calm";
}
