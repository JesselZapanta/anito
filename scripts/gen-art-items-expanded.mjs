/**
 * Generates unique emblem cards for the 58 expanded relics/items
 * (public/art/items/item-<id>.svg). Every item id has its own hand-built
 * glyph, palette and backdrop so no two relics look alike.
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
  1: { col: "#c3ced2" },
  2: { col: "#86e6a8" },
  3: { col: "#72bcff" },
  4: { col: "#c99bff" },
  5: { col: "#ffd166" },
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

/* ---------- small reusable drawing helpers ---------- */
const star4 = (x, y, s, c, op = 1) =>
  `<path d="M${f(x)} ${f(y - s)} L${f(x + s * 0.24)} ${f(y - s * 0.24)} L${f(x + s)} ${f(y)} L${f(x + s * 0.24)} ${f(y + s * 0.24)} L${f(x)} ${f(y + s)} L${f(x - s * 0.24)} ${f(y + s * 0.24)} L${f(x - s)} ${f(y)} L${f(x - s * 0.24)} ${f(y - s * 0.24)} Z" fill="${c}" opacity="${op}"/>`;

function starPts(cx, cy, R, r, n = 5, rot = -90) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) {
    const rad = i % 2 ? r : R;
    const a = ((rot + (i * 180) / n) * Math.PI) / 180;
    pts.push(`${f(cx + Math.cos(a) * rad)},${f(cy + Math.sin(a) * rad)}`);
  }
  return pts.join(" ");
}

const drop = (x, y, s, rot, fill, stroke = "#ffffff", sw = 3.2) =>
  `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 -28 C14 -8 21 3 21 13 A21 21 0 1 1 -21 13 C-21 3 -14 -8 0 -28 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/></g>`;

const leaf = (x, y, rot, len, w, fill, opts = {}) => {
  const { stroke = "rgba(0,0,0,0.25)", vein = true, sw = 3 } = opts;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})"><path d="M0 0 C${f(len * 0.28)} ${f(-w)} ${f(len * 0.72)} ${f(-w)} ${f(len)} 0 C${f(len * 0.72)} ${f(w)} ${f(len * 0.28)} ${f(w)} 0 0 Z" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>${
    vein
      ? `<path d="M${f(len * 0.08)} 0 Q${f(len * 0.5)} ${f(-w * 0.12)} ${f(len * 0.9)} 0" stroke="rgba(0,0,0,0.28)" stroke-width="3" fill="none"/>`
      : ""
  }</g>`;
};

/** A lightning-bolt zigzag between points */
const bolt = (pts, color, sw = 7) => `<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;

/** teardrop rotated as falling rain */
const raindrop = (x, y, s, fill, stroke) =>
  `<g transform="translate(${f(x)} ${f(y)}) rotate(180) scale(${s})"><path d="M0 -24 C11 -6 17 2 17 10 A17 17 0 1 1 -17 10 C-17 2 -11 -6 0 -24 Z" fill="${fill}" stroke="${stroke}" stroke-width="3"/></g>`;

/* ================================================================== */
/*  TALISMANS (16)                                                     */
/* ================================================================== */
const TALISMANS = {
  anting_bakal: {
    hue: "#9fb4c7",
    draw: () => `
<g transform="translate(200 204)">
  <polygon points="0,-124 88,-88 124,0 88,88 0,124 -88,88 -124,0 -88,-88" fill="url(#iron)" stroke="#e8f2fb" stroke-width="6"/>
  <polygon points="0,-98 70,-70 98,0 70,70 0,98 -70,70 -98,0 -70,-70" fill="#1a2733" stroke="#8ea3b6" stroke-width="5"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    return `<circle cx="${f(Math.cos(a) * 106)}" cy="${f(Math.sin(a) * 106)}" r="7" fill="#e8f2fb" stroke="#4a5a68" stroke-width="2.5"/>`;
  }).join("")}
  <path d="M-34 6 C-20 -28 20 -28 34 6 C20 34 -20 34 -34 6 Z" fill="none" stroke="#f2b84b" stroke-width="7"/>
  <circle cx="0" cy="4" r="11" fill="#f2b84b"/>
  <path d="M0 -62 V-46 M0 48 V66 M-62 4 H-46 M46 4 H62" stroke="#f2b84b" stroke-width="6" stroke-linecap="round"/>
  <path d="M-84 -38 l16 12 l-6 14 l14 6 M84 44 l-14 -10 l6 -12" stroke="#0d1720" stroke-width="4" fill="none" opacity="0.8"/>
</g>`,
  },

  anting_lakbay: {
    hue: "#e0b354",
    draw: () => `
<path d="M128 24 C148 70 176 82 200 84 C224 82 252 70 272 24" stroke="url(#gold)" stroke-width="8" fill="none" stroke-dasharray="3 10" stroke-linecap="round"/>
<circle cx="200" cy="98" r="16" fill="none" stroke="url(#gold)" stroke-width="8"/>
<circle cx="200" cy="220" r="102" fill="url(#gold)" stroke="#fff0c0" stroke-width="6"/>
<circle cx="200" cy="220" r="82" fill="#0c1a2a" stroke="#8a6a2a" stroke-width="4"/>
${Array.from({ length: 12 })
  .map((_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return `<line x1="${f(200 + Math.cos(a) * 64)}" y1="${f(220 + Math.sin(a) * 64)}" x2="${f(200 + Math.cos(a) * 74)}" y2="${f(220 + Math.sin(a) * 74)}" stroke="#ffe6a3" stroke-width="3.5" stroke-linecap="round"/>`;
  })
  .join("")}
<polygon points="200,146 216,212 200,228 184,212" fill="#ff6b6b" stroke="#ffe6a3" stroke-width="3"/>
<polygon points="200,220 268,204 284,220 268,236" fill="#ffe6a3"/>
<polygon points="200,220 132,204 116,220 132,236" fill="#ffe6a3"/>
<polygon points="200,294 214,232 200,216 186,232" fill="#d9b45a"/>
<circle cx="200" cy="220" r="13" fill="#1a0e03" stroke="#ffe6a3" stroke-width="4"/>
<path d="M200 132 L208 150 L200 162 L192 150 Z" fill="#fff3d6"/>
${star4(296, 118, 12, "#ffe6a3", 0.9)}${star4(96, 300, 9, "#ffe6a3", 0.75)}`,
  },

  selyo_ng_ulan: {
    hue: "#5bc0eb",
    draw: () => `
<g transform="translate(200 196)">
  ${Array.from({ length: 14 })
    .map((_, i) => {
      const a = (i / 14) * Math.PI * 2;
      return `<circle cx="${f(Math.cos(a) * 102)}" cy="${f(Math.sin(a) * 102)}" r="18" fill="#235c7c" stroke="#8fd8ff" stroke-width="5"/>`;
    })
    .join("")}
  <circle r="104" fill="url(#water)" stroke="#d9f4ff" stroke-width="7"/>
  <circle r="86" fill="none" stroke="#e8fbff" stroke-width="3" stroke-dasharray="4 9" opacity="0.6"/>
  <path d="M-76 -22 C-78 -50 -48 -64 -24 -54 C-14 -80 28 -86 46 -60 C74 -66 94 -44 86 -20 Z" fill="#f0fbff" stroke="#5bc0eb" stroke-width="5" stroke-linejoin="round"/>
  ${raindrop(-44, 30, 0.8, "#3aa9e0", "#e8fbff")}
  ${raindrop(0, 42, 0.95, "#2a92cf", "#e8fbff")}
  ${raindrop(44, 30, 0.8, "#3aa9e0", "#e8fbff")}
  ${raindrop(-20, 74, 0.62, "#7fd4ff", "#e8fbff")}
  ${raindrop(22, 78, 0.55, "#7fd4ff", "#e8fbff")}
</g>
<ellipse cx="200" cy="330" rx="74" ry="12" fill="none" stroke="#bfeaff" stroke-width="5" opacity="0.8"/>
<ellipse cx="200" cy="332" rx="42" ry="6" fill="none" stroke="#bfeaff" stroke-width="4" opacity="0.55"/>`,
  },

  agimat_ng_buhay: {
    hue: "#6fdc8c",
    draw: () => `
<path d="M200 318 C118 262 90 214 102 164 C112 122 158 108 186 136 C192 142 198 150 200 156 C202 150 208 142 214 136 C242 108 288 122 298 164 C310 214 282 262 200 318 Z" fill="url(#jade)" stroke="#e8ffe8" stroke-width="7"/>
<path d="M200 290 C142 248 120 210 128 176 C136 148 164 140 184 162 C190 170 196 180 200 190 C204 180 210 170 216 162 C236 140 264 148 272 176 C280 210 258 248 200 290 Z" fill="none" stroke="#eafff0" stroke-width="3.5" opacity="0.55"/>
<path d="M200 262 C198 220 210 188 200 148" stroke="#eafff0" stroke-width="8" stroke-linecap="round" fill="none"/>
${leaf(204, 196, -34, 68, 25, "#b9f7c9", { stroke: "#eafff0" })}
${leaf(200, 226, -150, 62, 23, "#9debb4", { stroke: "#eafff0" })}
<path d="M200 322 C180 348 154 346 146 328 C140 314 156 306 164 318" stroke="#a9f2c8" stroke-width="7" fill="none" stroke-linecap="round"/>
<path d="M200 120 V96 M200 340 V352" stroke="#eafff0" stroke-width="5" stroke-linecap="round"/>
${star4(116, 110, 13, "#d9ffe0", 0.9)}${star4(292, 250, 11, "#d9ffe0", 0.8)}${star4(98, 262, 8, "#a9f2c8", 0.75)}`,
  },

  medalya_ng_birhen: {
    hue: "#6f9cff",
    draw: () => `
<polygon points="124,30 178,30 200,104 164,110" fill="#3553c4" stroke="#8aa6ff" stroke-width="4"/>
<polygon points="276,30 222,30 200,104 236,110" fill="#4f72e0" stroke="#8aa6ff" stroke-width="4"/>
<path d="M142 36 L170 96 M258 36 L230 96" stroke="#ffd166" stroke-width="5" opacity="0.8"/>
<circle cx="200" cy="120" r="15" fill="none" stroke="url(#gold)" stroke-width="8"/>
<ellipse cx="200" cy="228" rx="86" ry="106" fill="url(#gold)" stroke="#fff0c0" stroke-width="6"/>
<ellipse cx="200" cy="228" rx="68" ry="88" fill="#233f9e" stroke="#ffe6a3" stroke-width="4"/>
<circle cx="200" cy="234" r="20" fill="#fff3c4"/>
${Array.from({ length: 12 })
  .map((_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return `<line x1="${f(200 + Math.cos(a) * 28)}" y1="${f(234 + Math.sin(a) * 28)}" x2="${f(200 + Math.cos(a) * 52)}" y2="${f(234 + Math.sin(a) * 52)}" stroke="#ffe6a3" stroke-width="4.5" stroke-linecap="round" opacity="0.9"/>`;
  })
  .join("")}
<path d="M174 190 L178 164 L190 178 L200 154 L210 178 L222 164 L226 190 Z" fill="#ffe6a3" stroke="#b8862a" stroke-width="3" stroke-linejoin="round"/>
<path d="M164 274 Q200 300 236 274" stroke="#ffe6a3" stroke-width="5" fill="none" stroke-linecap="round"/>
${Array.from({ length: 6 })
  .map((_, i) => {
    const a = (i / 6) * Math.PI * 2 + 0.4;
    return `<circle cx="${f(200 + Math.cos(a) * 52)}" cy="${f(246 + Math.sin(a) * 40)}" r="4" fill="#fff3d6" opacity="0.85"/>`;
  })
  .join("")}`,
  },

  mutya_ng_tubig: {
    hue: "#7fe3e0",
    draw: () => `
<path d="M200 50 C238 114 270 158 270 210 A70 70 0 1 1 130 210 C130 158 162 114 200 50 Z" fill="url(#water)" stroke="#e8fdff" stroke-width="7"/>
<path d="M170 196 C160 222 164 248 180 266" stroke="#ffffff" stroke-width="9" stroke-linecap="round" fill="none" opacity="0.7"/>
<circle cx="232" cy="236" r="12" fill="#ffffff" opacity="0.45"/>
<circle cx="244" cy="190" r="6" fill="#ffffff" opacity="0.5"/>
<path d="M96 262 C108 320 154 344 200 344 C246 344 292 320 304 262 C274 282 240 290 200 290 C160 290 126 282 96 262 Z" fill="url(#shell)" stroke="#fff0f6" stroke-width="6"/>
${Array.from({ length: 7 })
  .map((_, i) => {
    const x = 112 + i * 29.3;
    return `<line x1="200" y1="298" x2="${f(x)}" y2="272" stroke="#9a5278" stroke-width="3.5" opacity="0.5"/>`;
  })
  .join("")}
<circle cx="200" cy="306" r="14" fill="#f4b8cc" stroke="#fff0f6" stroke-width="4"/>
<circle cx="130" cy="140" r="10" fill="none" stroke="#d9fbff" stroke-width="4"/>
<circle cx="282" cy="152" r="7" fill="none" stroke="#d9fbff" stroke-width="3.5"/>
<circle cx="290" cy="222" r="5" fill="#d9fbff" opacity="0.8"/>
${star4(112, 196, 9, "#e8fdff", 0.85)}`,
  },

  estampa_ng_puso: {
    hue: "#ff5d73",
    draw: (A) => `
${Array.from({ length: 16 })
  .map((_, i) => {
    const a = (i / 16) * Math.PI * 2;
    const r1 = 112, r2 = i % 2 === 0 ? 156 : 136;
    return `<line x1="${f(200 + Math.cos(a) * r1)}" y1="${f(196 + Math.sin(a) * r1)}" x2="${f(200 + Math.cos(a) * r2)}" y2="${f(196 + Math.sin(a) * r2)}" stroke="#ffd166" stroke-width="5" stroke-linecap="round" opacity="0.8"/>`;
  })
  .join("")}
<path d="M150 142 C136 110 158 86 170 62 C186 88 186 100 200 76 C214 98 222 86 232 64 C248 88 264 110 250 142 C230 126 170 126 150 142 Z" fill="url(#fire)" stroke="#ffe6a3" stroke-width="5" stroke-linejoin="round"/>
<path d="M200 322 C118 264 94 216 104 170 C112 128 160 112 188 138 L200 152 L212 138 C240 112 288 128 296 170 C306 216 282 264 200 322 Z" fill="#c9253a" stroke="#ffd166" stroke-width="7"/>
<path d="M184 158 V292 M142 204 H258" stroke="#ffe6a3" stroke-width="11" stroke-linecap="round"/>
<path d="M142 160 C158 146 178 146 190 160 M258 160 C242 146 222 146 210 160" stroke="#6a121e" stroke-width="6" fill="none" stroke-linecap="round"/>
<circle cx="200" cy="204" r="26" fill="none" stroke="#ffe6a3" stroke-width="5" opacity="0.75"/>
${star4(98, 104, 12, "#ffe6a3", 0.9)}${star4(304, 120, 10, "#ffe6a3", 0.8)}${star4(296, 290, 9, "#ffb347", 0.8)}`,
  },

  selyo_ng_apoy: {
    hue: "#ff8a3d",
    draw: () => `
<polygon points="200,66 304,124 304,246 200,306 96,246 96,124" fill="url(#copper)" stroke="#ffe6c0" stroke-width="7"/>
<polygon points="200,88 284,134 284,236 200,284 116,236 116,134" fill="#2a1208" stroke="#ffb066" stroke-width="4"/>
${[
  [200, 66],
  [304, 124],
  [304, 246],
  [200, 306],
  [96, 246],
  [96, 124],
]
  .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#ffe6c0" stroke="#6a2f14" stroke-width="2.5"/>`)
  .join("")}
<path d="M200 262 C158 230 156 190 180 160 C180 180 190 186 196 168 C200 130 226 108 240 84 C240 118 266 142 256 192 C252 230 234 250 200 262 Z" fill="url(#fire)" stroke="#ffe6a3" stroke-width="6" stroke-linejoin="round"/>
<path d="M200 240 C184 222 186 202 200 186 C204 204 216 214 212 230 C210 238 206 242 200 240 Z" fill="#fff3b0"/>
<circle cx="150" cy="140" r="6" fill="#ffb066"/>
<circle cx="252" cy="150" r="5" fill="#ffb066"/>
<circle cx="258" cy="236" r="4" fill="#ffd9a8"/>
${star4(128, 274, 9, "#ffb066", 0.85)}${star4(278, 92, 10, "#ffd9a8", 0.8)}`,
  },

  anting_ng_panday: {
    hue: "#ff9d3c",
    draw: () => `
<line x1="320" y1="52" x2="240" y2="212" stroke="url(#wood)" stroke-width="15" stroke-linecap="round"/>
<g transform="rotate(39 314 64)"><rect x="286" y="38" width="62" height="34" rx="8" fill="url(#iron)" stroke="#e8f2fb" stroke-width="5"/></g>
<line x1="78" y1="62" x2="168" y2="216" stroke="url(#iron)" stroke-width="13" stroke-linecap="round"/>
<line x1="118" y1="54" x2="176" y2="220" stroke="url(#iron)" stroke-width="13" stroke-linecap="round"/>
<circle cx="78" cy="62" r="12" fill="none" stroke="#dfe9f2" stroke-width="6"/>
<circle cx="118" cy="54" r="12" fill="none" stroke="#dfe9f2" stroke-width="6"/>
<circle cx="200" cy="62" r="19" fill="none" stroke="url(#gold)" stroke-width="9"/>
<path d="M94 152 C140 140 260 140 306 152 L306 176 C268 180 246 186 234 202 L248 258 L152 258 L166 202 C154 186 132 180 94 176 Z" fill="url(#iron)" stroke="#e8f2fb" stroke-width="7" stroke-linejoin="round"/>
<path d="M104 160 H296" stroke="#ffffff" stroke-width="5" opacity="0.55" stroke-linecap="round"/>
<path d="M178 228 H222" stroke="#f2b84b" stroke-width="6" stroke-linecap="round"/>
<circle cx="200" cy="202" r="12" fill="#f2b84b" stroke="#6a3a12" stroke-width="3"/>
${Array.from({ length: 8 })
  .map((_, i) => {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    const r1 = 78, r2 = i % 2 === 0 ? 112 : 96;
    return `<line x1="${f(200 + Math.cos(a) * r1)}" y1="${f(248 + Math.sin(a) * r1)}" x2="${f(200 + Math.cos(a) * r2)}" y2="${f(248 + Math.sin(a) * r2)}" stroke="#ffb347" stroke-width="5" stroke-linecap="round"/>`;
  })
  .join("")}
${star4(288, 268, 13, "#ffe6a3", 0.9)}${star4(112, 286, 9, "#ffb347", 0.85)}`,
  },

  mutya_ng_hamog: {
    hue: "#bfe3ea",
    draw: () => `
<path d="M88 288 C130 260 166 260 200 280 C234 300 270 300 312 268 L312 322 C270 336 230 336 200 328 C164 320 128 322 88 336 Z" fill="#4d8a99" opacity="0.55"/>
<path d="M92 250 C132 224 164 242 200 250 C236 258 268 236 308 236" stroke="#dff6fa" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.65"/>
<path d="M100 318 C140 300 170 306 200 312 C234 318 264 308 300 302" stroke="#e8fbff" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.5"/>
<circle cx="200" cy="176" r="62" fill="url(#mist)" stroke="#ffffff" stroke-width="7"/>
<path d="M166 162 C176 138 204 126 230 138" stroke="#ffffff" stroke-width="8" stroke-linecap="round" fill="none" opacity="0.8"/>
<path d="M172 196 C184 214 202 222 222 216 C236 212 246 198 250 184" stroke="#6aa9b8" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.6"/>
<path d="M122 180 C122 238 158 274 200 274 C242 274 278 238 278 180 C264 214 236 236 200 236 C164 236 136 214 122 180 Z" fill="#e8fbff" opacity="0.72"/>
${returnDrops()}
${star4(112, 120, 10, "#e8fbff", 0.85)}${star4(298, 128, 12, "#e8fbff", 0.8)}${star4(292, 306, 8, "#ffffff", 0.65)}`,
  },

  tahing_agimat_ni_lola: {
    hue: "#f2b8a2",
    draw: () => `
<path d="M282 92 L332 202" stroke="#dfe9f2" stroke-width="6" stroke-linecap="round"/>
<ellipse cx="330" cy="198" rx="5" ry="10" transform="rotate(-22 330 198)" fill="#04100d" stroke="#dfe9f2" stroke-width="2"/>
<path d="M282 92 C250 62 222 90 248 116 C270 138 300 112 286 98" stroke="#ffd166" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M132 146 C132 116 162 102 200 102 C238 102 268 116 268 146 L286 294 C288 324 258 344 200 344 C142 344 112 324 114 294 Z" fill="url(#cloth)" stroke="#ffe0c8" stroke-width="7"/>
<path d="M138 160 H262" stroke="#ffe6c0" stroke-width="4" stroke-dasharray="7 6" stroke-linecap="round" opacity="0.75"/>
<path d="M152 146 C182 162 218 162 248 146" stroke="#ffe6a3" stroke-width="8" fill="none" stroke-linecap="round"/>
<circle cx="152" cy="152" r="9" fill="#ffe6a3" stroke="#7a3a2a" stroke-width="3"/>
<circle cx="248" cy="152" r="9" fill="#ffe6a3" stroke="#7a3a2a" stroke-width="3"/>
<rect x="154" y="204" width="92" height="78" rx="10" fill="#f2b8a2" stroke="#7a3a2a" stroke-width="5"/>
<rect x="164" y="214" width="72" height="58" rx="5" fill="none" stroke="#7a3a2a" stroke-width="3" stroke-dasharray="6 6"/>
<path d="M200 230 C190 218 170 224 176 242 C180 254 194 262 200 270 C206 262 220 254 224 242 C230 224 210 218 200 230 Z" fill="#b3261e" stroke="#ffe6a3" stroke-width="3"/>
<path d="M166 190 C150 200 144 220 152 236" stroke="#ffe6c0" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.5"/>
${star4(108, 106, 10, "#ffd166", 0.85)}${star4(300, 288, 9, "#ffe6c0", 0.75)}`,
  },

  medalya_ng_san_miguel: {
    hue: "#c9d6ff",
    draw: () => `
<path d="M110 152 C72 132 54 152 40 180 C70 170 82 186 52 212 C94 204 106 184 116 176 Z" fill="#e8f0ff" stroke="#b9c8ff" stroke-width="4" stroke-linejoin="round"/>
<path d="M290 152 C328 132 346 152 360 180 C330 170 318 186 348 212 C306 204 294 184 284 176 Z" fill="#e8f0ff" stroke="#b9c8ff" stroke-width="4" stroke-linejoin="round"/>
<path d="M110 156 L84 176 M290 156 L316 176" stroke="#b9c8ff" stroke-width="3" opacity="0.7"/>
<path d="M200 68 L294 102 V198 C294 264 254 314 200 340 C146 314 106 264 106 198 V102 Z" fill="url(#gold)" stroke="#fff0c0" stroke-width="7"/>
<path d="M200 92 L272 118 V196 C272 248 240 288 200 310 C160 288 128 248 128 196 V118 Z" fill="#232f66" stroke="#ffe6a3" stroke-width="4"/>
<path d="M200 122 V286 M170 186 H230" stroke="#fff6d6" stroke-width="11" stroke-linecap="round"/>
<path d="M200 122 L214 138 L200 150 L186 138 Z" fill="#ffe6a3"/>
<circle cx="200" cy="308" r="9" fill="#ffe6a3" stroke="#7a4a14" stroke-width="3"/>
<path d="M148 250 C162 274 180 292 200 302 C220 292 238 274 252 250" stroke="#ff9d3c" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.8"/>
${star4(200, 52, 12, "#fff3d6", 0.95)}${star4(94, 252, 9, "#e8f0ff", 0.8)}${star4(308, 262, 10, "#e8f0ff", 0.8)}`,
  },

  anting_ng_katipunan: {
    hue: "#ffd166",
    draw: () => `
<circle cx="200" cy="44" r="16" fill="none" stroke="url(#gold)" stroke-width="8"/>
<polygon points="200,344 76,116 324,116" fill="#7a1f24" stroke="#ffe6a3" stroke-width="7" stroke-linejoin="round"/>
<polygon points="200,304 102,126 298,126" fill="none" stroke="#ffe6a3" stroke-width="4" opacity="0.8"/>
${Array.from({ length: 8 })
  .map((_, i) => {
    const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
    const long = i % 2 === 0;
    const r1 = 44, r2 = long ? 88 : 74;
    return `<line x1="${f(200 + Math.cos(a) * r1)}" y1="${f(198 + Math.sin(a) * r1)}" x2="${f(200 + Math.cos(a) * r2)}" y2="${f(198 + Math.sin(a) * r2)}" stroke="#ffd166" stroke-width="9" stroke-linecap="round"/>`;
  })
  .join("")}
<circle cx="200" cy="198" r="38" fill="#ffe6a3" stroke="#b3261e" stroke-width="6"/>
<circle cx="200" cy="198" r="22" fill="#ffd166" stroke="#b3261e" stroke-width="3"/>
<polygon points="${starPts(200, 138, 15, 6.5)}" fill="#fff3d6" stroke="#7a1f24" stroke-width="2"/>
<polygon points="${starPts(146, 288, 15, 6.5)}" fill="#fff3d6" stroke="#7a1f24" stroke-width="2"/>
<polygon points="${starPts(254, 288, 15, 6.5)}" fill="#fff3d6" stroke="#7a1f24" stroke-width="2"/>
<path d="M200 344 L212 356 L200 372 L188 356 Z" fill="#ffe6a3"/>`,
  },

  mutya_ng_karagatan: {
    hue: "#43c6e8",
    draw: () => `
<circle cx="200" cy="196" r="54" fill="url(#water)" stroke="#e8fdff" stroke-width="7"/>
<path d="M174 184 C166 204 170 224 184 238" stroke="#ffffff" stroke-width="8" stroke-linecap="round" fill="none" opacity="0.75"/>
<path d="M72 246 C92 190 150 160 202 178 C244 192 258 230 234 252 C216 270 184 260 190 236 C194 222 214 222 218 236 C226 200 190 188 162 204 C124 224 108 270 132 306 C166 334 240 332 276 304 C306 280 318 250 324 214" fill="none" stroke="#2aa6d6" stroke-width="19" stroke-linecap="round"/>
<path d="M72 246 C92 190 150 160 202 178 C244 192 258 230 234 252 C216 270 184 260 190 236 C194 222 214 222 218 236 C226 200 190 188 162 204 C124 224 108 270 132 306 C166 334 240 332 276 304 C306 280 318 250 324 214" fill="none" stroke="#d9fbff" stroke-width="5" stroke-linecap="round" opacity="0.75"/>
<path d="M104 328 C110 306 118 292 134 284 M118 326 C122 306 130 296 146 290" stroke="#ff9a8a" stroke-width="10" stroke-linecap="round" fill="none"/>
<path d="M288 322 C284 304 292 292 306 286 M274 328 C272 312 278 300 290 294" stroke="#ffb38a" stroke-width="8" stroke-linecap="round" fill="none"/>
<circle cx="260" cy="122" r="10" fill="none" stroke="#bfeaff" stroke-width="4"/>
<circle cx="288" cy="162" r="6" fill="none" stroke="#bfeaff" stroke-width="3.5"/>
<circle cx="124" cy="128" r="7" fill="#bfeaff" opacity="0.7"/>
${star4(314, 78, 11, "#e8fdff", 0.85)}${star4(86, 106, 8, "#e8fdff", 0.75)}`,
  },

  mutya_ng_buwan: {
    hue: "#ffe6a3",
    draw: () => `
<path d="M238 72 A126 126 0 1 0 268 320 A102 102 0 1 1 238 72 Z" fill="url(#gold)" stroke="#fff3c4" stroke-width="7" stroke-linejoin="round"/>
<path d="M196 96 A96 96 0 0 0 196 300" stroke="#fff3c4" stroke-width="4" fill="none" opacity="0.5"/>
<circle cx="232" cy="198" r="48" fill="url(#water)" stroke="#ffffff" stroke-width="7"/>
<path d="M212 186 C204 202 208 220 220 232" stroke="#ffffff" stroke-width="7" stroke-linecap="round" fill="none" opacity="0.8"/>
<path d="M232 150 C250 176 262 212 258 244" stroke="#ffe6a3" stroke-width="6" fill="none" opacity="0.8" stroke-linecap="round"/>
${star4(298, 92, 16, "#fff3c4", 0.95)}${star4(318, 176, 10, "#ffe6a3", 0.85)}${star4(286, 300, 12, "#fff3c4", 0.85)}${star4(132, 92, 9, "#ffe6a3", 0.8)}
${[
  [304, 128, 4],
  [290, 252, 4],
  [322, 276, 3],
  [118, 306, 3.5],
  [146, 68, 3],
]
  .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff3c4" opacity="0.85"/>`)
  .join("")}`,
  },

  agimat_ng_pagasa: {
    hue: "#ffcf6b",
    draw: () => `
<circle cx="200" cy="62" r="15" fill="none" stroke="url(#gold)" stroke-width="8"/>
<polygon points="200,78 304,172 200,348 96,172" fill="#0e2b3c" stroke="#ffd166" stroke-width="7" stroke-linejoin="round"/>
<polygon points="200,102 280,176 200,316 120,176" fill="none" stroke="#ffe6a3" stroke-width="3.5" opacity="0.75"/>
${Array.from({ length: 9 })
  .map((_, i) => {
    const a = Math.PI + (i / 8) * Math.PI;
    return `<line x1="${f(200 + Math.cos(a) * 74)}" y1="${f(204 + Math.sin(a) * 74)}" x2="${f(200 + Math.cos(a) * 112)}" y2="${f(204 + Math.sin(a) * 112)}" stroke="#ffd166" stroke-width="6" stroke-linecap="round"/>`;
  })
  .join("")}
<path d="M144 204 A56 56 0 0 1 256 204 Z" fill="url(#sun)" stroke="#ffe6a3" stroke-width="6"/>
<path d="M118 212 H282 M132 230 H268 M148 248 H252" stroke="#5bc0eb" stroke-width="6" stroke-linecap="round"/>
<path d="M188 204 C190 192 196 186 200 184 C204 186 210 192 212 204 Z" fill="#0e2b3c" opacity="0.75"/>
<path d="M170 176 C178 162 188 152 200 144 C212 152 222 162 230 176" stroke="#fff3d6" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.75"/>
${star4(200, 278, 11, "#ffe6a3", 0.9)}${star4(110, 108, 9, "#ffd166", 0.8)}${star4(292, 112, 10, "#ffd166", 0.8)}`,
  },
};

/** tiny floating mist drops used in mutya_ng_hamog */
function returnDrops() {
  return `${star4(132, 236, 7, "#e8fbff", 0.8)}${star4(268, 232, 8, "#ffffff", 0.75)}`;
}

/* ================================================================== */
/*  WEAPONS (14)                                                       */
/* ================================================================== */
const WEAPONS_MAP = {
  itak_ng_ani: {
    hue: "#e8c559",
    draw: () => `
<g transform="rotate(16 200 200)">
  <path d="M286 340 C296 262 294 186 276 128" stroke="#b9c95a" stroke-width="8" fill="none" stroke-linecap="round"/>
  <path d="M114 320 C104 250 106 184 122 136" stroke="#9fbf4a" stroke-width="8" fill="none" stroke-linecap="round"/>
  ${[
    [284, 148],
    [298, 170],
    [280, 184],
    [292, 206],
    [274, 220],
    [284, 242],
    [266, 256],
  ]
    .map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="16" transform="rotate(${i % 2 ? 24 : -24} ${x} ${y})" fill="#ffd166" stroke="#8a6a1a" stroke-width="3"/>`)
    .join("")}
  ${[
    [116, 154],
    [102, 176],
    [120, 190],
    [108, 212],
    [126, 226],
    [116, 248],
    [134, 262],
  ]
    .map(([x, y], i) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="16" transform="rotate(${i % 2 ? -24 : 24} ${x} ${y})" fill="#ffd166" stroke="#8a6a1a" stroke-width="3"/>`)
    .join("")}
  <g transform="rotate(-30 200 200)">
    <rect x="188" y="224" width="24" height="112" rx="10" fill="url(#wood)" stroke="#3a2210" stroke-width="4"/>
    <rect x="170" y="212" width="60" height="20" rx="8" fill="url(#gold)" stroke="#6a4414" stroke-width="3"/>
    <path d="M174 212 C160 154 172 84 238 32 C246 92 246 152 224 212 Z" fill="url(#steel)" stroke="#e8c559" stroke-width="5" stroke-linejoin="round"/>
    <path d="M196 194 C188 142 198 92 226 54" stroke="#ffffff" stroke-width="5" fill="none" opacity="0.6" stroke-linecap="round"/>
    <circle cx="200" cy="338" r="13" fill="url(#gold)" stroke="#6a4414" stroke-width="3"/>
    <path d="M176 332 C158 344 152 362 158 378 M224 332 C242 344 248 362 242 378" stroke="#c9253a" stroke-width="5" fill="none" stroke-linecap="round"/>
  </g>
</g>`,
  },

  sibat_ng_gubat: {
    hue: "#7fc77a",
    draw: () => `
<g transform="rotate(34 200 200)">
  <line x1="200" y1="352" x2="200" y2="112" stroke="#b98a4a" stroke-width="15" stroke-linecap="round"/>
  <line x1="200" y1="352" x2="200" y2="112" stroke="#e0c080" stroke-width="4" stroke-linecap="round" opacity="0.5"/>
  ${[150, 194, 238, 282, 326]
    .map((y) => `<rect x="186" y="${y}" width="28" height="8" rx="4" fill="#6e4a20"/>`)
    .join("")}
  <path d="M200 26 L226 92 L212 120 L200 106 L188 120 L174 92 Z" fill="url(#steel)" stroke="#7fc77a" stroke-width="5" stroke-linejoin="round"/>
  <path d="M200 44 V104" stroke="#ffffff" stroke-width="4" opacity="0.6" stroke-linecap="round"/>
  <path d="M178 126 C196 116 204 116 222 126" stroke="#7fc77a" stroke-width="8" fill="none" stroke-linecap="round"/>
  ${leaf(206, 176, -38, 86, 26, "#5fb35a", { stroke: "#d9ffb0" })}
  ${leaf(194, 186, 218, 86, 26, "#4a9f52", { stroke: "#d9ffb0" })}
  ${leaf(206, 218, -44, 70, 22, "#6fc46a", { stroke: "#d9ffb0" })}
  ${leaf(194, 228, 224, 70, 22, "#3f8f4a", { stroke: "#d9ffb0" })}
  <path d="M184 262 C210 274 222 296 214 318 C204 302 190 288 184 262 Z" fill="#5fb35a" stroke="#d9ffb0" stroke-width="3"/>
  <path d="M184 122 C160 138 154 164 162 184 M216 122 C240 138 246 164 238 184" stroke="#7fc77a" stroke-width="6" fill="none" stroke-linecap="round"/>
</g>
${star4(110, 92, 10, "#d9ffb0", 0.85)}${star4(302, 300, 12, "#d9ffb0", 0.8)}`,
  },

  pana_ng_mangangaso: {
    hue: "#d9a05b",
    draw: () => `
<g transform="rotate(-14 200 200)">
  <path d="M118 44 C258 96 292 300 118 356" stroke="url(#wood)" stroke-width="17" fill="none" stroke-linecap="round"/>
  <path d="M118 44 C258 96 292 300 118 356" stroke="#ffe0a8" stroke-width="4" fill="none" opacity="0.4" stroke-linecap="round"/>
  <line x1="118" y1="44" x2="118" y2="356" stroke="#fff3d6" stroke-width="3.5" opacity="0.7"/>
  <rect x="224" y="176" width="24" height="48" rx="8" fill="#6a411e" stroke="#ffe0a8" stroke-width="3"/>
  <line x1="96" y1="200" x2="342" y2="200" stroke="#e8d5b0" stroke-width="8" stroke-linecap="round"/>
  <polygon points="350,200 302,182 314,200 302,218" fill="url(#steel)" stroke="#ffe6c0" stroke-width="4" stroke-linejoin="round"/>
  <path d="M104 200 L142 178 L132 200 L142 222 Z" fill="#c9253a" stroke="#ffe6c0" stroke-width="3"/>
  <path d="M140 200 L166 186 L158 200 L166 214 Z" fill="#e8c559" stroke="#ffe6c0" stroke-width="3"/>
  <line x1="164" y1="96" x2="288" y2="308" stroke="#c9a35b" stroke-width="7" stroke-linecap="round" opacity="0.75"/>
  <polygon points="296,322 262,306 272,296 286,304" fill="#dfe9f2" stroke="#7a8a98" stroke-width="2.5"/>
</g>
${leaf(70, 314, -30, 70, 20, "#7fc77a", { stroke: "#d9ffb0" })}
${leaf(330, 96, 150, 62, 18, "#5fb35a", { stroke: "#d9ffb0" })}
${star4(96, 110, 9, "#ffe6a3", 0.8)}${star4(322, 320, 9, "#ffe6a3", 0.8)}`,
  },

  bolo_ng_magsasaka: {
    hue: "#b8c47a",
    draw: () => `
<g transform="rotate(-22 200 200)">
  <rect x="186" y="248" width="28" height="102" rx="12" fill="url(#wood)" stroke="#3a2210" stroke-width="4"/>
  ${[276, 298, 320]
    .map((y) => `<circle cx="200" cy="${y}" r="4.5" fill="#ffe6a3" stroke="#3a2210" stroke-width="2"/>`)
    .join("")}
  <rect x="164" y="234" width="72" height="20" rx="7" fill="url(#gold)" stroke="#6a4414" stroke-width="3.5"/>
  <path d="M166 234 L164 98 C164 72 194 54 246 46 C230 74 232 96 242 112 C220 122 224 152 230 234 Z" fill="url(#steel)" stroke="#d9e39a" stroke-width="5" stroke-linejoin="round"/>
  <path d="M184 216 C182 160 190 108 212 74" stroke="#ffffff" stroke-width="5" fill="none" opacity="0.65" stroke-linecap="round"/>
  <path d="M204 210 C210 176 214 150 214 128 M216 212 C220 184 224 160 226 138" stroke="#8a9a9a" stroke-width="3.5" fill="none" opacity="0.6" stroke-linecap="round"/>
  <path d="M176 246 C160 252 144 260 132 272 M224 246 C240 252 256 260 268 272" stroke="#e8c559" stroke-width="7" stroke-linecap="round" fill="none"/>
  <circle cx="200" cy="356" r="13" fill="url(#gold)" stroke="#6a4414" stroke-width="3"/>
</g>
${leaf(78, 300, -32, 62, 17, "#c9d96a", { stroke: "#f4ffc0" })}
${leaf(312, 112, 152, 58, 16, "#9fbf4a", { stroke: "#f4ffc0" })}
<path d="M74 152 C98 140 118 146 132 162 M68 180 C90 170 108 174 122 188" stroke="#e8c559" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.75"/>
${star4(306, 268, 10, "#f4ffc0", 0.8)}`,
  },

  sundang_ng_datu: {
    hue: "#ffcc66",
    draw: () => `
<g transform="rotate(-18 200 200)">
  <rect x="188" y="252" width="24" height="94" rx="11" fill="#3a1a12" stroke="#ffcc66" stroke-width="4"/>
  ${[270, 294, 318]
    .map((y) => `<rect x="184" y="${y}" width="32" height="9" rx="4" fill="url(#gold)"/>`)
    .join("")}
  <circle cx="200" cy="352" r="16" fill="url(#gold)" stroke="#6a4414" stroke-width="3.5"/>
  <path d="M200 368 C182 380 174 396 180 414 M200 368 C218 380 226 396 220 414" stroke="#c9253a" stroke-width="6" fill="none" stroke-linecap="round"/>
  <circle cx="200" cy="388" r="8" fill="#ffd166" stroke="#7a1f24" stroke-width="3"/>
  <path d="M148 250 C164 228 236 228 252 250 C234 262 166 262 148 250 Z" fill="url(#gold)" stroke="#fff0c0" stroke-width="4"/>
  <circle cx="158" cy="246" r="11" fill="none" stroke="#ffe6a3" stroke-width="5"/>
  <circle cx="242" cy="246" r="11" fill="none" stroke="#ffe6a3" stroke-width="5"/>
  <path d="M184 242 C160 212 206 192 186 162 C166 132 212 114 194 86 C184 68 196 48 214 36 C226 62 238 86 216 108 C196 130 236 154 214 180 C194 204 232 220 216 242 Z" fill="url(#steel)" stroke="#ffcc66" stroke-width="5" stroke-linejoin="round"/>
  <path d="M200 226 C184 206 212 190 198 168 C184 146 208 128 200 104 C192 84 204 66 212 54" stroke="#ffffff" stroke-width="4" fill="none" opacity="0.6" stroke-linecap="round"/>
  <circle cx="200" cy="246" r="9" fill="#c9253a" stroke="#fff0c0" stroke-width="3"/>
</g>
${star4(84, 96, 11, "#ffe6a3", 0.85)}${star4(318, 300, 12, "#ffe6a3", 0.85)}${star4(300, 110, 8, "#ffd166", 0.75)}`,
  },

  sumpit_ng_gubat: {
    hue: "#9fc77a",
    draw: () => `
<g transform="rotate(-36 200 200)">
  <line x1="200" y1="22" x2="200" y2="372" stroke="#b98a4a" stroke-width="17" stroke-linecap="round"/>
  <line x1="200" y1="22" x2="200" y2="372" stroke="#f0d090" stroke-width="4" opacity="0.5" stroke-linecap="round"/>
  <rect x="192" y="18" width="16" height="42" rx="7" fill="#3a2210" stroke="#ffe0a8" stroke-width="3"/>
  <rect x="186" y="60" width="28" height="10" rx="5" fill="url(#gold)"/>
  ${[122, 190, 258, 314]
    .map((y) => `<rect x="184" y="${y}" width="32" height="11" rx="5" fill="#7a4f1e" stroke="#ffe0a8" stroke-width="2.5"/>`)
    .join("")}
  <path d="M246 142 L332 142 M250 186 L340 186 M246 230 L332 230" stroke="#ffe6c0" stroke-width="4.5" stroke-linecap="round"/>
  <polygon points="334,142 322,134 322,150" fill="#dfe9f2"/>
  <polygon points="342,186 330,178 330,194" fill="#dfe9f2"/>
  <polygon points="334,230 322,222 322,238" fill="#dfe9f2"/>
  ${leaf(250, 142, 0, 46, 12, "#ffd166", { vein: false, stroke: "#7a4f1e" })}
  ${leaf(254, 186, 0, 48, 12, "#ffd166", { vein: false, stroke: "#7a4f1e" })}
  ${leaf(250, 230, 0, 46, 12, "#ffd166", { vein: false, stroke: "#7a4f1e" })}
  ${leaf(206, 300, -40, 66, 20, "#6fc46a", { stroke: "#d9ffb0" })}
  ${leaf(194, 310, 214, 66, 20, "#4a9f52", { stroke: "#d9ffb0" })}
</g>
${star4(302, 84, 10, "#d9ffb0", 0.85)}${star4(98, 312, 9, "#d9ffb0", 0.8)}`,
  },

  kris_ng_dagat: {
    hue: "#5ec8e5",
    draw: () => `
<g transform="rotate(-20 200 200)">
  <rect x="190" y="248" width="20" height="88" rx="9" fill="#0e4a66" stroke="#8fe8ff" stroke-width="4"/>
  ${[262, 284, 306]
    .map((y) => `<rect x="186" y="${y}" width="28" height="8" rx="4" fill="#43c6e8"/>`)
    .join("")}
  <circle cx="200" cy="340" r="15" fill="#43c6e8" stroke="#d9fbff" stroke-width="4"/>
  <path d="M150 246 C170 226 230 226 250 246 C232 258 168 258 150 246 Z" fill="#d9b86a" stroke="#fff0c0" stroke-width="4"/>
  <circle cx="200" cy="242" r="11" fill="#5ec8e5" stroke="#ffffff" stroke-width="3.5"/>
  <path d="M186 238 C164 212 210 192 188 164 C168 138 212 118 194 90 C184 72 196 52 212 40 C226 64 236 88 216 110 C198 132 238 154 216 180 C196 204 234 218 218 238 Z" fill="#d9f4ff" stroke="#5ec8e5" stroke-width="5" stroke-linejoin="round"/>
  <path d="M200 222 C186 204 212 188 198 166 C186 146 208 128 200 106" stroke="#43c6e8" stroke-width="4" fill="none" opacity="0.7" stroke-linecap="round"/>
</g>
<path d="M70 302 C98 282 126 300 154 302 C182 304 200 286 228 286 C256 286 274 304 302 300 C318 298 328 290 336 280" stroke="#2aa6d6" stroke-width="15" fill="none" stroke-linecap="round"/>
<path d="M70 302 C98 282 126 300 154 302 C182 304 200 286 228 286 C256 286 274 304 302 300 C318 298 328 290 336 280" stroke="#d9fbff" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.75"/>
<path d="M96 330 C130 312 160 330 194 328 C228 326 252 312 286 324" stroke="#43c6e8" stroke-width="9" fill="none" stroke-linecap="round" opacity="0.8"/>
<circle cx="118" cy="112" r="9" fill="none" stroke="#bfeaff" stroke-width="4"/>
<circle cx="288" cy="150" r="6" fill="none" stroke="#bfeaff" stroke-width="3.5"/>
<circle cx="306" cy="204" r="10" fill="none" stroke="#bfeaff" stroke-width="4"/>
${star4(84, 206, 10, "#e8fdff", 0.85)}${star4(320, 104, 9, "#e8fdff", 0.8)}`,
  },

  panabas_ng_parang: {
    hue: "#c9c2a8",
    draw: () => `
<g transform="rotate(32 200 200)"> <!-- rotate so long blade ends upper-right -->
  <g transform="rotate(90 200 200)">
    <line x1="200" y1="360" x2="200" y2="130" stroke="url(#wood)" stroke-width="15" stroke-linecap="round"/>
    ${[300, 268, 236]
      .map((y) => `<rect x="185" y="${y}" width="30" height="10" rx="5" fill="#7a4f1e" stroke="#ffe0a8" stroke-width="2.5"/>`)
      .join("")}
    <rect x="182" y="124" width="36" height="14" rx="5" fill="url(#gold)" stroke="#6a4414" stroke-width="3"/>
    <path d="M196 128 C246 122 304 132 346 158 C312 182 250 186 196 172 Z" fill="url(#steel)" stroke="#d9d2b8" stroke-width="5" stroke-linejoin="round"/>
    <path d="M210 150 C256 144 300 146 330 158" stroke="#ffffff" stroke-width="4" fill="none" opacity="0.65" stroke-linecap="round"/>
    <path d="M188 146 C168 142 152 130 146 112 C164 116 178 124 190 132 Z" fill="url(#steel)" stroke="#d9d2b8" stroke-width="4"/>
    <circle cx="200" cy="348" r="12" fill="url(#gold)" stroke="#6a4414" stroke-width="3"/>
  </g>
</g>
${leaf(78, 118, 18, 58, 17, "#7fc77a", { stroke: "#d9ffb0" })}
${leaf(310, 312, 196, 58, 17, "#5fb35a", { stroke: "#d9ffb0" })}
${star4(116, 282, 9, "#ffe6a3", 0.8)}${star4(288, 92, 10, "#ffe6a3", 0.8)}`,
  },

  budyak_ng_kidlat: {
    hue: "#8fe8ff",
    draw: () => `
<g transform="rotate(6 200 200)">
  <line x1="200" y1="356" x2="200" y2="150" stroke="url(#wood)" stroke-width="15" stroke-linecap="round"/>
  ${[300, 256, 212]
    .map((y) => `<rect x="186" y="${y}" width="28" height="9" rx="4" fill="#5b3a1a"/>`)
    .join("")}
  <path d="M200 46 L216 128 L200 150 L184 128 Z" fill="url(#steel)" stroke="#8fe8ff" stroke-width="5" stroke-linejoin="round"/>
  <path d="M132 82 C142 118 162 136 186 142 L192 156 C160 158 130 136 120 102 Z" fill="url(#steel)" stroke="#8fe8ff" stroke-width="5" stroke-linejoin="round"/>
  <path d="M268 82 C258 118 238 136 214 142 L208 156 C240 158 270 136 280 102 Z" fill="url(#steel)" stroke="#8fe8ff" stroke-width="5" stroke-linejoin="round"/>
  <circle cx="200" cy="166" r="13" fill="#8fe8ff" stroke="#ffffff" stroke-width="4"/>
</g>
${bolt("100,96 142,128 118,146 158,182", "#8fe8ff", 8)}
${bolt("116,70 150,94 132,112 166,136", "#ffffff", 4)}
${bolt("300,96 258,128 282,146 242,182", "#8fe8ff", 8)}
${bolt("284,70 250,94 268,112 234,136", "#ffffff", 4)}
${bolt("296,290 262,308 278,326 246,346", "#8fe8ff", 6)}
${star4(104, 300, 11, "#d9fbff", 0.9)}${star4(316, 208, 9, "#8fe8ff", 0.85)}`,
  },

  kalis_ng_amihan: {
    hue: "#b9f0ff",
    draw: () => `
<path d="M64 262 C120 220 176 236 222 270 C268 304 310 296 344 252" stroke="#b9f0ff" stroke-width="9" fill="none" stroke-linecap="round" opacity="0.8"/>
<path d="M72 300 C126 264 178 278 218 306 C258 334 302 326 334 292" stroke="#7fd4ff" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.65"/>
<path d="M84 108 C124 92 166 100 196 122 C170 126 154 142 150 162" stroke="#b9f0ff" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.8"/>
<g transform="rotate(-24 200 200)">
  <rect x="190" y="250" width="20" height="92" rx="9" fill="#1f5b6b" stroke="#b9f0ff" stroke-width="4"/>
  ${[266, 290, 314]
    .map((y) => `<rect x="186" y="${y}" width="28" height="8" rx="4" fill="#8fe8ff"/>`)
    .join("")}
  <circle cx="200" cy="344" r="14" fill="url(#gold)" stroke="#fff0c0" stroke-width="3.5"/>
  <path d="M146 250 C158 228 178 224 200 236 C222 224 242 228 254 250 C232 258 168 258 146 250 Z" fill="url(#gold)" stroke="#fff0c0" stroke-width="4"/>
  <path d="M188 238 C162 206 210 184 186 154 C166 128 208 108 200 78 C232 98 240 126 216 148 C196 168 240 190 214 216 C238 214 224 230 212 238 Z" fill="url(#steel)" stroke="#b9f0ff" stroke-width="5" stroke-linejoin="round"/>
  <path d="M200 222 C188 204 210 186 198 164 C186 144 206 126 200 102" stroke="#7fd4ff" stroke-width="4" fill="none" opacity="0.75" stroke-linecap="round"/>
</g>
${leaf(92, 208, -34, 62, 17, "#d9f6ff", { stroke: "#ffffff" })}
${leaf(312, 156, 150, 54, 15, "#b9f0ff", { stroke: "#ffffff" })}
${star4(120, 72, 10, "#e8fbff", 0.85)}${star4(310, 320, 9, "#e8fbff", 0.8)}`,
  },

  kampilan_ng_alipato: {
    hue: "#ff7a3d",
    draw: () => `
<g transform="rotate(-26 200 200)">
  <rect x="186" y="238" width="28" height="112" rx="12" fill="#3a1810" stroke="#ff9d3c" stroke-width="4"/>
  ${[262, 288, 314]
    .map((y) => `<rect x="182" y="${y}" width="36" height="9" rx="4" fill="url(#copper)"/>`)
    .join("")}
  <path d="M148 240 C168 218 232 218 252 240 C236 256 164 256 148 240 Z" fill="url(#copper)" stroke="#ffe6c0" stroke-width="4"/>
  <circle cx="200" cy="236" r="13" fill="#ff9d3c" stroke="#fff3b0" stroke-width="4"/>
  <path d="M172 236 C152 190 158 138 180 102 L196 78 L206 100 L220 72 L230 98 C252 136 252 190 228 236 Z" fill="url(#steel)" stroke="#ff7a3d" stroke-width="6" stroke-linejoin="round"/>
  <path d="M190 222 C176 186 180 144 196 112 C200 142 202 178 210 222 Z" fill="url(#fire)" opacity="0.9"/>
  <path d="M178 118 L166 96 L182 100 M224 116 L238 94 L222 98" stroke="#ff7a3d" stroke-width="6" stroke-linecap="round" fill="none"/>
  <circle cx="200" cy="350" r="14" fill="url(#copper)" stroke="#ffe6c0" stroke-width="3.5"/>
</g>
${[
  [104, 122, 8],
  [300, 108, 9],
  [292, 286, 7],
  [96, 274, 6],
  [320, 190, 5],
]
  .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#ffb347" opacity="0.85"/>`)
  .join("")}
${star4(126, 188, 10, "#ffe6a3", 0.85)}${star4(280, 330, 8, "#ffb347", 0.85)}`,
  },

  kris_ng_sultan: {
    hue: "#ffd166",
    draw: () => `
<path d="M256 236 C302 252 330 286 336 334 C310 318 286 308 262 304" fill="#8a1f2a" stroke="#ffe6a3" stroke-width="4" opacity="0.9"/>
<path d="M268 252 C300 268 318 292 326 320" stroke="#ff9a8a" stroke-width="4" fill="none" opacity="0.6"/>
<g transform="rotate(-14 200 200)">
  <rect x="189" y="252" width="22" height="92" rx="10" fill="#5a1414" stroke="#ffd166" stroke-width="4"/>
  ${[268, 290, 312]
    .map((y) => `<rect x="184" y="${y}" width="32" height="9" rx="4" fill="url(#gold)"/>`)
    .join("")}
  <path d="M200 342 C182 352 174 368 182 390 C190 376 198 370 206 372 C214 356 214 348 200 342 Z" fill="url(#gold)" stroke="#fff0c0" stroke-width="3.5"/>
  <circle cx="200" cy="360" r="7" fill="#c9253a" stroke="#ffe6a3" stroke-width="2.5"/>
  <path d="M140 252 C152 224 186 222 200 240 C214 222 248 224 260 252 C236 266 164 266 140 252 Z" fill="url(#gold)" stroke="#fff0c0" stroke-width="4"/>
  <path d="M136 240 L120 222 L146 224 Z M264 240 L280 222 L254 224 Z" fill="url(#gold)" stroke="#fff0c0" stroke-width="3"/>
  <circle cx="200" cy="244" r="14" fill="#c9253a" stroke="#fff0c0" stroke-width="4"/>
  <circle cx="196" cy="240" r="4" fill="#ffb3c0"/>
  <path d="M184 240 C160 208 208 188 186 158 C164 128 212 106 194 78 C182 60 192 38 212 26 C228 54 240 82 216 106 C196 128 238 152 214 180 C194 206 234 220 218 240 Z" fill="url(#steel)" stroke="#ffd166" stroke-width="5" stroke-linejoin="round"/>
  <path d="M200 224 C186 204 212 186 198 162 C186 140 210 122 202 98" stroke="#ffd166" stroke-width="4.5" fill="none" stroke-linecap="round" opacity="0.85"/>
  ${star4(200, 192, 9, "#ffe6a3", 0.9)}
</g>
${star4(88, 108, 12, "#ffe6a3", 0.9)}${star4(312, 112, 10, "#ffd166", 0.85)}${star4(92, 300, 9, "#ffe6a3", 0.8)}`,
  },

  kampilan_ng_bayani: {
    hue: "#ffb347",
    draw: () => `
<g transform="translate(200 196)">
  <circle r="112" fill="none" stroke="#ffb347" stroke-width="6" opacity="0.7"/>
  ${Array.from({ length: 16 })
    .map((_, i) => {
      const a = (i / 16) * Math.PI * 2;
      const r1 = 112, r2 = i % 2 === 0 ? 148 : 130;
      return `<line x1="${f(Math.cos(a) * r1)}" y1="${f(Math.sin(a) * r1)}" x2="${f(Math.cos(a) * r2)}" y2="${f(Math.sin(a) * r2)}" stroke="#ffb347" stroke-width="5" stroke-linecap="round" opacity="0.7"/>`;
    })
    .join("")}
</g>
<g transform="rotate(10 200 200)">
  <rect x="186" y="252" width="28" height="94" rx="12" fill="#6a1a1a" stroke="#ffd166" stroke-width="4"/>
  <path d="M186 268 L214 292 M214 268 L186 292 M186 294 L214 318 M214 294 L186 318" stroke="#ffd166" stroke-width="4" opacity="0.85"/>
  <path d="M140 252 C122 240 108 218 108 196 C126 208 146 222 172 234 C188 226 212 226 228 234 C254 222 274 208 292 196 C292 218 278 240 260 252 C236 268 164 268 140 252 Z" fill="url(#gold)" stroke="#fff0c0" stroke-width="4.5"/>
  <circle cx="200" cy="246" r="16" fill="#ffb347" stroke="#fff3d6" stroke-width="4"/>
  <circle cx="200" cy="246" r="6" fill="#7a1f24"/>
  <path d="M170 240 C152 186 160 124 186 82 L200 48 L214 82 C240 124 248 186 230 240 Z" fill="url(#steel)" stroke="#ffd166" stroke-width="6" stroke-linejoin="round"/>
  <path d="M200 76 V226 M188 110 C182 140 182 176 188 208 M212 110 C218 140 218 176 212 208" stroke="#ffb347" stroke-width="4" fill="none" opacity="0.8" stroke-linecap="round"/>
  <circle cx="200" cy="180" r="18" fill="none" stroke="#ffd166" stroke-width="5"/>
  <path d="M200 162 V198 M182 180 H218" stroke="#ffd166" stroke-width="4" stroke-linecap="round"/>
  <circle cx="200" cy="350" r="15" fill="url(#gold)" stroke="#fff0c0" stroke-width="3.5"/>
</g>
${leaf(128, 318, -28, 64, 18, "#ffcf6b", { stroke: "#fff6d6" })}
${leaf(272, 318, 208, 64, 18, "#ffcf6b", { stroke: "#fff6d6" })}
${leaf(104, 196, -64, 56, 16, "#e8a84a", { stroke: "#fff6d6" })}
${leaf(296, 196, 244, 56, 16, "#e8a84a", { stroke: "#fff6d6" })}
${star4(112, 92, 11, "#fff3d6", 0.9)}${star4(290, 92, 11, "#fff3d6", 0.9)}${star4(200, 146, 8, "#fff3d6", 0.95)}`,
  },

  kris_ng_bakunawa: {
    hue: "#7c8cff",
    draw: () => `
<circle cx="286" cy="112" r="48" fill="#ffe6a3" stroke="#fff3c4" stroke-width="6"/>
<path d="M286 64 A48 48 0 0 0 286 160 A30 30 0 0 1 286 64 Z" fill="#1a1f5a" opacity="0.0"/>
<path d="M266 74 A48 48 0 0 1 316 78 A34 34 0 0 0 272 132 Z" fill="#1a1f5a" opacity="0.85"/>
${star4(112, 86, 12, "#cfd6ff", 0.9)}${star4(94, 300, 10, "#cfd6ff", 0.85)}${star4(318, 302, 11, "#ffe6a3", 0.85)}
${[
  [148, 120, 3.5],
  [178, 78, 3],
  [330, 190, 3],
  [92, 196, 3.5],
  [240, 58, 3],
]
  .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#cfd6ff" opacity="0.85"/>`)
  .join("")}
<g transform="rotate(-20 200 200)">
  <rect x="188" y="256" width="24" height="90" rx="11" fill="#1f2260" stroke="#9aa6ff" stroke-width="4"/>
  ${[270, 292, 314]
    .map((y) => `<rect x="183" y="${y}" width="34" height="10" rx="5" fill="#7c8cff" stroke="#cfd6ff" stroke-width="2"/>`)
    .join("")}
  <path d="M148 256 C164 234 236 234 252 256 C232 268 168 268 148 256 Z" fill="#2a2f80" stroke="#cfd6ff" stroke-width="4"/>
  <path d="M186 246 C164 220 208 200 188 172 C170 146 212 124 198 98 C212 84 228 82 238 92 C258 96 262 114 250 124 C242 130 232 126 230 116 C216 124 236 150 216 176 C196 202 232 220 218 246 Z" fill="url(#night)" stroke="#cfd6ff" stroke-width="5" stroke-linejoin="round"/>
  <path d="M238 92 L254 78 L252 96 L266 96 L250 124" fill="#cfd6ff" stroke="#1f2260" stroke-width="3" stroke-linejoin="round"/>
  <circle cx="232" cy="106" r="6" fill="#ffd166" stroke="#1f2260" stroke-width="2"/>
  <path d="M200 220 C182 200 206 182 192 158 C180 138 200 118 194 98" stroke="#9aa6ff" stroke-width="4" fill="none" opacity="0.7" stroke-linecap="round"/>
  ${[176, 196, 216, 236]
    .map((y, i) => `<path d="M${186 + (i % 2) * 6} ${y} q8 -8 16 0" stroke="#cfd6ff" stroke-width="3" fill="none" opacity="0.6"/>`)
    .join("")}
</g>`,
  },
};

/* ================================================================== */
/*  CHARMS (15)                                                        */
/* ================================================================== */
const CHARMS = {
  salakot_ng_ani: {
    hue: "#e8c559",
    draw: () => `
<path d="M64 222 C130 202 172 152 200 78 C228 152 270 202 336 222 C272 258 128 258 64 222 Z" fill="url(#gold)" stroke="#fff3c4" stroke-width="6" stroke-linejoin="round"/>
<path d="M102 226 C150 246 250 246 298 226" stroke="#8a5a1a" stroke-width="5" fill="none" opacity="0.6"/>
${Array.from({ length: 7 })
  .map((_, i) => {
    const x = 116 + i * 28;
    const yTop = 118 + Math.abs(i - 3) * 15;
    return `<path d="M200 84 L${x} 232" stroke="#8a5a1a" stroke-width="3" fill="none" opacity="0.38"/>`;
  })
  .join("")}
<path d="M138 180 C184 174 216 174 262 180 M118 206 C170 198 230 198 282 206" stroke="#8a5a1a" stroke-width="3" fill="none" opacity="0.35"/>
<circle cx="200" cy="76" r="15" fill="url(#gold)" stroke="#fff3c4" stroke-width="4"/>
<path d="M200 258 C184 280 168 300 142 308 C170 318 200 322 200 338" stroke="#c9a35b" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M200 258 C216 280 232 300 258 308 C230 318 200 322 200 338" stroke="#c9a35b" stroke-width="5" fill="none" stroke-linecap="round"/>
${[
  [136, 310],
  [154, 314],
  [172, 318],
  [264, 310],
  [246, 314],
  [228, 318],
]
  .map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="12" transform="rotate(${x < 200 ? 30 : -30} ${x} ${y})" fill="#ffd166" stroke="#8a6a1a" stroke-width="2.5"/>`)
  .join("")}
${leaf(96, 266, 24, 66, 20, "#7fc77a", { stroke: "#d9ffb0" })}
${leaf(304, 266, 156, 66, 20, "#5fb35a", { stroke: "#d9ffb0" })}
${star4(96, 112, 10, "#fff3c4", 0.85)}${star4(310, 132, 11, "#fff3c4", 0.85)}`,
  },

  kubing_ng_baryo: {
    hue: "#c9a35b",
    draw: () => `
<path d="M140 322 C118 262 122 142 160 72 L240 72 C278 142 282 262 260 322 L226 300 C244 248 244 160 224 104 L176 104 C156 160 156 248 174 300 Z" fill="url(#gold)" stroke="#fff0c0" stroke-width="6" stroke-linejoin="round"/>
<rect x="184" y="286" width="32" height="48" rx="10" fill="#5a3a1a" stroke="#ffe0a8" stroke-width="4"/>
<path d="M176 304 H224 M176 318 H224" stroke="#ffe0a8" stroke-width="4"/>
<path d="M200 92 C206 150 206 228 200 292 L186 276 L200 252 L214 276 Z" fill="#dfe9f2" stroke="#ffffff" stroke-width="4" stroke-linejoin="round"/>
<path d="M166 120 L160 86 M234 120 L240 86 M162 102 L154 92 M238 102 L246 92" stroke="#ffd166" stroke-width="7" stroke-linecap="round"/>
${[156, 172, 188]
  .map((r) => `<path d="M${134 - r * 0.18} ${200 - r * 0.4} q-14 ${r * 0.5} 0 ${r * 0.8}" stroke="#8fe8ff" stroke-width="4.5" fill="none" stroke-linecap="round" opacity="${0.85 - r * 0.003}"/>`)
  .join("")}
${[156, 172, 188]
  .map((r) => `<path d="M${266 + r * 0.18} ${200 - r * 0.4} q14 ${r * 0.5} 0 ${r * 0.8}" stroke="#8fe8ff" stroke-width="4.5" fill="none" stroke-linecap="round" opacity="${0.85 - r * 0.003}"/>`)
  .join("")}
<path d="M92 132 L108 112 L102 130 L118 128 L96 156 L104 138 L88 142 Z" fill="#ffe6a3"/>
<path d="M300 84 L316 64 L310 82 L326 80 L304 108 L312 90 L296 94 Z" fill="#ffe6a3"/>
${star4(304, 250, 11, "#ffe6a3", 0.85)}${star4(98, 300, 9, "#8fe8ff", 0.8)}`,
  },

  banga_ng_tubig: {
    hue: "#d98a5b",
    draw: () => `
<path d="M200 44 C170 66 150 98 152 130 M200 44 C230 66 250 98 248 130" stroke="#7fd4ff" stroke-width="8" fill="none" stroke-linecap="round"/>
<path d="M164 96 H236 L230 132 C274 154 294 206 284 262 C276 314 238 344 200 344 C162 344 124 314 116 262 C106 206 126 154 170 132 Z" fill="url(#clay)" stroke="#ffe6d0" stroke-width="7" stroke-linejoin="round"/>
<ellipse cx="200" cy="96" rx="40" ry="14" fill="#2a6f8f" stroke="#ffe6d0" stroke-width="6"/>
<ellipse cx="200" cy="98" rx="30" ry="8" fill="#7fd4ff"/>
<path d="M126 236 C158 226 186 246 218 238 C248 230 268 236 282 244" stroke="#ffe6a3" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.85"/>
<path d="M126 258 C158 248 186 268 218 260 C248 252 268 258 280 266" stroke="#ffe6a3" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.5"/>
${[
  [164, 284, 8],
  [200, 296, 6],
  [234, 280, 7],
]
  .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#ffe6a3" stroke-width="4" opacity="0.7"/>`)
  .join("")}
${raindrop(126, 164, 0.5, "#7fd4ff", "#e8fdff")}
${raindrop(272, 178, 0.45, "#7fd4ff", "#e8fdff")}
${raindrop(296, 110, 0.4, "#7fd4ff", "#e8fdff")}
<path d="M148 196 C140 226 144 254 154 276" stroke="#ffe6d0" stroke-width="7" fill="none" stroke-linecap="round" opacity="0.5"/>
${star4(304, 292, 9, "#bfeaff", 0.85)}${star4(96, 122, 9, "#bfeaff", 0.85)}`,
  },

  bayong_ng_tindera: {
    hue: "#c9a35b",
    defs: `<clipPath id="bagClip"><path d="M118 176 H282 L298 326 C298 344 102 344 102 326 Z"/></clipPath>`,
    draw: () => `
<path d="M146 176 C142 116 168 84 200 84 C232 84 258 116 254 176" stroke="#8a5a2b" stroke-width="16" fill="none" stroke-linecap="round"/>
<path d="M146 176 C142 116 168 84 200 84 C232 84 258 116 254 176" stroke="#e0b070" stroke-width="5" fill="none" stroke-linecap="round"/>
${leaf(170, 170, -64, 72, 22, "#5fb35a", { stroke: "#d9ffb0" })}
${leaf(210, 172, -100, 76, 24, "#7fc77a", { stroke: "#d9ffb0" })}
<circle cx="246" cy="158" r="26" fill="#d9482a" stroke="#ffd166" stroke-width="4"/>
<path d="M246 132 C240 120 252 116 256 128" stroke="#5fb35a" stroke-width="6" fill="none" stroke-linecap="round"/>
<path d="M118 176 H282 L298 326 C298 344 102 344 102 326 Z" fill="#b98a4a" stroke="#ffe6a3" stroke-width="7" stroke-linejoin="round"/>
<g clip-path="url(#bagClip)" opacity="0.85">
  ${Array.from({ length: 9 })
    .map((_, i) => `<line x1="${86 + i * 30}" y1="170" x2="${146 + i * 30}" y2="350" stroke="#7a4f1e" stroke-width="6"/>`)
    .join("")}
  ${Array.from({ length: 9 })
    .map((_, i) => `<line x1="${314 - i * 30}" y1="170" x2="${254 - i * 30}" y2="350" stroke="#ffe0a8" stroke-width="4" opacity="0.6"/>`)
    .join("")}
  ${Array.from({ length: 5 })
    .map((_, i) => `<rect x="90" y="${198 + i * 28}" width="220" height="7" fill="#6a411e" opacity="0.7"/>`)
    .join("")}
</g>
<path d="M118 176 H282" stroke="#ffe6a3" stroke-width="10" stroke-linecap="round"/>
<rect x="176" y="216" width="48" height="44" rx="6" fill="#e8c559" stroke="#7a4f1e" stroke-width="4"/>
<path d="M188 238 L200 226 L212 238 L200 250 Z" fill="#7a4f1e"/>
${star4(96, 96, 10, "#ffe6a3", 0.85)}${star4(306, 272, 9, "#ffe6a3", 0.8)}`,
  },

  kapis_ng_dagat: {
    hue: "#f4c7d0",
    draw: () => `
<path d="M200 336 L78 154 A186 186 0 0 1 322 154 Z" fill="url(#shell)" stroke="#fff0f6" stroke-width="7" stroke-linejoin="round"/>
${[-58, -39, -20, 0, 20, 39, 58]
  .map((deg) => {
    const a = ((deg - 90) * Math.PI) / 180;
    const x = 200 + Math.cos(a) * 168;
    const y = 336 + Math.sin(a) * 168;
    return `<line x1="200" y1="330" x2="${f(x)}" y2="${f(y)}" stroke="#9a5278" stroke-width="4" opacity="0.55"/>`;
  })
  .join("")}
${[-48, -29, -10, 10, 29, 48]
  .map((deg) => {
    const a = ((deg - 90) * Math.PI) / 180;
    const x = 200 + Math.cos(a) * 96;
    const y = 330 + Math.sin(a) * 96;
    return `<line x1="200" y1="326" x2="${f(x)}" y2="${f(y)}" stroke="#ffffff" stroke-width="4" opacity="0.55" stroke-linecap="round"/>`;
  })
  .join("")}
<path d="M118 148 A132 132 0 0 1 182 86" stroke="#ffffff" stroke-width="6" fill="none" opacity="0.6" stroke-linecap="round"/>
<path d="M140 340 C160 356 180 360 200 360 C220 360 240 356 260 340 C240 332 160 332 140 340 Z" fill="#e89ab4" stroke="#fff0f6" stroke-width="5"/>
<circle cx="200" cy="348" r="10" fill="#f4c7d0" stroke="#9a5278" stroke-width="3"/>
<circle cx="122" cy="206" r="8" fill="none" stroke="#ffe0ec" stroke-width="4"/>
<circle cx="288" cy="234" r="6" fill="none" stroke="#ffe0ec" stroke-width="3.5"/>
${star4(96, 108, 11, "#fff0f6", 0.9)}${star4(312, 100, 9, "#fff0f6", 0.85)}${star4(200, 62, 8, "#ffe6a3", 0.9)}`,
  },

  inabel_ng_ilokos: {
    hue: "#d96b6b",
    defs: `<clipPath id="inabelClip"><rect x="92" y="132" width="216" height="186" rx="12"/></clipPath>`,
    draw: () => `
<path d="M102 112 L300 92 L314 132 L116 152 Z" fill="#3a4a6a" stroke="#ffe6e3" stroke-width="5" stroke-linejoin="round"/>
<path d="M122 112 L292 96" stroke="#ffd166" stroke-width="4" stroke-dasharray="12 8" opacity="0.8"/>
<rect x="92" y="132" width="216" height="186" rx="12" fill="#b8413f" stroke="#ffe6e3" stroke-width="6"/>
<g clip-path="url(#inabelClip)">
  ${[0, 1, 2, 3, 4, 5, 6, 7]
    .map((i) => `<rect x="${98 + i * 27}" y="132" width="${i % 2 ? 7 : 4}" height="186" fill="${i % 2 ? "#fff3e0" : "#2a2a3a"}" opacity="0.85"/>`)
    .join("")}
  <rect x="92" y="178" width="216" height="58" fill="#20243a"/>
  ${Array.from({ length: 7 })
    .map((i) => {
      const x = 110 + i * 30;
      return `<path d="M${x} 207 l13 -17 l13 17 l-13 17 z" fill="none" stroke="${i % 2 ? "#ffd166" : "#f4e3c1"}" stroke-width="4"/><circle cx="${x + 13}" cy="207" r="4" fill="#e0625a"/>`;
    })
    .join("")}
  <rect x="92" y="236" width="216" height="10" fill="#ffd166" opacity="0.8"/>
  ${[0, 1, 2, 3, 4, 5, 6, 7]
    .map((i) => `<rect x="${104 + i * 26}" y="252" width="4" height="66" fill="#fff3e0" opacity="0.65"/>`)
    .join("")}
</g>
<path d="M92 318 H308" stroke="#ffe6e3" stroke-width="7" stroke-linecap="round"/>
${Array.from({ length: 12 })
  .map((_, i) => `<line x1="${104 + i * 18}" y1="322" x2="${100 + i * 18}" y2="350" stroke="#ffe6e3" stroke-width="5" stroke-linecap="round"/>`)
  .join("")}
<path d="M118 146 C112 178 110 212 114 244" stroke="#ffffff" stroke-width="5" fill="none" opacity="0.35" stroke-linecap="round"/>
${star4(96, 82, 9, "#ffe6e3", 0.85)}${star4(316, 84, 10, "#ffd166", 0.85)}`,
  },

  pasiking_ng_gubat: {
    hue: "#c4a56b",
    defs: `<clipPath id="packClip"><path d="M126 166 H274 L290 318 C290 338 110 338 110 318 Z"/></clipPath>`,
    draw: () => `
<path d="M148 170 C104 154 94 88 130 56 C162 30 202 62 186 106" stroke="#7a4f1e" stroke-width="15" fill="none" stroke-linecap="round"/>
<path d="M252 170 C296 154 306 88 270 56 C238 30 198 62 214 106" stroke="#7a4f1e" stroke-width="15" fill="none" stroke-linecap="round"/>
<path d="M126 166 H274 L290 318 C290 338 110 338 110 318 Z" fill="#b98a4a" stroke="#ffe6c0" stroke-width="7" stroke-linejoin="round"/>
<g clip-path="url(#packClip)">
  ${Array.from({ length: 8 })
    .map((_, i) => `<line x1="${100 + i * 28}" y1="160" x2="${100 + i * 28}" y2="344" stroke="#6a411e" stroke-width="5" opacity="0.75"/>`)
    .join("")}
  ${Array.from({ length: 7 })
    .map((_, i) => `<line x1="100" y1="${180 + i * 24}" x2="300" y2="${180 + i * 24}" stroke="#ffd9a8" stroke-width="4" opacity="0.65"/>`)
    .join("")}
  <rect x="102" y="200" width="196" height="42" fill="#2f2a22" opacity="0.85"/>
  ${Array.from({ length: 6 })
    .map((_, i) => {
      const x = 128 + i * 29;
      return `<path d="M${x} 221 l11 -14 l11 14 l-11 14 z" fill="none" stroke="#ffd166" stroke-width="3.5"/><circle cx="${x + 11}" cy="221" r="3.5" fill="#e0625a"/>`;
    })
    .join("")}
</g>
<rect x="120" y="158" width="160" height="18" rx="8" fill="#5a3a1a" stroke="#ffe6c0" stroke-width="5"/>
<circle cx="148" cy="128" r="10" fill="none" stroke="#ffe6c0" stroke-width="5"/>
<circle cx="252" cy="128" r="10" fill="none" stroke="#ffe6c0" stroke-width="5"/>
${leaf(200, 300, -90, 62, 18, "#5fb35a", { stroke: "#d9ffb0" })}
${leaf(200, 300, 130, 52, 15, "#7fc77a", { stroke: "#d9ffb0" })}
${star4(96, 110, 9, "#ffe6c0", 0.85)}${star4(310, 286, 9, "#ffe6c0", 0.8)}`,
  },

  kalasag_ng_mandirigma: {
    hue: "#d97a4a",
    draw: () => `
<path d="M200 46 C220 76 246 84 268 62 C286 86 300 108 304 136 C290 156 296 178 314 194 C300 218 296 242 300 270 C280 292 264 312 252 342 C234 328 216 326 200 352 C184 326 166 328 148 342 C136 312 120 292 100 270 C104 242 100 218 86 194 C104 178 110 156 96 136 C100 108 114 86 132 62 C154 84 180 76 200 46 Z" fill="#8a4a2a" stroke="#ffe6c0" stroke-width="7" stroke-linejoin="round"/>
<path d="M200 70 C216 92 238 98 256 82 C270 102 280 118 284 138 C272 156 278 176 294 192 C282 212 278 234 282 258 C264 276 252 294 242 320 C228 310 214 308 200 328 C186 308 172 310 158 320 C148 294 136 276 118 258 C122 234 118 212 106 192 C122 176 128 156 116 138 C120 118 130 102 144 82 C162 98 184 92 200 70 Z" fill="none" stroke="#ffd166" stroke-width="4" opacity="0.75"/>
<path d="M148 152 L252 152 M134 176 L266 176" stroke="#ffe6c0" stroke-width="7" stroke-linecap="round"/>
<ellipse cx="166" cy="206" rx="23" ry="15" fill="#fff3d6" stroke="#3a1a10" stroke-width="4"/>
<ellipse cx="234" cy="206" rx="23" ry="15" fill="#fff3d6" stroke="#3a1a10" stroke-width="4"/>
<circle cx="169" cy="208" r="8" fill="#1a0e08"/><circle cx="231" cy="208" r="8" fill="#1a0e08"/>
<path d="M200 172 V248" stroke="#ffe6c0" stroke-width="8" stroke-linecap="round"/>
<path d="M176 262 C188 256 212 256 224 262 L218 292 C210 298 190 298 182 292 Z" fill="#fff3d6" stroke="#3a1a10" stroke-width="4"/>
<path d="M190 262 V296 M200 260 V298 M210 262 V296" stroke="#3a1a10" stroke-width="3"/>
<circle cx="200" cy="104" r="12" fill="#ffd166" stroke="#7a3a1a" stroke-width="3"/>
<path d="M132 62 L120 38 L146 50 M268 62 L280 38 L254 50" fill="#ffd166" stroke="#7a3a1a" stroke-width="3"/>
${star4(90, 96, 9, "#ffe6c0", 0.85)}${star4(312, 300, 9, "#ffe6c0", 0.8)}`,
  },

  habing_pina: {
    hue: "#f4e7c3",
    defs: `<clipPath id="pinaClip"><path d="M112 108 C168 96 232 120 290 106 L288 292 C232 306 168 282 112 294 Z"/></clipPath>`,
    draw: () => `
<path d="M112 108 C168 96 232 120 290 106 L288 292 C232 306 168 282 112 294 Z" fill="#f4e7c3" stroke="#fffaf0" stroke-width="7" stroke-linejoin="round"/>
<g clip-path="url(#pinaClip)" opacity="0.6">
  ${Array.from({ length: 10 })
    .map((_, i) => `<line x1="${102 + i * 21}" y1="96" x2="${102 + i * 21}" y2="312" stroke="#c9b88a" stroke-width="2.5"/>`)
    .join("")}
  ${Array.from({ length: 11 })
    .map((_, i) => `<line x1="100" y1="${102 + i * 20}" x2="300" y2="${102 + i * 20}" stroke="#c9b88a" stroke-width="2.5"/>`)
    .join("")}
</g>
<g stroke-linecap="round" fill="none">
  <path d="M200 172 C180 156 158 168 164 190 C170 210 190 220 200 232 C210 220 230 210 236 190 C242 168 220 156 200 172 Z" stroke="#d96b6b" stroke-width="6"/>
  <circle cx="200" cy="196" r="12" fill="#ffd166" stroke="#b8862a" stroke-width="4"/>
  <path d="M200 232 C190 246 176 250 164 248 M200 232 C210 246 224 250 236 248" stroke="#7fbf9a" stroke-width="5"/>
  <path d="M148 132 C160 142 166 154 166 168 M150 152 C160 156 168 160 176 166" stroke="#7fbf9a" stroke-width="5"/>
  <path d="M252 132 C240 142 234 154 234 168 M250 152 C240 156 232 160 224 166" stroke="#7fbf9a" stroke-width="5"/>
  <path d="M140 262 C160 254 176 262 190 274 M260 246 C240 238 224 246 210 258" stroke="#7fbf9a" stroke-width="5"/>
  <circle cx="258" cy="272" r="12" stroke="#d96b6b" stroke-width="5"/>
  <circle cx="258" cy="272" r="4" fill="#ffd166"/>
</g>
${[
  [126, 120],
  [274, 118],
  [126, 282],
  [274, 280],
]
  .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#fffaf0" stroke="#c9a35b" stroke-width="3"/>`)
  .join("")}
<path d="M132 126 V276" stroke="#ffffff" stroke-width="6" opacity="0.55" stroke-linecap="round"/>
${star4(88, 88, 10, "#fff6d6", 0.9)}${star4(316, 304, 10, "#fff6d6", 0.85)}`,
  },

  kudyapi_ng_gabi: {
    hue: "#b98a5c",
    draw: () => `
<path d="M262 70 A54 54 0 1 0 300 152 A40 40 0 1 1 262 70 Z" fill="#ffe6a3" stroke="#fff3c4" stroke-width="5" stroke-linejoin="round"/>
${star4(102, 96, 10, "#ffe6a3", 0.9)}${star4(320, 196, 8, "#ffe6a3", 0.85)}${star4(124, 310, 9, "#ffe6a3", 0.8)}
${[
  [156, 130, 7],
  [324, 92, 8],
  [286, 290, 9],
  [102, 220, 6],
  [210, 60, 6],
  [336, 318, 7],
]
  .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r * 2.6}" fill="#ffe066" opacity="0.14"/><circle cx="${x}" cy="${y}" r="${r}" fill="#ffe066"/>`)
  .join("")}
<g transform="rotate(-34 200 200)">
  <path d="M176 300 C128 322 108 286 134 248 L176 190 H224 L266 248 C292 286 272 322 224 300 C212 310 188 310 176 300 Z" fill="url(#wood)" stroke="#ffe0b0" stroke-width="6" stroke-linejoin="round"/>
  <circle cx="200" cy="264" r="19" fill="#2a1408" stroke="#ffe0b0" stroke-width="5"/>
  <rect x="188" y="64" width="24" height="140" rx="6" fill="url(#wood)" stroke="#ffe0b0" stroke-width="5"/>
  <path d="M188 82 L212 70 M188 70 L212 82 M188 100 L212 88 M188 88 L212 100" stroke="#ffe0b0" stroke-width="5" stroke-linecap="round"/>
  <path d="M196 66 V294 M204 66 V294" stroke="#ffe6a3" stroke-width="3.5"/>
  ${[122, 148, 174, 200]
    .map((y) => `<rect x="186" y="${y}" width="28" height="5" rx="2" fill="#ffe0b0" opacity="0.65"/>`)
    .join("")}
  <path d="M200 64 C186 44 204 24 224 34 C236 40 230 58 216 56" stroke="#ffe0b0" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M168 206 C144 194 132 194 122 204 M232 206 C256 194 268 194 278 204" stroke="#ffd166" stroke-width="9" stroke-linecap="round" fill="none"/>
</g>`,
  },

  tnalak_ng_panaginip: {
    hue: "#d96b4a",
    defs: `<clipPath id="tnalakClip"><rect x="104" y="88" width="192" height="246" rx="10"/></clipPath>`,
    draw: () => `
<rect x="104" y="88" width="192" height="246" rx="10" fill="#8a3224" stroke="#ffd9a8" stroke-width="6"/>
<g clip-path="url(#tnalakClip)">
  <rect x="104" y="88" width="192" height="52" fill="#2a1a18"/>
  <rect x="104" y="282" width="192" height="52" fill="#2a1a18"/>
  ${Array.from({ length: 7 })
    .map((_, i) => {
      const x = 122 + i * 27;
      return `<path d="M${x} 114 l11 -14 l11 14 l-11 14 z" fill="none" stroke="${i % 2 ? "#ffd166" : "#f4e3c1"}" stroke-width="3.5"/>`;
    })
    .join("")}
  ${Array.from({ length: 7 })
    .map((_, i) => {
      const x = 122 + i * 27;
      return `<path d="M${x - 8} 308 l9 -10 l9 10 l9 -10 l9 10" fill="none" stroke="${i % 2 ? "#f4e3c1" : "#ffd166"}" stroke-width="3.5" stroke-linejoin="round"/>`;
    })
    .join("")}
  <rect x="104" y="146" width="192" height="12" fill="#e8c559" opacity="0.85"/>
  <rect x="104" y="264" width="192" height="12" fill="#e8c559" opacity="0.85"/>
  ${Array.from({ length: 5 })
    .map((_, i) => {
      const x = 122 + i * 38;
      return `<path d="M${x} 164 l16 0 l-16 24 l16 0 M${x + 26} 164 l-16 0 l16 24 l-16 0" stroke="#f4e3c1" stroke-width="3.5" fill="none" stroke-linejoin="round"/><path d="M${x} 250 l16 -24 l16 24 M${x + 8} 250 l16 -24 l16 24" stroke="#ffd166" stroke-width="3.5" fill="none" stroke-linejoin="round"/>`;
    })
    .join("")}
  <path d="M128 210 C146 196 166 224 184 210 C202 196 222 224 240 210 C254 200 266 208 276 214" stroke="#f4e3c1" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M128 228 C146 214 166 242 184 228 C202 214 222 242 240 228" stroke="#ffd166" stroke-width="4" fill="none" stroke-linecap="round"/>
</g>
<path d="M104 100 H296 M104 322 H296" stroke="#ffd9a8" stroke-width="4" opacity="0.65"/>
${Array.from({ length: 16 })
  .map((_, i) => `<line x1="${110 + i * 12}" y1="334" x2="${106 + i * 12}" y2="360" stroke="${i % 2 ? "#ffd9a8" : "#f4e3c1"}" stroke-width="4" stroke-linecap="round"/>`)
  .join("")}
<rect x="104" y="88" width="192" height="246" rx="10" fill="none" stroke="#ffe6c8" stroke-width="6"/>
${star4(88, 92, 11, "#ffe6c8", 0.9)}${star4(316, 296, 10, "#ffe6c8", 0.85)}${star4(310, 122, 8, "#ffd166", 0.85)}`,
  },

  bulul_ng_ani: {
    hue: "#a8763e",
    draw: () => `
<ellipse cx="200" cy="72" rx="48" ry="14" fill="url(#wood)" stroke="#ffe0b0" stroke-width="5"/>
<path d="M152 72 C152 110 172 136 200 136 C228 136 248 110 248 72 Z" fill="url(#wood)" stroke="#ffe0b0" stroke-width="5"/>
<path d="M160 78 C178 90 222 90 240 78" stroke="#5a3a1a" stroke-width="5" fill="none" opacity="0.6"/>
<path d="M164 152 C144 160 134 190 138 222 C142 244 154 254 170 252 C184 250 186 230 182 212" fill="none" stroke="#8a5a2b" stroke-width="20" stroke-linecap="round"/>
<path d="M236 152 C256 160 266 190 262 222 C258 244 246 254 230 252 C216 250 214 230 218 212" fill="none" stroke="#8a5a2b" stroke-width="20" stroke-linecap="round"/>
<rect x="158" y="140" width="84" height="120" rx="24" fill="url(#wood)" stroke="#ffe0b0" stroke-width="6"/>
<path d="M200 172 V248 M176 198 C188 206 212 206 224 198" stroke="#5a3a1a" stroke-width="4" fill="none" opacity="0.65" stroke-linecap="round"/>
<rect x="148" y="248" width="104" height="34" rx="14" fill="#7a4f1e" stroke="#ffe0b0" stroke-width="5"/>
<path d="M136 300 C136 282 152 272 172 276 L188 296 L188 330 C160 334 136 322 136 300 Z" fill="url(#wood)" stroke="#ffe0b0" stroke-width="5"/>
<path d="M264 300 C264 282 248 272 228 276 L212 296 L212 330 C240 334 264 322 264 300 Z" fill="url(#wood)" stroke="#ffe0b0" stroke-width="5"/>
<path d="M200 292 V328" stroke="#5a3a1a" stroke-width="4" stroke-linecap="round"/>
<path d="M168 92 C176 98 184 98 190 94 M232 92 C224 98 216 98 210 94" stroke="#2a1608" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M190 112 Q200 118 210 112" stroke="#2a1608" stroke-width="5" fill="none" stroke-linecap="round"/>
${[
  [104, 304, -24],
  [92, 322, 0],
  [104, 338, 24],
  [296, 304, 204],
  [308, 322, 180],
  [296, 338, 156],
]
  .map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="12" transform="rotate(${r} ${x} ${y})" fill="#ffd166" stroke="#8a6a1a" stroke-width="2.5"/>`)
  .join("")}
<path d="M100 280 C88 264 96 246 110 240 M300 280 C312 264 304 246 290 240" stroke="#c9a35b" stroke-width="5" fill="none" stroke-linecap="round"/>
${star4(92, 96, 10, "#ffe0b0", 0.85)}${star4(310, 108, 9, "#ffe0b0", 0.8)}`,
  },

  kulintang_ng_tinig: {
    hue: "#e0a84a",
    draw: () => `
<path d="M78 330 C74 250 80 160 100 96 M322 330 C326 250 320 160 300 96" stroke="#8a5a2b" stroke-width="15" stroke-linecap="round" fill="none"/>
<path d="M96 132 H304" stroke="#c9a35b" stroke-width="16" stroke-linecap="round"/>
<path d="M110 128 C120 110 150 102 200 102 C250 102 280 110 290 128" stroke="#ffd166" stroke-width="5" fill="none" opacity="0.6"/>
${[
  [124, 210, 30],
  [168, 196, 28],
  [212, 190, 25],
  [252, 196, 22],
  [286, 208, 18],
  [146, 266, 24],
  [198, 268, 21],
  [248, 264, 17],
]
  .map(([x, y, r], i) => `
  <circle cx="${x}" cy="${y}" r="${r}" fill="url(#gold)" stroke="#fff0c0" stroke-width="4"/>
  <circle cx="${x}" cy="${y}" r="${r - 7}" fill="none" stroke="#7a4a14" stroke-width="2.5" opacity="0.6"/>
  <circle cx="${x}" cy="${y}" r="${Math.max(4, r * 0.3)}" fill="#b8762a" stroke="#fff0c0" stroke-width="2.5"/>
  <path d="M${x - r + 6} ${y - 6} A${r - 6} ${r - 6} 0 0 1 ${x} ${y - r + 6}" stroke="#ffffff" stroke-width="3" fill="none" opacity="0.6" stroke-linecap="round"/>`)
  .join("")}
<line x1="118" y1="340" x2="218" y2="304" stroke="#c9a35b" stroke-width="9" stroke-linecap="round"/>
<circle cx="222" cy="302" r="13" fill="#ffe6a3" stroke="#8a5a2b" stroke-width="4"/>
<line x1="290" y1="340" x2="224" y2="316" stroke="#c9a35b" stroke-width="9" stroke-linecap="round"/>
<circle cx="220" cy="314" r="13" fill="#ffe6a3" stroke="#8a5a2b" stroke-width="4"/>
<path d="M72 132 C60 110 70 90 88 84 M328 132 C340 110 330 90 312 84" stroke="#ffd166" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.75"/>
${star4(92, 250, 9, "#ffe6a3", 0.85)}${star4(306, 280, 9, "#ffe6a3", 0.85)}${star4(200, 68, 11, "#fff3c4", 0.9)}`,
  },

  parol_ng_pasko: {
    hue: "#ffcc4d",
    draw: () => `
<line x1="200" y1="20" x2="200" y2="66" stroke="#ffe6a3" stroke-width="6" stroke-linecap="round"/>
<circle cx="200" cy="30" r="14" fill="none" stroke="#ffe6a3" stroke-width="6"/>
<polygon points="${starPts(200, 190, 136, 62)}" fill="#ffb347" stroke="#fff3c4" stroke-width="8" stroke-linejoin="round"/>
<polygon points="${starPts(200, 190, 104, 46)}" fill="#ffe6a3" stroke="#ff8a3d" stroke-width="5" stroke-linejoin="round"/>
<polygon points="${starPts(200, 190, 70, 32)}" fill="#fff6d6" stroke="#ffd166" stroke-width="4" stroke-linejoin="round"/>
<circle cx="200" cy="190" r="26" fill="#ffb347" stroke="#fff6d6" stroke-width="5"/>
<circle cx="200" cy="190" r="12" fill="#fffbe8"/>
${[
  [110, 240, -12],
  [290, 240, 12],
  [200, 320, 0],
  [150, 292, -6],
  [250, 292, 6],
]
  .map(([x, y, r]) => `
  <g transform="rotate(${r} ${x} ${y})">
    <line x1="${x}" y1="${y}" x2="${x}" y2="${y + 24}" stroke="#ffe6a3" stroke-width="4"/>
    <circle cx="${x}" cy="${y + 28}" r="8" fill="#e0625a" stroke="#fff3c4" stroke-width="3"/>
    <path d="M${x - 10} ${y + 40} L${x + 10} ${y + 40} L${x + 7} ${y + 66} L${x} ${y + 58} L${x - 7} ${y + 66} Z" fill="#e0625a" stroke="#fff3c4" stroke-width="3" stroke-linejoin="round"/>
  </g>`)
  .join("")}
${star4(76, 104, 10, "#fff3c4", 0.9)}${star4(320, 92, 12, "#fff3c4", 0.9)}${star4(306, 300, 8, "#ffcc4d", 0.85)}${star4(90, 296, 9, "#ffcc4d", 0.85)}`,
  },

  agung_ng_kapayapaan: {
    hue: "#c9a35b",
    draw: () => `
<path d="M200 20 C180 40 160 50 152 80 M200 20 C220 40 240 50 248 80" stroke="#8a5a2b" stroke-width="10" fill="none" stroke-linecap="round"/>
<circle cx="200" cy="22" r="12" fill="none" stroke="#ffd166" stroke-width="6"/>
<circle cx="200" cy="220" r="108" fill="url(#gold)" stroke="#fff0c0" stroke-width="7"/>
<circle cx="200" cy="220" r="88" fill="none" stroke="#7a4a14" stroke-width="5" opacity="0.65"/>
<circle cx="200" cy="220" r="70" fill="none" stroke="#ffe6a3" stroke-width="4" opacity="0.7"/>
<circle cx="200" cy="220" r="34" fill="#f7cf68" stroke="#7a4a14" stroke-width="6"/>
<circle cx="194" cy="212" r="10" fill="#fff3c4" opacity="0.6"/>
<circle cx="152" cy="86" r="9" fill="#3a2210" stroke="#ffe6a3" stroke-width="3"/>
<circle cx="248" cy="86" r="9" fill="#3a2210" stroke="#ffe6a3" stroke-width="3"/>
${[
  [131, 165],
  [269, 165],
  [131, 275],
  [269, 275],
]
  .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="#3a2210" stroke="#ffe6a3" stroke-width="2.5"/>`)
  .join("")}
<path d="M170 220 C182 200 200 196 210 202 C202 206 198 212 198 218 C212 214 226 222 230 236 C216 232 198 236 188 246 C180 240 172 230 170 220 Z" fill="#fffbe8" stroke="#7a4a14" stroke-width="3.5" stroke-linejoin="round"/>
<path d="M168 238 L156 248 M176 246 L168 258" stroke="#7fbf9a" stroke-width="4.5" stroke-linecap="round"/>
<line x1="272" y1="330" x2="352" y2="262" stroke="#8a5a2b" stroke-width="12" stroke-linecap="round"/>
<circle cx="262" cy="338" r="17" fill="#e0625a" stroke="#fff3c4" stroke-width="4"/>
<path d="M152 330 L146 362 M248 330 L254 362" stroke="#ffe6a3" stroke-width="4" stroke-linecap="round" opacity="0.8"/>
${star4(88, 92, 10, "#ffe6a3", 0.9)}${star4(314, 78, 10, "#ffe6a3", 0.85)}${star4(80, 314, 9, "#ffe6a3", 0.8)}`,
  },
};

/* ================================================================== */
/*  HERBS (13)                                                         */
/* ================================================================== */
const serrated = (x, y, rot, len, w, fill, stroke = "#1e4a1e") => {
  const L = len, W = w;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})">
    <path d="M0 0 C${f(L * 0.18)} ${f(-W * 0.7)} ${f(L * 0.34)} ${f(-W)} ${f(L * 0.46)} ${f(-W * 0.82)} L${f(L * 0.52)} ${f(-W * 1.02)} C${f(L * 0.64)} ${f(-W * 0.8)} ${f(L * 0.78)} ${f(-W * 0.62)} ${f(L)} 0 C${f(L * 0.78)} ${f(W * 0.62)} ${f(L * 0.64)} ${f(W * 0.8)} ${f(L * 0.52)} ${f(W * 1.02)} L${f(L * 0.46)} ${f(W * 0.82)} C${f(L * 0.34)} ${f(W)} ${f(L * 0.18)} ${f(W * 0.7)} 0 0 Z" fill="${fill}" stroke="${stroke}" stroke-width="3.5"/>
    <path d="M${f(L * 0.08)} 0 H${f(L * 0.92)}" stroke="rgba(0,0,0,0.3)" stroke-width="3.5" stroke-linecap="round"/>
    ${[0.28, 0.46, 0.64]
      .map((t) => `<path d="M${f(L * t)} 0 l${f(L * 0.08)} ${f(-W * 0.45)} M${f(L * t)} 0 l${f(L * 0.08)} ${f(W * 0.45)}" stroke="rgba(0,0,0,0.2)" stroke-width="2.5" stroke-linecap="round"/>`)
      .join("")}
  </g>`;
};

const flower5 = (x, y, r, petal, center, rot = 0) => `
<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})">
  ${[0, 1, 2, 3, 4]
    .map((i) => {
      const a = (i / 5) * Math.PI * 2;
      return `<ellipse cx="${f(Math.cos(a) * r * 0.62)}" cy="${f(Math.sin(a) * r * 0.62)}" rx="${f(r * 0.55)}" ry="${f(r * 0.38)}" transform="rotate(${(i / 5) * 360} ${f(Math.cos(a) * r * 0.62)} ${f(Math.sin(a) * r * 0.62)})" fill="${petal}" stroke="rgba(0,0,0,0.12)" stroke-width="2"/>`;
    })
    .join("")}
  <circle r="${f(r * 0.3)}" fill="${center}"/>
</g>`;

const herbs = {
  sambong: {
    hue: "#7fbf5a",
    draw: () => `
<path d="M200 346 C204 284 190 226 200 168" stroke="#4a7a3a" stroke-width="11" stroke-linecap="round" fill="none"/>
${serrated(200, 286, -32, 114, 42, "#5fa84a")}
${serrated(197, 262, 208, 118, 44, "#4f9a42")}
${serrated(198, 222, -24, 100, 38, "#6dbb55")}
${serrated(199, 196, 212, 100, 38, "#5aa84a")}
${serrated(200, 168, -90, 88, 34, "#7cc962")}
${[
  [150, 112, 38],
  [244, 100, 34],
  [196, 78, 30],
]
  .map(
    ([cx, cy, r]) => `
  <g>
    ${[
      [-0.7, -0.2],
      [0, -0.7],
      [0.7, -0.2],
      [-0.4, 0.45],
      [0.4, 0.45],
      [0, 0.05],
    ]
      .map(([dx, dy]) => `<circle cx="${f(cx + dx * r)}" cy="${f(cy + dy * r)}" r="${f(r * 0.36)}" fill="#fffbe8" stroke="#c9d9a8" stroke-width="2.5"/><circle cx="${f(cx + dx * r)}" cy="${f(cy + dy * r)}" r="${f(r * 0.12)}" fill="#f2d06b"/>`)
      .join("")}
  </g>`,
  )
  .join("")}
<path d="M150 114 C140 88 156 70 172 74 M244 102 C254 76 238 60 222 64 M196 80 C186 56 202 40 216 46" stroke="#4a7a3a" stroke-width="6" fill="none" stroke-linecap="round"/>
${star4(96, 102, 10, "#d9ffb0", 0.85)}${star4(310, 256, 10, "#d9ffb0", 0.85)}${star4(98, 300, 8, "#fffbe8", 0.85)}`,
  },

  lagundi: {
    hue: "#6fae5a",
    draw: () => `
<path d="M200 348 C196 300 202 260 200 226" stroke="#4a6e3a" stroke-width="12" stroke-linecap="round" fill="none"/>
${[
  [-142, 102, 27, "#4f9a42"],
  [-112, 118, 30, "#5fa84a"],
  [-90, 86, 26, "#6dbb55"],
  [-68, 118, 30, "#5fa84a"],
  [-38, 102, 27, "#4f9a42"],
]
  .map(([deg, len, w, col]) => leaf(200, 232, deg, len, w, col, { stroke: "#1e4a1e" }))
  .join("")}
<circle cx="200" cy="232" r="12" fill="#3a5e2e"/>
<path d="M200 226 C194 178 208 124 200 66" stroke="#4a6e3a" stroke-width="9" stroke-linecap="round" fill="none"/>
${[
  [194, 112],
  [206, 128],
  [192, 146],
  [208, 164],
  [196, 182],
  [204, 198],
]
  .map(
    ([x, y]) => `
  <circle cx="${x}" cy="${y}" r="13" fill="#9b6bd6" stroke="#e2ccff" stroke-width="3"/>
  <circle cx="${x - 4}" cy="${y - 4}" r="4" fill="#e8d9ff" opacity="0.8"/>`,
  )
  .join("")}
<circle cx="200" cy="60" r="13" fill="#b58ae8" stroke="#f0e2ff" stroke-width="3"/>
${leaf(200, 114, -70, 56, 16, "#7cc962", { stroke: "#1e4a1e" })}
${leaf(200, 132, -112, 52, 15, "#6dbb55", { stroke: "#1e4a1e" })}
${star4(100, 170, 9, "#e2ccff", 0.85)}${star4(300, 216, 10, "#d9ffb0", 0.85)}${star4(302, 118, 8, "#e2ccff", 0.8)}`,
  },

  tanglad: {
    hue: "#bfd96b",
    draw: () => `
<path d="M188 316 C120 280 84 200 92 104" stroke="#8fb83f" stroke-width="24" fill="none" stroke-linecap="round"/>
<path d="M192 316 C138 256 130 160 148 62" stroke="#a9cc4f" stroke-width="22" fill="none" stroke-linecap="round"/>
<path d="M198 316 C172 244 180 142 200 36" stroke="#c4dd68" stroke-width="24" fill="none" stroke-linecap="round"/>
<path d="M204 316 C236 250 232 150 222 52" stroke="#b3d25a" stroke-width="22" fill="none" stroke-linecap="round"/>
<path d="M210 316 C264 278 296 206 296 122" stroke="#d9ec82" stroke-width="22" fill="none" stroke-linecap="round"/>
<path d="M214 316 C278 300 326 270 346 226" stroke="#93bb42" stroke-width="16" fill="none" stroke-linecap="round"/>
<path d="M184 316 C120 312 82 292 66 258" stroke="#a3c64a" stroke-width="15" fill="none" stroke-linecap="round"/>
${[
  [102, 150, 10, 6, "url(#steel)"],
  [142, 92, -18, 6, "url(#steel)"],
  [200, 60, 0, 6, "url(#steel)"],
  [244, 96, 22, 6, "url(#steel)"],
  [292, 164, 32, 6, "url(#steel)"],
]
  .map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="12" transform="rotate(${r} ${x} ${y})" fill="#dff0a8" stroke="#6a8a2a" stroke-width="2.5"/>`)
  .join("")}
<path d="M154 318 C176 334 224 334 246 318 L240 344 C220 356 180 356 160 344 Z" fill="#e0c890" stroke="#fff0c8" stroke-width="5"/>
<path d="M164 300 C186 314 214 314 236 300 L240 322 C220 336 180 336 160 322 Z" fill="#d9482a" stroke="#ffd9c8" stroke-width="4"/>
${[
  [176, 350, -24],
  [188, 354, -10],
  [200, 356, 0],
  [212, 354, 10],
  [224, 350, 24],
  [168, 344, -36],
  [232, 344, 36],
]
  .map(([x, y, r]) => `<line x1="${x}" y1="348" x2="${f(x + Math.sin((r * Math.PI) / 180) * 22)}" y2="${f(y + 18)}" stroke="#e8d5b0" stroke-width="4" stroke-linecap="round"/>`)
  .join("")}
${star4(94, 232, 9, "#eaffb0", 0.85)}${star4(318, 268, 10, "#eaffb0", 0.85)}`,
  },

  luya_ng_lola: {
    hue: "#e8b85a",
    draw: () => `
<path d="M96 286 C112 252 146 248 160 270 C176 250 210 258 212 286 C232 296 232 328 204 336 C190 352 154 350 146 330 C118 336 92 316 96 286 Z" fill="#e0b06a" stroke="#fff0c8" stroke-width="6" stroke-linejoin="round"/>
<path d="M120 282 C132 296 150 300 170 292 M168 318 C184 322 198 314 206 302 M120 318 C134 310 146 310 158 314" stroke="#9a6a2a" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.7"/>
<ellipse cx="154" cy="286" rx="22" ry="14" fill="#ffd98a" stroke="#fff3d6" stroke-width="4"/>
<ellipse cx="154" cy="286" rx="12" ry="7" fill="none" stroke="#c98a2a" stroke-width="3"/>
<ellipse cx="232" cy="300" rx="66" ry="14" fill="#c9a35b" stroke="#fff0c8" stroke-width="5"/>
<path d="M186 208 H274 L262 286 C256 298 204 298 198 286 Z" fill="#f4ead2" stroke="#fffaf0" stroke-width="6"/>
<ellipse cx="230" cy="208" rx="44" ry="13" fill="#d99a3a" stroke="#fffaf0" stroke-width="5"/>
<path d="M230 198 C244 184 258 182 268 190" stroke="#fff3d6" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.85"/>
<path d="M206 292 C220 288 240 288 254 292" stroke="#5bc0eb" stroke-width="7" stroke-linecap="round" fill="none"/>
<path d="M212 172 C198 154 218 138 204 116 M236 172 C222 150 244 132 230 104 M260 174 C248 156 266 140 254 122" stroke="#fff3d6" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.75"/>
<path d="M262 236 C286 232 302 250 292 270 C282 288 262 282 258 266" stroke="#e0b06a" stroke-width="12" fill="none" stroke-linecap="round"/>
${star4(100, 118, 10, "#ffe6a3", 0.9)}${star4(310, 138, 9, "#ffe6a3", 0.85)}${star4(92, 218, 8, "#fff3d6", 0.8)}`,
  },

  tawa_tawa: {
    hue: "#7fc77a",
    draw: () => `
<path d="M200 346 C196 306 188 276 170 250 M200 346 C202 302 212 272 230 246 M196 300 C170 296 146 280 132 254 M202 296 C230 290 254 276 268 250" stroke="#9a3f5a" stroke-width="10" stroke-linecap="round" fill="none"/>
${[
  [168, 248, -130, 54, 22],
  [232, 244, -50, 54, 22],
  [132, 252, -158, 50, 20],
  [268, 248, -22, 50, 20],
  [200, 232, -90, 56, 22],
  [152, 204, -142, 46, 18],
  [248, 200, -38, 46, 18],
  [200, 180, -90, 48, 19],
  [178, 294, 160, 44, 17],
  [224, 290, 20, 44, 17],
]
  .map(([x, y, r, len, w]) => leaf(x, y, r, len, w, "#6dbb55", { stroke: "#1e4a1e" }))
  .join("")}
${[
  [176, 196],
  [228, 188],
  [200, 156],
  [148, 234],
  [254, 232],
]
  .map(
    ([x, y]) => `
  <circle cx="${x}" cy="${y}" r="13" fill="#ffd9e8" stroke="#fff6fa" stroke-width="4"/>
  <circle cx="${x}" cy="${y}" r="6" fill="#f2a6c4"/>
  <path d="M${x - 14} ${y + 12} q14 10 28 0" stroke="#9a3f5a" stroke-width="4" fill="none" stroke-linecap="round"/>`,
  )
  .join("")}
<path d="M200 346 C180 356 160 356 140 348 M200 346 C220 356 240 356 260 348" stroke="#7a5a2a" stroke-width="8" fill="none" stroke-linecap="round"/>
${star4(94, 148, 9, "#ffd9e8", 0.85)}${star4(308, 190, 10, "#ffd9e8", 0.85)}${star4(100, 318, 8, "#d9ffb0", 0.8)}`,
  },

  bawang_ng_lola: {
    hue: "#e8dcc0",
    draw: () => `
<path d="M200 40 C176 66 168 92 178 118" stroke="#c9a35b" stroke-width="9" fill="none" stroke-linecap="round"/>
<path d="M178 90 C204 108 224 130 226 166 C228 196 216 222 202 240 M178 118 C160 144 152 176 162 206 C172 232 190 244 204 248" stroke="#b98a4a" stroke-width="10" fill="none" stroke-linecap="round"/>
${[
  [176, 132, 0.86, -16],
  [234, 184, 1, 18],
  [154, 222, 0.96, -10],
  [206, 274, 1.12, 6],
]
  .map(
    ([x, y, s, r]) => `
  <g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">
    <path d="M0 -44 C-34 -20 -44 22 -30 44 C-16 60 16 60 30 44 C44 22 34 -20 0 -44 Z" fill="#f7efe0" stroke="#fffaf0" stroke-width="5"/>
    <path d="M0 -40 C-6 -10 -6 18 0 50 M-26 -10 C-18 10 -18 30 -12 46 M26 -10 C18 10 18 30 12 46" stroke="#b9a888" stroke-width="4" fill="none" stroke-linecap="round"/>
    <path d="M-14 50 C-10 62 -6 66 0 68 C6 66 10 62 14 50" stroke="#a88a5a" stroke-width="5" fill="none" stroke-linecap="round"/>
  </g>`,
  )
  .join("")}
<path d="M200 40 C216 44 234 46 248 40 M196 96 C178 120 158 156 162 190 M214 140 C238 150 252 176 248 206" stroke="#d9c08a" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.75"/>
${leaf(264, 274, -44, 62, 16, "#a8c88a", { stroke: "#5a6a3a", vein: false })}
${leaf(120, 300, 208, 54, 14, "#a8c88a", { stroke: "#5a6a3a", vein: false })}
${star4(100, 116, 10, "#fff6e0", 0.85)}${star4(304, 108, 9, "#fff6e0", 0.85)}${star4(288, 326, 8, "#fff6e0", 0.8)}`,
  },

  akapulko: {
    hue: "#7fbf5a",
    draw: () => `
<path d="M200 348 C196 280 204 210 200 132" stroke="#4a6e3a" stroke-width="12" stroke-linecap="round" fill="none"/>
${[
  [200, 286, -34, 88, 26],
  [198, 284, 214, 88, 26],
  [200, 240, -30, 84, 25],
  [200, 238, 210, 84, 25],
  [200, 196, -30, 76, 23],
  [200, 194, 210, 76, 23],
  [200, 132, -90, 66, 22],
]
  .map(([x, y, r, len, w]) => leaf(x, y, r, len, w, "#6dbb55", { stroke: "#1e4a1e" }))
  .join("")}
${[
  [142, 156, -10],
  [200, 112, 0],
  [258, 154, 10],
]
  .map(
    ([x, y, r]) => `
  <g transform="rotate(${r} ${x} ${y})">
    <rect x="${x - 9}" y="${y - 26}" width="18" height="160" rx="9" fill="#ffd93b" stroke="#fff6b0" stroke-width="5"/>
    ${Array.from({ length: 8 })
      .map((_, i) => `<circle cx="${x + (i % 2 ? 3 : -3)}" cy="${y - 8 + i * 17}" r="3.5" fill="#c99a1a" opacity="0.75"/>`)
      .join("")}
    <path d="M${x - 6} ${y - 22} V${y + 106}" stroke="#fff3a0" stroke-width="4" stroke-linecap="round" opacity="0.6"/>
  </g>`,
  )
  .join("")}
${star4(96, 104, 10, "#fff3a0", 0.9)}${star4(308, 250, 10, "#d9ffb0", 0.85)}${star4(96, 278, 8, "#d9ffb0", 0.85)}`,
  },

  banaba: {
    hue: "#d97fb0",
    draw: () => `
<path d="M132 342 C160 300 182 260 210 214 C238 170 268 138 298 100" stroke="#6a4a32" stroke-width="12" fill="none" stroke-linecap="round"/>
${leaf(178, 268, -56, 96, 34, "#4f9a52", { stroke: "#1e4a1e" })}
${leaf(206, 220, 22, 92, 32, "#5fa84a", { stroke: "#1e4a1e" })}
${leaf(236, 176, -48, 84, 30, "#4f9a52", { stroke: "#1e4a1e" })}
${leaf(152, 306, 14, 76, 28, "#5fa84a", { stroke: "#1e4a1e" })}
${leaf(264, 140, -20, 72, 26, "#6dbb55", { stroke: "#1e4a1e" })}
${leaf(210, 216, -140, 68, 24, "#4f9a52", { stroke: "#1e4a1e" })}
${[
  [148, 136, 0.95, -24, "#e88ac0"],
  [216, 96, 1.05, 10, "#d96bb0"],
  [268, 162, 0.86, 32, "#f0a2d0"],
]
  .map(
    ([x, y, s, r, col]) => `
  <g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">
    ${[0, 1, 2, 3, 4, 5]
      .map((i) => {
        const a = (i / 6) * Math.PI * 2;
        const px = Math.cos(a) * 28, py = Math.sin(a) * 28;
        return `<path d="M0 0 C${f(px * 0.4)} ${f(py * 0.4 - 20)} ${f(px * 0.9)} ${f(py * 0.9 - 16)} ${f(px)} ${f(py)} C${f(px * 0.7)} ${f(py * 0.9 + 20)} ${f(px * 0.3)} ${f(py * 0.5 + 22)} 0 0 Z" fill="${col}" stroke="#fff0f8" stroke-width="3"/>`;
      })
      .join("")}
    <circle r="11" fill="#ffe6a3" stroke="#b8862a" stroke-width="3"/>
    <path d="M0 0 q16 -22 34 -30 M0 0 q22 -8 40 -2 M0 0 q-18 -20 -34 -26" stroke="#fff3c4" stroke-width="4" fill="none" stroke-linecap="round"/>
    <circle cx="36" cy="-32" r="5" fill="#ffe6a3"/><circle cx="42" cy="-2" r="5" fill="#ffe6a3"/><circle cx="-36" cy="-28" r="5" fill="#ffe6a3"/>
  </g>`,
  )
  .join("")}
${star4(92, 88, 10, "#ffd9ee", 0.85)}${star4(312, 84, 10, "#ffd9ee", 0.85)}${star4(98, 234, 8, "#d9ffb0", 0.85)}`,
  },

  ampalaya: {
    hue: "#7fbf5a",
    draw: () => `
<path d="M200 44 C214 88 186 120 200 158" stroke="#4a7a3a" stroke-width="9" fill="none" stroke-linecap="round"/>
<path d="M200 158 C150 132 122 150 104 190 C88 226 104 262 136 272 C126 242 130 214 152 196 C168 184 186 178 200 158 Z" fill="#5fa84a" stroke="#1e4a1e" stroke-width="5" stroke-linejoin="round"/>
<path d="M122 196 C142 180 166 172 190 166" stroke="#1e4a1e" stroke-width="4" fill="none" opacity="0.55"/>
<path d="M200 158 C250 132 278 150 296 190 C312 226 296 262 264 272 C274 242 270 214 248 196 C232 184 214 178 200 158 Z" fill="#6dbb55" stroke="#1e4a1e" stroke-width="5" stroke-linejoin="round"/>
<path d="M278 196 C258 180 234 172 210 166" stroke="#1e4a1e" stroke-width="4" fill="none" opacity="0.55"/>
<path d="M200 160 C184 178 174 196 170 216 C166 240 178 264 200 294 C222 264 234 240 230 216 C226 196 216 178 200 160 Z" fill="#b8e05a" stroke="#5a8a1e" stroke-width="6" stroke-linejoin="round"/>
<path d="M200 160 C192 188 188 216 192 246 C196 268 200 282 200 294 C200 282 204 268 208 246 C212 216 208 188 200 160 Z" fill="#e8f59a" opacity="0.55"/>
${[
  [176, 190],
  [224, 190],
  [168, 214],
  [232, 214],
  [166, 242],
  [234, 242],
  [180, 266],
  [220, 266],
  [200, 208],
  [200, 246],
]
  .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="8" fill="#9ccc4a" stroke="#5a8a1e" stroke-width="3"/><circle cx="${x - 2}" cy="${y - 2}" r="2.5" fill="#e8f59a" opacity="0.8"/>`)
  .join("")}
<path d="M268 138 C300 118 330 142 314 164 C302 180 282 172 290 156 C294 148 304 150 304 158" stroke="#7fc77a" stroke-width="7" fill="none" stroke-linecap="round"/>
${flower5(296, 222, 30, "#ffe066", "#f2a63a", 12)}
<path d="M242 116 C270 96 308 98 328 120 M252 140 C256 124 246 110 230 104" stroke="#7fc77a" stroke-width="7" fill="none" stroke-linecap="round"/>
${star4(98, 112, 10, "#eaffb0", 0.85)}${star4(96, 300, 9, "#eaffb0", 0.85)}${star4(306, 306, 8, "#ffe066", 0.85)}`,
  },

  malunggay: {
    hue: "#8fcf6b",
    draw: () => `
<path d="M112 330 C150 286 176 228 204 164 C226 116 246 90 272 62" stroke="#6a7a3a" stroke-width="11" fill="none" stroke-linecap="round"/>
<path d="M196 178 C240 160 282 142 320 118 M204 164 C170 134 140 112 108 98" stroke="#6a7a3a" stroke-width="8" fill="none" stroke-linecap="round"/>
${[
  [236, 142, -24, 84, 22, "#5fa84a"],
  [254, 106, -18, 82, 22, "#6dbb55"],
  [202, 152, -64, 80, 21, "#5fa84a"],
  [226, 96, -58, 76, 20, "#7cc962"],
  [196, 190, 18, 74, 19, "#4f9a42"],
  [156, 150, -30, 76, 20, "#5fa84a"],
  [128, 118, -18, 72, 19, "#6dbb55"],
  [236, 222, 26, 78, 20, "#4f9a42"],
]
  .map(([x, y, r, len, w, col]) => {
    let s = "";
    for (let k = 1; k <= 5; k++) {
      const t = k / 5;
      const px = x + Math.cos((r * Math.PI) / 180) * len * t;
      const py = y + Math.sin((r * Math.PI) / 180) * len * t;
      s += `<circle cx="${f(px)}" cy="${f(py - 14)}" r="10" fill="${col}" stroke="#1e4a1e" stroke-width="2.5"/><circle cx="${f(px)}" cy="${f(py + 14)}" r="10" fill="${col}" stroke="#1e4a1e" stroke-width="2.5"/>`;
    }
    return `${s}<line x1="${x}" y1="${y}" x2="${f(x + Math.cos((r * Math.PI) / 180) * len)}" y2="${f(y + Math.sin((r * Math.PI) / 180) * len)}" stroke="#4a6e3a" stroke-width="4" stroke-linecap="round"/>`;
  })
  .join("")}
<path d="M196 178 C170 210 156 250 156 300 C172 262 190 224 208 192 Z" fill="#8fcf6b" stroke="#3a6a2a" stroke-width="5" stroke-linejoin="round"/>
<path d="M186 238 L160 282 M190 246 L166 290" stroke="#3a6a2a" stroke-width="3" opacity="0.55"/>
<path d="M214 174 C244 198 262 240 266 288 C244 254 226 220 206 188 Z" fill="#7cc962" stroke="#3a6a2a" stroke-width="5" stroke-linejoin="round"/>
<path d="M230 214 L258 270 M226 222 L252 274" stroke="#3a6a2a" stroke-width="3" opacity="0.55"/>
${[
  [252, 130],
  [200, 122],
  [158, 100],
]
  .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#fffbe8" stroke="#c9d9a8" stroke-width="2.5"/><circle cx="${x}" cy="${y}" r="3" fill="#f2d06b"/>`)
  .join("")}
${star4(92, 96, 10, "#eaffb0", 0.85)}${star4(312, 262, 9, "#eaffb0", 0.85)}`,
  },

  siling_labuyo: {
    hue: "#ff4d4d",
    draw: () => `
<path d="M198 346 C194 288 204 228 198 172" stroke="#4a7a3a" stroke-width="11" stroke-linecap="round" fill="none"/>
<path d="M196 258 C166 236 138 224 110 224 M200 226 C230 204 256 192 286 190" stroke="#4a7a3a" stroke-width="8" stroke-linecap="round" fill="none"/>
${leaf(196, 250, -140, 76, 26, "#5fa84a", { stroke: "#1e4a1e" })}
${leaf(198, 216, -40, 76, 26, "#6dbb55", { stroke: "#1e4a1e" })}
${leaf(198, 288, -160, 70, 24, "#4f9a42", { stroke: "#1e4a1e" })}
${leaf(200, 292, -22, 72, 24, "#5fa84a", { stroke: "#1e4a1e" })}
${leaf(198, 180, -112, 66, 23, "#6dbb55", { stroke: "#1e4a1e" })}
${leaf(198, 182, -64, 62, 22, "#4f9a42", { stroke: "#1e4a1e" })}
${[
  [124, 226, 0.9, -24],
  [150, 234, 0.82, -8],
  [174, 244, 0.76, 8],
  [268, 196, 0.86, 20],
  [240, 206, 0.8, 4],
  [216, 216, 0.74, -10],
  [198, 168, 0.86, 0],
  [180, 178, 0.74, -18],
  [222, 176, 0.74, 18],
]
  .map(
    ([x, y, s, r]) => `
  <g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">
    <path d="M0 0 C-16 -8 -20 -34 -10 -58 C-4 -70 4 -70 10 -58 C20 -34 16 -8 0 0 Z" fill="#e2332e" stroke="#ffb3a8" stroke-width="4"/>
    <path d="M-2 -6 C-8 -22 -8 -40 0 -58" stroke="#ff8a7a" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.75"/>
    <path d="M0 2 C-10 -2 -14 -8 -14 -14 C-6 -12 0 -8 0 2 Z" fill="#4a9f3a" stroke="#1e4a1e" stroke-width="2.5"/>
  </g>`,
  )
  .join("")}
${flower5(142, 152, 24, "#fffbe8", "#ffd166", 8)}
${flower5(260, 132, 22, "#fffbe8", "#ffd166", -12)}
${star4(94, 112, 10, "#ffb3a8", 0.85)}${star4(312, 268, 10, "#ffb3a8", 0.85)}`,
  },

  ylang_ylang: {
    hue: "#ffe066",
    draw: () => `
<path d="M92 108 C138 140 186 158 232 186 C264 204 288 232 302 262" stroke="#6a4a2a" stroke-width="11" fill="none" stroke-linecap="round"/>
${leaf(132, 138, 22, 92, 32, "#4f9a52", { stroke: "#1e4a1e" })}
${leaf(168, 154, 60, 86, 29, "#5fa84a", { stroke: "#1e4a1e" })}
${leaf(208, 172, 12, 88, 30, "#4f9a52", { stroke: "#1e4a1e" })}
${leaf(244, 196, 56, 78, 27, "#6dbb55", { stroke: "#1e4a1e" })}
<path d="M128 128 C110 104 92 92 66 86" stroke="#6a4a2a" stroke-width="8" fill="none" stroke-linecap="round"/>
${[
  [112, 132, 1, -8],
  [196, 178, 0.94, 10],
  [270, 222, 0.86, 18],
]
  .map(
    ([x, y, s, r]) => `
  <g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">
    <path d="M0 0 C-8 -20 8 -20 0 0" fill="#5fa84a"/>
    ${[-64, -40, -16, 8, 32, 56]
      .map(
        (deg) => `
      <g transform="rotate(${deg})">
        <path d="M0 4 C-16 26 -14 74 -6 104 C-2 118 8 118 12 104 C20 72 18 26 0 4 Z" fill="#ffe066" stroke="#c9a11a" stroke-width="3.5"/>
        <path d="M2 28 C-4 52 -2 82 4 100" stroke="#fff6b0" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.7"/>
      </g>`,
      )
      .join("")}
    <circle r="13" fill="#c98a2a" stroke="#fff3b0" stroke-width="4"/>
  </g>`,
  )
  .join("")}
${flower5(314, 286, 34, "#ffe066", "#c98a2a", 18)}
${flower5(92, 292, 28, "#fff0a0", "#c98a2a", 0)}
<path d="M298 262 C302 282 304 298 300 312" stroke="#6a4a2a" stroke-width="6" fill="none" stroke-linecap="round"/>
${star4(310, 108, 11, "#fff6b0", 0.9)}${star4(98, 206, 9, "#fff6b0", 0.85)}`,
  },

  sampaguita_ng_buhay: {
    hue: "#fff6e0",
    draw: () => `
<path d="M200 188 C240 154 298 170 306 218 C314 266 270 290 230 276 C208 268 196 252 194 234" stroke="#5fa84a" stroke-width="10" fill="none" stroke-linecap="round"/>
<path d="M200 188 C160 154 102 170 94 218 C86 266 130 290 170 276 C192 268 204 252 206 234" stroke="#5fa84a" stroke-width="10" fill="none" stroke-linecap="round"/>
${Array.from({ length: 10 })
  .map((_, i) => {
    const a = Math.PI * 0.72 + (i / 9) * Math.PI * 1.56;
    const x = 200 + Math.cos(a) * 108;
    const y = 214 + Math.sin(a) * 64;
    return flower5(x, y, 21, "#fffdf4", "#f2d06b", i * 27);
  })
  .join("")}
${leaf(126, 168, 38, 54, 18, "#5fa84a", { stroke: "#1e4a1e" })}
${leaf(274, 168, 142, 54, 18, "#6dbb55", { stroke: "#1e4a1e" })}
${leaf(96, 238, -12, 54, 18, "#4f9a52", { stroke: "#1e4a1e" })}
${leaf(304, 238, 192, 54, 18, "#5fa84a", { stroke: "#1e4a1e" })}
<circle cx="200" cy="238" r="54" fill="#f2c14e" opacity="0.25" filter="url(#soft)"/>
<circle cx="200" cy="238" r="38" fill="url(#water)" stroke="#ffffff" stroke-width="6"/>
<path d="M200 206 C190 194 170 200 176 218 C180 230 194 238 200 246 C206 238 220 230 224 218 C230 200 210 194 200 206 Z" fill="#ffd166" stroke="#fff6d6" stroke-width="3"/>
<path d="M184 230 C184 214 188 204 196 196" stroke="#ffffff" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.8"/>
<path d="M170 148 C186 120 214 120 230 148 C222 164 206 172 200 172 C194 172 178 164 170 148 Z" fill="#fffdf4" stroke="#d9c9a0" stroke-width="4"/>
<path d="M170 148 C150 160 140 184 138 210 C154 192 168 178 186 170 Z" fill="#fffdf4" stroke="#d9c9a0" stroke-width="4"/>
<path d="M230 148 C250 160 260 184 262 210 C246 192 232 178 214 170 Z" fill="#fffdf4" stroke="#d9c9a0" stroke-width="4"/>
<circle cx="200" cy="150" r="10" fill="#ffd166" stroke="#b8862a" stroke-width="3"/>
${star4(96, 104, 12, "#fff6d6", 0.95)}${star4(306, 100, 11, "#fff6d6", 0.9)}${star4(200, 64, 10, "#ffe6a3", 0.95)}${star4(322, 180, 8, "#fff6d6", 0.85)}${star4(78, 180, 8, "#fff6d6", 0.85)}`,
  },
};

const GLYPHS = { ...TALISMANS, ...WEAPONS_MAP, ...CHARMS, ...herbs };

/* ================================================================== */
/*  CARD BUILDER                                                       */
/* ================================================================== */
function backdropStyle(it, rand) {
  const s = hash(it.id + ":bg") % 5;
  const A = RARITY[it.rarity]?.col || "#c3ced2";
  let out = "";
  if (s === 0) {
    // radiating fine spokes
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      out += `<line x1="${f(200 + Math.cos(a) * 132)}" y1="${f(196 + Math.sin(a) * 132)}" x2="${f(200 + Math.cos(a) * 178)}" y2="${f(196 + Math.sin(a) * 178)}" stroke="${A}" stroke-opacity="0.16" stroke-width="2"/>`;
    }
  } else if (s === 1) {
    // concentric broken arcs
    for (let r = 120; r <= 180; r += 20) {
      out += `<circle cx="200" cy="196" r="${r}" fill="none" stroke="${A}" stroke-opacity="0.18" stroke-width="2.4" stroke-dasharray="${r % 40 === 0 ? "10 14" : "3 9"}"/>`;
    }
  } else if (s === 2) {
    // diamond lattice ring
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const x = 200 + Math.cos(a) * 158;
      const y = 196 + Math.sin(a) * 158;
      out += `<path d="M${f(x)} ${f(y - 8)} l8 8 l-8 8 l-8 -8 z" fill="none" stroke="${A}" stroke-opacity="0.24" stroke-width="2"/>`;
    }
    out += `<circle cx="200" cy="196" r="140" fill="none" stroke="${A}" stroke-opacity="0.2" stroke-width="1.6"/>`;
  } else if (s === 3) {
    // rune ticks + double ring
    out += `<circle cx="200" cy="196" r="168" fill="none" stroke="${A}" stroke-opacity="0.22" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/>`;
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2;
      const r1 = i % 4 === 0 ? 136 : 146;
      out += `<line x1="${f(200 + Math.cos(a) * r1)}" y1="${f(196 + Math.sin(a) * r1)}" x2="${f(200 + Math.cos(a) * 164)}" y2="${f(196 + Math.sin(a) * 164)}" stroke="${A}" stroke-opacity="0.15" stroke-width="2"/>`;
    }
  } else {
    // corner flourishes + halo
    for (const [x, y] of [[64, 64], [336, 64], [64, 328], [336, 328]]) {
      out += `<path d="M${x - 22} ${y} q22 -4 26 -26 M${x} ${y + 22} q-4 -22 -26 -26" fill="none" stroke="${A}" stroke-opacity="0.24" stroke-width="2.6" stroke-linecap="round"/>`;
    }
    out += `<circle cx="200" cy="196" r="150" fill="none" stroke="${A}" stroke-opacity="0.2" stroke-width="2" stroke-dasharray="6 10"/>`;
  }
  return out;
}

function buildSvg(it) {
  const r = RARITY[it.rarity] || RARITY[1];
  const A = r.col;
  const meta = GLYPHS[it.id];
  if (!meta) throw new Error(`Missing glyph for item ${it.id}`);
  const H = meta.hue || A;
  const rand = mulberry(hash(it.id));
  const accent2 = [A, A, A, "#ffb3f0", "#ffd166"][it.rarity - 1] || A;

  let defs = COMMON_DEFS;
  defs += lin("bg", [[0, shade(H, -0.58)], [0.52, shade(H, -0.82)], [1, "#040b0a"]]);
  defs += rad("acc", [[0, H, 0.4], [0.5, H, 0.12], [1, H, 0]]);
  defs += rad("vig", [[0, "#000", 0], [0.6, "#000", 0.02], [1, "#000", 0.78]]);
  defs += lin("gold", [[0, "#ffe9a8"], [0.45, "#d9a441"], [1, "#7a4f16"]]);
  defs += lin("steel", [[0, "#ffffff"], [0.45, "#cfdbe8"], [1, "#6f8296"]]);
  defs += lin("iron", [[0, "#dfe9f2"], [0.5, "#8da0b2"], [1, "#3d4b59"]]);
  defs += lin("wood", [[0, "#c98f52"], [0.5, "#8a5a2b"], [1, "#4a2c12"]]);
  defs += lin("cloth", [[0, "#e0625a"], [0.5, "#9b2f2f"], [1, "#4a1418"]]);
  defs += lin("jade", [[0, "#d9ffe0"], [0.4, "#63d98a"], [1, "#145a36"]]);
  defs += lin("water", [[0, "#e8fdff"], [0.35, "#6fd8f0"], [1, "#175f86"]]);
  defs += lin("fire", [[0, "#fff3b0"], [0.4, "#ff9d3c"], [1, "#c22f1a"]]);
  defs += lin("copper", [[0, "#ffd9a8"], [0.5, "#c9703a"], [1, "#6a2f14"]]);
  defs += lin("clay", [[0, "#f0b58a"], [0.5, "#c97a4a"], [1, "#6e3a1e"]]);
  defs += lin("shell", [[0, "#fff0f5"], [0.5, "#f4b8cc"], [1, "#b06a8c"]]);
  defs += rad("mist", [[0, "#ffffff"], [0.5, "#c9eef5"], [1, "#5b9fb0"]]);
  defs += lin("sun", [[0, "#fff6c9"], [0.5, "#ffb347"], [1, "#d9482a"]]);
  defs += lin("night", [[0, "#c9d0ff"], [0.5, "#5b6bd9"], [1, "#1a1f5a"]]);
  if (meta.defs) defs += meta.defs;

  let b = `<rect width="400" height="400" fill="url(#bg)"/>`;
  b += `<circle cx="200" cy="196" r="198" fill="url(#acc)"/>`;
  b += backdropStyle(it, rand);
  b += motes(rand, 20, { colors: [A, "#fff3d6", H], op: 0.85 });
  if (it.rarity >= 4) {
    b += `<circle cx="200" cy="196" r="152" fill="none" stroke="${accent2}" stroke-width="2" stroke-opacity="0.35" stroke-dasharray="3 9"/>`;
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2;
      b += `<circle cx="${f(200 + Math.cos(a) * 152)}" cy="${f(196 + Math.sin(a) * 152)}" r="5" fill="${accent2}" opacity="0.8"/>`;
    }
  }
  // soft pedestal shadow under the glyph
  b += `<ellipse cx="200" cy="336" rx="104" ry="18" fill="#000" opacity="0.32"/>`;
  b += meta.draw(A, accent2);

  // rarity diamonds bottom center
  for (let i = 0; i < it.rarity; i++) {
    const x = 200 + (i - (it.rarity - 1) / 2) * 22;
    b += `<path d="M${x} 364 l7 -7 l7 7 l-7 7 z" fill="${A}" stroke="#040b0a" stroke-width="1.4"/>`;
  }
  // frame
  b += `<rect x="9" y="9" width="382" height="382" rx="28" stroke="${A}" stroke-opacity="0.6" stroke-width="3"/>`;
  b += `<rect x="17" y="17" width="366" height="366" rx="22" stroke="${A}" stroke-opacity="0.22" stroke-width="1.4"/>`;
  for (const [cx, cy, sx, sy] of [[27, 27, 1, 1], [373, 27, -1, 1], [27, 373, 1, -1], [373, 373, -1, -1]]) {
    b += `<g transform="translate(${cx} ${cy}) scale(${sx} ${sy})" stroke="${A}" stroke-opacity="0.6" stroke-width="2.4" fill="none"><path d="M0 26 C0 12, 12 0, 26 0"/><path d="M6 22 C10 12, 14 10, 22 6" stroke-opacity="0.35"/><circle cx="8" cy="8" r="2.4" fill="${A}" stroke="none"/></g>`;
  }
  b += vig();
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400" fill="none">\n<defs>${defs}</defs>\n${b}\n</svg>\n`;
}

// sanity: every generated item must have its own glyph entry
const missing = NEW_ITEMS.filter((it) => !GLYPHS[it.id]).map((it) => it.id);
if (missing.length) throw new Error(`Missing glyphs: ${missing.join(", ")}`);

let count = 0;
for (const it of NEW_ITEMS) {
  writeFileSync(join(OUT, `item-${it.id}.svg`), buildSvg(it), "utf8");
  count++;
}
console.log(`Generated ${count} unique item emblem cards in public/art/items/`);
