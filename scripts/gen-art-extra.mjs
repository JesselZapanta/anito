/**
 * Generates card art for the 5 new weapons, 3 new passives and 4 new map
 * themes.
 *
 * Run: node scripts/gen-art-extra.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  COMMON_DEFS,
  OUT,
  f,
  lin,
  rad,
  squareBack,
  spark,
  mulberry,
  vigDefs,
  vig,
} from "./art-common.mjs";

const __dirname = dirname(fileURLToPath(import.meta.url));
const MAPS_DIR = join(OUT, "maps");
mkdirSync(join(OUT, "weapons"), { recursive: true });
mkdirSync(MAPS_DIR, { recursive: true });

function writeSub(folder, name, svg) {
  writeFileSync(join(OUT, folder, `${name}.svg`), svg, "utf8");
}

/* ------------------------------------------------------------------ */
/*  WEAPON CARDS                                                       */
/* ------------------------------------------------------------------ */

function weaponCard(name, accent, seed, opts, draw) {
  const { defs, body } = squareBack(accent, seed, opts);
  let d = defs;
  d += lin("steel", [[0, "#ffffff"], [0.45, "#d6e0ea"], [1, "#7e8fa2"]]);
  d += lin("gold", [[0, "#ffe9a8"], [0.5, "#d9a441"], [1, "#7a4f16"]]);
  d += lin("wood", [[0, "#b9834a"], [1, "#5a3618"]]);
  let b = body;
  b += draw();
  b += vig();
  writeSub("weapons", name, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400" fill="none">\n<defs>${d}</defs>\n${b}\n</svg>\n`);
}

// Kampilan — wide leaf-shaped blade with brass hilt
weaponCard("weapon-kampilan", "#ffd166", 71, { c0: "#3b2a14", c1: "#1c140b", c2: "#090604" }, () => {
  let s = "";
  s += `<ellipse cx="200" cy="210" rx="150" ry="52" fill="#ffd166" opacity="0.12" filter="url(#soft)"/>`;
  s += `<g transform="rotate(-34 200 200)">`;
  s += `<rect x="188" y="238" width="24" height="112" rx="10" fill="url(#wood)" stroke="#f2c14e" stroke-width="3"/>`;
  s += `<path d="M164 224 H236 C244 224 244 244 236 244 H164 C156 244 156 224 164 224 Z" fill="url(#gold)"/>`;
  s += `<circle cx="200" cy="344" r="15" fill="url(#gold)"/>`;
  s += `<path d="M172 224 C148 160, 158 70, 230 18 C270 74, 276 170, 228 224 Z" fill="url(#steel)" stroke="#ffe9a8" stroke-width="3"/>`;
  s += `<path d="M200 208 C188 146, 196 90, 222 46" stroke="#ffffff" stroke-opacity="0.6" stroke-width="4" fill="none"/>`;
  s += `<path d="M182 224 C170 178, 178 116, 208 68" stroke="#2b3646" stroke-opacity="0.35" stroke-width="3" fill="none"/>`;
  s += `</g>`;
  s += spark(96, 86, 14, "#ffe6a3", 0.9) + spark(310, 302, 12, "#ffe6a3", 0.8) + spark(312, 96, 9, "#fff6d6", 0.8);
  return s;
});

// Pana — bow with a fan of arrows
weaponCard("weapon-pana", "#9fe8d8", 72, { c0: "#143a38", c1: "#0a2426", c2: "#041012" }, () => {
  let s = "";
  s += `<ellipse cx="200" cy="200" rx="150" ry="150" fill="#9fe8d8" opacity="0.08" filter="url(#soft)"/>`;
  s += `<path d="M300 44 C196 96, 150 188, 168 280 C180 328, 222 356, 286 366" stroke="url(#gold)" stroke-width="15" stroke-linecap="round" fill="none"/>`;
  s += `<path d="M300 44 C280 140, 260 250, 286 366" stroke="#e8f4ff" stroke-opacity="0.55" stroke-width="2.4" fill="none"/>`;
  for (const [dy, dx, rot, op] of [[0, 0, -10, 1], [-16, -6, -22, 0.9], [16, -4, 2, 0.9]]) {
    s += `<g transform="translate(${dx} ${dy}) rotate(${rot} 200 200)" opacity="${op}">`;
    s += `<line x1="92" y1="200" x2="304" y2="200" stroke="url(#wood)" stroke-width="7" stroke-linecap="round"/>`;
    s += `<path d="M334 200 L300 184 L310 200 L300 216 Z" fill="#ffffff" stroke="#9fe8d8" stroke-width="2"/>`;
    s += `<path d="M104 200 L84 186 M104 200 L84 214 M112 200 L92 188 M112 200 L92 212" stroke="#9fe8d8" stroke-width="4" stroke-linecap="round"/>`;
    s += `</g>`;
  }
  s += spark(92, 92, 13, "#c9fff5", 0.9) + spark(328, 310, 10, "#c9fff5", 0.8);
  return s;
});

// Kris — wavy serpentine blade, ornate hilt
weaponCard("weapon-kris", "#ffd9a8", 73, { c0: "#35261f", c1: "#1a1210", c2: "#080605" }, () => {
  let s = "";
  s += `<ellipse cx="200" cy="200" rx="140" ry="140" fill="#ffd9a8" opacity="0.1" filter="url(#soft)"/>`;
  s += `<g transform="rotate(-28 200 200)">`;
  s += `<rect x="186" y="246" width="28" height="104" rx="12" fill="url(#wood)" stroke="#ffd9a8" stroke-width="3"/>`;
  s += `<circle cx="200" cy="352" r="17" fill="url(#gold)"/>`;
  s += `<path d="M156 226 C160 240, 240 240, 244 226 C244 214, 230 214, 226 224 C214 232, 186 232, 174 224 C170 214, 156 214, 156 226 Z" fill="url(#gold)" stroke="#7a4f16" stroke-width="2"/>`;
  s += `<path d="M174 220 C148 178, 252 148, 214 112 C194 92, 186 64, 204 30 C232 62, 262 92, 246 130 C226 172, 178 178, 200 220 Z" fill="url(#steel)" stroke="#ffe9a8" stroke-width="3"/>`;
  s += `<path d="M198 202 C206 168, 228 146, 230 112" stroke="#ffffff" stroke-opacity="0.6" stroke-width="4" fill="none"/>`;
  s += `<circle cx="204" cy="338" r="5" fill="#7a4f16"/><circle cx="196" cy="358" r="5" fill="#7a4f16"/>`;
  s += `</g>`;
  s += spark(98, 92, 13, "#ffe6a3", 0.9) + spark(314, 300, 11, "#ffe6a3", 0.85);
  return s;
});

// Batingaw — bronze church bell with sound waves
weaponCard("weapon-batingaw", "#ffe6a3", 74, { c0: "#3a2f16", c1: "#1c160b", c2: "#090603" }, () => {
  let s = "";
  s += `<ellipse cx="200" cy="200" rx="150" ry="150" fill="#ffe6a3" opacity="0.12" filter="url(#soft)"/>`;
  for (const [r, op] of [[150, 0.32], [122, 0.45], [96, 0.3]]) {
    s += `<circle cx="200" cy="176" r="${r}" stroke="#ffe6a3" stroke-opacity="${op}" stroke-width="2.6" stroke-dasharray="8 12" fill="none"/>`;
  }
  s += `<path d="M200 44 C176 44, 168 68, 166 96 L160 138 C146 160, 132 196, 120 234 C116 250, 126 262, 142 262 L258 262 C274 262, 284 250, 280 234 C268 196, 254 160, 240 138 L234 96 C232 68, 224 44, 200 44 Z" fill="url(#gold)" stroke="#fff3c9" stroke-width="3.4"/>`;
  s += `<path d="M176 92 C178 124, 170 170, 144 236" stroke="#ffffff" stroke-opacity="0.35" stroke-width="5" fill="none"/>`;
  s += `<rect x="112" y="256" width="176" height="20" rx="10" fill="#b9834a" stroke="#ffe6a3" stroke-width="3"/>`;
  s += `<circle cx="200" cy="296" r="22" fill="url(#gold)" stroke="#fff3c9" stroke-width="3"/>`;
  s += `<path d="M200 60 C190 60, 184 68, 184 78 L184 86 H216 V78 C216 68, 210 60, 200 60 Z" fill="url(#gold)" stroke="#7a4f16" stroke-width="2"/>`;
  s += spark(94, 108, 12, "#fff3c9", 0.9) + spark(312, 122, 10, "#fff3c9", 0.85) + spark(308, 320, 9, "#ffe6a3", 0.8);
  return s;
});

// Yelo — mountain frost crystal
weaponCard("weapon-yelo", "#a7e8ff", 75, { c0: "#12303f", c1: "#0a1c29", c2: "#040b12" }, () => {
  let s = "";
  s += `<ellipse cx="200" cy="200" rx="150" ry="150" fill="#a7e8ff" opacity="0.14" filter="url(#soft)"/>`;
  for (let i = 0; i < 6; i++) {
    s += `<g transform="rotate(${i * 60} 200 200)">`;
    s += `<line x1="200" y1="200" x2="200" y2="58" stroke="#dff7ff" stroke-width="7" stroke-linecap="round"/>`;
    s += `<path d="M200 92 L172 64 M200 92 L228 64 M200 132 L178 110 M200 132 L222 110" stroke="#a7e8ff" stroke-width="6" stroke-linecap="round"/>`;
    s += `</g>`;
  }
  s += `<circle cx="200" cy="200" r="34" fill="#e6fbff" stroke="#a7e8ff" stroke-width="4"/>`;
  s += `<circle cx="190" cy="190" r="10" fill="#ffffff" opacity="0.85"/>`;
  s += `<path d="M92 300 L120 268 L142 292 L168 250 L190 286 L120 336 Z" fill="#7fd3f0" opacity="0.4"/>`;
  s += `<path d="M250 316 L276 280 L298 304 L318 272 L330 316 Z" fill="#9adff5" opacity="0.35"/>`;
  s += spark(96, 92, 12, "#dff7ff", 0.9) + spark(306, 108, 10, "#dff7ff", 0.85) + spark(300, 318, 10, "#a7e8ff", 0.85);
  return s;
});

/* ------------------------------------------------------------------ */
/*  PASSIVE CARDS                                                      */
/* ------------------------------------------------------------------ */

function passiveCard(name, accent, seed, opts, draw) {
  const { defs, body } = squareBack(accent, seed, opts);
  let d = defs;
  d += lin("steel", [[0, "#ffffff"], [0.5, "#d6e0ea"], [1, "#7e8fa2"]]);
  d += lin("gold", [[0, "#ffe9a8"], [0.5, "#d9a441"], [1, "#7a4f16"]]);
  let b = body + draw() + vig();
  writeFileSync(join(OUT, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400" fill="none">\n<defs>${d}</defs>\n${b}\n</svg>\n`, "utf8");
}

// Kritiko — hunter's reticle
passiveCard("passive-kritiko", "#ffd166", 81, { c0: "#3a2c10", c1: "#1a150a", c2: "#080604" }, () => {
  let s = `<ellipse cx="200" cy="196" rx="140" ry="140" fill="#ffd166" opacity="0.12" filter="url(#soft)"/>`;
  s += `<circle cx="200" cy="196" r="118" stroke="#ffd166" stroke-width="9" fill="none"/>`;
  s += `<circle cx="200" cy="196" r="76" stroke="#ffe6a3" stroke-width="5" fill="none" stroke-dasharray="14 10"/>`;
  s += `<circle cx="200" cy="196" r="34" fill="#ffd166" opacity="0.28"/><circle cx="200" cy="196" r="18" fill="#fff3c9"/>`;
  for (const [x1, y1, x2, y2] of [[200, 44, 200, 118], [200, 274, 200, 348], [48, 196, 122, 196], [278, 196, 352, 196]]) {
    s += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#ffd166" stroke-width="10" stroke-linecap="round"/>`;
  }
  s += spark(200, 196, 30, "#fff6d6", 0.95);
  s += spark(112, 104, 11, "#ffe6a3", 0.85) + spark(300, 296, 10, "#ffe6a3", 0.8);
  return s;
});

// Sipsip — life-draining droplet with fang swirl
passiveCard("passive-sipsip", "#ff8fa3", 82, { c0: "#3a1420", c1: "#1e0b12", c2: "#090406" }, () => {
  let s = `<ellipse cx="200" cy="200" rx="140" ry="140" fill="#ff8fa3" opacity="0.14" filter="url(#soft)"/>`;
  s += `<path d="M200 46 C262 128, 304 180, 304 236 C304 296, 258 340, 200 340 C142 340, 96 296, 96 236 C96 180, 138 128, 200 46 Z" fill="#ff8fa3" opacity="0.28" stroke="#ffd0dc" stroke-width="5"/>`;
  s += `<path d="M200 118 C236 168, 260 200, 260 236 C260 272, 234 298, 200 298 C166 298, 140 272, 140 236 C140 200, 164 168, 200 118 Z" fill="#ffb3c2" opacity="0.6"/>`;
  s += `<path d="M164 238 C180 220, 220 220, 236 238 C220 256, 180 256, 164 238 Z" fill="#3a1420"/>`;
  s += `<path d="M176 234 L184 260 L192 236 Z M208 236 L216 260 L224 234 Z" fill="#fff3d6"/>`;
  s += `<circle cx="178" cy="230" r="5" fill="#ffd0dc"/><circle cx="222" cy="230" r="5" fill="#ffd0dc"/>`;
  s += `<path d="M82 180 C110 156, 128 168, 140 198 M318 180 C290 156, 272 168, 260 198" stroke="#ffd0dc" stroke-width="6" fill="none" stroke-linecap="round" opacity="0.7"/>`;
  s += spark(102, 100, 11, "#ffd0dc", 0.85) + spark(304, 104, 9, "#ffd0dc", 0.8);
  return s;
});

// Lawak — expanding aura rings
passiveCard("passive-lawak", "#8fe6d8", 83, { c0: "#123a36", c1: "#0a211f", c2: "#040d0c" }, () => {
  let s = `<ellipse cx="200" cy="200" rx="150" ry="150" fill="#8fe6d8" opacity="0.12" filter="url(#soft)"/>`;
  for (const [r, w, op, dash] of [[146, 7, 0.85, ""], [112, 6, 0.65, "12 10"], [78, 5, 0.5, ""], [46, 5, 0.4, "8 8"]]) {
    s += `<circle cx="200" cy="200" r="${r}" stroke="#8fe6d8" stroke-width="${w}" stroke-opacity="${op}" fill="none"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`;
  }
  s += `<circle cx="200" cy="200" r="22" fill="#c9fff5"/><circle cx="200" cy="200" r="42" fill="#8fe6d8" opacity="0.3"/>`;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const x1 = 200 + Math.cos(a) * 158, y1 = 200 + Math.sin(a) * 158;
    const x2 = 200 + Math.cos(a) * 182, y2 = 200 + Math.sin(a) * 182;
    s += `<line x1="${f(x1)}" y1="${f(y1)}" x2="${f(x2)}" y2="${f(y2)}" stroke="#c9fff5" stroke-width="7" stroke-linecap="round"/>`;
  }
  s += spark(92, 88, 11, "#c9fff5", 0.85) + spark(310, 306, 10, "#c9fff5", 0.8);
  return s;
});

/* ------------------------------------------------------------------ */
/*  MAP CARDS (800x450 scenes)                                         */
/* ------------------------------------------------------------------ */

function stars(rand, n, w, h) {
  let s = "";
  for (let i = 0; i < n; i++) {
    const x = rand() * w, y = rand() * h * 0.6, r = 1 + rand() * 2;
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="#fff6d6" opacity="${f(0.35 + rand() * 0.55)}"/>`;
  }
  return s;
}

function mapSvg(name, w, h, defs, body) {
  writeFileSync(join(MAPS_DIR, `${name}.svg`), `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" fill="none">\n<defs>${defs}</defs>\n${body}\n</svg>\n`, "utf8");
}

// DAGAT — moonlit sea, bangka, distant island
{
  const rand = mulberry(901);
  let d = COMMON_DEFS;
  d += lin("sky", [[0, "#06162b"], [0.55, "#0c2f46"], [1, "#155066"]]);
  d += rad("moonGlow", [[0, "#fff3c4", 0.7], [0.35, "#ffe6a3", 0.25], [1, "#ffe6a3", 0]]);
  d += lin("sea", [[0, "#0d4a5e"], [0.5, "#0a3247"], [1, "#041824"]]);
  let b = `<rect width="800" height="450" fill="url(#sky)"/>`;
  b += stars(rand, 70, 800, 450);
  b += `<circle cx="596" cy="112" r="120" fill="url(#moonGlow)"/>`;
  b += `<circle cx="596" cy="112" r="46" fill="#fff3c4"/><circle cx="612" cy="100" r="42" fill="url(#sky)" opacity="0.25"/>`;
  b += `<path d="M0 250 C120 220, 220 232, 320 252 L320 290 L0 290 Z" fill="#081c2a"/>`;
  b += `<path d="M560 250 C640 224, 730 236, 800 252 L800 290 L560 290 Z" fill="#0a2232"/>`;
  b += `<rect y="270" width="800" height="180" fill="url(#sea)"/>`;
  for (let i = 0; i < 9; i++) {
    const y = 286 + i * 19;
    b += `<path d="M${f(-20 + (i % 3) * 20)} ${y} Q100 ${y - 12} 200 ${y} T400 ${y} T600 ${y} T820 ${y}" stroke="#7fd3e8" stroke-opacity="${f(0.25 - i * 0.02)}" stroke-width="${f(5 - i * 0.3)}" fill="none"/>`;
  }
  // moon reflection
  for (let i = 0; i < 8; i++) {
    b += `<ellipse cx="${f(596 + (i % 2 ? 12 : -8))}" cy="${f(300 + i * 18)}" rx="${f(52 - i * 4)}" ry="4" fill="#ffe9a8" opacity="${f(0.45 - i * 0.045)}"/>`;
  }
  // bangka silhouette
  b += `<g transform="translate(180 322)"><path d="M0 12 C40 44, 160 44, 200 12 L184 34 C150 54, 50 54, 16 34 Z" fill="#050f16"/><path d="M22 16 C70 30, 130 30, 178 16" stroke="#0e2a38" stroke-width="4"/><line x1="100" y1="14" x2="100" y2="-62" stroke="#050f16" stroke-width="6"/><path d="M104 -58 L152 -10 L104 -10 Z" fill="#c28d45" opacity="0.8"/><path d="M96 -50 L54 -10 L96 -10 Z" fill="#e9c57a" opacity="0.7"/><line x1="100" y1="-62" x2="76" y2="-82" stroke="#050f16" stroke-width="4"/><circle cx="76" cy="-84" r="5" fill="#ffd166"/></g>`;
  // flying birds
  b += `<path d="M330 130 q12 -12 24 0 q12 -12 24 0 M420 92 q10 -10 20 0 q10 -10 20 0" stroke="#c9e8f0" stroke-width="3" fill="none" opacity="0.6"/>`;
  d += vigDefs();
  b += vig();
  mapSvg("map-dagat", 800, 450, d, b);
}

// BUNDOK — terraces, layered peaks, mist, pines
{
  const rand = mulberry(902);
  let d = COMMON_DEFS;
  d += lin("sky", [[0, "#0a1630"], [0.5, "#16314a"], [1, "#2a4a52"]]);
  d += lin("peakFar", [[0, "#274b63"], [1, "#163246"]]);
  d += lin("peakMid", [[0, "#1c3f43"], [1, "#0e2528"]]);
  d += lin("terrace", [[0, "#245a44"], [0.5, "#143c30"], [1, "#0a211e"]]);
  d += rad("moonGlow", [[0, "#fff3c4", 0.65], [0.4, "#ffe6a3", 0.22], [1, "#ffe6a3", 0]]);
  let b = `<rect width="800" height="450" fill="url(#sky)"/>`;
  b += stars(rand, 60, 800, 450);
  b += `<circle cx="628" cy="96" r="110" fill="url(#moonGlow)"/><circle cx="628" cy="96" r="40" fill="#fff3c4"/>`;
  b += `<path d="M0 280 L120 190 L210 246 L330 120 L430 230 L520 170 L640 250 L760 160 L800 210 L800 450 L0 450 Z" fill="url(#peakFar)" opacity="0.9"/>`;
  b += `<path d="M330 120 L352 152 L336 146 L326 166 L312 142 Z" fill="#d9eef5" opacity="0.5"/>`;
  b += `<path d="M0 330 L150 250 L260 306 L410 210 L540 300 L660 236 L800 320 L800 450 L0 450 Z" fill="url(#peakMid)"/>`;
  // terraces
  b += `<path d="M0 360 C160 320, 300 344, 440 330 C580 316, 690 330, 800 306 L800 450 L0 450 Z" fill="url(#terrace)"/>`;
  for (let i = 0; i < 9; i++) {
    const y = 356 + i * 12;
    b += `<path d="M0 ${y} C160 ${y - 34 + i * 2} 320 ${y - 8} 470 ${y - 24} C620 ${y - 40} 700 ${y - 24} 800 ${y - 40}" stroke="#8fd6a0" stroke-opacity="${f(0.34 - i * 0.025)}" stroke-width="3" fill="none"/>`;
  }
  // rice seedlings rows
  for (let i = 0; i < 40; i++) {
    const x = 30 + rand() * 740, y = 380 + rand() * 56;
    b += `<line x1="${f(x)}" y1="${f(y)}" x2="${f(x + (rand() - 0.5) * 8)}" y2="${f(y - 8 - rand() * 8)}" stroke="#a8e6a0" stroke-opacity="0.4" stroke-width="2.4"/>`;
  }
  // pines on left & right
  for (const [px, py, sc] of [[66, 330, 1.2], [112, 350, 0.9], [742, 322, 1.1], [704, 346, 0.8], [42, 356, 0.8]]) {
    b += `<g transform="translate(${px} ${py}) scale(${sc})"><rect x="-5" y="0" width="10" height="44" fill="#081412"/><path d="M0 -70 L34 -10 L14 -14 L44 22 L-44 22 L-14 -14 L-34 -10 Z" fill="#0b201c"/></g>`;
  }
  // mist bands
  b += `<ellipse cx="260" cy="284" rx="220" ry="22" fill="#c9e8e0" opacity="0.12" filter="url(#soft)"/><ellipse cx="600" cy="262" rx="200" ry="18" fill="#c9e8e0" opacity="0.1" filter="url(#soft)"/>`;
  // nipa hut
  b += `<g transform="translate(540 322)"><rect x="-24" y="-16" width="48" height="30" fill="#1a1410"/><path d="M-38 -14 L0 -48 L38 -14 Z" fill="#7a5a2a"/><rect x="-6" y="-2" width="12" height="16" fill="#ffd166" opacity="0.7"/></g>`;
  d += vigDefs();
  b += vig();
  mapSvg("map-bundok", 800, 450, d, b);
}

// LATIAN — marsh water, reeds, fog, fireflies
{
  const rand = mulberry(903);
  let d = COMMON_DEFS;
  d += lin("sky", [[0, "#07181c"], [0.55, "#0f2e2f"], [1, "#1c4038"]]);
  d += lin("water", [[0, "#123a3a"], [0.5, "#0a2426"], [1, "#040f11"]]);
  d += rad("moonGlow", [[0, "#d4f2e0", 0.55], [0.4, "#a7e8c8", 0.18], [1, "#a7e8c8", 0]]);
  let b = `<rect width="800" height="450" fill="url(#sky)"/>`;
  b += stars(rand, 50, 800, 300);
  b += `<circle cx="180" cy="94" r="100" fill="url(#moonGlow)"/><circle cx="180" cy="94" r="34" fill="#e6f7e8"/>`;
  // far treeline
  b += `<path d="M0 240 C60 210, 100 232, 140 214 C200 196, 240 230, 300 218 C360 204, 420 228, 500 212 C580 198, 640 226, 720 210 C760 202, 780 214, 800 208 L800 280 L0 280 Z" fill="#081a18"/>`;
  b += `<rect y="250" width="800" height="200" fill="url(#water)"/>`;
  // water ripples & lilies
  for (let i = 0; i < 12; i++) {
    const y = 268 + i * 15;
    b += `<path d="M${f(rand() * 80)} ${y} q 60 -8 120 0 t 120 0 t 120 0 t 120 0 t 120 0 t 120 0" stroke="#8fd6c0" stroke-opacity="${f(0.22 - i * 0.012)}" stroke-width="3" fill="none"/>`;
  }
  for (let i = 0; i < 9; i++) {
    const x = 80 + rand() * 640, y = 300 + rand() * 120;
    b += `<g transform="translate(${f(x)} ${f(y)})"><ellipse rx="${f(18 + rand() * 12)}" ry="${f(7 + rand() * 4)}" fill="#2e7a5e" opacity="0.7"/><path d="M0 0 L18 2" stroke="#123a2a" stroke-width="3"/></g>`;
  }
  // boardwalk
  b += `<g opacity="0.9"><path d="M250 450 L330 450 L440 300 L396 296 Z" fill="#1a1410"/><path d="M300 392 H392 M330 350 H408 M360 318 H424" stroke="#5a4424" stroke-width="4"/><line x1="398" y1="296" x2="398" y2="240" stroke="#1a1410" stroke-width="7"/><circle cx="398" cy="234" r="14" fill="#ffd166" opacity="0.4"/><circle cx="398" cy="234" r="6" fill="#ffe6a3"/></g>`;
  // reeds foreground left and right
  for (const side of [0, 1]) {
    for (let i = 0; i < 26; i++) {
      const x = side === 0 ? 8 + rand() * 170 : 632 + rand() * 160;
      const h = 80 + rand() * 150;
      const baseY = 450;
      b += `<path d="M${f(x)} ${baseY} Q${f(x + (rand() - 0.5) * 30)} ${f(baseY - h * 0.6)} ${f(x + (rand() - 0.5) * 44)} ${f(baseY - h)}" stroke="${i % 3 === 0 ? "#3e7a4a" : "#245a3a"}" stroke-width="${f(3 + rand() * 3)}" stroke-linecap="round" fill="none"/>`;
      if (i % 4 === 0) {
        b += `<ellipse cx="${f(x)}" cy="${f(baseY - h)}" rx="6" ry="18" fill="#7a5a2a"/><ellipse cx="${f(x)}" cy="${f(baseY - h - 12)}" rx="5" ry="14" fill="#9a7a45"/>`;
      }
    }
  }
  // fireflies
  for (let i = 0; i < 26; i++) {
    const x = rand() * 800, y = 180 + rand() * 240;
    b += `<circle cx="${f(x)}" cy="${f(y)}" r="9" fill="#d4ff8a" opacity="0.14"/><circle cx="${f(x)}" cy="${f(y)}" r="2.4" fill="#eaffb0" opacity="0.9"/>`;
  }
  // fog
  b += `<ellipse cx="420" cy="270" rx="360" ry="26" fill="#c9f0e0" opacity="0.1" filter="url(#soft)"/><ellipse cx="180" cy="326" rx="220" ry="20" fill="#c9f0e0" opacity="0.08" filter="url(#soft)"/>`;
  d += vigDefs();
  b += vig();
  mapSvg("map-latian", 800, 450, d, b);
}

// LUNGSOD — rainy city night, skyline, parol lanterns, wet street
{
  const rand = mulberry(904);
  let d = COMMON_DEFS;
  d += lin("sky", [[0, "#100c22"], [0.55, "#1e1638"], [1, "#3a2648"]]);
  d += lin("street", [[0, "#241d36"], [0.5, "#171226"], [1, "#0b0814"]]);
  d += rad("moonGlow", [[0, "#ffe6c4", 0.55], [0.4, "#ffb38a", 0.18], [1, "#ffb38a", 0]]);
  d += lin("win", [[0, "#ffe6a3"], [1, "#ff9a3d"]]);
  let b = `<rect width="800" height="450" fill="url(#sky)"/>`;
  b += stars(rand, 35, 800, 220);
  b += `<circle cx="650" cy="88" r="96" fill="url(#moonGlow)"/><circle cx="650" cy="88" r="36" fill="#ffe9c4"/>`;
  // skyline rows
  const buildings = [[0, 250, 70, 200, "#0e0b1c"], [60, 200, 56, 250, "#141026"], [110, 268, 80, 182, "#0c0a18"], [184, 228, 52, 222, "#181330"], [230, 180, 70, 270, "#110d22"], [296, 250, 64, 200, "#15112a"], [356, 210, 88, 240, "#0d0a1a"], [440, 244, 58, 206, "#17122c"], [494, 172, 76, 278, "#100c20"], [566, 236, 62, 214, "#141028"], [624, 200, 92, 250, "#0e0b1a"], [712, 256, 88, 194, "#15112a"]];
  for (const [x, y, w, h, col] of buildings) {
    b += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${col}"/>`;
    // lit windows
    for (let wy = y + 16; wy < y + h - 14; wy += 22) {
      for (let wx = x + 10; wx < x + w - 10; wx += 16) {
        if (rand() < 0.42) b += `<rect x="${wx}" y="${wy}" width="7" height="10" rx="1.5" fill="url(#win)" opacity="${f(0.5 + rand() * 0.45)}"/>`;
      }
    }
  }
  // road
  b += `<rect y="330" width="800" height="120" fill="url(#street)"/>`;
  b += `<path d="M0 330 H800" stroke="#6a5a8a" stroke-opacity="0.4" stroke-width="3"/>`;
  // wet reflections
  for (let i = 0; i < 14; i++) {
    const x = rand() * 800;
    b += `<rect x="${f(x)}" y="${f(336 + rand() * 30)}" width="${f(6 + rand() * 10)}" height="${f(30 + rand() * 50)}" rx="4" fill="${rand() < 0.5 ? "#ffd166" : "#ff8fb3"}" opacity="${f(0.08 + rand() * 0.1)}"/>`;
  }
  // jeepney silhouette
  b += `<g transform="translate(120 342)"><rect x="0" y="-38" width="150" height="48" rx="12" fill="#0a0816" stroke="#ffd166" stroke-opacity="0.35" stroke-width="2.5"/><rect x="14" y="-28" width="26" height="18" rx="3" fill="#2a3a5a"/><rect x="46" y="-28" width="26" height="18" rx="3" fill="#2a3a5a"/><rect x="78" y="-28" width="26" height="18" rx="3" fill="#2a3a5a"/><rect x="112" y="-28" width="26" height="18" rx="3" fill="#ffd166" opacity="0.35"/><circle cx="32" cy="14" r="12" fill="#05040a"/><circle cx="118" cy="14" r="12" fill="#05040a"/><circle cx="148" cy="-12" r="5" fill="#ffe6a3"/><rect x="0" y="-42" width="150" height="5" fill="#c9a45c" opacity="0.5"/></g>`;
  // parol lanterns strung across
  const parols = [[90, 84], [230, 110], [400, 78], [560, 104], [706, 80]];
  b += `<path d="M0 60 Q200 140 400 78 Q600 140 800 60" stroke="#c9a45c" stroke-opacity="0.4" stroke-width="2.5" fill="none"/>`;
  for (const [px, py] of parols) {
    b += `<circle cx="${px}" cy="${py}" r="34" fill="#ffd166" opacity="0.16" filter="url(#glow)"/><path d="M${px} ${py - 22} L${px + 16} ${py - 4} L${px + 22} ${py + 10} L${px} ${py + 26} L${px - 22} ${py + 10} L${px - 16} ${py - 4} Z" fill="#e2502a" stroke="#ffe6a3" stroke-width="3"/><circle cx="${px}" cy="${py}" r="6" fill="#ffe6a3"/><line x1="${px}" y1="${py + 26}" x2="${px}" y2="${py + 40}" stroke="#ffd166" stroke-width="3"/><path d="M${px - 8} ${py + 40} L${px + 8} ${py + 40}" stroke="#ffd166" stroke-width="3"/>`;
  }
  // moonlit mist & vignette
  b += `<ellipse cx="400" cy="250" rx="380" ry="22" fill="#b79bff" opacity="0.07" filter="url(#soft)"/>`;
  d += vigDefs();
  b += vig();
  mapSvg("map-lungsod", 800, 450, d, b);
}

console.log("Generated weapon/passive/map art.");
