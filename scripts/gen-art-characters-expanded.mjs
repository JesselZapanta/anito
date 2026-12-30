/**
 * Generates unique hero portrait cards for the 19 expanded playable heroes
 * (public/art/characters/char-<id>.svg). Each hero has a hand-built scene:
 * its own backdrop, silhouette, pose, head/face, headgear, weapon and props.
 *
 * Run: node --no-warnings --experimental-strip-types scripts/gen-art-characters-expanded.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { NEW_CHARACTERS } from "../game/data/characters.ts";
import { COMMON_DEFS, mulberry, f, lin, rad, motes, vigDefs, vig } from "./art-common.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, "..", "public", "art", "characters");
mkdirSync(OUT, { recursive: true });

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

/* ---------- drawing helpers ---------- */
const s4 = (x, y, s, c, op = 1) =>
  `<path d="M${f(x)} ${f(y - s)} L${f(x + s * 0.24)} ${f(y - s * 0.24)} L${f(x + s)} ${f(y)} L${f(x + s * 0.24)} ${f(y + s * 0.24)} L${f(x)} ${f(y + s)} L${f(x - s * 0.24)} ${f(y + s * 0.24)} L${f(x - s)} ${f(y)} L${f(x - s * 0.24)} ${f(y - s * 0.24)} Z" fill="${c}" opacity="${op}"/>`;

const leaf = (x, y, rot, len, w, fill, stroke = "rgba(0,0,0,0.25)") =>
  `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})"><path d="M0 0 C${f(len * 0.28)} ${f(-w)} ${f(len * 0.72)} ${f(-w)} ${f(len)} 0 C${f(len * 0.72)} ${f(w)} ${f(len * 0.28)} ${f(w)} 0 0 Z" fill="${fill}" stroke="${stroke}" stroke-width="3"/><path d="M${f(len * 0.08)} 0 Q${f(len * 0.5)} ${f(-w * 0.12)} ${f(len * 0.9)} 0" stroke="rgba(0,0,0,0.28)" stroke-width="3" fill="none"/></g>`;

const bolt = (pts, color, sw = 7) =>
  `<polyline points="${pts}" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;

const arm = (x1, y1, x2, y2, w, fill, outline = "rgba(0,0,0,0.35)") =>
  `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${outline}" stroke-width="${w + 6}" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${fill}" stroke-width="${w}" stroke-linecap="round"/>`;

const hand = (x, y, r, sk, rot = 0) =>
  `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})"><ellipse rx="${r}" ry="${r * 0.86}" fill="${sk.base}" stroke="${sk.sh}" stroke-width="3.5"/><path d="M${f(-r * 0.45)} ${f(-r * 0.25)} q${f(r * 0.45)} ${f(-r * 0.5)} ${f(r * 0.9)} 0" stroke="${sk.sh}" stroke-width="2.5" fill="none" opacity="0.7"/></g>`;

const grain = (x, y, rot = 0, col = "#ffd166") =>
  `<g transform="translate(${f(x)} ${f(y)}) rotate(${rot})"><ellipse rx="6.5" ry="12" fill="${col}" stroke="#8a6a1a" stroke-width="2.5"/><path d="M0 -9 V9" stroke="#8a6a1a" stroke-width="1.8" opacity="0.6"/></g>`;

const SKINS = {
  bantay: { hi: "#e2b88e", base: "#c08a5f", sh: "#8e5f3f", lip: "#8a3d30" },
  mangangaso: { hi: "#e8c098", base: "#c99262", sh: "#96653f", lip: "#8f3e30" },
  mangingisda: { hi: "#dfb287", base: "#bd8457", sh: "#8c5a39", lip: "#8a3d30" },
  mandirigma: { hi: "#cf9568", base: "#aa6f46", sh: "#7a4a2c", lip: "#7c3026" },
  magsasaka: { hi: "#f4caa2", base: "#dba57a", sh: "#b17c56", lip: "#a5453c" },
  panday: { hi: "#c98f62", base: "#a66a42", sh: "#744528", lip: "#743026" },
  katalonan: { hi: "#f9d8b8", base: "#e8ba92", sh: "#c28d66", lip: "#b54e46" },
  tagaawit: { hi: "#eac49c", base: "#cd9868", sh: "#9c6c46", lip: "#95423a" },
  kikilat: { hi: "#e4b88e", base: "#c08a60", sh: "#8e5e3e", lip: "#8a3d34" },
  manunulat: { hi: "#f9d6b4", base: "#e7b990", sh: "#c08b64", lip: "#ae4a46" },
  mambubuno: { hi: "#cf9466", base: "#aa6e44", sh: "#784a2b", lip: "#76302a" },
  manghihilot: { hi: "#eed3b4", base: "#d5af8c", sh: "#a88360", lip: "#944f48" },
  tagapalayas: { hi: "#dcc4b0", base: "#b99c86", sh: "#8a705e", lip: "#7a4a44" },
  manlalayag: { hi: "#e0b48a", base: "#bd875b", sh: "#8c5d3c", lip: "#8a3d30" },
  panglima: { hi: "#d29a6c", base: "#ad7449", sh: "#7c4d2e", lip: "#7d3128" },
  bantugan: { hi: "#f5cda6", base: "#dba67c", sh: "#b17d58", lip: "#a1463e" },
  tuwaang: { hi: "#cd9164", base: "#a76b42", sh: "#764729", lip: "#7a3028" },
  manlalala: { hi: "#f7d2ae", base: "#e4b48a", sh: "#bd8961", lip: "#ac4846" },
  tanod: { hi: "#e6bd94", base: "#c48f62", sh: "#916240", lip: "#8c3d32" },
};

/**
 * Stylised face: skin oval, ears, eyes, brows, nose, mouth + optional
 * beard, mustache, glasses, war paint, scar, wrinkles, earring, blush.
 */
function face(cx, cy, r, sk, opts = {}) {
  const {
    eye = "#1f1512",
    brow = "#2a1a12",
    lip = sk.lip || "#8a3a2e",
    look = 0,
    female = false,
    tilt = 0,
    beard = null,
    mustache = null,
    age = false,
    angry = false,
    warPaint = null,
    glasses = null,
    scar = false,
    earring = false,
    closed = false,
    blush = true,
    teeth = false,
  } = opts;
  const ew = r * 0.23, eh = r * 0.155;
  const eyeY = -r * 0.06;
  const exL = -r * 0.33 + look * r * 0.08;
  const exR = r * 0.33 + look * r * 0.08;
  const browY = eyeY - r * 0.28;
  const tiltL = angry ? r * 0.13 : 0;
  const eyeOne = (ex, inner) => {
    if (closed) {
      return `<path d="M${f(ex - ew)} ${f(eyeY)} Q${f(ex)} ${f(eyeY + eh * 1.1)} ${f(ex + ew)} ${f(eyeY)}" stroke="${eye}" stroke-width="${f(r * 0.085)}" fill="none" stroke-linecap="round"/>`;
    }
    return `<path d="M${f(ex - ew)} ${f(eyeY)} Q${f(ex)} ${f(eyeY - eh)} ${f(ex + ew)} ${f(eyeY)} Q${f(ex)} ${f(eyeY + eh * 0.9)} ${f(ex - ew)} ${f(eyeY)} Z" fill="#fffaf0"/>
    <circle cx="${f(ex + look * r * 0.1)}" cy="${f(eyeY + eh * 0.05)}" r="${f(eh * 0.82)}" fill="${eye}"/>
    <circle cx="${f(ex + look * r * 0.1 - eh * 0.28)}" cy="${f(eyeY - eh * 0.25)}" r="${f(eh * 0.26)}" fill="#ffffff"/>
    <path d="M${f(ex - ew)} ${f(eyeY - eh * 0.05)} Q${f(ex)} ${f(eyeY - eh * 1.15)} ${f(ex + ew)} ${f(eyeY - eh * 0.05)}" stroke="${eye}" stroke-width="${f(r * 0.09)}" fill="none" stroke-linecap="round"/>`;
  };
  const browOne = (ex, innerSign) => {
    const innerX = ex + innerSign * ew * 1.05;
    const outerX = ex - innerSign * ew * 1.05;
    const innerY = browY + (angry ? r * 0.12 : 0);
    const outerY = browY - (angry ? r * 0.02 : r * 0.04);
    return `<path d="M${f(outerX)} ${f(outerY)} Q${f(ex)} ${f(browY - r * 0.11)} ${f(innerX)} ${f(innerY)}" stroke="${brow}" stroke-width="${f(female ? r * 0.085 : r * 0.12)}" fill="none" stroke-linecap="round"/>`;
  };
  let out = `<g transform="translate(${cx} ${cy}) rotate(${tilt})">`;
  out += `<ellipse cx="${f(-r * 0.84)}" cy="${f(r * 0.08)}" rx="${f(r * 0.17)}" ry="${f(r * 0.23)}" fill="${sk.base}" stroke="${sk.sh}" stroke-width="3"/>`;
  out += `<ellipse cx="${f(r * 0.84)}" cy="${f(r * 0.08)}" rx="${f(r * 0.17)}" ry="${f(r * 0.23)}" fill="${sk.base}" stroke="${sk.sh}" stroke-width="3"/>`;
  out += `<path d="M${f(-r * 0.84)} 0 C${f(-r * 0.86)} ${f(-r * 0.7)} ${f(-r * 0.4)} ${f(-r * 1.04)} 0 ${f(-r * 1.04)} C${f(r * 0.4)} ${f(-r * 1.04)} ${f(r * 0.86)} ${f(-r * 0.7)} ${f(r * 0.84)} 0 C${f(r * 0.86)} ${f(r * 0.66)} ${f(r * 0.44)} ${f(r * 1.02)} 0 ${f(r * 1.02)} C${f(-r * 0.44)} ${f(r * 1.02)} ${f(-r * 0.86)} ${f(r * 0.66)} ${f(-r * 0.84)} 0 Z" fill="${sk.base}" stroke="${sk.sh}" stroke-width="3.5"/>`;
  out += `<path d="M${f(-r * 0.72)} ${f(r * 0.26)} Q0 ${f(r * 1.04)} ${f(r * 0.72)} ${f(r * 0.26)} Q0 ${f(r * 0.8)} ${f(-r * 0.72)} ${f(r * 0.26)} Z" fill="${sk.sh}" opacity="0.28"/>`;
  if (blush) {
    out += `<ellipse cx="${f(-r * 0.52)}" cy="${f(r * 0.24)}" rx="${f(r * 0.16)}" ry="${f(r * 0.09)}" fill="#e0625a" opacity="0.22"/>`;
    out += `<ellipse cx="${f(r * 0.52)}" cy="${f(r * 0.24)}" rx="${f(r * 0.16)}" ry="${f(r * 0.09)}" fill="#e0625a" opacity="0.22"/>`;
  }
  // eyes + brows
  out += eyeOne(exL, 1) + eyeOne(exR, -1);
  out += browOne(exL, 1) + browOne(exR, -1);
  // nose
  out += `<path d="M${f(look * r * 0.05)} ${f(r * 0.06)} q${f(-r * 0.08)} ${f(r * 0.14)} ${f(r * 0.05)} ${f(r * 0.16)}" stroke="${sk.sh}" stroke-width="${f(r * 0.075)}" fill="none" stroke-linecap="round"/>`;
  // war paint / scar / age lines
  if (warPaint) {
    out += `<path d="M${f(-r * 0.68)} ${f(r * 0.2)} L${f(-r * 0.38)} ${f(r * 0.3)} M${f(r * 0.68)} ${f(r * 0.2)} L${f(r * 0.38)} ${f(r * 0.3)}" stroke="${warPaint}" stroke-width="${f(r * 0.11)}" stroke-linecap="round"/>`;
  }
  if (scar) {
    out += `<path d="M${f(r * 0.56)} ${f(-r * 0.52)} l${f(-r * 0.1)} ${f(r * 0.38)} M${f(r * 0.44)} ${f(-r * 0.4)} l${f(r * 0.2)} ${f(r * 0.06)} M${f(r * 0.4)} ${f(-r * 0.24)} l${f(r * 0.2)} ${f(r * 0.06)}" stroke="${sk.sh}" stroke-width="${f(r * 0.055)}" stroke-linecap="round"/>`;
  }
  if (age) {
    out += `<path d="M${f(-r * 0.4)} ${f(r * 0.3)} q${f(-r * 0.08)} ${f(r * 0.1)} ${f(-r * 0.04)} ${f(r * 0.2)} M${f(r * 0.4)} ${f(r * 0.3)} q${f(r * 0.08)} ${f(r * 0.1)} ${f(r * 0.04)} ${f(r * 0.2)} M${f(-r * 0.62)} ${f(-r * 0.2)} l${f(-r * 0.12)} ${f(r * 0.02)} M${f(-r * 0.62)} ${f(-r * 0.14)} l${f(-r * 0.12)} ${f(r * 0.08)}" stroke="${sk.sh}" stroke-width="${f(r * 0.05)}" stroke-linecap="round" fill="none" opacity="0.65"/>`;
  }
  // beard / mustache
  if (beard) {
    out += `<path d="M${f(-r * 0.76)} ${f(r * 0.18)} C${f(-r * 0.84)} ${f(r * 0.86)} ${f(-r * 0.34)} ${f(r * 1.08)} 0 ${f(r * 1.1)} C${f(r * 0.34)} ${f(r * 1.08)} ${f(r * 0.84)} ${f(r * 0.86)} ${f(r * 0.76)} ${f(r * 0.18)} C${f(r * 0.6)} ${f(r * 0.58)} ${f(r * 0.3)} ${f(r * 0.64)} 0 ${f(r * 0.64)} C${f(-r * 0.3)} ${f(r * 0.64)} ${f(-r * 0.6)} ${f(r * 0.58)} ${f(-r * 0.76)} ${f(r * 0.18)} Z" fill="${beard}" stroke="rgba(0,0,0,0.3)" stroke-width="3"/>`;
  }
  if (mustache) {
    out += `<path d="M${f(-r * 0.32)} ${f(r * 0.32)} C${f(-r * 0.18)} ${f(r * 0.2)} ${f(-r * 0.06)} ${f(r * 0.26)} 0 ${f(r * 0.3)} C${f(r * 0.06)} ${f(r * 0.26)} ${f(r * 0.18)} ${f(r * 0.2)} ${f(r * 0.32)} ${f(r * 0.32)} C${f(r * 0.2)} ${f(r * 0.42)} ${f(r * 0.06)} ${f(r * 0.38)} 0 ${f(r * 0.36)} C${f(-r * 0.06)} ${f(r * 0.38)} ${f(-r * 0.2)} ${f(r * 0.42)} ${f(-r * 0.32)} ${f(r * 0.32)} Z" fill="${mustache}"/>`;
  }
  // mouth
  if (teeth) {
    out += `<path d="M${f(-r * 0.26)} ${f(r * 0.36)} Q0 ${f(r * 0.52)} ${f(r * 0.26)} ${f(r * 0.36)} Q0 ${f(r * 0.66)} ${f(-r * 0.26)} ${f(r * 0.36)} Z" fill="#3a1410"/>`;
    out += `<path d="M${f(-r * 0.2)} ${f(r * 0.42)} Q0 ${f(r * 0.52)} ${f(r * 0.2)} ${f(r * 0.42)} Q0 ${f(r * 0.56)} ${f(-r * 0.2)} ${f(r * 0.42)} Z" fill="#fffbe8"/>`;
    out += `<path d="M${f(-r * 0.26)} ${f(r * 0.36)} Q0 ${f(r * 0.5)} ${f(r * 0.26)} ${f(r * 0.36)}" stroke="${lip}" stroke-width="${f(r * 0.075)}" fill="none" stroke-linecap="round"/>`;
  } else {
    out += `<path d="M${f(-r * (female ? 0.25 : 0.22))} ${f(r * 0.38)} Q0 ${f(r * 0.52)} ${f(r * (female ? 0.25 : 0.22))} ${f(r * 0.38)}" stroke="${lip}" stroke-width="${f(r * 0.085)}" fill="none" stroke-linecap="round"/>`;
    if (female) {
      out += `<path d="M${f(-r * 0.16)} ${f(r * 0.43)} Q0 ${f(r * 0.58)} ${f(r * 0.16)} ${f(r * 0.43)} Q0 ${f(r * 0.5)} ${f(-r * 0.16)} ${f(r * 0.43)} Z" fill="${lip}" opacity="0.8"/>`;
    }
  }
  if (glasses) {
    out += `<g fill="rgba(255,255,255,0.1)" stroke="${glasses}" stroke-width="${f(r * 0.07)}"><circle cx="${f(exL)}" cy="${f(eyeY)}" r="${f(ew * 1.35)}"/><circle cx="${f(exR)}" cy="${f(eyeY)}" r="${f(ew * 1.35)}"/><path d="M${f(exL + ew * 1.35)} ${f(eyeY)} Q0 ${f(eyeY - r * 0.07)} ${f(exR - ew * 1.35)} ${f(eyeY)}" fill="none"/></g>`;
  }
  if (earring) {
    out += `<circle cx="${f(-r * 0.94)}" cy="${f(r * 0.3)}" r="${f(r * 0.1)}" fill="none" stroke="#ffd166" stroke-width="${f(r * 0.065)}"/>`;
  }
  out += `</g>`;
  return out;
}


/* ================================================================== */
/*  SCENES (19) â€” each one is a complete, distinct composition         */
/* ================================================================== */
const SCENES = {
  bantay: ({ P, S, A, sk }) => `
<rect width="400" height="400" fill="url(#bg)"/>
<circle cx="128" cy="130" r="116" fill="${A}" opacity="0.22"/>
<circle cx="128" cy="130" r="80" fill="${A}" opacity="0.24"/>
<circle cx="128" cy="130" r="48" fill="#ffe6a3" opacity="0.7"/>
<path d="M0 286 C70 246 148 260 214 286 C286 314 340 300 400 270 L400 400 L0 400 Z" fill="#e0c69a" opacity="0.34"/>
<path d="M0 320 C82 292 158 306 224 330 C292 354 350 344 400 322 L400 400 L0 400 Z" fill="#c9a35b" opacity="0.4"/>
<g fill="#0b1a26" opacity="0.85">
  <rect x="48" y="176" width="44" height="112" rx="3"/>
  <path d="M42 178 L70 142 L98 178 Z"/>
  <rect x="60" y="206" width="20" height="24" rx="10" fill="#ffd166"/>
  <path d="M56 144 L60 128 M70 140 L70 122 M84 144 L80 128" stroke="#0b1a26" stroke-width="5" stroke-linecap="round"/>
</g>
<path d="M30 168 q26 -14 52 0 M96 96 q16 -10 32 0 M300 92 q18 -12 36 0" stroke="#e8d5b0" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.6"/>
<path d="M36 226 q60 -22 118 2 M250 240 q60 -20 112 4" stroke="#fff3d6" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.35"/>
<!-- kampilan behind shoulder -->
<g transform="rotate(20 318 210)">
  <rect x="310" y="206" width="16" height="80" rx="7" fill="url(#wood)" stroke="#3a2210" stroke-width="3"/>
  <rect x="292" y="192" width="52" height="16" rx="6" fill="url(#gold)" stroke="#6a4414" stroke-width="3"/>
  <path d="M298 192 C284 140 292 84 318 50 C332 92 332 148 326 192 Z" fill="url(#steel)" stroke="${A}" stroke-width="4"/>
  <path d="M310 180 C304 138 308 98 320 70" stroke="#ffffff" stroke-width="4" opacity="0.55" fill="none" stroke-linecap="round"/>
</g>
<!-- torso armor -->
<path d="M96 400 C94 318 128 260 200 252 C272 260 306 318 304 400 Z" fill="url(#cloth)" stroke="#0b1626" stroke-width="6"/>
<path d="M200 262 V394 M148 286 C160 318 158 356 150 394 M252 286 C240 318 242 356 250 394" stroke="${A}" stroke-width="5" fill="none" opacity="0.75"/>
<path d="M168 270 C186 286 214 286 232 270" stroke="${A}" stroke-width="7" fill="none" stroke-linecap="round"/>
<circle cx="200" cy="318" r="20" fill="${A}" stroke="#6a4414" stroke-width="4"/>
<path d="M200 304 V332 M186 318 H214" stroke="#3a2410" stroke-width="5" stroke-linecap="round"/>
<ellipse cx="112" cy="290" rx="46" ry="38" fill="${shade(P, 0.08)}" stroke="${A}" stroke-width="6"/>
<ellipse cx="288" cy="290" rx="46" ry="38" fill="${shade(P, 0.08)}" stroke="${A}" stroke-width="6"/>
${[0, 1, 2].map((i) => `<circle cx="${88 + i * 18}" cy="${300 - i * 6}" r="5" fill="${A}"/><circle cx="${312 - i * 18}" cy="${300 - i * 6}" r="5" fill="${A}"/>`).join("")}
<!-- neck + head -->
<rect x="184" y="202" width="32" height="48" rx="14" fill="${sk.sh}"/>
${face(200, 166, 45, sk, { look: 0, angry: true, mustache: "#221812", scar: true, brow: "#221812", eye: "#24160f", teeth: false })}
<path d="M156 168 C150 132 168 110 200 108 C232 110 250 132 244 168 C238 140 222 128 200 128 C178 128 162 140 156 168 Z" fill="#1c1614"/>
<path d="M158 150 C148 160 146 180 150 196 M242 150 C252 160 254 180 250 196" stroke="#1c1614" stroke-width="10" stroke-linecap="round" fill="none"/>
<!-- salakot -->
<path d="M78 142 C132 134 168 106 200 58 C232 106 268 134 322 142 C264 168 136 168 78 142 Z" fill="url(#gold)" stroke="#fff0c0" stroke-width="5" stroke-linejoin="round"/>
<path d="M104 146 C150 162 250 162 296 146" stroke="#7a4f16" stroke-width="5" fill="none" opacity="0.65"/>
<path d="M200 62 L118 150 M200 62 L154 156 M200 62 L200 158 M200 62 L246 156 M200 62 L282 150" stroke="#7a4f16" stroke-width="3" opacity="0.4" fill="none"/>
<path d="M118 128 C160 120 232 120 282 128" stroke="${P}" stroke-width="8" fill="none" stroke-linecap="round"/>
<circle cx="200" cy="58" r="12" fill="${A}" stroke="#6a4414" stroke-width="4"/>
<!-- shield -->
<circle cx="112" cy="304" r="64" fill="#6a4a2a" stroke="${A}" stroke-width="8"/>
<circle cx="112" cy="304" r="47" fill="none" stroke="#ffe6a3" stroke-width="4" opacity="0.8"/>
<circle cx="112" cy="304" r="30" fill="${shade(P, 0.1)}" stroke="${A}" stroke-width="4"/>
${Array.from({ length: 8 })
  .map((_, i) => {
    const a = (i / 8) * Math.PI * 2;
    return `<line x1="${f(112 + Math.cos(a) * 12)}" y1="${f(304 + Math.sin(a) * 12)}" x2="${f(112 + Math.cos(a) * 26)}" y2="${f(304 + Math.sin(a) * 26)}" stroke="${A}" stroke-width="5" stroke-linecap="round"/>`;
  })
  .join("")}
<circle cx="112" cy="304" r="11" fill="${A}" stroke="#3a2410" stroke-width="3"/>
<!-- right arm + hilt grip -->
${arm(262, 300, 304, 262, 30, P)}
${hand(304, 260, 17, sk, 24)}
${s4(76, 92, 10, "#fff3c4", 0.9)}${s4(332, 74, 9, "#ffe6a3", 0.85)}${s4(342, 336, 8, "#ffe6a3", 0.8)}`,

  mangangaso: ({ P, S, A, sk }) => `
<rect width="400" height="400" fill="url(#bg)"/>
<circle cx="296" cy="96" r="84" fill="${A}" opacity="0.2"/>
<g fill="#0a1c14" opacity="0.75">
  <rect x="22" y="0" width="30" height="400"/>
  <rect x="74" y="0" width="16" height="360"/>
  <rect x="350" y="0" width="34" height="400"/>
  <path d="M0 0 H400 V70 C330 40 280 72 200 46 C130 24 72 54 0 76 Z"/>
</g>
<g fill="#eaffd0" opacity="0.07">
  <polygon points="150,0 190,0 120,400 60,400"/>
  <polygon points="230,0 252,0 196,400 160,400"/>
</g>
<path d="M0 300 C70 270 130 300 190 296 C260 292 320 268 400 300 L400 400 L0 400 Z" fill="#183a26"/>
<path d="M0 340 C80 320 140 350 220 336 C286 326 340 336 400 356 L400 400 L0 400 Z" fill="#0d2618"/>
${leaf(84, 386, -48, 76, 20, "#4f9a52", { stroke: "#1e4a1e" })}
${leaf(330, 390, 220, 78, 20, "#3f8a46", { stroke: "#1e4a1e" })}
${s4(110, 100, 9, "#d9ffb0", 0.8)}${s4(320, 220, 8, "#d9ffb0", 0.75)}
<!-- quiver + arrows behind left shoulder -->
<g transform="rotate(-24 122 246)">
  <rect x="104" y="204" width="36" height="104" rx="12" fill="url(#wood)" stroke="#ffe0a8" stroke-width="4"/>
  <path d="M104 226 H140" stroke="${A}" stroke-width="6"/>
  ${[-10, 2, 14].map((dx, i) => `<line x1="${122 + dx}" y1="208" x2="${122 + dx - 4}" y2="${120 - i * 8}" stroke="#e8d5b0" stroke-width="5" stroke-linecap="round"/><path d="M${122 + dx - 16} ${140 - i * 6} L${122 + dx - 4} ${126 - i * 8} L${122 + dx + 8} ${142 - i * 6} Z" fill="${i % 2 ? "#e0625a" : A}" stroke="#3a2210" stroke-width="2.5"/>`).join("")}
</g>
<!-- torso -->
<path d="M150 400 C142 332 164 276 218 268 C272 276 296 330 292 400 Z" fill="url(#cloth)" stroke="#1e2e12" stroke-width="6"/>
<path d="M160 292 C190 314 240 318 286 298" stroke="${S}" stroke-width="12" fill="none" stroke-linecap="round"/>
<path d="M212 276 L202 400" stroke="${A}" stroke-width="7" stroke-linecap="round"/>
<path d="M180 330 C200 348 220 356 244 356" stroke="#3a2210" stroke-width="4" fill="none" opacity="0.6"/>
<!-- neck + head -->
<rect x="196" y="206" width="32" height="48" rx="14" fill="${sk.sh}"/>
${face(214, 172, 43, sk, { look: 1, brow: "#2a1a12", eye: "#24160f", scar: false, teeth: false })}
<!-- cheek bandana mark -->
<path d="M214 186 q10 4 20 0" stroke="${sk.sh}" stroke-width="3" fill="none" opacity="0.5"/>
<!-- hair under bandana -->
<path d="M168 160 C160 190 164 214 178 226 C176 200 182 184 196 172 Z" fill="#1e1712"/>
<path d="M248 146 C262 160 266 184 258 204 C252 184 244 172 234 166 Z" fill="#1e1712"/>
<!-- bandana with flying tails -->
<path d="M164 150 C184 128 240 122 262 142 C240 142 190 148 168 162 Z" fill="${A}" stroke="#8a6a1a" stroke-width="4"/>
<path d="M168 154 C136 138 108 150 82 130 C96 160 132 166 166 168 Z" fill="${A}" stroke="#8a6a1a" stroke-width="4"/>
<path d="M168 164 C142 176 122 198 100 200 C116 174 140 160 164 156 Z" fill="${shade(A, -0.12)}" stroke="#8a6a1a" stroke-width="4"/>
<circle cx="168" cy="154" r="9" fill="${shade(A, -0.15)}" stroke="#8a6a1a" stroke-width="3"/>
${[188, 204, 220, 236].map((x) => `<path d="M${x} 141 l6 8 M${x + 8} 140 l6 8" stroke="#3a2a10" stroke-width="3" opacity="0.5"/>`).join("")}
<!-- bow (big arc right) -->
<path d="M322 62 C394 146 394 292 316 364" stroke="url(#wood)" stroke-width="15" fill="none" stroke-linecap="round"/>
<path d="M322 62 C394 146 394 292 316 364" stroke="#ffe0a8" stroke-width="4" fill="none" opacity="0.45" stroke-linecap="round"/>
<line x1="322" y1="62" x2="316" y2="364" stroke="#fff3d6" stroke-width="3.5" opacity="0.85"/>
<!-- arrow drawn -->
<line x1="176" y1="214" x2="364" y2="214" stroke="#e8d5b0" stroke-width="7" stroke-linecap="round"/>
<polygon points="372,214 336,198 346,214 336,230" fill="url(#steel)" stroke="#ffffff" stroke-width="3" stroke-linejoin="round"/>
<path d="M178 214 L206 196 L198 214 L206 232 Z" fill="${A}" stroke="#3a2a10" stroke-width="3"/>
<!-- arms: left holds bow grip, right draws string -->
${arm(246, 308, 322, 226, 26, P)}
${hand(322, 224, 16, sk, 18)}
${arm(184, 314, 222, 222, 26, shade(P, -0.08))}
${hand(222, 218, 16, sk, -20)}
${s4(90, 270, 8, "#d9ffb0", 0.8)}${s4(300, 130, 10, "#d9ffb0", 0.85)}`,

  mangingisda: ({ P, S, A, sk }) => `
<rect width="400" height="400" fill="url(#bg)"/>
<circle cx="290" cy="104" r="54" fill="${A}" opacity="0.85"/>
<circle cx="290" cy="104" r="86" fill="${A}" opacity="0.2"/>
<path d="M30 110 q20 -14 40 0 q20 14 40 0 M84 76 q14 -10 28 0 q14 10 28 0 M320 170 q16 -10 32 0" stroke="#fff3d6" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.7"/>
<g fill="#062a3a" opacity="0.5">
  <path d="M60 218 C78 202 106 202 122 218 C104 212 80 212 60 218 Z"/>
  <path d="M300 216 C316 200 344 200 360 216 C342 210 320 210 300 216 Z"/>
</g>
<path d="M0 276 C46 252 92 276 138 276 C184 276 212 252 258 258 C304 264 340 286 400 264 L400 400 L0 400 Z" fill="#1b6a8a" opacity="0.9"/>
<path d="M0 304 C52 282 98 308 148 306 C200 304 236 280 284 290 C330 300 364 316 400 300 L400 400 L0 400 Z" fill="#0e4a66"/>
<path d="M0 344 C58 324 112 348 170 344 C230 340 274 322 326 334 C356 340 380 348 400 342 L400 400 L0 400 Z" fill="#082f46"/>
<path d="M40 296 q22 -14 44 0 M270 314 q24 -14 48 0 M112 336 q20 -12 40 0" stroke="#bfeaff" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.65"/>
<!-- torso: sleeveless fisher vest -->
<path d="M122 400 C116 328 146 268 198 260 C252 268 282 326 276 400 Z" fill="url(#cloth)" stroke="#0b2a3a" stroke-width="6"/>
<path d="M198 260 C186 292 186 322 198 352 C212 322 212 292 198 260 Z" fill="${sk.base}" stroke="${sk.sh}" stroke-width="4"/>
<path d="M150 288 C164 306 170 340 168 400 M246 288 C232 306 226 340 228 400" stroke="${A}" stroke-width="6" fill="none" opacity="0.75"/>
<!-- net over right shoulder -->
<g stroke="#e8d5b0" stroke-width="3.5" opacity="0.8" fill="none">
  <path d="M196 262 C252 270 288 316 284 386"/>
  <path d="M216 264 C262 280 286 326 280 372"/>
  <path d="M224 300 L272 294 M232 326 L278 322 M236 352 L280 350 M236 378 L278 378"/>
  <path d="M246 276 L238 392 M264 292 L256 392 M276 318 L270 390"/>
</g>
<!-- neck + head -->
<rect x="182" y="206" width="32" height="46" rx="14" fill="${sk.sh}"/>
${face(197, 172, 43, sk, { closed: false, look: 0, brow: "#2a1a12", eye: "#24160f", teeth: true, blush: true })}
<!-- rosy cheeks + freckles -->
${[
  [166, 186],
  [174, 192],
  [228, 186],
  [220, 192],
]
  .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${sk.sh}" opacity="0.65"/>`)
  .join("")}
<path d="M160 190 C156 214 164 232 176 240 C170 218 172 202 180 186 Z" fill="#1e1712"/>
<path d="M236 186 C246 200 248 222 240 238 C238 216 232 200 224 188 Z" fill="#1e1712"/>
<!-- conical straw hat -->
<path d="M82 142 C134 132 168 106 197 66 C226 106 260 132 312 142 C254 166 140 166 82 142 Z" fill="#e6c98a" stroke="#fff3d6" stroke-width="5" stroke-linejoin="round"/>
<path d="M197 70 L112 146 M197 70 L152 156 M197 70 L197 160 M197 70 L242 156 M197 70 L282 146" stroke="#a17a3a" stroke-width="3" opacity="0.5"/>
<path d="M104 146 C150 160 244 160 290 146" stroke="${P}" stroke-width="8" fill="none" stroke-linecap="round"/>
<path d="M122 132 C160 122 234 122 272 132" stroke="${A}" stroke-width="4" fill="none" opacity="0.8"/>
<circle cx="197" cy="64" r="9" fill="${P}" stroke="#fff3d6" stroke-width="3"/>
<!-- fishing spear diagonal -->
<g>
  <line x1="86" y1="396" x2="322" y2="82" stroke="url(#wood)" stroke-width="10" stroke-linecap="round"/>
  <line x1="86" y1="396" x2="322" y2="82" stroke="#ffe0a8" stroke-width="3" opacity="0.5" stroke-linecap="round"/>
  <path d="M322 82 L330 44 L346 62 L358 40 L352 92 L334 94 Z" fill="url(#steel)" stroke="${A}" stroke-width="4" stroke-linejoin="round"/>
  <path d="M306 104 C322 98 334 96 346 98" stroke="#7fc77a" stroke-width="7" fill="none" stroke-linecap="round"/>
  ${leaf(300, 112, 140, 42, 12, "#5fb35a", { stroke: "#d9ffb0" })}
</g>
${arm(238, 306, 260, 232, 24, P)}
${hand(260, 228, 16, sk, 30)}
<!-- fish hanging from left hand -->
${arm(160, 306, 118, 266, 24, shade(P, -0.1))}
${hand(116, 262, 15, sk, -30)}
<path d="M104 260 C116 248 132 254 134 268 C132 282 116 288 104 276 L88 284 L92 266 Z" fill="#bfeaff" stroke="#2a7a9a" stroke-width="4" stroke-linejoin="round"/>
<circle cx="116" cy="264" r="4" fill="#0b2a3a"/>
<path d="M116 254 q8 8 0 20 M106 258 q8 10 0 18" stroke="#2a7a9a" stroke-width="2.5" fill="none" opacity="0.7"/>
<!-- splashes -->
<path d="M56 332 q18 -26 36 0 M70 332 q10 -14 20 0" stroke="#bfeaff" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.85"/>
${s4(70, 98, 10, "#ffe6a3", 0.9)}${s4(334, 260, 9, "#bfeaff", 0.85)}${s4(92, 190, 7, "#ffffff", 0.8)}`,

  mandirigma: ({ P, S, A, sk }) => `
<rect width="400" height="400" fill="url(#bg)"/>
<circle cx="196" cy="170" r="132" fill="${A}" opacity="0.14"/>
<circle cx="196" cy="170" r="104" fill="none" stroke="${A}" stroke-width="5" opacity="0.45"/>
${Array.from({ length: 18 })
  .map((_, i) => {
    const a = (i / 18) * Math.PI * 2;
    const r1 = 106, r2 = i % 2 === 0 ? 156 : 134;
    return `<line x1="${f(196 + Math.cos(a) * r1)}" y1="${f(170 + Math.sin(a) * r1)}" x2="${f(196 + Math.cos(a) * r2)}" y2="${f(170 + Math.sin(a) * r2)}" stroke="${A}" stroke-width="6" stroke-linecap="round" opacity="0.55"/>`;
  })
  .join("")}
<path d="M0 300 C60 288 96 312 150 306 C210 300 258 322 320 306 C352 298 380 302 400 312 L400 400 L0 400 Z" fill="#1c0d0c"/>
<path d="M0 330 C70 320 120 342 196 336 C270 330 330 348 400 338 L400 400 L0 400 Z" fill="#120807"/>
<path d="M20 324 C60 310 100 330 140 324 M260 322 C300 310 340 330 380 324" stroke="${A}" stroke-width="5" fill="none" opacity="0.35" stroke-linecap="round"/>
<!-- raised blade arm -->
${arm(258, 300, 318, 146, 32, shade(P, 0.06))}
<g transform="rotate(12 322 110)">
  <rect x="310" y="112" width="22" height="92" rx="10" fill="url(#wood)" stroke="#3a1a12" stroke-width="4"/>
  <rect x="288" y="100" width="66" height="20" rx="8" fill="url(#gold)" stroke="#6a3414" stroke-width="3.5"/>
  <circle cx="321" cy="110" r="11" fill="#e0625a" stroke="#ffd166" stroke-width="3"/>
  <path d="M300 100 C282 54 292 18 320 2 C338 34 344 68 342 100 Z" fill="url(#steel)" stroke="${A}" stroke-width="5" stroke-linejoin="round"/>
  <path d="M316 90 C308 58 312 34 322 14" stroke="#ffffff" stroke-width="4" fill="none" opacity="0.6" stroke-linecap="round"/>
</g>
${hand(320, 144, 18, sk, 20)}
<!-- torso armor -->
<path d="M92 400 C92 322 132 268 198 260 C266 268 306 322 306 400 Z" fill="url(#cloth)" stroke="#1a0a0a" stroke-width="6"/>
<path d="M126 300 L196 282 L264 300 L252 344 L196 322 L138 344 Z" fill="${S}" stroke="${A}" stroke-width="5" stroke-linejoin="round"/>
<path d="M196 322 V400 M160 352 L196 334 L232 352" stroke="${A}" stroke-width="5" fill="none"/>
<ellipse cx="114" cy="292" rx="44" ry="36" fill="${S}" stroke="${A}" stroke-width="6"/>
<ellipse cx="284" cy="292" rx="44" ry="36" fill="${S}" stroke="${A}" stroke-width="6"/>
<path d="M82 276 L66 252 L98 264 Z M310 276 L326 252 L294 264 Z" fill="${A}" stroke="#3a1408" stroke-width="3.5"/>
<!-- teeth necklace -->
<path d="M164 272 C180 292 216 292 232 272" stroke="${A}" stroke-width="5" fill="none"/>
${[172, 184, 196, 208, 220].map((x, i) => `<path d="M${x} ${280 + (i === 1 || i === 3 ? -3 : 0)} l5 14 l5 -14 Z" fill="#fff6e0" stroke="#8a6a4a" stroke-width="2"/>`).join("")}
<!-- neck + head -->
<rect x="182" y="208" width="32" height="48" rx="14" fill="${sk.sh}"/>
${face(196, 174, 44, sk, { look: 0, angry: true, teeth: true, warPaint: "#e2332e", brow: "#1c1210", eye: "#1c100c", scar: false, blush: false })}
<!-- hair + topknot -->
<path d="M152 176 C148 140 168 118 196 116 C228 116 246 142 242 178 C232 152 216 140 194 140 C174 140 160 154 152 176 Z" fill="#181214"/>
<circle cx="198" cy="98" r="26" fill="#181214" stroke="#0c0808" stroke-width="4"/>
<path d="M176 104 C190 92 208 92 222 104" stroke="${A}" stroke-width="7" fill="none" stroke-linecap="round"/>
<path d="M198 76 C186 54 198 34 214 28 M206 78 C220 58 238 52 252 58" stroke="${A}" stroke-width="6" fill="none" stroke-linecap="round"/>
<!-- headband with tusks -->
<path d="M152 154 C176 138 224 136 246 152" stroke="${A}" stroke-width="9" fill="none" stroke-linecap="round"/>
<path d="M154 158 L130 140 L146 170 Z M244 156 L268 136 L254 168 Z" fill="#fff6e0" stroke="#8a6a4a" stroke-width="3.5" stroke-linejoin="round"/>
<!-- left arm on belt with dagger -->
${arm(146, 312, 122, 388, 28, P)}
${hand(122, 386, 17, sk, -10)}
<path d="M70 356 C86 344 106 344 120 356 L112 372 C98 364 84 364 74 372 Z" fill="url(#gold)" stroke="#3a1c08" stroke-width="3.5"/>
${s4(72, 104, 11, "#ffe6a3", 0.9)}${s4(334, 244, 9, "#ffb347", 0.85)}${s4(88, 252, 8, "#ffe6a3", 0.8)}`,

  magsasaka: ({ P, S, A, sk }) => `
<rect width="400" height="400" fill="url(#bg)"/>
<circle cx="296" cy="96" r="58" fill="#fff3d6" opacity="0.55"/>
<path d="M0 96 C48 62 96 58 144 84 C188 106 232 70 280 84 C324 96 364 86 400 70 L400 400 L0 400 Z" fill="#274a5a" opacity="0.55"/>
<path d="M0 170 C66 142 130 164 196 168 C260 172 322 140 400 160 L400 400 L0 400 Z" fill="#2f6f5a"/>
<path d="M0 214 C72 188 136 214 202 216 C268 218 324 192 400 212 L400 400 L0 400 Z" fill="#3f8a62" stroke="#bfe9c0" stroke-width="4"/>
<path d="M0 262 C66 238 138 264 204 264 C268 264 330 240 400 262 L400 400 L0 400 Z" fill="#57a86a" stroke="#d9ffd0" stroke-width="4"/>
<path d="M0 312 C72 290 140 314 206 312 C270 310 332 292 400 312 L400 400 L0 400 Z" fill="#7fc47a" stroke="#eaffd0" stroke-width="4"/>
${Array.from({ length: 14 })
  .map((_, i) => `<path d="M${16 + i * 28} ${236 - (i % 3) * 8} q10 -18 20 0" stroke="#d9ffd0" stroke-width="3" fill="none" opacity="0.5"/>`)
  .join("")}
<!-- basket + rice stalks on back (behind left shoulder) -->
<g transform="rotate(-16 104 256)">
  <path d="M68 226 H148 L138 316 C134 330 82 330 78 316 Z" fill="#c9a35b" stroke="#ffe6c0" stroke-width="5" stroke-linejoin="round"/>
  <path d="M72 250 H144 M76 274 H140 M78 298 H136 M100 230 L96 322 M118 230 L116 322" stroke="#7a4f1e" stroke-width="3" opacity="0.6" fill="none"/>
</g>
${[
  [86, 196, -18],
  [104, 178, -8],
  [122, 190, 8],
  [74, 160, -26],
]
  .map(
    ([x, y, r]) => `
  <path d="M${x + 22} 236 C${x + 10} 210 ${x + 6} 188 ${x} ${y}" stroke="#c9d96a" stroke-width="5" fill="none" stroke-linecap="round"/>
  ${[0, 1, 2, 3].map((k) => grain(x + Math.sin((r * Math.PI) / 180) * -k * 10, y + k * 15, r, "#ffd166")).join("")}`,
  )
  .join("")}
<!-- torso blouse -->
<path d="M132 400 C126 330 148 274 200 266 C252 274 276 330 270 400 Z" fill="url(#cloth2)" stroke="#1e2e1a" stroke-width="6"/>
<path d="M168 282 C184 300 214 300 232 282" stroke="${A}" stroke-width="6" fill="none"/>
<path d="M148 344 H254 M142 368 H260 M138 392 H264" stroke="${P}" stroke-width="7" opacity="0.8"/>
<path d="M154 318 L246 318" stroke="${A}" stroke-width="5" stroke-dasharray="8 8" opacity="0.85"/>
<!-- necklace -->
<path d="M176 270 C186 292 214 292 224 270" stroke="#ffd166" stroke-width="4" fill="none"/>
${[184, 196, 208, 216].map((x, i) => `<circle cx="${x}" cy="${284 + (i === 1 || i === 2 ? 5 : 0)}" r="4.5" fill="${i % 2 ? "#8bead8" : "#e0625a"}" stroke="#3a2210" stroke-width="2"/>`).join("")}
<!-- staff with rice bundle -->
<line x1="300" y1="388" x2="296" y2="120" stroke="#b98a4a" stroke-width="11" stroke-linecap="round"/>
<line x1="300" y1="388" x2="296" y2="120" stroke="#ffe0a8" stroke-width="3" opacity="0.5" stroke-linecap="round"/>
<path d="M296 120 C274 96 254 88 232 92 M296 120 C292 92 282 74 264 62 M296 120 C306 92 320 78 338 74" stroke="#c9d96a" stroke-width="6" fill="none" stroke-linecap="round"/>
${[
  [232, 92, -50],
  [246, 80, -30],
  [264, 62, -20],
  [282, 56, 0],
  [302, 68, 20],
  [322, 74, 40],
  [338, 74, 56],
  [240, 110, -70],
  [334, 98, 70],
]
  .map(([x, y, r]) => grain(x, y, r, "#ffd166"))
  .join("")}
<path d="M282 124 C294 132 308 132 318 124" stroke="${A}" stroke-width="8" fill="none" stroke-linecap="round"/>
<!-- neck + head -->
<rect x="184" y="208" width="32" height="46" rx="14" fill="${sk.sh}"/>
${face(200, 174, 43, sk, { look: -1, female: true, brow: "#241812", eye: "#2a1a12", earring: true, blush: true })}
<!-- hair + bun -->
<path d="M156 178 C150 144 168 122 200 120 C232 122 250 144 244 178 C238 154 222 142 200 142 C178 142 162 154 156 178 Z" fill="#1e1618"/>
<circle cx="226" cy="112" r="26" fill="#1e1618" stroke="#0e0a0c" stroke-width="4"/>
<path d="M210 108 C222 98 238 102 246 114" stroke="${A}" stroke-width="7" fill="none" stroke-linecap="round"/>
<path d="M244 132 C260 152 258 186 246 208 C248 182 240 164 230 152 Z" fill="#1e1618"/>
<!-- right hand on staff -->
${arm(252, 306, 290, 246, 28, S)}
${hand(292, 242, 17, sk, 10)}
<!-- left hand on hip -->
${arm(148, 308, 124, 360, 28, shade(S, -0.08))}
${hand(122, 364, 17, sk, -30)}
${s4(78, 96, 10, "#fff3d6", 0.9)}${s4(334, 306, 9, "#eaffd0", 0.85)}${s4(96, 132, 7, "#fff3d6", 0.8)}`,


  panday: ({ P, S, A, sk }) => `
<rect width="400" height="400" fill="url(#bg)"/>
<!-- furnace mouth -->
<path d="M74 400 V232 C74 130 132 66 200 66 C268 66 326 130 326 232 V400 Z" fill="#1a0c08" stroke="#3a1c12" stroke-width="10"/>
<path d="M96 400 V236 C96 148 144 90 200 90 C256 90 304 148 304 236 V400 Z" fill="#5a2410"/>
<circle cx="200" cy="278" r="96" fill="#ff9d3c" opacity="0.65"/>
<circle cx="200" cy="292" r="66" fill="#ffd166" opacity="0.85"/>
<path d="M118 400 C130 320 160 288 200 288 C240 288 270 320 282 400 Z" fill="#fff3b0" opacity="0.85"/>
${Array.from({ length: 22 })
  .map((_, i) => {
    const x = 50 + ((i * 67) % 310);
    const y = 70 + ((i * 113) % 300);
    const r = 2 + (i % 3);
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 2 ? "#ffd166" : "#ff9d3c"}" opacity="0.85"/>`;
  })
  .join("")}
<path d="M30 56 L74 70 M28 90 L66 96 M370 52 L330 68 M376 92 L338 98" stroke="#3a2a26" stroke-width="7" stroke-linecap="round"/>
<!-- anvil lower-left -->
<g fill="#1c1a1e" stroke="#6a7480" stroke-width="4" stroke-linejoin="round">
  <path d="M28 330 C52 324 82 324 106 330 L106 344 C90 348 80 354 78 362 L86 386 H48 L56 362 C52 354 42 348 28 344 Z"/>
</g>
<path d="M40 334 H94" stroke="#cfdbe8" stroke-width="4" opacity="0.55" stroke-linecap="round"/>
<path d="M56 318 h30 l-6 -12 h-18 Z" fill="#ff9d3c"/>
<!-- shoulders: dark sleeveless shirt + leather apron -->
<path d="M96 400 C94 330 124 274 200 266 C276 274 306 330 304 400 Z" fill="${S}" stroke="#100c0c" stroke-width="6"/>
<path d="M148 276 L200 340 L252 276 L262 400 H138 Z" fill="url(#cloth)" stroke="#2a0e08" stroke-width="5" stroke-linejoin="round"/>
<path d="M166 288 L200 330 L234 288" stroke="${A}" stroke-width="5" fill="none" stroke-linecap="round"/>
<circle cx="200" cy="344" r="13" fill="none" stroke="${A}" stroke-width="5"/>
<path d="M146 300 C132 320 130 340 132 356 M254 300 C268 320 270 340 268 356" stroke="${A}" stroke-width="5" fill="none" opacity="0.75"/>
<!-- neck + head -->
<rect x="180" y="208" width="40" height="50" rx="15" fill="${sk.sh}"/>
${face(200, 168, 46, sk, { look: 0, angry: true, beard: "#1e1512", mustache: "#1e1512", brow: "#1e1512", eye: "#1c100c", teeth: true, blush: false, scar: true })}
<!-- smith's cap with brass rim -->
<path d="M150 150 C150 108 174 88 200 88 C226 88 250 108 250 150 C232 134 168 134 150 150 Z" fill="#3a2a24" stroke="#120c0a" stroke-width="5"/>
<path d="M148 144 C176 128 224 128 252 144" stroke="${A}" stroke-width="9" fill="none" stroke-linecap="round"/>
<circle cx="200" cy="132" r="9" fill="${A}" stroke="#5a2a10" stroke-width="3.5"/>
<path d="M150 150 C140 162 138 180 144 196 L158 190 Z M250 150 C260 162 262 180 256 196 L242 190 Z" fill="#3a2a24" stroke="#120c0a" stroke-width="4"/>
<!-- axe over right shoulder, glowing hot edge -->
<g transform="rotate(20 320 240)">
  <line x1="320" y1="330" x2="330" y2="128" stroke="url(#wood)" stroke-width="15" stroke-linecap="round"/>
  <path d="M322 140 C280 118 268 74 288 42 C324 54 352 86 358 132 Z" fill="url(#steel)" stroke="${A}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M326 134 C300 116 292 88 298 64" stroke="#ff9d3c" stroke-width="6" fill="none" opacity="0.95" stroke-linecap="round"/>
  <circle cx="330" cy="140" r="9" fill="${A}"/>
</g>
${arm(258, 310, 314, 268, 36, sk.base, sk.sh)}
${hand(318, 262, 19, sk, 30)}
<!-- left arm with tongs + glowing blade billet -->
${arm(138, 310, 108, 282, 34, sk.base, sk.sh)}
<path d="M108 282 L64 244 M108 282 L60 266" stroke="#8a98a8" stroke-width="9" stroke-linecap="round"/>
<path d="M62 248 L44 236 L46 260 Z" fill="#ffd166" stroke="#c95a1a" stroke-width="3.5"/>
<circle cx="100" cy="248" r="30" fill="#ff9d3c" opacity="0.35"/>
${s4(76, 120, 11, "#ffd166", 0.95)}${s4(338, 200, 9, "#ffb347", 0.9)}${s4(310, 60, 8, "#ffe6a3", 0.9)}`,

  katalonan: ({ P, S, A, sk }) => `
<rect width="400" height="400" fill="url(#bg)"/>
<circle cx="200" cy="166" r="140" fill="${A}" opacity="0.18"/>
<circle cx="200" cy="166" r="112" fill="none" stroke="${A}" stroke-width="5" opacity="0.65"/>
${Array.from({ length: 20 })
  .map((_, i) => {
    const a = (i / 20) * Math.PI * 2;
    return `<line x1="${f(200 + Math.cos(a) * 116)}" y1="${f(166 + Math.sin(a) * 116)}" x2="${f(200 + Math.cos(a) * (i % 2 ? 140 : 154))}" y2="${f(166 + Math.sin(a) * (i % 2 ? 140 : 154))}" stroke="${A}" stroke-width="5" stroke-linecap="round" opacity="0.6"/>`;
  })
  .join("")}
<path d="M0 312 C60 272 108 294 162 302 C214 310 244 268 300 270 C340 272 372 292 400 282 L400 400 L0 400 Z" fill="#3a2a3a" opacity="0.6"/>
<path d="M0 340 C70 312 130 334 200 330 C270 326 332 308 400 334 L400 400 L0 400 Z" fill="#1c1626" opacity="0.9"/>
<!-- flowing robe body -->
<path d="M70 400 C74 344 112 306 156 286 L200 300 L244 286 C288 306 326 344 330 400 Z" fill="${S}" stroke="#5a3a1a" stroke-width="6"/>
<path d="M156 286 L200 340 L244 286" stroke="${A}" stroke-width="6" fill="none" stroke-linecap="round"/>
<path d="M120 352 C160 372 240 372 280 352 M100 384 C150 368 250 368 300 384" stroke="${P}" stroke-width="5" fill="none" opacity="0.7"/>
<!-- wide sleeves raised to hold lantern -->
<path d="M142 300 C100 302 74 340 82 400 L142 400 C132 362 136 332 158 312 Z" fill="${S}" stroke="#5a3a1a" stroke-width="5"/>
<path d="M258 300 C300 302 326 340 318 400 L258 400 C268 362 264 332 242 312 Z" fill="${S}" stroke="#5a3a1a" stroke-width="5"/>
<path d="M94 384 C112 378 130 384 142 398 M306 384 C288 378 270 384 258 398" stroke="${A}" stroke-width="5" fill="none" stroke-linecap="round"/>
<!-- hair back -->
<path d="M148 172 C132 216 128 252 142 280 C162 262 172 220 174 184 Z" fill="#1c1418"/>
<path d="M252 172 C268 216 272 252 258 280 C238 262 228 220 226 184 Z" fill="#1c1418"/>
<!-- neck + serene face -->
<rect x="184" y="206" width="32" height="48" rx="14" fill="${sk.sh}"/>
${face(200, 168, 44, sk, { closed: true, female: true, brow: "#2a1c16", lip: "#b54e46", tilt: -3, blush: true, earring: true })}
<!-- hair crown + bun + golden flower tiara -->
<path d="M154 170 C150 130 170 108 200 106 C230 108 250 130 246 170 C238 142 220 130 200 130 C180 130 162 142 154 170 Z" fill="#1c1418"/>
<circle cx="200" cy="98" r="27" fill="#1c1418" stroke="#0c080a" stroke-width="4"/>
<path d="M174 136 C186 122 214 122 226 136" stroke="${A}" stroke-width="7" fill="none" stroke-linecap="round"/>
<!-- flower crown -->
${[
  [158, 142, "#fff3d6", "#f2c14e"],
  [176, 124, "#ffd9e8", "#f2c14e"],
  [200, 112, "#fff3d6", "#f2c14e"],
  [224, 124, "#ffd9e8", "#f2c14e"],
  [242, 142, "#fff3d6", "#f2c14e"],
]
  .map(([x, y, p, c]) => {
    let s = "";
    for (let i = 0; i < 5; i++) {
      const a = (i / 5) * Math.PI * 2;
      s += `<ellipse cx="${f(x + Math.cos(a) * 7)}" cy="${f(y + Math.sin(a) * 7)}" rx="5.5" ry="4" fill="${p}" stroke="#c9a35b" stroke-width="1.5"/>`;
    }
    return `${s}<circle cx="${x}" cy="${y}" r="4" fill="${c}"/>`;
  })
  .join("")}
<path d="M200 82 V64 M192 54 h16 M196 62 h8" stroke="${A}" stroke-width="5" stroke-linecap="round"/>
<circle cx="200" cy="62" r="8" fill="${A}" stroke="#7a4a14" stroke-width="3"/>
<!-- arms + hands holding lantern -->
${arm(138, 320, 170, 296, 26, S)}
${arm(262, 320, 230, 296, 26, S)}
${hand(172, 294, 15, sk, 26)}
${hand(228, 294, 15, sk, -26)}
<!-- glowing lantern -->
<circle cx="200" cy="292" r="58" fill="${A}" opacity="0.35" filter="url(#glow)"/>
<path d="M200 240 C182 228 184 212 200 222 C216 212 218 228 200 240 Z" fill="none" stroke="${A}" stroke-width="6"/>
<rect x="176" y="250" width="48" height="12" rx="5" fill="url(#gold)" stroke="#6a4414" stroke-width="3"/>
<path d="M178 262 C168 282 170 308 178 326 H222 C230 308 232 282 222 262 Z" fill="#fff3c4" stroke="url(#gold)" stroke-width="6"/>
<path d="M188 320 C180 300 186 282 200 270 C214 282 220 300 212 320 Z" fill="${A}" stroke="#fff3d6" stroke-width="3"/>
<path d="M200 280 C192 294 194 308 200 318 C206 308 208 294 200 280 Z" fill="#fffbe8"/>
<rect x="172" y="324" width="56" height="12" rx="5" fill="url(#gold)" stroke="#6a4414" stroke-width="3"/>
<path d="M188 336 L184 352 M200 336 V356 M212 336 L216 352" stroke="${A}" stroke-width="4" stroke-linecap="round"/>
<path d="M186 234 C168 216 180 194 160 174 M216 232 C236 212 224 190 246 168" stroke="#fff3d6" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.65"/>
${s4(86, 122, 10, "#fff3c4", 0.9)}${s4(314, 116, 11, "#fff3c4", 0.9)}${s4(90, 294, 9, "#ffd166", 0.85)}${s4(312, 286, 8, "#ffd166", 0.85)}`,

  tagaawit: ({ P, S, A, sk }) => `
<rect width="400" height="400" fill="url(#bg)"/>
<circle cx="292" cy="102" r="72" fill="#fff3d6" opacity="0.85"/>
<circle cx="292" cy="102" r="96" fill="${A}" opacity="0.18"/>
${[26, 66, 338, 372].map((x, i) => `<rect x="${x}" y="0" width="${i % 2 ? 12 : 18}" height="400" fill="#0d2a26" opacity="0.8"/><path d="M${x - 4} ${90 + i * 40} h${i % 2 ? 20 : 26} M${x - 4} ${190 + i * 30} h${i % 2 ? 20 : 26} M${x - 4} ${290 + i * 20} h${i % 2 ? 20 : 26}" stroke="#2a5a52" stroke-width="5" stroke-linecap="round"/>`).join("")}
${leaf(52, 286, -30, 78, 20, "#2f7a62", { stroke: "#bfeee0" })}
${leaf(348, 300, 210, 78, 20, "#2f7a62", { stroke: "#bfeee0" })}
${leaf(64, 340, 12, 70, 18, "#256a56", { stroke: "#bfeee0" })}
<g fill="${A}" opacity="0.75">
  <path d="M76 108 h34 v8 h-26 v22 h20 v-14 h8 v34 h-8 v-12 h-28 Z"/>
  <path d="M112 66 h8 v22 l18 -10 v8 l-18 10 v26 h-8 Z"/>
  <path d="M326 198 h8 v24 h18 v8 h-18 v14 h26 v8 h-34 Z"/>
</g>
${s4(96, 190, 9, "#fff3c4", 0.85)}${s4(342, 224, 10, "#fff3c4", 0.85)}${s4(246, 56, 8, "#ffe6a3", 0.9)}
<!-- long hair back -->
<path d="M142 160 C112 204 102 264 116 322 C142 300 150 250 158 200 Z" fill="#17131a"/>
<path d="M252 160 C280 204 288 256 276 312 C252 292 242 244 236 196 Z" fill="#17131a"/>
<!-- torso: one-shoulder woven vest -->
<path d="M120 400 C116 332 144 278 198 268 C252 278 282 330 280 400 Z" fill="url(#cloth)" stroke="#0c2a26" stroke-width="6"/>
<path d="M198 268 C176 300 164 348 166 400 L246 400 C244 340 228 298 208 270 Z" fill="${sk.base}" stroke="${sk.sh}" stroke-width="5"/>
<path d="M132 306 C160 326 206 332 244 316" stroke="${A}" stroke-width="10" fill="none" stroke-linecap="round"/>
${Array.from({ length: 9 })
  .map((_, i) => {
    const x = 142 + i * 12;
    const y = 312 + Math.sin((i / 8) * Math.PI) * 12;
    return `<path d="M${x} ${y} v10" stroke="#0c2a26" stroke-width="4" stroke-linecap="round"/><circle cx="${x}" cy="${y + 16}" r="4.5" fill="${i % 2 ? "#ffd166" : "#e0625a"}" stroke="#0c2a26" stroke-width="1.5"/>`;
  })
  .join("")}
<!-- neck + head 3/4 right, singing -->
<rect x="186" y="206" width="32" height="48" rx="14" fill="${sk.sh}"/>
${face(196, 168, 43, sk, { look: 1, brow: "#231812", eye: "#231812", teeth: false, blush: true, tilt: 4, earring: true })}
<ellipse cx="205" cy="188" rx="10" ry="12" fill="#3a1410" stroke="#8a3a34" stroke-width="3.5"/>
<ellipse cx="205" cy="193" rx="5.5" ry="5" fill="#c9504a"/>
<!-- hair front + headband + feather -->
<path d="M152 172 C150 132 170 110 198 108 C228 110 246 132 244 168 C236 144 220 132 198 132 C176 132 160 146 152 172 Z" fill="#17131a"/>
<path d="M164 154 C186 138 222 136 244 150" stroke="${A}" stroke-width="9" fill="none" stroke-linecap="round"/>
<path d="M244 148 C272 128 300 122 332 132 C304 140 286 158 272 180 C262 164 254 154 244 148 Z" fill="${S}" stroke="#0c2a26" stroke-width="4"/>
<path d="M250 150 C276 140 300 136 322 136" stroke="#0c2a26" stroke-width="3" fill="none" opacity="0.6"/>
<!-- raised left hand + bamboo tablet with baybayin -->
<g transform="rotate(-10 168 318)">
  <rect x="104" y="284" width="132" height="68" rx="8" fill="#e0c080" stroke="#7a5a2a" stroke-width="5"/>
  <path d="M148 286 V350 M192 286 V350" stroke="#7a5a2a" stroke-width="4"/>
  ${[120, 134, 164, 178, 208, 222].map((x, i) => `<path d="M${x} ${300 + (i % 2) * 4} v16 m-5 -4 l5 -6 l5 6 M${x} ${324} v14 m-5 -8 q5 -8 10 0" stroke="#1c1410" stroke-width="3.5" fill="none" stroke-linecap="round"/>`).join("")}
</g>
${hand(112, 318, 16, sk, 20)}
${arm(140, 326, 104, 320, 26, shade(S, -0.05))}
<!-- right arm raised in song gesture -->
${arm(256, 320, 306, 258, 26, sk.base, sk.sh)}
${hand(310, 254, 16, sk, -24)}
${leaf(300, 244, -58, 50, 14, "#7fc77a", { stroke: "#d9ffb0" })}
<!-- floating musical notes -->
<g fill="${A}" stroke="${A}" stroke-width="4">
  <ellipse cx="292" cy="196" rx="9" ry="7" transform="rotate(-18 292 196)"/><path d="M300 194 V166 l18 6" fill="none"/>
  <ellipse cx="334" cy="140" rx="8" ry="6" transform="rotate(-18 334 140)"/><path d="M341 138 V114" fill="none"/>
  <ellipse cx="270" cy="128" rx="7" ry="5.5" transform="rotate(-18 270 128)"/><path d="M276 126 V106 l14 4" fill="none"/>
</g>
<path d="M240 176 C252 178 262 180 272 178" stroke="${A}" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.75"/>`,

  kikilat: ({ P, S, A, sk }) => `
<rect width="400" height="400" fill="url(#bg)"/>
<g fill="#181640">
  <circle cx="60" cy="70" r="62"/><circle cx="142" cy="46" r="56"/><circle cx="238" cy="58" r="66"/><circle cx="330" cy="72" r="58"/><circle cx="376" cy="118" r="46"/><circle cx="22" cy="132" r="42"/>
</g>
<g fill="#2a2868" opacity="0.8">
  <circle cx="100" cy="82" r="42"/><circle cx="196" cy="70" r="46"/><circle cx="290" cy="86" r="46"/>
</g>
<path d="M0 300 C70 276 128 292 196 292 C268 292 326 272 400 294 L400 400 L0 400 Z" fill="#0d0f2e"/>
<path d="M116 312 C140 262 172 216 200 168 C228 216 260 262 284 312 Z" fill="#1a1c48" stroke="${A}" stroke-width="4" stroke-linejoin="round"/>
<path d="M192 196 L200 168 L208 196 L200 210 Z" fill="${A}" opacity="0.8"/>
${Array.from({ length: 18 })
  .map((_, i) => {
    const x = 20 + ((i * 71) % 360);
    const y = 30 + ((i * 47) % 230);
    return `<line x1="${x}" y1="${y}" x2="${x - 16}" y2="${y + 38}" stroke="#8fe8ff" stroke-width="3" stroke-linecap="round" opacity="0.35"/>`;
  })
  .join("")}
${bolt("44,24 86,82 60,102 110,162", "#8fe8ff", 8)}
${bolt("62,14 94,58 76,74 116,120", "#ffffff", 3.5)}
${bolt("352,20 314,76 338,94 292,150", "#8fe8ff", 8)}
${bolt("336,10 306,52 322,68 286,108", "#ffffff", 3.5)}
<!-- flowing cape to the left -->
<path d="M138 286 C92 258 54 270 22 238 C46 296 24 324 48 368 C84 350 112 364 142 352 Z" fill="${S}" stroke="#6a5a10" stroke-width="5" stroke-linejoin="round"/>
<path d="M132 300 C94 286 62 292 42 274 M130 326 C96 320 74 332 56 350" stroke="#fff3b0" stroke-width="4" fill="none" opacity="0.6" stroke-linecap="round"/>
<!-- torso armor -->
<path d="M110 400 C110 330 142 276 200 268 C258 276 290 330 290 400 Z" fill="url(#cloth)" stroke="#0b0c26" stroke-width="6"/>
<path d="M144 296 L200 280 L256 296 L246 340 L200 320 L154 340 Z" fill="${shade(P, 0.12)}" stroke="${A}" stroke-width="5" stroke-linejoin="round"/>
<path d="M200 320 V400" stroke="${A}" stroke-width="5"/>
<ellipse cx="128" cy="298" rx="40" ry="34" fill="${shade(P, 0.1)}" stroke="${A}" stroke-width="6"/>
<ellipse cx="272" cy="298" rx="40" ry="34" fill="${shade(P, 0.1)}" stroke="${A}" stroke-width="6"/>
<path d="M96 282 L72 258 L104 272 Z M304 282 L328 258 L296 272 Z" fill="${A}" stroke="#3a3208" stroke-width="3.5"/>
<!-- neck + head -->
<rect x="184" y="208" width="32" height="48" rx="14" fill="${sk.sh}"/>
${face(200, 170, 44, sk, { look: 0, angry: true, eye: "#0d1a4a", brow: "#141024", teeth: false, blush: false })}
<circle cx="186" cy="168" r="5" fill="#8fe8ff"/><circle cx="218" cy="168" r="5" fill="#8fe8ff"/>
<circle cx="186" cy="168" r="10" fill="#8fe8ff" opacity="0.35"/><circle cx="218" cy="168" r="10" fill="#8fe8ff" opacity="0.35"/>
<!-- hair blown right -->
<path d="M156 176 C148 136 170 112 198 110 C230 110 250 132 246 162 C258 176 274 188 292 190 C270 200 250 200 232 190 C220 196 204 196 190 190 C176 194 164 190 156 176 Z" fill="#141236"/>
<!-- winged salakot with lightning horns -->
<path d="M120 142 C160 130 184 106 200 70 C216 106 240 130 280 142 C234 162 166 162 120 142 Z" fill="url(#steel)" stroke="${A}" stroke-width="6" stroke-linejoin="round"/>
<path d="M200 74 L142 148 M200 74 L200 160 M200 74 L258 148" stroke="${A}" stroke-width="4" opacity="0.65" fill="none"/>
<path d="M142 130 L104 96 L118 122 L88 104 L112 140 Z" fill="url(#steel)" stroke="#8fe8ff" stroke-width="4" stroke-linejoin="round"/>
<path d="M258 130 L296 96 L282 122 L312 104 L288 140 Z" fill="url(#steel)" stroke="#8fe8ff" stroke-width="4" stroke-linejoin="round"/>
<circle cx="200" cy="68" r="11" fill="#8fe8ff" stroke="#ffffff" stroke-width="4"/>
<!-- lightning spear diagonal -->
<line x1="104" y1="396" x2="322" y2="58" stroke="#b98a4a" stroke-width="11" stroke-linecap="round"/>
<line x1="104" y1="396" x2="322" y2="58" stroke="#ffe0a8" stroke-width="3" opacity="0.55" stroke-linecap="round"/>
<path d="M322 58 L342 14 L348 44 L364 28 L346 74 L334 76 Z" fill="url(#steel)" stroke="#8fe8ff" stroke-width="4" stroke-linejoin="round"/>
${bolt("300,116 326,98 312,84 338,62", "#8fe8ff", 6)}
${bolt("256,180 280,166 266,150 288,128", "#ffffff", 3.5)}
${bolt("120,342 138,318 124,304 142,284", "#8fe8ff", 5)}
<!-- right hand gripping spear -->
${arm(264, 312, 294, 234, 30, shade(P, 0.06))}
${hand(296, 226, 17, sk, 26)}
<!-- left palm with lightning orb -->
${arm(140, 314, 104, 284, 30, shade(P, 0.04))}
<circle cx="94" cy="270" r="26" fill="#8fe8ff" opacity="0.35" filter="url(#glow)"/>
${bolt("78,262 90,252 84,244 98,236 92,224 108,214", "#d9fbff", 5)}
${hand(98, 278, 17, sk, -34)}
${s4(72, 96, 11, "#d9fbff", 0.9)}${s4(334, 196, 9, "#8fe8ff", 0.85)}${s4(350, 324, 8, "#d9fbff", 0.8)}`,

  manunulat: ({ P, S, A, sk }) => `
<rect width="400" height="400" fill="url(#bg)"/>
<!-- moon halo + arch -->
<circle cx="200" cy="156" r="128" fill="${S}" opacity="0.14"/>
<circle cx="200" cy="156" r="104" fill="none" stroke="${S}" stroke-width="5" opacity="0.55"/>
<path d="M38 400 V210 C38 164 70 132 108 132 C146 132 178 164 178 210 V400 Z" fill="#0e1838" opacity="0.85"/>
<path d="M222 400 V210 C222 164 254 132 292 132 C330 132 362 164 362 210 V400 Z" fill="#0e1838" opacity="0.85"/>
<path d="M52 400 V214 C52 176 78 146 108 146 C138 146 164 176 164 214 V400" fill="none" stroke="${S}" stroke-width="4" opacity="0.45"/>
<path d="M236 400 V214 C236 176 262 146 292 146 C322 146 348 176 348 214 V400" fill="none" stroke="${S}" stroke-width="4" opacity="0.45"/>
<!-- glowing baybayin columns -->
<g fill="${A}" opacity="0.75">
  ${[
    [66, 180],
    [94, 200],
    [122, 178],
    [256, 184],
    [286, 204],
    [316, 182],
    [344, 208],
  ]
    .map(([x, y], i) => `<path d="M${x} ${y} v26 m-7 -18 h14 M${x} ${y + 34} q7 -10 14 0 M${x} ${y + 44} h14" stroke="${A}" stroke-width="4.5" fill="none" stroke-linecap="round"/>`)
    .join("")}
</g>
<!-- hanging lamp right -->
<line x1="366" y1="0" x2="366" y2="252" stroke="#8a7a5a" stroke-width="3"/>
<circle cx="366" cy="270" r="26" fill="${A}" opacity="0.3"/>
<path d="M356 254 H376 L382 286 H350 Z" fill="#fff3c4" stroke="url(#gold)" stroke-width="4"/>
<circle cx="366" cy="272" r="7" fill="${A}"/>
<!-- robe -->
<path d="M112 400 C112 330 144 274 200 266 C256 274 288 330 288 400 Z" fill="url(#cloth)" stroke="#0b1430" stroke-width="6"/>
<path d="M166 276 L200 328 L234 276" stroke="${shade(S, 0.1)}" stroke-width="13" fill="none" stroke-linejoin="round"/>
<path d="M178 300 L200 344 L222 300" stroke="${A}" stroke-width="5" fill="none" stroke-linejoin="round"/>
<path d="M150 350 C180 366 220 366 250 350" stroke="${A}" stroke-width="5" fill="none" opacity="0.7"/>
<!-- neck + head -->
<rect x="184" y="208" width="32" height="48" rx="14" fill="${sk.sh}"/>
${face(200, 170, 43, sk, { look: 0, brow: "#241812", eye: "#241812", teeth: false, blush: true, glasses: "#ffd166", earring: false })}
<!-- neat hair with bun + quill tucked -->
<path d="M156 174 C150 136 170 112 200 110 C230 112 250 136 244 174 C238 148 222 136 200 136 C178 136 162 148 156 174 Z" fill="#17131c"/>
<circle cx="228" cy="112" r="22" fill="#17131c" stroke="#0c0a12" stroke-width="4"/>
<path d="M210 116 C220 108 234 110 242 118" stroke="${A}" stroke-width="6" fill="none" stroke-linecap="round"/>
<path d="M242 108 L286 66" stroke="#dfe9f2" stroke-width="5" stroke-linecap="round"/>
<path d="M244 106 C258 84 282 70 306 66 C294 86 276 102 252 116 Z" fill="#f4ead2" stroke="#b9a888" stroke-width="3"/>
<path d="M170 140 C160 164 160 192 166 214 C172 190 176 166 186 148 Z" fill="#17131c"/>
<!-- open book held up -->
<g transform="translate(200 306)">
  <path d="M-86 -28 C-58 -40 -22 -34 0 -18 C22 -34 58 -40 86 -28 L86 40 C58 28 22 34 0 50 C-22 34 -58 28 -86 40 Z" fill="${S}" stroke="#6a5a2a" stroke-width="5" stroke-linejoin="round"/>
  <path d="M0 -18 V50" stroke="#6a5a2a" stroke-width="5"/>
  <path d="M-78 -16 C-56 -24 -30 -20 -10 -8 M-78 -2 C-56 -10 -30 -6 -10 6 M-78 12 C-56 4 -30 8 -10 20 M10 -8 C30 -20 56 -24 78 -16 M10 6 C30 -6 56 -10 78 -2 M10 20 C30 8 56 4 78 12" stroke="${A}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
  <path d="M-38 -26 C-30 -10 -30 10 -38 30 M26 -30 C34 -12 34 8 26 28" stroke="${P}" stroke-width="3" fill="none" opacity="0.6"/>
  <path d="M0 50 L0 74 L12 66 L12 54 Z" fill="#c9253a" stroke="#ffd166" stroke-width="2"/>
</g>
<!-- hands + arms -->
${arm(130, 320, 154, 322, 26, P)}
${hand(152, 328, 16, sk, 24)}
${arm(270, 318, 294, 262, 26, P)}
${hand(298, 258, 16, sk, -28)}
<!-- quill writing -->
<g transform="rotate(24 306 240)">
  <line x1="300" y1="272" x2="330" y2="196" stroke="#e8d5b0" stroke-width="5" stroke-linecap="round"/>
  <path d="M322 212 C326 180 348 160 376 154 C368 182 350 204 328 224 Z" fill="#fffaf0" stroke="${S}" stroke-width="3.5"/>
  <path d="M328 214 C344 192 358 176 370 166" stroke="${S}" stroke-width="3" fill="none"/>
</g>
<!-- inkpot -->
<path d="M318 346 H366 L360 384 H324 Z" fill="#1a2a5a" stroke="${A}" stroke-width="4"/>
<ellipse cx="342" cy="346" rx="24" ry="8" fill="#0c1430" stroke="${A}" stroke-width="4"/>
${s4(84, 96, 10, "#ffe6a3", 0.9)}${s4(330, 100, 9, "#ffe6a3", 0.85)}${s4(92, 290, 8, "#ffb3a8", 0.8)}${s4(300, 226, 9, "#ffe6a3", 0.85)}`,


  mambubuno: ({ P, S, A, sk }) => `
<rect width="400" height="400" fill="url(#bg)"/>
<circle cx="200" cy="150" r="140" fill="${A}" opacity="0.2"/>
<circle cx="200" cy="150" r="104" fill="none" stroke="${A}" stroke-width="6" opacity="0.55"/>
<!-- festival bunting -->
${[
  [14, 26, 30, 22, P],
  [52, 30, 34, 24, A],
  [94, 26, 30, 22, S],
  [134, 30, 34, 24, P],
  [246, 30, 34, 24, A],
  [290, 26, 30, 22, S],
  [330, 30, 34, 24, P],
  [368, 34, 28, 20, A],
]
  .map(([x, y, w, h, col]) => `<path d="M${x} ${y + 38} l${w / 2} ${h} l${w / 2} -${h} Z" fill="${col}" stroke="#3a1408" stroke-width="3"/>`)
  .join("")}
<path d="M0 40 C80 86 150 86 200 84 C250 86 320 86 400 40" stroke="#3a1408" stroke-width="4" fill="none"/>
<!-- ring ropes -->
<path d="M0 250 H400 M0 296 H400 M0 342 H400" stroke="#f4e3c1" stroke-width="7" opacity="0.25"/>
<rect x="18" y="210" width="18" height="190" fill="#1a2a30" opacity="0.55"/>
<rect x="364" y="210" width="18" height="190" fill="#1a2a30" opacity="0.55"/>
<!-- planted spear behind -->
<line x1="364" y1="396" x2="364" y2="130" stroke="url(#wood)" stroke-width="11" stroke-linecap="round"/>
<path d="M364 46 L382 108 L372 124 L364 112 L356 124 L346 108 Z" fill="url(#steel)" stroke="${A}" stroke-width="4" stroke-linejoin="round"/>
<path d="M356 134 C348 150 352 170 366 178 C380 170 384 150 376 134" fill="${A}" stroke="#3a2408" stroke-width="3.5"/>
<!-- torso singlet -->
<path d="M86 400 C78 332 118 272 200 262 C282 272 322 332 314 400 Z" fill="url(#cloth)" stroke="#3a0c08" stroke-width="6"/>
<path d="M160 268 C176 292 224 292 240 268" stroke="${A}" stroke-width="7" fill="none"/>
<path d="M124 304 L200 332 L276 304" stroke="${A}" stroke-width="6" fill="none"/>
<path d="M200 332 V400" stroke="${A}" stroke-width="5" opacity="0.8"/>
<circle cx="200" cy="300" r="22" fill="none" stroke="${A}" stroke-width="6"/>
<path d="M200 286 V314 M186 300 H214" stroke="${A}" stroke-width="4" stroke-linecap="round"/>
<!-- shoulders + flexed arms -->
${arm(112, 300, 74, 262, 46, sk.base, sk.sh)}
${arm(74, 262, 62, 190, 40, sk.base, sk.sh)}
<circle cx="80" cy="246" r="25" fill="${sk.base}" stroke="${sk.sh}" stroke-width="4"/>
${arm(288, 300, 326, 262, 46, sk.base, sk.sh)}
${arm(326, 262, 338, 190, 40, sk.base, sk.sh)}
<circle cx="320" cy="246" r="25" fill="${sk.base}" stroke="${sk.sh}" stroke-width="4"/>
<rect x="48" y="196" width="32" height="16" rx="6" fill="${A}" stroke="#3a2408" stroke-width="3.5"/>
<rect x="320" y="196" width="32" height="16" rx="6" fill="${A}" stroke="#3a2408" stroke-width="3.5"/>
${hand(62, 174, 21, sk, -20)}
${hand(338, 174, 21, sk, 20)}
<path d="M52 172 l20 -8 M52 186 l20 4 M326 164 l24 8 M326 190 l24 -4" stroke="${sk.sh}" stroke-width="3.5" stroke-linecap="round"/>
<!-- neck + head -->
<rect x="180" y="206" width="40" height="48" rx="15" fill="${sk.sh}"/>
${face(200, 164, 44, sk, { look: 0, brow: "#1c1210", eye: "#1c100c", teeth: true, angry: false, blush: false, scar: false })}
<!-- spiky hair + headband -->
<path d="M154 160 L146 118 L170 132 L178 98 L196 122 L212 94 L224 124 L246 108 L246 156 C230 134 170 134 154 160 Z" fill="#1a1212"/>
<path d="M150 142 C178 128 224 128 250 142" stroke="${A}" stroke-width="11" fill="none" stroke-linecap="round"/>
<path d="M250 140 C272 132 292 138 312 152 C290 156 272 166 258 180 C256 164 254 152 250 140 Z" fill="${P}" stroke="#3a0c08" stroke-width="4"/>
<path d="M254 148 C272 146 286 150 298 156" stroke="${A}" stroke-width="4" fill="none" stroke-linecap="round"/>
<!-- shine marks -->
<path d="M118 344 C124 330 132 320 142 312 M286 344 C280 330 272 320 262 312" stroke="#fff3d6" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.4"/>
${s4(86, 94, 11, "#fff3c4", 0.9)}${s4(316, 92, 10, "#fff3c4", 0.85)}${s4(92, 372, 8, "#ffe6a3", 0.85)}${s4(300, 368, 9, "#ffe6a3", 0.85)}`,

  manghihilot: ({ P, S, A, sk }) => `
<rect width="400" height="400" fill="url(#bg)"/>
<circle cx="200" cy="160" r="130" fill="${S}" opacity="0.14"/>
<circle cx="200" cy="160" r="104" fill="none" stroke="${A}" stroke-width="4" opacity="0.5" stroke-dasharray="4 10"/>
${leaf(28, 190, -48, 172, 52, "#2f6a5a", { stroke: "#bfeee0" })}
${leaf(20, 270, -16, 156, 46, "#256a56", { stroke: "#bfeee0" })}
${leaf(372, 200, 228, 172, 52, "#2f6a5a", { stroke: "#bfeee0" })}
${leaf(380, 284, 196, 150, 44, "#256a56", { stroke: "#bfeee0" })}
<path d="M0 326 C64 300 128 318 200 316 C272 314 336 300 400 324 L400 400 L0 400 Z" fill="#1c2438" opacity="0.85"/>
${[
  [96, 96, 16],
  [306, 110, 20],
  [326, 190, 12],
  [76, 168, 11],
]
  .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r * 2.4}" fill="${A}" opacity="0.16"/><circle cx="${x}" cy="${y}" r="${r}" fill="${A}" opacity="0.5"/>`)
  .join("")}
<!-- dress + shawl -->
<path d="M96 400 C100 334 138 288 200 278 C262 288 300 334 304 400 Z" fill="url(#cloth)" stroke="#1e1438" stroke-width="6"/>
<path d="M126 300 C142 344 142 376 138 400 M274 300 C258 344 258 376 262 400" stroke="${A}" stroke-width="5" fill="none" opacity="0.6"/>
<!-- fringed cream shawl -->
<path d="M112 318 C126 276 164 258 200 260 C236 258 274 276 288 318 C268 338 238 342 200 334 C162 342 132 338 112 318 Z" fill="${S}" stroke="#8a7a5a" stroke-width="5" stroke-linejoin="round"/>
<path d="M132 330 l-8 20 M150 338 l-6 20 M170 340 l-4 20 M192 340 l-2 20 M212 340 l2 20 M232 340 l4 20 M250 338 l6 20 M270 330 l8 20" stroke="${S}" stroke-width="4" stroke-linecap="round"/>
<!-- grey hair back + bun -->
<path d="M150 170 C130 206 130 248 146 276 C166 258 174 220 176 184 Z" fill="#cfcac4"/>
<path d="M250 170 C270 206 270 248 254 276 C234 258 226 220 224 184 Z" fill="#cfcac4"/>
<circle cx="200" cy="100" r="28" fill="#d9d4ce" stroke="#8a847c" stroke-width="4"/>
<path d="M178 104 C190 94 210 94 222 104" stroke="${A}" stroke-width="7" fill="none" stroke-linecap="round"/>
<!-- neck + aged face -->
<rect x="184" y="202" width="32" height="48" rx="14" fill="${sk.sh}"/>
${face(200, 164, 43, sk, { look: 0, female: true, age: true, brow: "#cfcac4", eye: "#3a2a24", lip: "#944f48", closed: true, blush: true, earring: true })}
<!-- silver hair front -->
<path d="M152 172 C148 132 168 108 200 106 C232 108 252 132 248 172 C240 144 222 132 200 132 C178 132 160 144 152 172 Z" fill="#d9d4ce" stroke="#8a847c" stroke-width="4"/>
<path d="M170 140 C180 130 220 130 230 140" stroke="#fffaf0" stroke-width="4" fill="none" opacity="0.7"/>
<!-- staff on right -->
<line x1="310" y1="392" x2="304" y2="122" stroke="url(#wood)" stroke-width="12" stroke-linecap="round"/>
<path d="M304 124 C292 96 264 88 250 104 C240 118 250 136 264 132 C272 130 274 118 266 116" stroke="url(#wood)" stroke-width="11" fill="none" stroke-linecap="round"/>
${leaf(298, 142, -50, 58, 16, "#6dbb55", { stroke: "#d9ffb0" })}
${leaf(306, 152, 30, 52, 15, "#5fa84a", { stroke: "#d9ffb0" })}
<!-- right arm to staff -->
${arm(262, 314, 296, 262, 26, P)}
${hand(299, 256, 16, sk, 16)}
<!-- left arm + herb bundle -->
${arm(142, 316, 116, 274, 26, P)}
${[
  [106, 250, -110, 58, 17, "#5fa84a"],
  [108, 252, -78, 64, 18, "#6dbb55"],
  [104, 254, -132, 54, 16, "#4f9a42"],
  [112, 254, -52, 56, 16, "#7cc962"],
]
  .map(([x, y, r, len, w, col]) => leaf(x, y, r, len, w, col, { stroke: "#1e4a1e" }))
  .join("")}
<path d="M112 262 C104 282 96 300 92 320 M112 262 C112 284 112 302 112 324" stroke="#7a5a2a" stroke-width="5" stroke-linecap="round" fill="none"/>
<rect x="98" y="260" width="28" height="12" rx="5" transform="rotate(-18 112 266)" fill="${A}" stroke="#3a5a1a" stroke-width="3"/>
${hand(112, 270, 16, sk, 28)}
<!-- healing aura swirls -->
<circle cx="96" cy="222" r="46" fill="${A}" opacity="0.22" filter="url(#glow)"/>
<path d="M66 204 C58 236 74 262 102 266 M128 190 C146 204 150 228 138 246 M306 142 C322 156 326 180 312 196" stroke="${A}" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.85"/>
${s4(68, 154, 11, "#d9ffb0", 0.9)}${s4(332, 246, 9, "#d9ffb0", 0.85)}${s4(300, 84, 10, "#d9ffb0", 0.85)}${s4(132, 110, 8, "#d9ffb0", 0.8)}`,

  tagapalayas: ({ P, S, A, sk }) => `
<rect width="400" height="400" fill="url(#bg)"/>
<circle cx="296" cy="92" r="66" fill="${S}" opacity="0.8"/>
<circle cx="296" cy="92" r="92" fill="${S}" opacity="0.14"/>
<path d="M232 96 C262 84 304 82 346 92 C320 108 262 112 232 96 Z" fill="#2a3442" opacity="0.85"/>
<path d="M256 126 C282 116 316 116 342 126 C318 138 280 138 256 126 Z" fill="#2a3442" opacity="0.7"/>
<!-- fading shadow creatures on right -->
<g fill="#0c1220" opacity="0.8">
  <path d="M330 330 C324 288 340 258 362 244 C372 226 388 216 400 214 L400 360 C374 362 348 352 330 330 Z"/>
  <path d="M344 262 C336 236 348 214 366 202 C384 190 396 190 400 190 L400 250 C380 260 360 268 344 276 Z" opacity="0.65"/>
  <circle cx="366" cy="236" r="5" fill="#ff4d4d"/><circle cx="384" cy="228" r="4.5" fill="#ff4d4d"/>
</g>
${Array.from({ length: 12 })
  .map((_, i) => {
    const x = 322 + ((i * 43) % 70);
    const y = 200 + ((i * 67) % 180);
    return `<circle cx="${x}" cy="${y}" r="${3 + (i % 3)}" fill="${A}" opacity="0.7"/>`;
  })
  .join("")}
<path d="M0 336 C56 316 104 332 158 330 C226 328 278 312 340 326 C364 332 384 336 400 332 L400 400 L0 400 Z" fill="#101826"/>
<path d="M0 366 C70 352 126 366 196 360 C262 354 318 344 400 362 L400 400 L0 400 Z" fill="#0a1018"/>
<!-- cloak robe -->
<path d="M76 400 C78 342 114 294 162 266 L200 262 L238 266 C286 294 322 342 324 400 Z" fill="url(#cloth)" stroke="#0c1220" stroke-width="6"/>
<path d="M200 276 V400 M140 318 C150 350 148 378 144 400 M260 318 C250 350 252 378 256 400" stroke="${S}" stroke-width="4" fill="none" opacity="0.45"/>
<path d="M118 358 C160 374 240 374 282 358" stroke="${A}" stroke-width="5" fill="none" opacity="0.8"/>
<!-- paper talismans on robe -->
${[
  [136, 330, -8],
  [244, 332, 8],
  [190, 360, 0],
]
  .map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-10" y="0" width="20" height="34" rx="3" fill="${S}" stroke="#8a7a5a" stroke-width="2.5"/><path d="M0 6 V28 M-5 12 H5 M-5 20 H5" stroke="#c9253a" stroke-width="2.8" stroke-linecap="round"/></g>`)
  .join("")}
<!-- neck + lower face -->
<rect x="184" y="204" width="32" height="46" rx="14" fill="${sk.sh}"/>
${face(200, 166, 42, sk, { look: 0, brow: "#1c1a22", eye: "#1c1a22", teeth: false, blush: false, angry: false, lip: "#7a4a44" })}
<!-- hood shadow across eyes + glowing eyes -->
<path d="M154 158 C166 128 234 128 246 158 C242 176 230 180 222 172 C214 182 186 182 178 172 C170 180 158 176 154 158 Z" fill="#0c1018"/>
<circle cx="183" cy="160" r="7" fill="${A}"/><circle cx="217" cy="160" r="7" fill="${A}"/>
<circle cx="183" cy="160" r="14" fill="${A}" opacity="0.35"/><circle cx="217" cy="160" r="14" fill="${A}" opacity="0.35"/>
<!-- pointed hood -->
<path d="M108 214 C104 138 148 76 204 48 C260 76 296 138 290 214 C272 190 242 174 200 174 C158 174 128 190 108 214 Z" fill="${shade(P, 0.06)}" stroke="#0c1220" stroke-width="6" stroke-linejoin="round"/>
<path d="M126 200 C124 142 156 94 202 64" stroke="${S}" stroke-width="4" fill="none" opacity="0.5"/>
<path d="M200 48 C188 84 190 120 200 148" stroke="${A}" stroke-width="4" fill="none" opacity="0.5" stroke-linecap="round"/>
<!-- raised left arm with lantern -->
${arm(150, 310, 112, 230, 28, P)}
${hand(110, 226, 16, sk, 20)}
<path d="M106 212 C98 202 102 192 110 198 C118 192 122 202 114 212" stroke="${A}" stroke-width="5" fill="none" stroke-linecap="round"/>
<circle cx="110" cy="272" r="58" fill="${A}" opacity="0.32" filter="url(#glow)"/>
<rect x="90" y="226" width="40" height="11" rx="4" fill="url(#gold)" stroke="#3a2a10" stroke-width="3"/>
<path d="M92 237 C82 254 84 278 92 296 H128 C136 278 138 254 128 237 Z" fill="#fff3c4" stroke="url(#gold)" stroke-width="5"/>
<path d="M110 292 C102 278 104 264 110 254 C116 264 118 278 110 292 Z" fill="${A}" stroke="#fff6d6" stroke-width="3"/>
<rect x="86" y="294" width="48" height="11" rx="4" fill="url(#gold)" stroke="#3a2a10" stroke-width="3"/>
<path d="M100 305 L96 322 M110 305 V326 M120 305 L124 322" stroke="${A}" stroke-width="4" stroke-linecap="round"/>
<!-- extended right arm + banishing seal -->
${arm(250, 308, 312, 276, 28, shade(P, 0.05))}
${hand(318, 272, 17, sk, 40)}
<g transform="translate(342 240)">
  <circle r="44" fill="none" stroke="${A}" stroke-width="6" opacity="0.9"/>
  <circle r="34" fill="none" stroke="${A}" stroke-width="3" stroke-dasharray="5 7" opacity="0.9"/>
  <path d="M0 -24 L0 24 M-20 -8 L20 -8 M-14 10 L14 10" stroke="${A}" stroke-width="5" stroke-linecap="round"/>
  ${Array.from({ length: 8 })
    .map((_, i) => {
      const a = (i / 8) * Math.PI * 2;
      return `<line x1="${f(Math.cos(a) * 46)}" y1="${f(Math.sin(a) * 46)}" x2="${f(Math.cos(a) * 58)}" y2="${f(Math.sin(a) * 58)}" stroke="${A}" stroke-width="5" stroke-linecap="round"/>`;
    })
    .join("")}
</g>
${s4(84, 102, 10, "#ffe6a3", 0.9)}${s4(180, 78, 8, "#fff3c4", 0.85)}${s4(310, 336, 9, "#ffe6a3", 0.85)}`,

  manlalayag: ({ P, S, A, sk }) => `
<rect width="400" height="400" fill="url(#bg)"/>
<circle cx="200" cy="158" r="128" fill="none" stroke="${A}" stroke-width="5" opacity="0.45"/>
<circle cx="200" cy="158" r="106" fill="none" stroke="${A}" stroke-width="3" stroke-dasharray="4 9" opacity="0.55"/>
${Array.from({ length: 16 })
  .map((_, i) => {
    const a = (i / 16) * Math.PI * 2;
    const r1 = i % 4 === 0 ? 112 : 122;
    return `<line x1="${f(200 + Math.cos(a) * r1)}" y1="${f(158 + Math.sin(a) * r1)}" x2="${f(200 + Math.cos(a) * 140)}" y2="${f(158 + Math.sin(a) * 140)}" stroke="${A}" stroke-width="4" stroke-linecap="round" opacity="0.5"/>`;
  })
  .join("")}
<path d="M200 20 L210 46 L192 46 Z" fill="${A}" opacity="0.8"/>
<!-- stars + moon -->
<circle cx="330" cy="74" r="30" fill="#fff3d6" opacity="0.85"/>
<circle cx="342" cy="66" r="26" fill="#0e2a42"/>
${[[70, 70, 3], [96, 126, 2.5], [286, 40, 2.5], [356, 150, 3], [48, 168, 2.5], [244, 60, 2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff3d6" opacity="0.85"/>`).join("")}
<!-- vinta sail left -->
<g>
  <path d="M24 318 C46 300 104 298 136 316 C110 330 50 332 24 318 Z" fill="#6a411e" stroke="#ffe0a8" stroke-width="4"/>
  <line x1="74" y1="304" x2="86" y2="128" stroke="#c9a35b" stroke-width="7"/>
  <path d="M86 122 L164 286 L64 302 Z" fill="${S}" stroke="#3a2210" stroke-width="4" stroke-linejoin="round"/>
  <path d="M80 168 L128 280 M74 198 L112 288 M68 236 L98 294" stroke="#c9253a" stroke-width="9" opacity="0.85"/>
  <path d="M74 196 L112 288 M68 236 L98 294" stroke="#145c7a" stroke-width="9" opacity="0.85"/>
  <path d="M86 122 L164 286" stroke="${A}" stroke-width="5" opacity="0.8"/>
  <path d="M28 330 L112 322 M40 320 L46 338" stroke="#ffe0a8" stroke-width="4" stroke-linecap="round"/>
</g>
<!-- sea -->
<path d="M0 300 C60 284 110 304 168 300 C232 296 286 280 344 296 C368 302 386 302 400 298 L400 400 L0 400 Z" fill="#0f4a66" opacity="0.92"/>
<path d="M0 330 C70 314 128 334 196 330 C262 326 318 312 400 330 L400 400 L0 400 Z" fill="#0a3450"/>
<path d="M0 364 C80 350 140 368 220 362 C292 356 344 350 400 362 L400 400 L0 400 Z" fill="#06253c"/>
<path d="M36 322 q20 -12 40 0 M292 330 q22 -14 44 0 M128 350 q18 -10 36 0" stroke="#a8f0e0" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.6"/>
<!-- scarf blowing right -->
<path d="M226 238 C262 224 296 238 330 214 C318 244 300 252 280 254 C302 268 332 270 364 258 C336 288 292 288 258 270 Z" fill="${A}" stroke="#5a4410" stroke-width="4" stroke-linejoin="round"/>
<path d="M244 250 C272 250 292 240 310 228" stroke="#fff3c6" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.7"/>
<!-- coat -->
<path d="M108 400 C106 330 140 276 200 266 C260 276 294 330 292 400 Z" fill="url(#cloth)" stroke="#082434" stroke-width="6"/>
<path d="M200 280 V400 M160 292 L200 328 L240 292" stroke="${S}" stroke-width="6" fill="none" stroke-linejoin="round"/>
<path d="M146 300 L156 330 L170 340 M254 300 L244 330 L230 340" stroke="${S}" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
${[330, 356, 382].map((y, i) => `<circle cx="${176 + i * 0}" cy="${y}" r="5" fill="${A}" stroke="#082434" stroke-width="2"/><circle cx="${224}" cy="${y}" r="5" fill="${A}" stroke="#082434" stroke-width="2"/>`).join("")}
<!-- neck + weathered face -->
<rect x="184" y="204" width="32" height="48" rx="14" fill="${sk.sh}"/>
${face(201, 168, 43, sk, { look: 0, brow: "#1c1412", eye: "#1c1412", mustache: "#2a1c16", beard: "#2a1c16", earring: true, age: true, blush: false, teeth: false, scar: true })}
<!-- hair + wide sailing hat -->
<path d="M160 166 C152 140 176 118 202 118 C228 118 250 140 244 166 C236 142 222 132 202 132 C182 132 168 142 160 166 Z" fill="#2a201c"/>
<path d="M96 136 C140 128 172 110 202 82 C232 110 264 128 308 136 C280 162 122 162 96 136 Z" fill="#0f2a40" stroke="${S}" stroke-width="6" stroke-linejoin="round"/>
<path d="M112 136 C152 128 180 114 202 96 C224 114 252 128 292 136" stroke="${A}" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M86 136 C128 152 164 150 196 144 M316 136 C278 152 240 150 208 144" stroke="#0f2a40" stroke-width="13" fill="none" stroke-linecap="round"/>
<circle cx="202" cy="104" r="13" fill="${A}" stroke="#5a4410" stroke-width="4"/>
<path d="M202 104 l0 -7 M202 104 l6 2" stroke="#3a2a10" stroke-width="2.5" stroke-linecap="round"/>
<path d="M262 112 C292 94 326 98 350 118 C322 116 300 124 282 144 Z" fill="${A}" stroke="#5a4410" stroke-width="4" stroke-linejoin="round"/>
<!-- spyglass in left hand -->
<g transform="rotate(-18 156 306)">
  <rect x="88" y="296" width="44" height="24" rx="6" fill="url(#gold)" stroke="#5a3a10" stroke-width="3.5"/>
  <rect x="128" y="300" width="46" height="16" rx="5" fill="#b98a4a" stroke="#5a3a10" stroke-width="3.5"/>
  <rect x="170" y="303" width="36" height="10" rx="4" fill="#e0c080" stroke="#5a3a10" stroke-width="3.5"/>
  <ellipse cx="88" cy="308" rx="7" ry="14" fill="#a8f0e0" stroke="#5a3a10" stroke-width="3.5"/>
</g>
${arm(150, 318, 136, 312, 28, P)}
${hand(128, 306, 16, sk, 26)}
<!-- raised right hand with ship lantern -->
${arm(252, 314, 306, 248, 28, shade(P, 0.05))}
${hand(310, 240, 17, sk, -24)}
<circle cx="322" cy="286" r="52" fill="${A}" opacity="0.3" filter="url(#glow)"/>
<path d="M312 220 C304 210 308 202 316 208 C324 202 328 210 320 220" stroke="${A}" stroke-width="5" fill="none" stroke-linecap="round"/>
<rect x="302" y="232" width="40" height="11" rx="4" fill="url(#gold)" stroke="#3a2a10" stroke-width="3"/>
<path d="M304 243 C294 258 296 280 304 298 H340 C348 280 350 258 340 243 Z" fill="#fff3c4" stroke="url(#gold)" stroke-width="5"/>
<path d="M322 294 C314 280 316 266 322 256 C328 266 330 280 322 294 Z" fill="#ffb347" stroke="#fff6d6" stroke-width="3"/>
<rect x="298" y="296" width="48" height="11" rx="4" fill="url(#gold)" stroke="#3a2a10" stroke-width="3"/>
${s4(92, 220, 9, "#a8f0e0", 0.85)}${s4(344, 170, 9, "#ffe6a3", 0.9)}${s4(250, 118, 8, "#a8f0e0", 0.85)}`,

  panglima: ({ P, S, A, sk }) => `
<rect width="400" height="400" fill="url(#bg)"/>
<circle cx="200" cy="176" r="140" fill="${A}" opacity="0.1"/>
<!-- okir arch + scrollwork -->
<path d="M52 388 C52 250 104 150 200 98 C296 150 348 250 348 388" fill="none" stroke="${A}" stroke-width="6" opacity="0.65"/>
<path d="M74 388 C74 268 120 178 200 130 C280 178 326 268 326 388" fill="none" stroke="${A}" stroke-width="3" stroke-dasharray="5 9" opacity="0.6"/>
<g fill="none" stroke="${A}" stroke-width="6" stroke-linecap="round" opacity="0.75">
  <path d="M52 128 C74 92 112 84 134 106 C150 122 140 148 120 148 C104 148 98 130 110 120 C118 114 130 118 130 128"/>
  <path d="M52 128 C34 152 38 186 64 198 C82 206 98 192 94 176"/>
  <path d="M348 128 C326 92 288 84 266 106 C250 122 260 148 280 148 C296 148 302 130 290 120 C282 114 270 118 270 128"/>
  <path d="M348 128 C366 152 362 186 336 198 C318 206 302 192 306 176"/>
  <path d="M26 322 C44 292 76 288 90 308 C100 322 92 342 78 340 C68 338 66 324 76 320"/>
  <path d="M374 322 C356 292 324 288 310 308 C300 322 308 342 322 340 C332 338 334 324 324 320"/>
</g>
<path d="M200 30 A22 22 0 1 0 214 62 A17 17 0 1 1 200 30 Z" fill="${A}"/>
<polygon points="${Array.from({ length: 10 })
  .map((_, i) => {
    const rad = i % 2 ? 3.5 : 9;
    const a = ((i * 36 - 90) * Math.PI) / 180;
    return `${f(236 + Math.cos(a) * rad)},${f(46 + Math.sin(a) * rad)}`;
  })
  .join(" ")}" fill="${A}"/>
<!-- wide silat pants / sarong -->
<path d="M48 400 C38 350 70 316 130 312 L158 356 L152 400 Z" fill="url(#cloth2)" stroke="#4a3a1a" stroke-width="6"/>
<path d="M352 400 C362 350 330 316 270 312 L242 356 L248 400 Z" fill="url(#cloth2)" stroke="#4a3a1a" stroke-width="6"/>
<path d="M64 384 C84 360 108 350 134 348 M60 360 C82 340 104 332 124 330 M336 384 C316 360 292 350 266 348 M340 360 C318 340 296 332 276 330" stroke="${P}" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.7"/>
<!-- torso vest + sash -->
<path d="M132 400 C128 326 150 272 200 264 C250 272 272 326 268 400 Z" fill="url(#cloth)" stroke="#2a0a0e" stroke-width="6"/>
<path d="M168 276 L200 310 L232 276" stroke="${A}" stroke-width="5" fill="none"/>
${Array.from({ length: 5 }).map((_, i) => `<path d="M${166 + i * 17} 320 q8 -14 16 0 q-8 8 -16 0 Z" fill="none" stroke="${A}" stroke-width="4"/>`).join("")}
<path d="M136 344 C170 362 230 362 264 344" stroke="${A}" stroke-width="10" fill="none" stroke-linecap="round"/>
<path d="M196 356 L214 396 L196 388 L178 396 Z" fill="${S}" stroke="#4a3a1a" stroke-width="4" stroke-linejoin="round"/>
<path d="M146 296 L200 334 L254 296" stroke="${S}" stroke-width="8" fill="none" stroke-linejoin="round" opacity="0.9"/>
<!-- neck + head -->
<rect x="186" y="192" width="34" height="50" rx="14" fill="${sk.sh}"/>
${face(206, 152, 42, sk, { look: -1, angry: true, brow: "#181012", eye: "#181012", teeth: false, blush: false, tilt: -4 })}
<!-- hair + patterned headband -->
<path d="M162 152 C160 118 180 98 206 98 C234 100 250 120 248 152 C240 130 224 120 204 120 C184 120 170 132 162 152 Z" fill="#181012"/>
<path d="M162 136 C186 124 226 124 248 136" stroke="${A}" stroke-width="11" fill="none" stroke-linecap="round"/>
${[172, 186, 200, 214, 228, 240].map((x) => `<path d="M${x} ${131 - Math.abs(x - 205) * 0.04} l4 8 l4 -8 Z" fill="${P}"/>`).join("")}
<path d="M248 136 C278 132 302 144 326 136 C310 154 292 164 276 176 C270 160 260 148 248 136 Z" fill="${P}" stroke="#2a0a0e" stroke-width="4"/>
<path d="M256 142 C276 144 294 148 310 146" stroke="${A}" stroke-width="3.5" fill="none"/>
<!-- left arm extended, open palm -->
${arm(160, 296, 98, 254, 28, sk.base, sk.sh)}
<rect x="88" y="240" width="22" height="30" rx="7" transform="rotate(-36 99 255)" fill="${A}" stroke="#5a4410" stroke-width="3.5"/>
<g transform="translate(80 238) rotate(-24)">
  <ellipse rx="18" ry="21" fill="${sk.base}" stroke="${sk.sh}" stroke-width="4"/>
  ${[-26, -12, 2, 16].map((deg, i) => `<g transform="rotate(${deg})"><rect x="-5" y="-44" width="10" height="30" rx="5" fill="${sk.base}" stroke="${sk.sh}" stroke-width="3.5"/></g>`).join("")}
  <g transform="rotate(-70)"><rect x="-5" y="-34" width="10" height="24" rx="5" fill="${sk.base}" stroke="${sk.sh}" stroke-width="3.5"/></g>
  <path d="M-8 -6 q10 -8 20 0" stroke="${sk.sh}" stroke-width="3" fill="none" opacity="0.7"/>
</g>
<path d="M64 226 C48 214 42 198 46 184 M70 246 C50 246 38 238 30 224" stroke="${A}" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.7"/>
<!-- right arm + wavy kris -->
${arm(250, 298, 300, 270, 28, sk.base, sk.sh)}
<rect x="290" y="256" width="26" height="24" rx="7" transform="rotate(-28 303 268)" fill="${A}" stroke="#5a4410" stroke-width="3.5"/>
<g transform="rotate(26 320 210)">
  <rect x="310" y="230" width="20" height="66" rx="9" fill="url(#wood)" stroke="#3a1a10" stroke-width="4"/>
  <rect x="292" y="222" width="56" height="16" rx="7" fill="${A}" stroke="#5a3a10" stroke-width="3.5"/>
  <path d="M312 222 C292 196 334 176 314 150 C296 126 334 108 322 82 C314 64 326 46 340 34 C352 56 360 80 340 102 C322 122 358 146 334 172 C316 190 350 204 334 222 Z" fill="url(#steel)" stroke="${A}" stroke-width="4.5" stroke-linejoin="round"/>
  <circle cx="320" cy="230" r="9" fill="${P}" stroke="${A}" stroke-width="3"/>
</g>
${hand(304, 270, 16, sk, 24)}
<!-- keris hilt tassel -->
<path d="M300 300 C286 318 280 332 284 350" stroke="${A}" stroke-width="5" fill="none" stroke-linecap="round"/>
<circle cx="285" cy="354" r="7" fill="${A}" stroke="#5a4410" stroke-width="3"/>
${s4(84, 92, 10, "#ffe6a3", 0.9)}${s4(320, 300, 9, "#ffe6a3", 0.85)}${s4(110, 330, 8, "#ffe6a3", 0.8)}`,


  bantugan: ({ P, S, A, sk }) => `
<rect width="400" height="400" fill="url(#bg)"/>
${Array.from({ length: 24 })
  .map((_, i) => {
    const a = (i / 24) * Math.PI * 2;
    const r1 = 96, r2 = i % 2 === 0 ? 196 : 156;
    return `<line x1="${f(200 + Math.cos(a) * r1)}" y1="${f(168 + Math.sin(a) * r1)}" x2="${f(200 + Math.cos(a) * r2)}" y2="${f(168 + Math.sin(a) * r2)}" stroke="${A}" stroke-width="${i % 2 === 0 ? 7 : 4}" stroke-linecap="round" opacity="0.42"/>`;
  })
  .join("")}
<circle cx="200" cy="168" r="92" fill="${A}" opacity="0.18"/>
<path d="M0 320 C60 286 108 300 160 300 C220 300 270 280 330 292 C360 298 380 306 400 300 L400 400 L0 400 Z" fill="#0d3a34"/>
<path d="M0 350 C70 328 140 346 210 340 C280 334 330 330 400 348 L400 400 L0 400 Z" fill="#082622"/>
<path d="M140 300 L192 218 L242 300 Z" fill="${A}" opacity="0.25"/>
<!-- red royal cape -->
<path d="M128 278 C82 280 48 310 30 372 C66 350 96 354 124 384 C118 340 126 306 148 286 Z" fill="#a3222a" stroke="#4a0c12" stroke-width="5" stroke-linejoin="round"/>
<path d="M272 278 C318 280 352 310 370 372 C334 350 304 354 276 384 C282 340 274 306 252 286 Z" fill="#a3222a" stroke="#4a0c12" stroke-width="5" stroke-linejoin="round"/>
<path d="M52 336 C74 324 96 326 114 338 M348 336 C326 324 304 326 286 338" stroke="${A}" stroke-width="5" fill="none" stroke-linecap="round"/>
<!-- torso armor -->
<path d="M118 400 C116 330 146 276 200 268 C254 276 284 330 282 400 Z" fill="url(#cloth)" stroke="#0a2a26" stroke-width="6"/>
<path d="M200 280 V398 M156 300 L200 336 L244 300" stroke="${A}" stroke-width="6" fill="none" stroke-linejoin="round"/>
<path d="M140 356 C170 372 230 372 260 356" stroke="${A}" stroke-width="5" fill="none"/>
<ellipse cx="128" cy="296" rx="42" ry="34" fill="${shade(P, 0.06)}" stroke="${A}" stroke-width="6"/>
<ellipse cx="272" cy="296" rx="42" ry="34" fill="${shade(P, 0.06)}" stroke="${A}" stroke-width="6"/>
<path d="M96 280 L78 260 L106 268 Z M304 280 L322 260 L294 268 Z" fill="${A}" stroke="#5a4410" stroke-width="3.5"/>
<circle cx="200" cy="304" r="19" fill="${A}" stroke="#7a4f16" stroke-width="4"/>
<circle cx="200" cy="304" r="9" fill="#d64545"/>
<!-- high collar -->
<path d="M160 268 C168 242 178 232 200 230 C222 232 232 242 240 268 C226 282 174 282 160 268 Z" fill="${A}" stroke="#7a4f16" stroke-width="4"/>
<path d="M174 260 L200 274 L226 260" stroke="#d64545" stroke-width="6" fill="none" stroke-linecap="round"/>
<!-- neck + handsome face -->
<rect x="186" y="204" width="28" height="46" rx="13" fill="${sk.sh}"/>
${face(200, 168, 42, sk, { look: 0, brow: "#1c1416", eye: "#22161a", teeth: false, blush: true, earring: false, female: false })}
<!-- long flowing hair -->
<path d="M156 170 C146 204 148 242 162 268 C174 246 176 212 180 184 Z" fill="#1c1416"/>
<path d="M244 170 C254 204 252 242 238 268 C226 246 224 212 220 184 Z" fill="#1c1416"/>
<path d="M158 170 C150 132 172 108 200 106 C228 108 250 132 242 170 C232 146 220 136 200 136 C180 136 168 146 158 170 Z" fill="#1c1416"/>
<!-- golden crown -->
<path d="M162 116 L152 62 L178 88 L200 42 L222 88 L248 62 L238 116 C214 104 186 104 162 116 Z" fill="url(#gold)" stroke="#7a4f16" stroke-width="5" stroke-linejoin="round"/>
<circle cx="200" cy="86" r="11" fill="#d64545" stroke="#fff0c0" stroke-width="3.5"/>
<circle cx="170" cy="96" r="6" fill="#8bead8" stroke="#fff0c0" stroke-width="2.5"/>
<circle cx="230" cy="96" r="6" fill="#8bead8" stroke="#fff0c0" stroke-width="2.5"/>
<path d="M164 112 C186 102 214 102 236 112" stroke="#7a4f16" stroke-width="4" fill="none"/>
<!-- kris across chest -->
<g transform="rotate(-26 206 280)">
  <rect x="196" y="216" width="20" height="72" rx="9" fill="url(#wood)" stroke="#3a1a10" stroke-width="4"/>
  <rect x="178" y="204" width="56" height="18" rx="8" fill="url(#gold)" stroke="#5a3a10" stroke-width="3.5"/>
  <path d="M200 204 C178 178 224 160 202 134 C184 112 224 96 210 70 C202 54 214 38 228 28 C240 50 246 72 226 94 C206 116 246 138 222 164 C204 182 232 192 220 204 Z" fill="url(#steel)" stroke="${A}" stroke-width="4.5" stroke-linejoin="round"/>
  <circle cx="206" cy="212" r="10" fill="#d64545" stroke="#fff0c0" stroke-width="3.5"/>
  <path d="M206 288 C200 306 202 322 214 336" stroke="${A}" stroke-width="5" fill="none" stroke-linecap="round"/>
</g>
${hand(292, 262, 18, sk, 26)}
${arm(262, 316, 294, 268, 26, P)}
${hand(118, 316, 17, sk, -30)}
${arm(140, 320, 120, 314, 24, P)}
${s4(86, 108, 11, "#ffe6a3", 0.9)}${s4(322, 104, 10, "#ffe6a3", 0.85)}${s4(88, 250, 8, "#ffe6a3", 0.8)}${s4(332, 316, 9, "#ffe6a3", 0.85)}`,

  tuwaang: ({ P, S, A, sk }) => `
<rect width="400" height="400" fill="url(#bg)"/>
<circle cx="176" cy="170" r="132" fill="${A}" opacity="0.16"/>
<circle cx="176" cy="170" r="108" fill="none" stroke="${A}" stroke-width="5" opacity="0.5" stroke-dasharray="14 10"/>
${Array.from({ length: 12 })
  .map((_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return `<line x1="${f(176 + Math.cos(a) * 112)}" y1="${f(170 + Math.sin(a) * 112)}" x2="${f(176 + Math.cos(a) * 148)}" y2="${f(170 + Math.sin(a) * 148)}" stroke="${A}" stroke-width="5" stroke-linecap="round" opacity="0.45"/>`;
  })
  .join("")}
${bolt("54,44 86,88 66,104 100,150", "#ffd166", 7)}
${bolt("336,36 304,82 324,98 290,144", "#ffd166", 7)}
${bolt("70,52 90,80 78,92 104,124", "#b07be0", 3.5)}
${bolt("320,44 298,76 312,88 288,118", "#b07be0", 3.5)}
<path d="M0 330 C70 308 130 328 200 326 C270 324 330 306 400 328 L400 400 L0 400 Z" fill="#160d24"/>
<path d="M0 362 C80 346 140 364 220 358 C290 352 340 348 400 362 L400 400 L0 400 Z" fill="#0c0716"/>
<!-- hanging gong on right -->
<line x1="332" y1="30" x2="332" y2="204" stroke="#c9a35b" stroke-width="6"/>
<circle cx="332" cy="250" r="50" fill="url(#gold)" stroke="#fff0c0" stroke-width="6"/>
<circle cx="332" cy="250" r="36" fill="none" stroke="#7a4a14" stroke-width="4" opacity="0.7"/>
<circle cx="332" cy="250" r="16" fill="#f7cf68" stroke="#7a4a14" stroke-width="4"/>
<circle cx="326" cy="244" r="5" fill="#fff3c4" opacity="0.7"/>
<path d="M288 230 q-12 20 0 40 M376 230 q12 20 0 40" stroke="${A}" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.7"/>
<!-- feather headdress behind head -->
${[
  [148, 132, -58, 112, 26, P],
  [162, 112, -38, 126, 28, A],
  [180, 100, -16, 136, 30, S],
  [200, 96, 6, 140, 30, A],
  [220, 100, 28, 132, 28, P],
  [238, 112, 48, 120, 26, S],
]
  .map(
    ([x, y, r, len, w, col]) => `
  <g transform="translate(${x} ${y}) rotate(${r - 90})">
    <path d="M0 0 C${-w} ${-len * 0.42} ${-w * 0.8} ${-len * 0.86} 0 ${-len} C${w * 0.8} ${-len * 0.86} ${w} ${-len * 0.42} 0 0 Z" fill="${col}" stroke="#2a1208" stroke-width="4"/>
    <path d="M0 -6 V${-len + 14}" stroke="#2a1208" stroke-width="3" opacity="0.6"/>
    <ellipse cx="0" cy="${-len * 0.78}" rx="${w * 0.36}" ry="${len * 0.13}" fill="#2a1208" opacity="0.7"/>
    <ellipse cx="0" cy="${-len * 0.78}" rx="${w * 0.2}" ry="${len * 0.08}" fill="${A}"/>
  </g>`,
  )
  .join("")}
<!-- torso: bare chest + sash -->
<path d="M128 400 C126 330 150 276 196 268 C244 276 268 330 266 400 Z" fill="${sk.base}" stroke="${sk.sh}" stroke-width="6"/>
<path d="M196 268 C176 286 164 312 162 344" stroke="${sk.sh}" stroke-width="4" fill="none" opacity="0.55"/>
<path d="M222 276 C246 300 256 330 258 364" stroke="${sk.sh}" stroke-width="4" fill="none" opacity="0.55"/>
<path d="M144 286 C174 322 224 338 258 304 L262 332 C224 364 170 350 134 312 Z" fill="${P}" stroke="#3a0c0a" stroke-width="4.5" stroke-linejoin="round"/>
<path d="M140 300 C176 334 226 346 260 318" stroke="${A}" stroke-width="5" fill="none" stroke-dasharray="10 6"/>
<!-- arm bands + necklace -->
<path d="M136 300 C160 320 186 330 210 328" stroke="${A}" stroke-width="5" fill="none"/>
${[152, 168, 184, 200].map((x, i) => `<path d="M${x} ${312 + i * 4} l6 16 l8 -13 Z" fill="#fff3d6" stroke="#6a4a2a" stroke-width="2.5"/>`).join("")}
<!-- neck + head -->
<rect x="180" y="204" width="32" height="48" rx="14" fill="${sk.sh}"/>
${face(196, 166, 42, sk, { look: 0, angry: true, teeth: true, brow: "#1a1012", eye: "#1a1012", blush: false })}
<!-- hair + headband wrap -->
<path d="M152 168 C150 132 168 110 196 108 C224 108 244 132 240 168 C232 144 218 134 196 134 C174 134 162 144 152 168 Z" fill="#1a1012"/>
<path d="M152 140 C176 126 218 126 242 140" stroke="${S}" stroke-width="12" fill="none" stroke-linecap="round"/>
<path d="M154 148 C178 134 218 134 242 148" stroke="${P}" stroke-width="6" fill="none" stroke-linecap="round"/>
<path d="M242 138 C270 140 292 154 314 150 C298 164 278 172 258 176 C254 160 250 148 242 138 Z" fill="${P}" stroke="#2a0a0a" stroke-width="4"/>
${[166, 184, 202, 220].map((x) => `<circle cx="${x}" cy="${137 + Math.abs(x - 196) * -0.08}" r="4" fill="${A}" stroke="#5a3a10" stroke-width="1.5"/>`).join("")}
<!-- raised right arm with mallet striking gong -->
${arm(244, 312, 304, 238, 28, sk.base, sk.sh)}
<rect x="292" y="228" width="24" height="18" rx="6" transform="rotate(-40 304 237)" fill="${A}" stroke="#5a3a10" stroke-width="3.5"/>
<g transform="rotate(36 322 196)">
  <line x1="302" y1="236" x2="342" y2="150" stroke="url(#wood)" stroke-width="10" stroke-linecap="round"/>
  <circle cx="346" cy="142" r="17" fill="${P}" stroke="${A}" stroke-width="4"/>
</g>
${hand(314, 228, 17, sk, 30)}
<!-- left arm drumming on torso side -->
${arm(142, 316, 110, 348, 28, sk.base, sk.sh)}
<rect x="94" y="338" width="24" height="18" rx="6" transform="rotate(20 106 347)" fill="${A}" stroke="#5a3a10" stroke-width="3.5"/>
${hand(92, 352, 16, sk, -20)}
<circle cx="332" cy="250" r="64" fill="none" stroke="${A}" stroke-width="4" opacity="0.5"/>
${s4(74, 108, 11, "#ffe6a3", 0.9)}${s4(96, 236, 9, "#ffd166", 0.85)}${s4(300, 70, 9, "#ffe6a3", 0.85)}${s4(90, 388, 8, "#ffd166", 0.8)}`,

  manlalala: ({ P, S, A, sk }) => `
<rect width="400" height="400" fill="url(#bg)"/>
<path d="M310 44 A58 58 0 1 0 342 146 A44 44 0 1 1 310 44 Z" fill="${A}" opacity="0.9"/>
<circle cx="200" cy="164" r="134" fill="${S}" opacity="0.16"/>
${Array.from({ length: 9 })
  .map((_, i) => {
    const x = 40 + ((i * 71) % 300);
    const y = 46 + ((i * 93) % 280);
    const sz = 10 + (i % 3) * 5;
    return `<g transform="translate(${x} ${y}) rotate(${i * 24})" opacity="0.6"><path d="M0 ${-sz} L${sz * 0.7} 0 L0 ${sz} L${-sz * 0.7} 0 Z" fill="none" stroke="${i % 2 ? "#f4d35e" : "#8fe8d8"}" stroke-width="3"/><path d="M0 ${-sz * 0.45} L${sz * 0.32} 0 L0 ${sz * 0.45} L${-sz * 0.32} 0 Z" fill="${i % 2 ? "#f4d35e" : "#8fe8d8"}" opacity="0.6"/></g>`;
  })
  .join("")}
${[
  [80, 90, "#f4d35e", -20],
  [318, 318, "#8fe8d8", 16],
  [116, 318, "#f4a6d8", 24],
]
  .map(
    ([x, y, col, r]) => `
  <g transform="translate(${x} ${y}) rotate(${r})">
    <path d="M0 0 C-18 -30 -46 -24 -44 0 C-42 22 -14 26 0 0 Z" fill="${col}" stroke="#fff6e0" stroke-width="3"/>
    <path d="M0 0 C18 -30 46 -24 44 0 C42 22 14 26 0 0 Z" fill="${col}" stroke="#fff6e0" stroke-width="3"/>
    <path d="M0 0 C-8 20 -12 36 -6 48 C4 36 8 20 0 0 Z" fill="${col}" opacity="0.85"/>
    <path d="M0 0 V-16 M0 -16 L-8 -24 M0 -16 L8 -24" stroke="#fff6e0" stroke-width="3" stroke-linecap="round"/>
  </g>`,
  )
  .join("")}
<!-- flowing hair back -->
<path d="M150 164 C118 212 112 280 132 348 C158 314 168 250 176 196 Z" fill="#17101a"/>
<path d="M250 164 C282 212 288 280 268 348 C242 314 232 250 224 196 Z" fill="#17101a"/>
<!-- torso blouse + skirt -->
<path d="M116 400 C114 332 146 278 200 268 C254 278 286 332 284 400 Z" fill="url(#cloth)" stroke="#2a0c22" stroke-width="6"/>
<path d="M200 274 V400" stroke="${A}" stroke-width="5" opacity="0.85"/>
${[0, 1, 2, 3].map((i) => `<path d="M${166 - i * 6} ${300 + i * 22} l${34 + i * 6} 18 l${34 + i * 6} -18" fill="none" stroke="${S}" stroke-width="5" stroke-linejoin="round"/>`).join("")}
<path d="M150 336 C166 328 184 328 200 336 C216 328 234 328 250 336 L250 400 H150 Z" fill="${S}" stroke="#0c2a2a" stroke-width="5"/>
${[166, 200, 234].map((x) => `<path d="M${x} 348 l12 14 l-12 14 l-12 -14 Z" fill="none" stroke="${A}" stroke-width="4"/><circle cx="${x}" cy="362" r="4" fill="${A}"/>`).join("")}
<path d="M150 336 C176 350 224 350 250 336" stroke="${A}" stroke-width="6" fill="none"/>
<!-- neck + serene face -->
<rect x="184" y="204" width="32" height="48" rx="14" fill="${sk.sh}"/>
${face(200, 166, 42, sk, { look: 0, female: true, brow: "#1c141c", eye: "#2a1a2a", lip: "#ac4846", closed: false, blush: true, tilt: 3 })}
<!-- long hair front + brass headdress -->
<path d="M156 170 C150 132 170 108 200 106 C230 108 250 132 244 170 C236 146 222 134 200 134 C178 134 164 146 156 170 Z" fill="#17101a"/>
<path d="M156 142 C178 126 222 126 244 142" stroke="${A}" stroke-width="11" fill="none" stroke-linecap="round"/>
${[166, 180, 194, 208, 222, 236].map((x, i) => `<circle cx="${x}" cy="${133 - Math.abs(x - 200) * 0.1}" r="${i % 2 ? 7 : 9}" fill="url(#gold)" stroke="#5a3a10" stroke-width="2.5"/>`).join("")}
${[186, 200, 214].map((x, i) => `<path d="M${x} ${106 + (i === 1 ? -4 : 0)} v-14" stroke="${A}" stroke-width="4" stroke-linecap="round"/><circle cx="${x}" cy="${88 + (i === 1 ? -4 : 0)}" r="5" fill="#e0625a" stroke="#5a3a10" stroke-width="2"/>`).join("")}
<path d="M244 148 C258 174 260 204 252 232" stroke="#17101a" stroke-width="12" fill="none" stroke-linecap="round"/>
<path d="M248 214 h16 M246 228 h16" stroke="${A}" stroke-width="5" stroke-linecap="round"/>
<path d="M152 150 C140 176 140 206 148 232" stroke="#17101a" stroke-width="12" fill="none" stroke-linecap="round"/>
<circle cx="160" cy="190" r="6" fill="none" stroke="${A}" stroke-width="4"/>
<!-- left hand over heart -->
${arm(154, 314, 174, 296, 26, P)}
${hand(178, 292, 15, sk, 30)}
<!-- right arm holding woven t'nalak fan -->
${arm(250, 312, 296, 250, 26, S)}
${hand(300, 246, 16, sk, -26)}
<g transform="rotate(16 316 226)">
  <path d="M300 270 L272 150 A76 76 0 0 1 372 128 L338 258 Z" fill="#8a3224" stroke="${A}" stroke-width="6" stroke-linejoin="round"/>
  <path d="M300 270 L340 146 M300 270 L318 136 M300 270 L296 134" stroke="${A}" stroke-width="3" opacity="0.6"/>
  <path d="M300 214 l16 -8 l14 12 l-16 10 Z M296 178 l15 -8 l12 12 l-15 9 Z" fill="none" stroke="#f4e3c1" stroke-width="4"/>
  <circle cx="300" cy="272" r="10" fill="url(#gold)" stroke="#5a3a10" stroke-width="3.5"/>
  <path d="M300 282 C294 300 296 318 306 332 M300 282 C284 296 280 316 284 334 M300 282 C312 300 314 318 308 334" stroke="${A}" stroke-width="5" fill="none" stroke-linecap="round"/>
</g>
<!-- glowing thread ribbons -->
<path d="M322 196 C346 170 376 178 388 206 C364 206 356 228 372 250 C342 240 322 220 322 196 Z" fill="${A}" opacity="0.55"/>
<path d="M292 196 C256 172 220 190 208 224 C234 214 258 228 244 258 C274 242 288 222 292 196 Z" fill="#8fe8d8" opacity="0.4"/>
<path d="M128 284 C96 264 74 280 58 300 C82 298 92 314 84 336 C110 318 126 302 128 284 Z" fill="#f4a6d8" opacity="0.45"/>
${s4(84, 124, 10, "#fff6d6", 0.9)}${s4(342, 330, 9, "#fff6d6", 0.85)}${s4(300, 74, 9, "#ffe6a3", 0.9)}${s4(110, 246, 8, "#ffe6a3", 0.85)}`,

  tanod: ({ P, S, A, sk }) => `
<rect width="400" height="400" fill="url(#bg)"/>
<circle cx="128" cy="104" r="60" fill="${A}" opacity="0.3"/>
<circle cx="128" cy="104" r="86" fill="${A}" opacity="0.12"/>
<!-- mist -->
<path d="M0 232 C60 212 120 228 180 226 C250 224 316 206 400 226 L400 270 L0 270 Z" fill="#d9f2e0" opacity="0.16"/>
<path d="M0 262 C74 244 140 260 210 258 C282 256 338 244 400 260 L400 300 L0 300 Z" fill="#d9f2e0" opacity="0.12"/>
<!-- water -->
<path d="M0 300 C60 286 118 302 180 300 C250 298 306 286 360 298 C376 302 388 302 400 300 L400 400 L0 400 Z" fill="#1c5a56" opacity="0.92"/>
<path d="M0 334 C70 320 126 338 196 334 C266 330 322 318 400 334 L400 400 L0 400 Z" fill="#123f42"/>
<path d="M0 366 C80 354 142 370 222 364 C294 358 346 352 400 364 L400 400 L0 400 Z" fill="#0b2c30"/>
<path d="M40 320 q22 -10 44 0 M282 330 q22 -10 44 0 M130 352 q20 -10 40 0" stroke="#bff0e0" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.55"/>
<!-- reeds / cattails -->
${[
  [34, 396, 22, 150],
  [54, 396, 30, 196],
  [72, 396, 40, 132],
  [366, 396, -24, 170],
  [348, 396, -32, 138],
]
  .map(
    ([x, y, dx, len]) => `
  <path d="M${x} ${y} C${x + dx * 0.2} ${y - len * 0.4} ${x + dx * 0.8} ${y - len * 0.7} ${x + dx} ${y - len}" stroke="#6f9a4a" stroke-width="6" fill="none" stroke-linecap="round"/>
  <rect x="${x + dx - 7}" y="${y - len - 24}" width="13" height="44" rx="6.5" fill="#6a411e" stroke="#c9a35b" stroke-width="3"/>
  ${leaf(x + dx * 0.4, y - len * 0.42, dx > 0 ? -34 : 214, 62, 10, "#5f8a44", { stroke: "#a8d08a" })}`,
  )
  .join("")}
<!-- heron at left -->
<g>
  <path d="M226 244 C210 268 200 292 196 318 M220 256 C204 262 190 256 182 244" stroke="#d9e8e2" stroke-width="7" fill="none" stroke-linecap="round"/>
  <ellipse cx="222" cy="240" rx="26" ry="16" transform="rotate(-24 222 240)" fill="#eef6f2" stroke="#8fa8a0" stroke-width="4"/>
  <path d="M196 228 C184 212 186 198 196 190 C204 184 212 188 210 196 C204 198 200 204 204 212 Z" fill="#eef6f2" stroke="#8fa8a0" stroke-width="4"/>
  <path d="M188 196 L168 204 L188 208 Z" fill="${A}" stroke="#8a6a1a" stroke-width="2.5"/>
  <circle cx="198" cy="196" r="3" fill="#1c1410"/>
</g>
<!-- quiver behind right shoulder -->
<g transform="rotate(22 290 250)">
  <rect x="274" y="196" width="30" height="96" rx="10" fill="url(#wood)" stroke="#ffe0a8" stroke-width="4"/>
  <path d="M274 216 H304" stroke="${A}" stroke-width="6"/>
  ${[-6, 6].map((dx, i) => `<line x1="${290 + dx}" y1="200" x2="${288 + dx}" y2="138" stroke="#e8d5b0" stroke-width="5" stroke-linecap="round"/><path d="M${290 + dx - 12} 156 L${288 + dx} 142 L${290 + dx + 12} 158 Z" fill="${i ? A : "#e0625a"}" stroke="#2a1a10" stroke-width="2.5"/>`).join("")}
</g>
<!-- torso poncho -->
<path d="M104 400 C102 330 138 274 198 264 C258 274 292 330 290 400 Z" fill="url(#cloth)" stroke="#102a12" stroke-width="6"/>
<path d="M132 292 C166 322 226 324 264 292" stroke="${A}" stroke-width="6" fill="none"/>
<path d="M148 336 C178 354 222 354 252 336" stroke="${S}" stroke-width="5" fill="none" opacity="0.8"/>
${[164, 200, 236].map((x) => `<path d="M${x} 356 l10 12 l-10 12 l-10 -12 Z" fill="none" stroke="${A}" stroke-width="4"/>`).join("")}
<!-- leaf clasp -->
<path d="M200 284 C186 272 186 260 200 252 C214 260 214 272 200 284 Z" fill="${A}" stroke="#5a4410" stroke-width="3.5"/>
<path d="M200 256 V282" stroke="#5a4410" stroke-width="3"/>
<!-- neck + head with scarf mask -->
<rect x="184" y="204" width="32" height="48" rx="14" fill="${sk.sh}"/>
${face(200, 166, 42, sk, { look: 1, angry: false, brow: "#1c1412", eye: "#1c1412", teeth: false, blush: false })}
<!-- scarf mask over nose + mouth -->
<path d="M160 178 C176 172 224 172 240 178 C238 202 224 218 200 220 C176 218 162 202 160 178 Z" fill="${P}" stroke="#102a12" stroke-width="5" stroke-linejoin="round"/>
<path d="M166 190 C184 184 216 184 234 190 M172 202 C188 198 212 198 228 202" stroke="${A}" stroke-width="3.5" fill="none" opacity="0.7"/>
<path d="M238 190 C262 192 280 204 298 202 C286 212 270 218 252 220 C250 208 246 198 238 190 Z" fill="${P}" stroke="#102a12" stroke-width="4"/>
<!-- hair + leaf salakot -->
<path d="M158 164 C154 132 172 108 200 106 C228 108 246 132 242 164 C232 140 218 130 200 130 C182 130 168 140 158 164 Z" fill="#1c1412"/>
<path d="M200 130 C182 150 168 172 158 198 M200 130 C218 150 232 172 242 198" stroke="#1c1412" stroke-width="9" fill="none" stroke-linecap="round"/>
<path d="M82 138 C136 130 170 104 200 62 C230 104 264 130 318 138 C260 166 140 166 82 138 Z" fill="#4f7a3a" stroke="${A}" stroke-width="5" stroke-linejoin="round"/>
<path d="M200 66 L112 144 M200 66 L154 156 M200 66 L200 160 M200 66 L246 156 M200 66 L288 144" stroke="#254a20" stroke-width="3" opacity="0.6"/>
<path d="M112 126 C156 114 244 114 288 126" stroke="${S}" stroke-width="8" fill="none" stroke-linecap="round"/>
<circle cx="200" cy="62" r="10" fill="${A}" stroke="#5a4410" stroke-width="3.5"/>
<path d="M268 116 C292 86 318 72 344 66 C328 90 310 112 286 128 Z" fill="#d9e8e2" stroke="#8fa8a0" stroke-width="3.5"/>
<!-- bow held horizontally across body -->
${arm(252, 312, 292, 290, 26, P)}
${hand(298, 286, 16, sk, 20)}
<path d="M118 320 C168 268 252 258 330 288" stroke="url(#wood)" stroke-width="13" fill="none" stroke-linecap="round"/>
<path d="M118 320 C168 268 252 258 330 288" stroke="#ffe0a8" stroke-width="4" fill="none" opacity="0.45" stroke-linecap="round"/>
<line x1="118" y1="320" x2="330" y2="288" stroke="#fff3d6" stroke-width="3" opacity="0.8"/>
<line x1="96" y1="330" x2="322" y2="282" stroke="#e8d5b0" stroke-width="6" stroke-linecap="round"/>
<polygon points="332,282 300,274 306,290" fill="url(#steel)" stroke="#ffffff" stroke-width="3"/>
<path d="M98 330 L122 314 L114 332 L122 346 Z" fill="${A}" stroke="#3a2a10" stroke-width="3"/>
<!-- left hand on bow -->
${arm(144, 326, 190, 310, 26, shade(P, -0.06))}
${hand(194, 308, 16, sk, 24)}
<!-- dragonfly -->
<g transform="translate(322 166) rotate(-18)">
  <line x1="0" y1="0" x2="30" y2="8" stroke="#8bead8" stroke-width="5" stroke-linecap="round"/>
  <circle cx="0" cy="0" r="6" fill="${A}"/>
  <path d="M6 -2 C16 -22 34 -22 32 -4 C22 -2 12 -2 6 -2 Z M8 4 C20 22 36 18 32 4 C22 4 14 4 8 4 Z" fill="#d9fbff" opacity="0.65" stroke="#8bead8" stroke-width="2.5"/>
</g>
${s4(86, 250, 9, "#eaffd0", 0.85)}${s4(306, 116, 9, "#eaffd0", 0.85)}${s4(296, 354, 9, "#ffe6a3", 0.85)}${s4(214, 304, 7, "#ffe6a3", 0.8)}`,
};

/* ================================================================== */
/*  CARD BUILDER                                                       */
/* ================================================================== */
function buildSvg(c) {
  const P = c.look.primary;
  const S = c.look.secondary;
  const A = c.look.accent || c.castColor;
  const C = c.castColor || A;
  const sk = SKINS[c.id] || SKINS.bantay;
  const rand = mulberry(hash(c.id));

  let defs = COMMON_DEFS;
  defs += lin("bg", [[0, shade(P, 0.06)], [0.5, shade(P, -0.3)], [1, shade(S, -0.62)]]);
  defs += rad("acc", [[0, C, 0.42], [0.5, C, 0.12], [1, C, 0]]);
  defs += rad("vig", [[0, "#000", 0], [0.6, "#000", 0.02], [1, "#000", 0.74]]);
  defs += lin("gold", [[0, "#ffe9a8"], [0.45, "#d9a441"], [1, "#7a4f16"]]);
  defs += lin("steel", [[0, "#ffffff"], [0.45, "#cfdbe8"], [1, "#6f8296"]]);
  defs += lin("wood", [[0, "#d9a05b"], [0.5, "#8a5a2b"], [1, "#4a2c12"]]);
  defs += lin("cloth", [[0, shade(P, 0.14)], [0.55, P], [1, shade(P, -0.3)]]);
  defs += lin("cloth2", [[0, shade(S, 0.14)], [0.55, S], [1, shade(S, -0.32)]]);
  defs += lin("skin", [[0, sk.hi], [0.6, sk.base], [1, sk.sh]]);

  let b = SCENES[c.id]({ P, S, A, C, sk });
  // floating motes to tie portrait together
  b += motes(rand, 18, { x0: 22, y0: 22, x1: 378, y1: 378, colors: [A, "#fff3d6", C], rmin: 0.8, rmax: 2.2, op: 0.75 });

  // frame
  b += `<rect x="9" y="9" width="382" height="382" rx="28" stroke="${A}" stroke-opacity="0.55" stroke-width="3"/>`;
  b += `<rect x="17" y="17" width="366" height="366" rx="22" stroke="${A}" stroke-opacity="0.22" stroke-width="1.4"/>`;
  for (const [cx, cy, sx, sy] of [[27, 27, 1, 1], [373, 27, -1, 1], [27, 373, 1, -1], [373, 373, -1, -1]]) {
    b += `<g transform="translate(${cx} ${cy}) scale(${sx} ${sy})" stroke="${A}" stroke-opacity="0.65" stroke-width="2.4" fill="none"><path d="M0 26 C0 12, 12 0, 26 0"/><path d="M6 22 C10 12, 14 10, 22 6" stroke-opacity="0.35"/><circle cx="8" cy="8" r="2.4" fill="${A}" stroke="none"/></g>`;
  }
  b += `<rect width="400" height="400" fill="url(#vig)"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400" fill="none">\n<defs>${defs}</defs>\n${b}\n</svg>\n`;
}

const missing = NEW_CHARACTERS.filter((c) => !SCENES[c.id]).map((c) => c.id);
if (missing.length) throw new Error(`Missing hero scenes: ${missing.join(", ")}`);

let count = 0;
for (const c of NEW_CHARACTERS) {
  writeFileSync(join(OUT, `char-${c.id}.svg`), buildSvg(c), "utf8");
  count++;
}
console.log(`Generated ${count} unique hero portrait cards in public/art/characters/`);
