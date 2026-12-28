// A short burst of confetti over the page for the moments worth marking:
// a won game, a solved daily puzzle, a finished lesson. Pure DOM and CSS,
// gone after a second and a half. With reduced motion it's a soft glow
// instead.
const COLORS = ["var(--accent)", "#e8b04a", "#f4f0e9", "#d9734e", "#7fb685"];
const PIECES = 36;

export function celebrate() {
  if (typeof document === "undefined") return;
  document.querySelector(".celebrate")?.remove();
  const root = document.createElement("div");
  root.className = "celebrate";
  root.setAttribute("aria-hidden", "true");
  const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    root.classList.add("calm");
  } else {
    for (let i = 0; i < PIECES; i++) {
      const p = document.createElement("i");
      const angle = (Math.PI * 2 * i) / PIECES + Math.random() * 0.4;
      const dist = 120 + Math.random() * 160;
      p.style.setProperty("--dx", `${Math.cos(angle) * dist}px`);
      p.style.setProperty("--dy", `${Math.sin(angle) * dist - 80}px`);
      p.style.setProperty("--rot", `${Math.round(Math.random() * 720 - 360)}deg`);
      p.style.setProperty("--delay", `${Math.round(Math.random() * 120)}ms`);
      p.style.background = COLORS[i % COLORS.length];
      if (i % 3 === 0) p.className = "round";
      root.appendChild(p);
    }
  }
  document.body.appendChild(root);
  setTimeout(() => root.remove(), 1600);
}
