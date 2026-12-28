import { PIECE_SETS } from "./Board.jsx";

// The pieces a player has taken, as small pieces in the chosen set, beside
// their plate.
export default function Captured({ pieces, color, set }) {
  if (!pieces.length) return null;
  const svgs = PIECE_SETS[set] || PIECE_SETS.maestro;
  return (
    <span className="captured" aria-label={`Captured: ${pieces.length} ${pieces.length === 1 ? "piece" : "pieces"}`}>
      {pieces.map((t, i) => (
        <span
          key={i}
          className={`cap-pc ${color}` + (pieces[i - 1] === t ? " same" : "")}
          dangerouslySetInnerHTML={{ __html: svgs[color + t.toUpperCase()] }}
        />
      ))}
    </span>
  );
}
