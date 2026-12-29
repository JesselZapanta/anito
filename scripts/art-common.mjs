import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
export const OUT = join(__dirname, "..", "public", "art");
mkdirSync(OUT, { recursive: true });

/** Deterministic PRNG (mulberry32) so re-running the generator is stable. */
export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const f = (n) => Math.round(n * 10) / 10;

export const COMMON_DEFS = `
<filter id="glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="glowSm" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="soft" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="blur4" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="4"/></filter>
`;

export function lin(id, stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1) {
  const s = stops
    .map(
      ([o, c, op]) =>
        `<stop offset="${o}" stop-color="${c}"${op !== undefined ? ` stop-opacity="${op}"` : ""}/>`,
    )
    .join("");
  return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${s}</linearGradient>`;
}

export function rad(id, stops, cx = 0.5, cy = 0.5, r = 0.5) {
  const s = stops
    .map(
      ([o, c, op]) =>
        `<stop offset="${o}" stop-color="${c}"${op !== undefined ? ` stop-opacity="${op}"` : ""}/>`,
    )
    .join("");
  return `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${s}</radialGradient>`;
}

export function save(name, w, h, defs, body) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" fill="none">\n<defs>${defs}</defs>\n${body}\n</svg>\n`;
  writeFileSync(join(OUT, `${name}.svg`), svg, "utf8");
}

/** 4-point sparkle */
export function spark(x, y, s, color = "#ffe6a3", op = 1) {
  return `<path d="M${f(x)} ${f(y - s)} L${f(x + s * 0.24)} ${f(y - s * 0.24)} L${f(x + s)} ${f(y)} L${f(x + s * 0.24)} ${f(y + s * 0.24)} L${f(x)} ${f(y + s)} L${f(x - s * 0.24)} ${f(y + s * 0.24)} L${f(x - s)} ${f(y)} L${f(x - s * 0.24)} ${f(y - s * 0.24)} Z" fill="${color}" opacity="${op}"/>`;
}

/** scatter glowing motes inside a rect */
export function motes(rand, count, opts = {}) {
  const {
    x0 = 20,
    y0 = 20,
    x1 = 380,
    y1 = 380,
    colors = ["#ffe6a3", "#f2c14e", "#fff6d6"],
    rmin = 0.8,
    rmax = 2.6,
    op = 0.85,
  } = opts;
  let out = "";
  for (let i = 0; i < count; i++) {
    const x = x0 + rand() * (x1 - x0);
    const y = y0 + rand() * (y1 - y0);
    const r = rmin + rand() * (rmax - rmin);
    const c = colors[Math.floor(rand() * colors.length)];
    out += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 2.6)}" fill="${c}" opacity="${f(op * 0.14)}"/>`;
    out += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${c}" opacity="${f(op * (0.5 + rand() * 0.5))}"/>`;
  }
  return out;
}

/** soft radial vignette overlay */
export function vigDefs(id = "vig") {
  return rad(id, [
    [0, "#000", 0],
    [0.6, "#000", 0],
    [1, "#000", 0.72],
  ]);
}
export function vig(id = "vig") {
  return `<rect width="100%" height="100%" fill="url(#${id})"/>`;
}

/** square "card" backdrop used for almost all card-like pieces */
export function squareBack(accent = "#f2c14e", seed = 1, opts = {}) {
  const rand = mulberry(seed);
  const { c0 = "#163d30", c1 = "#0a201b", c2 = "#040d0b", rays = 28 } = opts;
  let d = COMMON_DEFS;
  d += lin("bg", [
    [0, c0],
    [0.55, c1],
    [1, c2],
  ]);
  d += rad("acc", [
    [0, accent, 0.42],
    [0.5, accent, 0.12],
    [1, accent, 0],
  ]);
  d += vigDefs();
  let b = `<rect width="400" height="400" fill="url(#bg)"/>`;
  b += `<circle cx="200" cy="190" r="196" fill="url(#acc)"/>`;
  // ornamental rings
  b += `<g fill="none" stroke="${accent}" stroke-opacity="0.16"><circle cx="200" cy="190" r="150" stroke-width="1.6" stroke-dasharray="4 9"/><circle cx="200" cy="190" r="128" stroke-width="1.1"/><circle cx="200" cy="190" r="172" stroke-width="1"/></g>`;
  // radial rays
  for (let i = 0; i < rays; i++) {
    const a = (i / rays) * Math.PI * 2;
    const r1 = 136;
    const r2 = i % 2 === 0 ? 178 : 160;
    b += `<line x1="${f(200 + Math.cos(a) * r1)}" y1="${f(190 + Math.sin(a) * r1)}" x2="${f(200 + Math.cos(a) * r2)}" y2="${f(190 + Math.sin(a) * r2)}" stroke="${accent}" stroke-opacity="0.14" stroke-width="1.4"/>`;
  }
  // drifting motes
  b += motes(rand, 20, { colors: [accent, "#fff6d6"], op: 0.8 });
  return { defs: d, body: b };
}

/** Decorative leaf silhouette */
export function leaf(x, y, len, rot, color, op = 0.6) {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})" opacity="${op}"><path d="M0 0 C ${f(len * 0.35)} ${f(-len * 0.38)}, ${f(len * 0.8)} ${f(-len * 0.3)}, ${f(len)} 0 C ${f(len * 0.8)} ${f(len * 0.3)}, ${f(len * 0.35)} ${f(len * 0.38)}, 0 0 Z" fill="${color}"/><path d="M0 0 L ${f(len * 0.9)} 0" stroke="#04100d" stroke-opacity="0.35" stroke-width="1.2"/></g>`;
}

/** curved corner foliage silhouette for card corners */
export function cornerFoliage(rand, color = "#03110d") {
  let s = "";
  for (const [cx, cy, dir] of [
    [0, 400, 1],
    [400, 400, -1],
  ]) {
    s += `<g opacity="0.85">`;
    for (let i = 0; i < 5; i++) {
      const x = cx + dir * (10 + i * 16 + rand() * 12);
      const y = cy - 8 - rand() * 26;
      s += leaf(x, y, 70 + rand() * 60, -30 - rand() * 50 + i * 8, color, 0.9);
    }
    s += `</g>`;
  }
  return s;
}
