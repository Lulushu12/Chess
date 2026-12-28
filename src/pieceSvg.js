// Piece SVGs are inlined into the page as raw markup, so anything an SVG
// names globally (a <style> class rule, an id) is shared by every piece on
// screen. Kosal's sets all use .st1/.st2 with different fills per colour,
// so the last <style> in the DOM used to paint Black's pieces white.
// scopeSvg() prefixes every class and id with a per-set, per-piece name.
export function scopeSvg(svg, prefix) {
  const p = (name) => `${prefix}-${name}`;
  return svg
    // selectors inside <style>: .cls and #id (not decimals like .5 or hex colours in values)
    .replace(/<style([^>]*)>([\s\S]*?)<\/style>/g, (_, attrs, css) =>
      `<style${attrs}>` +
      css.replace(/([^{}]*)(\{[^}]*\})/g, (__, sel, body) =>
        sel.replace(/([.#])(-?[A-Za-z_][\w-]*)/g, (___, sigil, name) => sigil + p(name)) + body,
      ) +
      "</style>",
    )
    .replace(/\bclass="([^"]*)"/g, (_, list) =>
      `class="${list.split(/\s+/).filter(Boolean).map(p).join(" ")}"`,
    )
    .replace(/\bid="([^"]*)"/g, (_, id) => `id="${p(id)}"`)
    .replace(/url\(#([^)]+)\)/g, (_, id) => `url(#${p(id)})`)
    .replace(/(\bhref=")#([^"]+)"/g, (_, attr, id) => `${attr}#${p(id)}"`);
}
