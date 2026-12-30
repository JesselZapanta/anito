/**
 * Generates emblem cards for the 58 expanded relics/items
 * (public/art/items/item-<id>.svg) from each item's slot, rarity and id.
 *
 * Run: node --no-warnings --experimental-strip-types scripts/gen-art-items-expanded.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { NEW_ITEMS } from "../game/data/items.ts";
import { COMMON_DEFS, mulberry, f, lin, rad, motes, vigDefs, vig } from "./art-common.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, "..", "public", "art", "items");
mkdirSync(OUT, { recursive: true });

const RARITY = {
  1: { col: "#c3ced2", name: "common" },
  2: { col: "#86e6a8", name: "uncommon" },
  3: { col: "#72bcff", name: "rare" },
  4: { col: "#c99bff", name: "epic" },
  5: { col: "#ffd166", name: "legendary" },
};

function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function shade(hex, amt) {
  const h = hex.replace("#", "");
  const num = parseInt(h.length === 3 ? h.split("").map((c) => c + c).join("") : h, 16);
  let r = (num >> 16) & 255, g = (num >> 8) & 255, b = num & 255;
  r = Math.max(0, Math.min(255, Math.round(r + amt * 255)));
  g = Math.max(0, Math.min(255, Math.round(g + amt * 255)));
  b = Math.max(0, Math.min(255, Math.round(b + amt * 255)));
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

function talismanGlyph(accent, variant) {
  if (variant % 3 === 0) {
    // sun-eye medallion
    let rays = "";
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const r1 = 78, r2 = i % 2 === 0 ? 106 : 92;
      rays += `<line x1="${f(200 + Math.cos(a) * r1)}" y1="${f(196 + Math.sin(a) * r1)}" x2="${f(200 + Math.cos(a) * r2)}" y2="${f(196 + Math.sin(a) * r2)}" stroke="${accent}" stroke-width="5" stroke-linecap="round" opacity="0.8"/>`;
    }
    return `${rays}<circle cx="200" cy="196" r="66" fill="url(#gold)" stroke="${accent}" stroke-width="6"/><circle cx="200" cy="196" r="44" fill="#1a1408" opacity="0.75"/><path d="M160 196 Q200 150 240 196 Q200 242 160 196 Z" fill="${accent}"/><circle cx="200" cy="196" r="14" fill="#1a1408"/><circle cx="200" cy="196" r="6" fill="${accent}"/><circle cx="200" cy="86" r="12" fill="none" stroke="${accent}" stroke-width="5"/>`;
  }
  if (variant % 3 === 1) {
    // shield-shaped agimat with cross & knots
    return `<path d="M200 58 L292 96 V196 C292 262, 254 316, 200 340 C146 316, 108 262, 108 196 V96 Z" fill="url(#gold)" stroke="${accent}" stroke-width="6"/><path d="M200 88 L264 114 V194 C264 246, 236 288, 200 308 C164 288, 136 246, 136 194 V114 Z" fill="none" stroke="${shade(accent, -0.3)}" stroke-width="4" opacity="0.6"/><path d="M200 128 V272 M158 178 H242" stroke="${shade(accent, -0.35)}" stroke-width="12" stroke-linecap="round"/><circle cx="200" cy="96" r="10" fill="${accent}"/><path d="M118 84 C96 60, 88 44, 92 22 M282 84 C304 60, 312 44, 308 22" stroke="${accent}" stroke-width="6" stroke-linecap="round" fill="none"/>`;
  }
  // pendant / locket
  return `<path d="M200 48 C152 84, 100 130, 100 194 C100 264, 150 320, 200 348 C250 320, 300 264, 300 194 C300 130, 248 84, 200 48 Z" fill="url(#gold)" stroke="${accent}" stroke-width="6"/><circle cx="200" cy="204" r="52" fill="#120f0a" opacity="0.72"/><path d="M176 220 Q200 168 224 220 Q200 252 176 220 Z" fill="${accent}"/><circle cx="200" cy="112" r="10" fill="${accent}"/><path d="M200 36 V58" stroke="${accent}" stroke-width="6" stroke-linecap="round"/>`;
}

function weaponGlyph(accent, variant) {
  if (variant % 3 === 0) {
    // kris (wavy blade)
    return `<g transform="rotate(-32 200 200)"><rect x="186" y="238" width="28" height="98" rx="12" fill="url(#gold)" stroke="${shade(accent, -0.3)}" stroke-width="3"/><rect x="158" y="218" width="84" height="24" rx="10" fill="${accent}"/><circle cx="200" cy="336" r="16" fill="${accent}"/><path d="M172 218 C150 170, 250 140, 216 104 C200 86, 190 60, 206 28 C230 58, 256 86, 244 122 C228 166, 180 174, 198 218 Z" fill="url(#steel)" stroke="${accent}" stroke-opacity="0.75" stroke-width="4"/><path d="M196 200 C206 164, 226 144, 228 112" stroke="#ffffff" stroke-opacity="0.55" stroke-width="4" fill="none"/></g>`;
  }
  if (variant % 3 === 1) {
    // kampilan / bolo
    return `<g transform="rotate(-30 200 200)"><rect x="188" y="240" width="24" height="98" rx="10" fill="url(#gold)" stroke="${shade(accent, -0.3)}" stroke-width="3"/><rect x="168" y="222" width="64" height="22" rx="9" fill="${accent}"/><path d="M180 222 C160 160, 170 78, 232 26 C258 78, 256 168, 226 222 Z" fill="url(#steel)" stroke="${accent}" stroke-opacity="0.7" stroke-width="4"/><path d="M202 206 C192 148, 198 96, 222 52" stroke="#ffffff" stroke-opacity="0.55" stroke-width="4" fill="none"/><circle cx="234" cy="318" r="14" fill="${accent}"/></g>`;
  }
  // spear / sibat
  return `<g transform="rotate(-34 200 200)"><line x1="200" y1="352" x2="200" y2="120" stroke="url(#gold)" stroke-width="14" stroke-linecap="round"/><path d="M200 24 L232 96 L212 88 L200 122 L188 88 L168 96 Z" fill="url(#steel)" stroke="${accent}" stroke-width="4"/><path d="M176 132 L224 132" stroke="${accent}" stroke-width="10" stroke-linecap="round"/><path d="M186 300 C160 286, 154 264, 158 246 M214 300 C240 286, 246 264, 242 246" stroke="${accent}" stroke-width="6" fill="none" stroke-linecap="round"/></g>`;
}

function charmGlyph(accent, variant) {
  if (variant % 3 === 0) {
    // salakot (woven hat)
    return `<path d="M84 232 C140 214, 176 172, 200 96 C224 172, 260 214, 316 232 C262 262, 138 262, 84 232 Z" fill="url(#gold)" stroke="${accent}" stroke-width="6" stroke-linejoin="round"/><path d="M110 236 C158 252, 242 252, 290 236" stroke="${shade(accent, -0.35)}" stroke-width="6" fill="none" opacity="0.55"/><path d="M200 96 L200 252 M136 222 C160 180, 184 140, 200 108 M264 222 C240 180, 216 140, 200 108" stroke="${shade(accent, -0.35)}" stroke-width="4" fill="none" opacity="0.45"/><circle cx="200" cy="92" r="14" fill="${accent}"/><path d="M200 264 L180 300 L200 292 L220 300 Z" fill="${accent}"/>`;
  }
  if (variant % 3 === 1) {
    // woven cloth / t'nalak diamond pattern
    return `<rect x="104" y="84" width="192" height="224" rx="20" fill="url(#cloth)" stroke="${accent}" stroke-width="6"/><path d="M200 110 L264 176 L200 242 L136 176 Z" fill="none" stroke="${accent}" stroke-width="7"/><path d="M200 138 L236 176 L200 214 L164 176 Z" fill="${accent}" opacity="0.8"/><path d="M128 262 L156 284 L184 262 L212 284 L240 262 L268 284" stroke="${accent}" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="140" cy="116" r="7" fill="${accent}"/><circle cx="260" cy="116" r="7" fill="${accent}"/><circle cx="140" cy="276" r="7" fill="${accent}"/><circle cx="260" cy="276" r="7" fill="${accent}"/>`;
  }
  // lantern / parol charm
  return `<line x1="200" y1="30" x2="200" y2="72" stroke="${accent}" stroke-width="6" stroke-linecap="round"/><circle cx="200" cy="74" r="14" fill="none" stroke="${accent}" stroke-width="6"/><circle cx="200" cy="192" r="98" fill="url(#gold)" stroke="${accent}" stroke-width="6"/><path d="M200 94 L200 290 M102 192 L298 192" stroke="${shade(accent, -0.35)}" stroke-width="4" opacity="0.5"/><path d="M131 123 L269 261 M269 123 L131 261" stroke="${shade(accent, -0.35)}" stroke-width="4" opacity="0.4"/><circle cx="200" cy="192" r="34" fill="${accent}" opacity="0.85"/><circle cx="200" cy="192" r="16" fill="#fff3d6"/><path d="M164 284 L148 344 M200 290 L200 350 M236 284 L252 344" stroke="${accent}" stroke-width="7" stroke-linecap="round"/>`;
}

function herbGlyph(accent, variant) {
  const leaf = (rot, col, x = 0, y = 0, s = 1) =>
    `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot}) scale(${s})"><path d="M0 0 C34 -56, 96 -70, 146 -22 C100 -2, 54 22, 0 0 Z" fill="${col}" stroke="${shade(col, -0.3)}" stroke-width="4"/><path d="M6 0 C50 -20, 94 -26, 132 -22" stroke="${shade(col, -0.35)}" stroke-width="4" fill="none" opacity="0.6"/></g>`;
  if (variant % 3 === 0) {
    // mortar & pestle with leaves
    return `<path d="M236 84 C300 78, 326 98, 316 138 L296 196" stroke="url(#gold)" stroke-width="22" stroke-linecap="round" fill="none"/><path d="M112 222 H288 C282 292, 254 326, 200 326 C146 326, 118 292, 112 222 Z" fill="url(#gold)" stroke="${accent}" stroke-width="6"/><ellipse cx="200" cy="222" rx="88" ry="22" fill="#101a10" stroke="${accent}" stroke-width="5"/><g transform="translate(200 218)">${leaf(-122, "#7ee0a8", 0, 0, 0.72)}${leaf(-58, "#4fbf7e", 0, 0, 0.72)}${leaf(-90, accent, 0, 0, 0.86)}</g>`;
  }
  if (variant % 3 === 1) {
    // three-leaved sprig
    return `<g transform="translate(200 336)">${leaf(-152, "#6ad58e", 0, 0, 0.92)}${leaf(-90, accent, 0, 0, 1.05)}${leaf(-28, "#3ea86a", 0, 0, 0.92)}<line x1="0" y1="0" x2="0" y2="-70" stroke="#4a7a3a" stroke-width="10" stroke-linecap="round"/><circle cx="0" cy="-40" r="14" fill="${shade(accent, -0.1)}"/></g>`;
  }
  // bottle / potion
  return `<rect x="176" y="60" width="48" height="46" rx="10" fill="url(#gold)" stroke="${accent}" stroke-width="5"/><path d="M170 106 C130 140, 124 240, 146 296 C164 336, 236 336, 254 296 C276 240, 270 140, 230 106 Z" fill="url(#bottle)" stroke="${accent}" stroke-width="6"/><path d="M160 220 C186 206, 214 234, 240 220" stroke="${accent}" stroke-width="6" fill="none" opacity="0.7"/><circle cx="176" cy="262" r="8" fill="${accent}" opacity="0.7"/><circle cx="220" cy="186" r="6" fill="#ffffff" opacity="0.55"/><circle cx="238" cy="256" r="5" fill="${accent}" opacity="0.6"/>`;
}

function buildSvg(it) {
  const r = RARITY[it.rarity] || RARITY[1];
  const A = r.col;
  const rand = mulberry(hash(it.id));
  const variant = hash(it.id) % 3;
  const accent2 = [A, A, A, "#ffb3f0", "#ffd166"][it.rarity - 1] || A;
  let defs = COMMON_DEFS;
  defs += lin("bg", [[0, shade(A, -0.62)], [0.55, shade(A, -0.82)], [1, "#040b0a"]]);
  defs += rad("acc", [[0, A, 0.38], [0.5, A, 0.12], [1, A, 0]]);
  defs += rad("vig", [[0, "#000", 0], [0.62, "#000", 0.02], [1, "#000", 0.78]]);
  defs += lin("gold", [[0, "#ffe9a8"], [0.45, "#d9a441"], [1, "#7a4f16"]]);
  defs += lin("steel", [[0, "#ffffff"], [0.5, "#c8d4e0"], [1, "#76889b"]]);
  defs += lin("cloth", [[0, "#7a2f2f"], [0.5, "#3a1b2a"], [1, "#1a1020"]]);
  defs += lin("bottle", [[0, "#d8ffe0", 0.9], [0.5, "#5fb87a", 0.85], [1, "#1c4a2c"]]);

  let b = `<rect width="400" height="400" fill="url(#bg)"/>`;
  b += `<circle cx="200" cy="196" r="196" fill="url(#acc)"/>`;
  b += `<g fill="none" stroke="${A}" stroke-opacity="0.22"><circle cx="200" cy="196" r="164" stroke-width="2.4" stroke-dasharray="5 10"/><circle cx="200" cy="196" r="140" stroke-width="1.3"/></g>`;
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const r1 = 146, r2 = i % 2 === 0 ? 184 : 164;
    b += `<line x1="${f(200 + Math.cos(a) * r1)}" y1="${f(196 + Math.sin(a) * r1)}" x2="${f(200 + Math.cos(a) * r2)}" y2="${f(196 + Math.sin(a) * r2)}" stroke="${A}" stroke-opacity="0.16" stroke-width="1.6"/>`;
  }
  b += motes(rand, 22, { colors: [A, "#fff3d6", accent2], op: 0.85 });
  // rarity sunburst for legendary/epic
  if (it.rarity >= 4) {
    b += `<circle cx="200" cy="196" r="150" fill="none" stroke="${accent2}" stroke-width="2" stroke-opacity="0.35" stroke-dasharray="3 9"/>`;
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      b += `<circle cx="${f(200 + Math.cos(a) * 150)}" cy="${f(196 + Math.sin(a) * 150)}" r="5" fill="${accent2}" opacity="0.8"/>`;
    }
  }
  // pedestal glow
  b += `<ellipse cx="200" cy="330" rx="120" ry="24" fill="${A}" opacity="0.16"/>`;
  b += `<ellipse cx="200" cy="336" rx="86" ry="16" fill="#000" opacity="0.4"/>`;
  // slot glyph
  if (it.slot === "talisman") b += talismanGlyph(accent2, variant);
  else if (it.slot === "weapon") b += weaponGlyph(accent2, variant);
  else if (it.slot === "charm") b += charmGlyph(accent2, variant);
  else b += herbGlyph(accent2, variant);

  // rarity diamonds bottom center
  for (let i = 0; i < it.rarity; i++) {
    const x = 200 + (i - (it.rarity - 1) / 2) * 22;
    b += `<path d="M${x} 362 l7 -7 l7 7 l-7 7 z" fill="${A}" stroke="#040b0a" stroke-width="1.4"/>`;
  }
  // frame
  b += `<rect x="9" y="9" width="382" height="382" rx="28" stroke="${A}" stroke-opacity="0.55" stroke-width="3"/>`;
  b += `<rect x="17" y="17" width="366" height="366" rx="22" stroke="${A}" stroke-opacity="0.2" stroke-width="1.4"/>`;
  for (const [cx, cy, sx, sy] of [[27, 27, 1, 1], [373, 27, -1, 1], [27, 373, 1, -1], [373, 373, -1, -1]]) {
    b += `<g transform="translate(${cx} ${cy}) scale(${sx} ${sy})" stroke="${A}" stroke-opacity="0.6" stroke-width="2.4" fill="none"><path d="M0 26 C0 12, 12 0, 26 0"/><path d="M6 22 C10 12, 14 10, 22 6" stroke-opacity="0.35"/><circle cx="8" cy="8" r="2.4" fill="${A}" stroke="none"/></g>`;
  }
  b += vig();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400" fill="none">\n<defs>${defs}</defs>\n${b}\n</svg>\n`;
}

let count = 0;
for (const it of NEW_ITEMS) {
  writeFileSync(join(OUT, `item-${it.id}.svg`), buildSvg(it), "utf8");
  count++;
}
console.log(`Generated ${count} item emblem cards in public/art/items/`);
