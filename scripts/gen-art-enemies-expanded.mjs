/**
 * Generates card illustrations for every expanded folklore enemy from its
 * `visual` recipe (public/art/enemies/<id>.svg).
 *
 * Run: node --no-warnings --experimental-strip-types scripts/gen-art-enemies-expanded.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { NEW_ENEMIES } from "../game/data/enemies.ts";
import { COMMON_DEFS, mulberry, f, lin, rad, motes, vigDefs, vig } from "./art-common.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = join(__dirname, "..", "public", "art", "enemies");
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
  let r = (num >> 16) & 255;
  let g = (num >> 8) & 255;
  let b = num & 255;
  r = Math.max(0, Math.min(255, Math.round(r + amt * 255)));
  g = Math.max(0, Math.min(255, Math.round(g + amt * 255)));
  b = Math.max(0, Math.min(255, Math.round(b + amt * 255)));
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

function ring(cx, cy, r, stroke, w = 2, op = 0.5, dash = "") {
  return `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" stroke="${stroke}" stroke-width="${w}" stroke-opacity="${op}"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
}

function eye(x, y, r, accent) {
  return `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 2.6)}" fill="${accent}" opacity="0.22"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${accent}"/><circle cx="${f(x - r * 0.25)}" cy="${f(y - r * 0.25)}" r="${f(r * 0.4)}" fill="#ffffff" opacity="0.85"/>`;
}

function flame(x, y, w, h, c1, c2) {
  return `<path d="M${f(x)} ${f(y)} C${f(x - w)} ${f(y - h * 0.35)}, ${f(x - w * 0.35)} ${f(y - h * 0.7)}, ${f(x)} ${f(y - h)} C${f(x + w * 0.2)} ${f(y - h * 0.65)}, ${f(x + w)} ${f(y - h * 0.4)}, ${f(x)} ${f(y)} Z" fill="url(#flame)"/><path d="M${f(x)} ${f(y - h * 0.12)} C${f(x - w * 0.4)} ${f(y - h * 0.35)}, ${f(x - w * 0.1)} ${f(y - h * 0.55)}, ${f(x)} ${f(y - h * 0.72)} C${f(x + w * 0.14)} ${f(y - h * 0.5)}, ${f(x + w * 0.42)} ${f(y - h * 0.36)}, ${f(x)} ${f(y - h * 0.12)} Z" fill="${c2}" opacity="0.9"/>`;
}

function wing(side, y = -10, color = "#222", accent = "#ffd166", s = 1) {
  return `<g transform="translate(0 ${f(y)}) scale(${side * s} ${s})"><path d="M12 -4 C60 -78, 130 -92, 164 -34 C122 -44, 106 -24, 100 0 C74 -20, 54 -10, 44 18 C36 0, 26 2, 12 14 Z" fill="${color}" stroke="${accent}" stroke-opacity="0.35" stroke-width="2.5"/><path d="M22 -8 C64 -52, 112 -64, 150 -36" stroke="${accent}" stroke-opacity="0.45" stroke-width="2"/><path d="M26 0 C58 -28, 88 -36, 116 -30" stroke="${accent}" stroke-opacity="0.3" stroke-width="1.6"/></g>`;
}

function creatureSvg(e) {
  const v = e.visual;
  const body = v.body;
  const P = v.primary;
  const S = v.secondary;
  const A = v.accent;
  let g = "";
  // ground shadow
  g += `<ellipse cx="200" cy="318" rx="128" ry="30" fill="#000" opacity="0.45"/>`;
  g += `<ellipse cx="200" cy="318" rx="104" ry="22" fill="${A}" opacity="0.14"/>`;
  // wings behind
  if (v.wings) {
    g += `<g transform="translate(200 200)">${wing(-1, -8, S, A, 0.86)}${wing(1, -8, S, A, 0.86)}</g>`;
  }
  let inner = "";
  if (body === "humanoid") {
    inner += `<path d="M-34 78 L-44 150 M34 78 L44 150" stroke="${S}" stroke-width="20" stroke-linecap="round"/>`;
    if (v.cloak) inner += `<path d="M-56 -20 C-86 60, -74 122, -58 160 L58 160 C74 122, 86 60, 56 -20 Z" fill="${P}" opacity="0.9"/>`;
    inner += `<rect x="-42" y="-24" width="84" height="112" rx="28" fill="url(#body)"/>`;
    inner += `<path d="M-40 4 L-84 58 M40 4 L86 48" stroke="${P}" stroke-width="18" stroke-linecap="round"/>`;
    inner += `<circle cx="0" cy="-66" r="38" fill="${P}"/>`;
    if (v.mask) inner += `<ellipse cx="8" cy="-64" rx="22" ry="30" fill="#f4ecd8"/>`;
    if (v.cloak) inner += `<path d="M-42 -70 A42 42 0 0 1 42 -70 C30 -88, -30 -88, -42 -70 Z" fill="${P}"/>`;
    inner += `<circle cx="-10" cy="-66" r="5" fill="${A}"/><circle cx="12" cy="-66" r="5" fill="${A}"/>`;
    if (v.fangs) inner += `<path d="M-6 -48 L-2 -34 L2 -48 M6 -48 L10 -34 L14 -48" fill="#f8f4e6"/>`;
    if (v.horns) inner += `<path d="M-26 -92 C-38 -124, -58 -132, -66 -150 C-44 -146, -26 -126, -16 -98 Z" fill="#f4ecd8"/><path d="M26 -92 C38 -124, 58 -132, 66 -150 C44 -146, 26 -126, 16 -98 Z" fill="#f4ecd8"/>`;
    if (v.crown) inner += `<path d="M-34 -100 L-38 -134 L-14 -114 L0 -146 L14 -114 L38 -134 L34 -100 Z" fill="#ffd166" stroke="#8f5a12" stroke-width="2"/>`;
  } else if (body === "hybrid") {
    // tail
    if (v.tail) inner += `<path d="M-24 80 C-78 96, -104 70, -94 24 C-86 56, -62 70, -28 66 Z" fill="${S}"/>`;
    inner += `<path d="M-26 66 L-36 148 M26 66 L36 148" stroke="${S}" stroke-width="22" stroke-linecap="round"/>`;
    inner += `<rect x="-50" y="-36" width="100" height="116" rx="34" fill="url(#body)"/>`;
    inner += `<ellipse cx="16" cy="-74" rx="52" ry="36" fill="${P}"/>`;
    inner += `<path d="M-26 -98 C-34 -140, -58 -160, -72 -170 C-46 -158, -20 -134, -8 -100 Z" fill="${S}"/><path d="M22 -102 C24 -146, 50 -166, 70 -172 C48 -150, 38 -128, 36 -100 Z" fill="${S}"/>`;
    inner += `<circle cx="34" cy="-80" r="6" fill="${A}"/><circle cx="2" cy="-80" r="6" fill="${A}"/>`;
    if (v.crown) inner += `<path d="M-34 -108 L-40 -142 L-14 -120 L4 -154 L22 -120 L46 -142 L40 -108 Z" fill="#ffd166" stroke="#8f5a12" stroke-width="2"/>`;
    if (v.fangs) inner += `<path d="M34 -66 L38 -50 L42 -66 M44 -66 L48 -52 L52 -66" fill="#f8f4e6"/>`;
  } else if (body === "beast") {
    if (v.tail) inner += `<path d="M-70 30 C-118 22, -138 -12, -126 -52 C-118 -14, -96 6, -66 10 Z" fill="${S}"/>`;
    inner += `<path d="M-46 40 L-58 134 M-8 44 L-2 136 M36 42 L28 134 M72 36 L86 130" stroke="${S}" stroke-width="22" stroke-linecap="round"/>`;
    inner += `<ellipse cx="0" cy="16" rx="98" ry="58" fill="url(#body)"/>`;
    inner += `<ellipse cx="84" cy="-18" rx="46" ry="36" fill="${P}"/>`;
    inner += `<path d="M62 -46 L92 -88 L102 -40 Z" fill="${P}"/>`;
    inner += `<circle cx="98" cy="-24" r="6" fill="${A}"/>`;
    if (v.horns) inner += `<path d="M74 -46 C82 -98, 56 -116, 44 -114 C62 -98, 62 -74, 60 -46 Z" fill="#f4ecd8"/>`;
    if (v.fangs) inner += `<path d="M112 -4 L116 12 L120 -4 M122 -4 L126 10 L130 -4" fill="#f8f4e6"/>`;
    if (v.flames) inner += flame(-60, -20, 26, 58, "#ff7a2a", "#ffe6a3") + flame(0, -30, 24, 52, "#ff7a2a", "#ffe6a3");
    if ((v.eyes || 2) > 2) for (let k = 1; k < Math.min(6, v.eyes); k++) inner += eye(52 - k * 12, -52 - k * 10, 4, A);
  } else if (body === "flying") {
    inner += `<ellipse cx="0" cy="24" rx="46" ry="64" fill="url(#body)"/>`;
    inner += `<circle cx="8" cy="-44" r="30" fill="${P}"/>`;
    inner += `<path d="M34 -48 L82 -32 L34 -20 Z" fill="${A}"/>`;
    inner += `<path d="M-12 82 L-20 120 M14 82 L22 120" stroke="${A}" stroke-width="7" stroke-linecap="round"/>`;
    inner += eye(18, -50, 5, A);
    if (v.wings) inner += `<path d="M-30 -6 C-90 -66, -150 -42, -160 8 C-118 -14, -86 0, -64 34 C-56 8, -46 0, -30 14 Z" fill="${S}" stroke="${A}" stroke-opacity="0.35" stroke-width="2.5"/><path d="M30 -6 C90 -66, 150 -42, 160 8 C118 -14, 86 0, 64 34 C56 8, 46 0, 30 14 Z" fill="${S}" stroke="${A}" stroke-opacity="0.35" stroke-width="2.5"/>`;
    if (v.crown) inner += `<path d="M-18 -76 L-22 -104 L-6 -88 L4 -112 L14 -88 L30 -104 L26 -76 Z" fill="#ffd166"/>`;
  } else if (body === "serpent") {
    inner += `<path d="M-134 70 C-110 18, -70 36, -48 60 C-16 90, 12 28, -6 4 C-28 -24, 18 -64, 58 -32 C84 -10, 74 26, 52 42 C40 52, 28 46, 26 34" stroke="${P}" stroke-width="42" stroke-linecap="round" fill="none"/>`;
    inner += `<path d="M-134 70 C-110 18, -70 36, -48 60 C-16 90, 12 28, -6 4 C-28 -24, 18 -64, 58 -32 C84 -10, 74 26, 52 42" stroke="${S}" stroke-width="14" stroke-linecap="round" stroke-dasharray="4 22" fill="none" opacity="0.8"/>`;
    inner += `<ellipse cx="66" cy="-46" rx="50" ry="34" fill="${P}" transform="rotate(-12 66 -46)"/>`;
    inner += `<path d="M52 -14 L118 -2 L58 16 Z" fill="${S}"/>`;
    inner += `<path d="M52 -74 C58 -112, 36 -128, 22 -126 C44 -112, 42 -92, 38 -70 Z" fill="${A}"/>`;
    inner += eye(76, -52, 6, A);
    if (v.horns || v.crown) inner += `<path d="M46 -76 L26 -136 L60 -88 Z" fill="${A}"/><path d="M62 -76 L64 -134 L84 -84 Z" fill="${A}"/>`;
  } else if (body === "giant") {
    inner += `<path d="M-72 66 L-80 150 M72 66 L80 150" stroke="${S}" stroke-width="34" stroke-linecap="round"/>`;
    inner += `<rect x="-86" y="-58" width="172" height="140" rx="48" fill="url(#body)"/>`;
    inner += `<path d="M-76 -22 L-132 68 M76 -22 L132 62" stroke="${S}" stroke-width="34" stroke-linecap="round"/>`;
    inner += `<circle cx="0" cy="-86" r="42" fill="${P}"/>`;
    inner += `<circle cx="-16" cy="-88" r="6" fill="${A}"/><circle cx="16" cy="-88" r="6" fill="${A}"/>`;
    if (v.horns) inner += `<path d="M-26 -116 C-38 -156, -64 -168, -76 -178 C-46 -168, -22 -144, -10 -118 Z" fill="#f4ecd8"/><path d="M26 -116 C38 -156, 64 -168, 76 -178 C46 -168, 22 -144, 10 -118 Z" fill="#f4ecd8"/>`;
    if (v.crown) inner += `<path d="M-36 -122 L-42 -164 L-14 -138 L0 -176 L14 -138 L42 -164 L36 -122 Z" fill="#ffd166" stroke="#8f5a12" stroke-width="2"/>`;
    if (v.bones) inner += `<path d="M-52 0 Q0 26 52 0 M-50 26 Q0 52 50 26 M-44 52 Q0 76 44 52" stroke="#f4ecd8" stroke-width="6" stroke-linecap="round" opacity="0.8"/>`;
  } else if (body === "spirit") {
    inner += `<path d="M0 -132 C76 -104, 96 -30, 82 40 C72 92, 60 122, 26 152 C6 124, 10 96, -10 158 C-42 122, -58 100, -70 44 C-90 -30, -68 -104, 0 -132 Z" fill="url(#body)"/>`;
    inner += `<ellipse cx="4" cy="-42" rx="38" ry="46" fill="#080a10" opacity="0.78"/>`;
    inner += eye(-6, -46, 6, A) + eye(18, -46, 6, A);
    if (v.cloak) inner += `<path d="M-62 -20 C-110 46, -104 108, -78 144 C-58 98, -50 40, -46 -6 Z" fill="${P}" opacity="0.85"/>`;
    if (v.crown) inner += `<path d="M-32 -124 L-38 -160 L-14 -138 L0 -172 L14 -138 L38 -160 L32 -124 Z" fill="#ffd166"/>`;
    if (v.fangs) inner += `<path d="M-4 -24 L0 -8 L4 -24 M10 -24 L14 -8 L18 -24" fill="#f8f4e6"/>`;
  } else if (body === "object") {
    inner += `<path d="M-96 66 C-112 -18, -70 -84, -14 -100 C40 -116, 92 -72, 98 -14 C108 46, 70 100, 4 104 C-44 108, -84 100, -96 66 Z" fill="url(#body)"/>`;
    inner += `<path d="M-46 -34 L0 8 L48 -28 M0 8 L10 68" stroke="${A}" stroke-opacity="0.45" stroke-width="5" fill="none" stroke-linejoin="round"/>`;
    if (v.shell) inner += `<path d="M-52 10 C-46 -32, 0 -44, 24 -20 C44 0, 34 38, 0 44 C-28 48, -46 36, -52 10 Z" stroke="${S}" stroke-width="8" fill="none"/><path d="M-38 4 C-30 -18, -2 -24, 12 -10 C24 2, 18 24, 0 28" stroke="${S}" stroke-width="6" fill="none"/>`;
    if (v.orb) inner += `<circle cx="0" cy="-12" r="30" fill="${A}" opacity="0.28"/><circle cx="0" cy="-12" r="17" fill="${A}"/><circle cx="-5" cy="-18" r="5" fill="#fff"/>`;
    inner += eye(-26, 14, 6, A) + eye(26, 14, 6, A);
  } else if (body === "plant") {
    inner += `<rect x="-26" y="-30" width="52" height="164" rx="20" fill="url(#body)"/>`;
    for (const [rot, col] of [[-58, P], [-28, S], [0, P], [28, S], [58, P]]) {
      inner += `<g transform="translate(0 -36) rotate(${rot})"><ellipse cx="0" cy="-78" rx="24" ry="66" fill="${col}"/><path d="M0 -16 L0 -132" stroke="${A}" stroke-opacity="0.35" stroke-width="2.5"/></g>`;
    }
    inner += eye(-12, 20, 6, A) + eye(14, 20, 6, A);
    inner += `<path d="M-24 52 C-86 58, -102 100, -94 142 M24 52 C86 58, 102 100, 94 142" stroke="${S}" stroke-width="8" fill="none" stroke-linecap="round"/>`;
  } else if (body === "aquatic") {
    inner += `<path d="M-86 16 C-150 40, -160 90, -148 120 C-120 84, -100 78, -82 82 Z" fill="${S}"/>`;
    inner += `<path d="M-42 -52 C-16 -112, 36 -112, 52 -46 Z" fill="${S}"/>`;
    inner += `<ellipse cx="-4" cy="16" rx="100" ry="62" fill="url(#body)"/>`;
    inner += `<path d="M-30 -30 L-12 62 M12 -42 L26 70 M46 -42 L58 56" stroke="${S}" stroke-opacity="0.4" stroke-width="5"/>`;
    inner += eye(56, -2, 7, A);
    inner += `<path d="M70 24 C46 42, 22 42, 4 28" stroke="#ffffff" stroke-opacity="0.5" stroke-width="5" stroke-linecap="round" fill="none"/>`;
  } else {
    inner += `<circle cx="0" cy="16" r="86" fill="url(#body)"/>${eye(-24, 6, 7, A)}${eye(24, 6, 7, A)}`;
  }

  // Extra shared features
  if (v.flames) {
    inner += flame(-58, -96, 24, 56, "#ff7a2a", "#ffe6a3") + flame(0, -112, 28, 66, "#ff7a2a", "#ffe6a3") + flame(56, -96, 24, 56, "#ff7a2a", "#ffe6a3");
  }
  if (v.orb) {
    if (body !== "object") inner += `<circle cx="86" cy="-62" r="30" fill="${A}" opacity="0.25"/><circle cx="86" cy="-62" r="14" fill="${A}"/><circle cx="82" cy="-66" r="4" fill="#fff"/>`;
  }
  // Multi-eye overlay for humanoid/spirit/giant
  if ((body === "humanoid" || body === "spirit" || body === "giant") && (v.eyes || 2) > 2) {
    const n = Math.min(6, v.eyes || 2);
    for (let k = 0; k < n; k++) {
      const x = (k - (n - 1) / 2) * 14;
      inner += eye(x, body === "giant" ? -88 : -62, 3.4, A);
    }
  }
  if (v.halo) {
    inner += `<ellipse cx="0" cy="-128" rx="62" ry="18" fill="none" stroke="#ffe6a3" stroke-width="7" opacity="0.85" filter="url(#glowSm)"/>`;
  }
  // boss size bump
  const scale = 1.22 * (e.boss ? 1.16 : 1);
  return { bodyGroup: `<g transform="translate(200 196) scale(${f(scale)})">${inner}</g>`, wingsPre: g };
}

function buildEnemySvg(e) {
  const v = e.visual;
  const rand = mulberry(hash(e.id));
  const A = v.accent;
  const P = v.primary;
  const S = v.secondary;
  const bg0 = shade(S, -0.18);
  const bg1 = shade(S, -0.46);
  const bg2 = "#040b0a";
  let defs = COMMON_DEFS;
  defs += lin("bg", [[0, bg0], [0.55, bg1], [1, bg2]]);
  defs += rad("acc", [[0, A, 0.34], [0.5, A, 0.1], [1, A, 0]]);
  defs += rad("vig", [[0, "#000", 0], [0.62, "#000", 0], [1, "#000", 0.78]]);
  defs += rad("ground", [[0, A, 0.5], [1, A, 0]]);
  defs += lin("body", [[0, P], [0.6, S], [1, shade(S, -0.25)]]);
  defs += lin("flame", [[0, "#ff7a2a", 0.9], [1, "#ffe6a3", 0]]);
  defs += `<filter id="glowSm" x="-70%" y="-70%" width="240%" height="240%"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

  let b = `<rect width="400" height="400" fill="url(#bg)"/>`;
  b += `<circle cx="200" cy="188" r="190" fill="url(#acc)"/>`;
  // decorative concentric rings + rays
  b += ring(200, 188, 158, A, 2, 0.22, "5 10") + ring(200, 188, 134, A, 1.4, 0.16) + ring(200, 188, 182, A, 1, 0.12);
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2;
    const r1 = 140;
    const r2 = i % 2 === 0 ? 184 : 164;
    b += `<line x1="${f(200 + Math.cos(a) * r1)}" y1="${f(188 + Math.sin(a) * r1)}" x2="${f(200 + Math.cos(a) * r2)}" y2="${f(188 + Math.sin(a) * r2)}" stroke="${A}" stroke-opacity="0.16" stroke-width="1.6"/>`;
  }
  b += motes(rand, 24, { colors: [A, P, "#fff3d6"], op: 0.85 });
  // boss/legendary extra sigil
  if (e.boss) {
    b += ring(200, 188, 176, "#ffd166", 3, 0.5, "14 10");
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2 + 0.4;
      b += `<circle cx="${f(200 + Math.cos(a) * 176)}" cy="${f(188 + Math.sin(a) * 176)}" r="5" fill="#ffd166" opacity="0.8"/>`;
    }
  }
  const { bodyGroup, wingsPre } = creatureSvg(e);
  b += wingsPre;
  b += bodyGroup;
  // bottom shade + frame
  b += `<rect x="0" y="300" width="400" height="100" fill="url(#foot)"/>`;
  b += `<rect x="9" y="9" width="382" height="382" rx="28" stroke="${A}" stroke-opacity="0.42" stroke-width="3"/>`;
  b += `<rect x="17" y="17" width="366" height="366" rx="22" stroke="${A}" stroke-opacity="0.18" stroke-width="1.4"/>`;
  // okir-style corner flourishes
  for (const [cx, cy, sx, sy] of [[27, 27, 1, 1], [373, 27, -1, 1], [27, 373, 1, -1], [373, 373, -1, -1]]) {
    b += `<g transform="translate(${cx} ${cy}) scale(${sx} ${sy})" stroke="${A}" stroke-opacity="0.55" stroke-width="2.4" fill="none"><path d="M0 26 C0 12, 12 0, 26 0"/><path d="M6 22 C10 12, 14 10, 22 6" stroke-opacity="0.35"/><circle cx="8" cy="8" r="2.4" fill="${A}" stroke="none"/></g>`;
  }
  // class/rarity pips bottom-left
  const pips = e.classification === "legendary" || e.boss ? 4 : e.classification === "elite" ? 3 : e.classification === "ranged" || e.classification === "flying" || e.classification === "ambush" ? 2 : 1;
  for (let i = 0; i < pips; i++) {
    b += `<path d="M${34 + i * 16} 366 l6 -6 l6 6 l-6 6 z" fill="${e.boss ? "#ffd166" : A}" opacity="${0.55 + (i / pips) * 0.4}"/>`;
  }
  // difficulty pips bottom-right
  for (let i = 0; i < 5; i++) {
    b += `<circle cx="${366 - i * 12}" cy="366" r="3.6" fill="${i < e.difficulty ? "#ffd166" : "#ffffff"}" opacity="${i < e.difficulty ? 0.85 : 0.18}"/>`;
  }
  // vignette overlay
  b += vig();
  defs += lin("foot", [[0, "#000", 0], [1, "#000", 0.55]]);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400" fill="none">\n<defs>${defs}</defs>\n${b}\n</svg>\n`;
}

let count = 0;
for (const e of NEW_ENEMIES) {
  writeFileSync(join(OUT, `${e.id}.svg`), buildEnemySvg(e), "utf8");
  count++;
}
console.log(`Generated ${count} enemy card illustrations in public/art/enemies/`);
