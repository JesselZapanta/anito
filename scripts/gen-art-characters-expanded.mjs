/**
 * Generates stylized hero portrait cards for the 19 expanded playable heroes
 * (public/art/characters/char-<id>.svg) from each hero's `look` recipe.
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

function weaponProp(kind, accent, primary, secondary) {
  switch (kind) {
    case "staff":
    case "lantern":
      return `<line x1="330" y1="330" x2="304" y2="96" stroke="#c9a45c" stroke-width="9" stroke-linecap="round"/><circle cx="302" cy="86" r="34" fill="${accent}" opacity="0.25" filter="url(#glowSm)"/><circle cx="302" cy="86" r="17" fill="${accent}"/><circle cx="296" cy="80" r="5" fill="#fff"/>`;
    case "spear":
      return `<line x1="332" y1="330" x2="298" y2="104" stroke="#c9a45c" stroke-width="8" stroke-linecap="round"/><path d="M298 104 L280 52 L306 84 L320 72 Z" fill="#fff3d0" stroke="${accent}" stroke-width="2"/>`;
    case "blade":
      return `<g transform="rotate(18 310 190)"><rect x="298" y="188" width="16" height="94" rx="7" fill="${accent}"/><rect x="280" y="170" width="52" height="16" rx="6" fill="#8a5a2a"/><path d="M284 170 C270 106, 286 44, 318 18 C334 70, 330 126, 318 170 Z" fill="url(#steel)" stroke="${accent}" stroke-opacity="0.6" stroke-width="2"/><path d="M302 162 C296 112, 304 68, 314 40" stroke="#ffffff" stroke-opacity="0.45" stroke-width="3"/></g>`;
    case "axe":
      return `<line x1="322" y1="326" x2="300" y2="100" stroke="#8a5a2a" stroke-width="10" stroke-linecap="round"/><path d="M300 120 C246 104, 236 62, 256 34 C284 46, 306 74, 312 116 Z" fill="url(#steel)" stroke="${accent}" stroke-width="2.5"/>`;
    case "bow":
      return `<path d="M362 44 C292 84, 264 148, 272 232 C280 292, 314 326, 356 344" stroke="${accent}" stroke-width="8" fill="none" stroke-linecap="round"/><line x1="362" y1="44" x2="356" y2="344" stroke="#fff" stroke-opacity="0.5" stroke-width="2"/><line x1="272" y1="190" x2="376" y2="190" stroke="#f2dfb0" stroke-width="4"/><path d="M382 190 L364 180 L372 190 L364 200 Z" fill="${accent}"/>`;
    case "fan":
      return `<path d="M312 272 L380 60 A190 190 0 0 0 240 128 Z" fill="${accent}" opacity="0.82" stroke="${primary}" stroke-width="3"/><path d="M312 272 L362 96 M312 272 L300 140 M312 272 L248 150" stroke="${primary}" stroke-width="2.4" opacity="0.7"/>`;
    case "shield":
      return `<circle cx="322" cy="196" r="56" fill="${secondary}" stroke="${accent}" stroke-width="8"/><circle cx="322" cy="196" r="30" fill="none" stroke="${accent}" stroke-width="3" opacity="0.6"/><circle cx="322" cy="196" r="11" fill="${accent}"/>`;
    case "drum":
      return `<ellipse cx="322" cy="196" rx="42" ry="62" fill="${secondary}" stroke="${accent}" stroke-width="5"/><ellipse cx="322" cy="140" rx="42" ry="16" fill="#f2e2c4" stroke="${accent}" stroke-width="4"/><path d="M288 176 L356 214 M356 176 L288 214" stroke="${accent}" stroke-width="3" opacity="0.7"/>`;
    default:
      return `<g transform="rotate(-10 310 196)"><rect x="270" y="130" width="80" height="112" rx="10" fill="${secondary}" stroke="${accent}" stroke-width="5"/><rect x="258" y="130" width="14" height="112" rx="5" fill="${primary}"/><path d="M292 160 H334 M292 182 H330 M292 204 H318" stroke="${accent}" stroke-width="5" stroke-linecap="round"/></g>`;
  }
}

function headgear(kind, primary, secondary, accent) {
  switch (kind) {
    case "hood":
      return `<path d="M156 176 C150 104, 198 66, 240 76 C286 86, 292 148, 280 182 C268 142, 238 122, 216 122 C192 122, 168 142, 156 176 Z" fill="${primary}" stroke="${accent}" stroke-opacity="0.5" stroke-width="3"/><path d="M158 172 C136 206, 134 248, 148 272 C164 238, 168 204, 176 178 Z" fill="${primary}" opacity="0.85"/>`;
    case "veil":
      return `<path d="M154 178 C148 104, 198 64, 240 74 C288 84, 294 148, 282 184 C270 142, 240 120, 218 120 C194 120, 168 142, 154 178 Z" fill="${primary}"/><path d="M160 168 C120 200, 116 264, 132 300 C164 262, 166 212, 176 178 Z" fill="${accent}" opacity="0.65"/>`;
    case "salakot":
    case "hat":
      return `<path d="M118 128 C160 120, 196 100, 218 66 C240 100, 276 120, 316 128 C280 146, 154 146, 118 128 Z" fill="url(#hat)" stroke="${accent}" stroke-width="4" stroke-linejoin="round"/><path d="M152 126 C182 134, 252 134, 282 126" stroke="${secondary}" stroke-width="4" fill="none" opacity="0.6"/><circle cx="218" cy="64" r="7" fill="${accent}"/>`;
    case "crown":
      return `<path d="M160 108 L154 48 L192 78 L218 28 L244 78 L282 48 L276 108 Z" fill="${accent}" stroke="${shade(accent, -0.35)}" stroke-width="4" stroke-linejoin="round"/><circle cx="218" cy="66" r="8" fill="${primary}"/>`;
    case "bandana":
      return `<path d="M158 128 C162 84, 200 66, 240 74 C268 80, 282 100, 284 124 C256 112, 188 112, 158 128 Z" fill="${accent}"/><path d="M158 128 C138 142, 126 166, 122 190 C142 174, 156 158, 170 136 Z" fill="${accent}" opacity="0.9"/>`;
    case "horned":
      return `<path d="M170 106 C150 80, 138 56, 140 26 C162 44, 178 68, 186 96 Z" fill="${accent}" stroke="${secondary}" stroke-width="3"/><path d="M266 106 C286 80, 298 56, 296 26 C274 44, 258 68, 250 96 Z" fill="${accent}" stroke="${secondary}" stroke-width="3"/>`;
    case "helmet":
      return `<path d="M160 148 C156 88, 190 64, 220 64 C252 64, 284 88, 280 148 C250 128, 192 128, 160 148 Z" fill="${secondary}" stroke="${accent}" stroke-width="4"/><rect x="206" y="42" width="26" height="34" rx="8" fill="${accent}"/>`;
    case "bun":
    case "topknot":
      return `<path d="M160 134 C160 88, 192 72, 222 74 C264 78, 282 104, 280 138 C254 116, 188 116, 160 134 Z" fill="#181320"/><circle cx="218" cy="52" r="24" fill="#181320"/><path d="M196 60 L244 60" stroke="${accent}" stroke-width="6" stroke-linecap="round"/><circle cx="218" cy="58" r="6" fill="${accent}"/>`;
    default:
      return "";
  }
}

function buildSvg(c) {
  const look = c.look;
  const P = look.primary;
  const S = look.secondary;
  const A = look.accent || c.castColor;
  const rand = mulberry(hash(c.id));
  const bg0 = shade(P, -0.05);
  const bg1 = shade(S, -0.2);
  const bg2 = "#050c0b";
  let defs = COMMON_DEFS;
  defs += lin("bg", [[0, bg0], [0.55, bg1], [1, bg2]]);
  defs += rad("acc", [[0, A, 0.38], [0.5, A, 0.12], [1, A, 0]]);
  defs += rad("vig", [[0, "#000", 0], [0.62, "#000", 0.02], [1, "#000", 0.8]]);
  defs += lin("hat", [[0, shade(A, 0.2)], [1, S]]);
  defs += lin("steel", [[0, "#f4f8ff"], [0.5, "#c2ceda"], [1, "#7d8da0"]]);
  defs += lin("torso", [[0, P], [0.6, S], [1, shade(S, -0.25)]]);
  defs += `<filter id="glowSm" x="-70%" y="-70%" width="240%" height="240%"><feGaussianBlur stdDeviation="6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

  let b = `<rect width="400" height="400" fill="url(#bg)"/>`;
  b += `<circle cx="204" cy="196" r="196" fill="url(#acc)"/>`;
  // mandala rings
  b += `<g fill="none" stroke="${A}" stroke-opacity="0.22"><circle cx="204" cy="196" r="168" stroke-width="2.4" stroke-dasharray="5 10"/><circle cx="204" cy="196" r="142" stroke-width="1.4"/><circle cx="204" cy="196" r="186" stroke-width="1"/></g>`;
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    const r1 = 150, r2 = i % 2 === 0 ? 186 : 168;
    b += `<line x1="${f(204 + Math.cos(a) * r1)}" y1="${f(196 + Math.sin(a) * r1)}" x2="${f(204 + Math.cos(a) * r2)}" y2="${f(196 + Math.sin(a) * r2)}" stroke="${A}" stroke-opacity="0.16" stroke-width="1.6"/>`;
  }
  b += motes(rand, 26, { colors: [A, "#fff3d6", P], op: 0.85 });

  // weapon prop behind/right
  b += `<g opacity="0.95">${weaponProp(look.weapon || "staff", A, P, S)}</g>`;

  // silhouette bust
  b += `<ellipse cx="204" cy="360" rx="150" ry="36" fill="#000" opacity="0.45"/>`;
  if ((look.garb || "robe") === "robe" || look.garb === "skirt") {
    b += `<path d="M138 252 C112 300, 104 344, 100 380 L308 380 C304 344, 296 300, 270 252 Z" fill="url(#torso)"/>`;
    b += `<path d="M124 336 C170 352, 238 352, 284 336" stroke="${A}" stroke-opacity="0.6" stroke-width="5" fill="none"/>`;
  } else if (look.garb === "armor") {
    b += `<path d="M134 248 C120 292, 116 332, 116 380 L292 380 C292 332, 288 292, 274 248 Z" fill="url(#torso)"/>`;
    b += `<path d="M144 262 L264 262 L280 302 L128 302 Z" fill="${shade(P, 0.12)}" stroke="${A}" stroke-width="4"/>`;
    b += `<circle cx="204" cy="284" r="14" fill="${A}"/>`;
  } else {
    b += `<path d="M136 248 C124 298, 124 342, 134 380 L180 380 L196 300 L210 300 L226 380 L274 380 C286 340, 284 296, 272 248 Z" fill="url(#torso)"/>`;
    b += `<path d="M172 380 L184 300 M236 380 L224 300" stroke="${S}" stroke-width="6" opacity="0.7"/>`;
  }
  // shoulders
  b += `<path d="M130 262 C150 226, 258 226, 278 262 C252 246, 156 246, 130 262 Z" fill="${shade(S, -0.1)}"/>`;
  // sash / emblem
  b += `<path d="M150 272 C188 300, 228 316, 268 286" stroke="${A}" stroke-width="8" fill="none" opacity="0.85" stroke-linecap="round"/>`;
  b += `<circle cx="204" cy="292" r="10" fill="${A}"/><circle cx="204" cy="292" r="18" fill="none" stroke="${A}" stroke-width="2.5" opacity="0.6"/>`;

  // neck + face
  b += `<rect x="188" y="208" width="34" height="42" rx="14" fill="#c48a5b"/>`;
  b += `<circle cx="205" cy="168" r="50" fill="url(#skin)"/>`;
  // hair back
  b += `<path d="M154 168 C150 108, 192 86, 220 92 C270 98, 278 150, 264 206 C258 178, 250 160, 240 146 C222 130, 186 130, 166 152 C160 166, 158 188, 156 208 Z" fill="#17121c"/>`;
  // face details
  b += `<path d="M178 166 Q188 158 198 164 M212 164 Q222 158 232 166" stroke="#2a1a12" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  b += `<circle cx="188" cy="172" r="5" fill="#1a1014"/><circle cx="222" cy="172" r="5" fill="#1a1014"/><circle cx="186" cy="170" r="1.6" fill="#fff"/><circle cx="220" cy="170" r="1.6" fill="#fff"/>`;
  b += `<path d="M196 194 Q205 200 214 194" stroke="#7a3b2e" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  b += `<path d="M168 202 C184 226, 230 228, 246 200 C232 220, 182 222, 168 202 Z" fill="${shade(S, -0.15)}" opacity="0.25"/>`;

  // headgear in front
  b += headgear(look.head || "hood", P, S, A);

  // foreground accent sparkles
  const sparks = [
    [70, 110], [330, 150], [86, 300], [312, 86],
  ];
  for (const [x, y] of sparks) {
    b += `<path d="M${x} ${y - 10} L${x + 2.4} ${y - 2.4} L${x + 10} ${y} L${x + 2.4} ${y + 2.4} L${x} ${y + 10} L${x - 2.4} ${y + 2.4} L${x - 10} ${y} L${x - 2.4} ${y - 2.4} Z" fill="${A}" opacity="0.75"/>`;
  }

  // frame
  b += `<rect x="9" y="9" width="382" height="382" rx="28" stroke="${A}" stroke-opacity="0.5" stroke-width="3"/>`;
  b += `<rect x="17" y="17" width="366" height="366" rx="22" stroke="${A}" stroke-opacity="0.2" stroke-width="1.4"/>`;
  for (const [cx, cy, sx, sy] of [[27, 27, 1, 1], [373, 27, -1, 1], [27, 373, 1, -1], [373, 373, -1, -1]]) {
    b += `<g transform="translate(${cx} ${cy}) scale(${sx} ${sy})" stroke="${A}" stroke-opacity="0.6" stroke-width="2.4" fill="none"><path d="M0 26 C0 12, 12 0, 26 0"/><path d="M6 22 C10 12, 14 10, 22 6" stroke-opacity="0.35"/><circle cx="8" cy="8" r="2.4" fill="${A}" stroke="none"/></g>`;
  }
  b += vig();
  defs += rad("skin", [[0, "#f0c398"], [0.65, "#d9a06b"], [1, "#b3764a"]]);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400" fill="none">\n<defs>${defs}</defs>\n${b}\n</svg>\n`;
}

let count = 0;
for (const c of NEW_CHARACTERS) {
  writeFileSync(join(OUT, `char-${c.id}.svg`), buildSvg(c), "utf8");
  count++;
}
console.log(`Generated ${count} hero portrait cards in public/art/characters/`);
