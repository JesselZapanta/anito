/**
 * Generates full-screen (1600x900) active-hero title backgrounds for all 24
 * heroes: public/art/characters/bg-<id>.svg
 *
 * Each background embeds the hero's own portrait card (faded into a wide
 * cinematic scene built from the hero's palette) so the landing screen shows
 * the currently active hero as its full-bleed backdrop.
 *
 * Run: node --no-warnings --experimental-strip-types scripts/gen-art-hero-bg.mjs
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { NEW_CHARACTERS } from "../game/data/characters.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const OUT = join(ROOT, "public", "art", "characters");
mkdirSync(OUT, { recursive: true });

function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shade(hex, amt) {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const num = parseInt(full, 16);
  let r = (num >> 16) & 255, g = (num >> 8) & 255, b = num & 255;
  r = Math.max(0, Math.min(255, Math.round(r + amt * 255)));
  g = Math.max(0, Math.min(255, Math.round(g + amt * 255)));
  b = Math.max(0, Math.min(255, Math.round(b + amt * 255)));
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}
const f = (n) => Math.round(n * 10) / 10;

const star4 = (x, y, s, c, op = 1) =>
  `<path d="M${f(x)} ${f(y - s)} L${f(x + s * 0.24)} ${f(y - s * 0.24)} L${f(x + s)} ${f(y)} L${f(x + s * 0.24)} ${f(y + s * 0.24)} L${f(x)} ${f(y + s)} L${f(x - s * 0.24)} ${f(y + s * 0.24)} L${f(x - s)} ${f(y)} L${f(x - s * 0.24)} ${f(y - s * 0.24)} Z" fill="${c}" opacity="${op}"/>`;

const LEGACY = [
  { id: "babaylan", primary: "#2c3d6e", secondary: "#1a2747", accent: "#f2c14e", cast: "#ffd166", card: "char-babaylan.svg" },
  { id: "bagani", primary: "#8c2b1e", secondary: "#3a1814", accent: "#ffb020", cast: "#ff9a4d", card: "char-bagani.svg" },
  { id: "albularyo", primary: "#2f6b4f", secondary: "#173b2c", accent: "#8fe6a4", cast: "#8fe6a4", card: "char-albularyo.svg" },
  { id: "mandaragat", primary: "#1f6f8b", secondary: "#0e3a4d", accent: "#5fd8ff", cast: "#5fd8ff", card: "char-mandaragat.svg" },
  { id: "paraluman", primary: "#6b3fa0", secondary: "#2d1b4e", accent: "#ffb3f0", cast: "#ffb3f0", card: "char-paraluman.svg" },
];

const HEROES = [
  ...LEGACY.map((h) => ({
    id: h.id,
    primary: h.primary,
    secondary: h.secondary,
    accent: h.accent,
    cast: h.cast,
    cardPath: join(ROOT, "public", "art", h.card),
  })),
  ...NEW_CHARACTERS.map((c) => ({
    id: c.id,
    primary: c.look.primary,
    secondary: c.look.secondary,
    accent: c.look.accent || c.castColor,
    cast: c.castColor,
    cardPath: join(OUT, `char-${c.id}.svg`),
  })),
];

function cardInner(path) {
  let s = readFileSync(path, "utf8");
  // strip BOM / xml prolog if present and the outer <svg ...> wrapper
  s = s.replace(/^\uFEFF/, "");
  const open = s.indexOf(">");
  const close = s.lastIndexOf("</svg>");
  if (open < 0 || close < 0) throw new Error("Unrecognised card SVG: " + path);
  return s.slice(open + 1, close);
}

function build(h) {
  const rand = mulberry(hash(h.id + ":bg"));
  const P = h.primary;
  const S = h.secondary;
  const A = h.accent;
  const C = h.cast;
  const W = 1600;
  const H = 900;
  const SIZE = 860;
  const CX = 690;
  const CY = 16;
  const HCX = CX + SIZE * 0.5; // 1120
  const HCY = CY + SIZE * 0.42; // ~377

  let defs = `
  <linearGradient id="wbg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="${shade(P, 0.06)}"/>
    <stop offset="0.42" stop-color="${shade(P, -0.26)}"/>
    <stop offset="0.76" stop-color="${shade(S, -0.34)}"/>
    <stop offset="1" stop-color="#030a09"/>
  </linearGradient>
  <radialGradient id="wglow" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="${C}" stop-opacity="0.65"/>
    <stop offset="0.48" stop-color="${C}" stop-opacity="0.22"/>
    <stop offset="1" stop-color="${C}" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="wglow2" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="${A}" stop-opacity="0.5"/>
    <stop offset="0.55" stop-color="${A}" stop-opacity="0.14"/>
    <stop offset="1" stop-color="${A}" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="wleft" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#020908" stop-opacity="0.72"/>
    <stop offset="0.22" stop-color="#020908" stop-opacity="0.4"/>
    <stop offset="0.46" stop-color="#020908" stop-opacity="0.06"/>
    <stop offset="0.62" stop-color="#020908" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="wtop" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#020908" stop-opacity="0.38"/>
    <stop offset="0.2" stop-color="#020908" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="wbot" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0.78" stop-color="#020908" stop-opacity="0"/>
    <stop offset="1" stop-color="#020908" stop-opacity="0.55"/>
  </linearGradient>
  <radialGradient id="wvig" cx="0.56" cy="0.44" r="0.72">
    <stop offset="0.55" stop-color="#000" stop-opacity="0"/>
    <stop offset="1" stop-color="#000" stop-opacity="0.38"/>
  </radialGradient>
  <radialGradient id="wfade" cx="0.5" cy="0.5" r="0.5">
    <stop offset="0" stop-color="#fff" stop-opacity="1"/>
    <stop offset="0.56" stop-color="#fff" stop-opacity="1"/>
    <stop offset="0.82" stop-color="#fff" stop-opacity="0.72"/>
    <stop offset="1" stop-color="#fff" stop-opacity="0"/>
  </radialGradient>
  <mask id="wmask" maskUnits="userSpaceOnUse" x="${CX}" y="${CY}" width="${SIZE}" height="${SIZE}">
    <rect x="${CX}" y="${CY}" width="${SIZE}" height="${SIZE}" fill="url(#wfade)"/>
  </mask>
  <filter id="wblur" x="-40%" y="-40%" width="180%" height="180%">
    <feGaussianBlur stdDeviation="52"/>
  </filter>
  <filter id="wglowfx" x="-60%" y="-60%" width="220%" height="220%">
    <feGaussianBlur stdDeviation="8" result="b"/>
    <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
  </filter>
  `;

  let b = `<rect width="${W}" height="${H}" fill="url(#wbg)"/>`;

  // Large soft colour blobs behind the scene
  b += `<g filter="url(#wblur)" opacity="0.7">`;
  b += `<ellipse cx="${HCX}" cy="${HCY + 20}" rx="470" ry="350" fill="${C}" opacity="0.38"/>`;
  b += `<ellipse cx="${CX - 130}" cy="${H - 90}" rx="390" ry="230" fill="${A}" opacity="0.24"/>`;
  b += `<ellipse cx="${W - 120}" cy="${H - 40}" rx="330" ry="210" fill="${S}" opacity="0.42"/>`;
  b += `</g>`;

  // Decorative rings / mandala centred behind the hero
  const ringStyle = hash(h.id + ":ring") % 3;
  if (ringStyle === 0) {
    b += `<g fill="none" stroke="${A}">`;
    b += `<circle cx="${HCX}" cy="${HCY}" r="330" stroke-width="3" opacity="0.22"/>`;
    b += `<circle cx="${HCX}" cy="${HCY}" r="440" stroke-width="2.4" stroke-dasharray="10 18" opacity="0.28"/>`;
    b += `<circle cx="${HCX}" cy="${HCY}" r="560" stroke-width="1.6" opacity="0.16"/>`;
    b += `<circle cx="${HCX}" cy="${HCY}" r="660" stroke-width="1.4" stroke-dasharray="3 14" opacity="0.16"/>`;
    b += `</g>`;
  } else if (ringStyle === 1) {
    b += `<g fill="none" stroke="${C}">`;
    b += `<circle cx="${HCX}" cy="${HCY}" r="360" stroke-width="16" stroke-dasharray="2 46" stroke-linecap="round" opacity="0.38"/>`;
    b += `<circle cx="${HCX}" cy="${HCY}" r="470" stroke-width="2.6" stroke-dasharray="120 40 20 40" opacity="0.32"/>`;
    b += `<circle cx="${HCX}" cy="${HCY}" r="580" stroke-width="2" stroke-dasharray="4 16" opacity="0.24"/>`;
    b += `</g>`;
  } else {
    b += `<g fill="none" stroke="${A}" opacity="0.26">`;
    for (const r of [380, 510, 650]) {
      const pts = [];
      for (let i = 0; i < 6; i++) {
        const ang = (i / 6) * Math.PI * 2 + Math.PI / 6;
        pts.push(`${f(HCX + Math.cos(ang) * r)},${f(HCY + Math.sin(ang) * r)}`);
      }
      b += `<polygon points="${pts.join(" ")}" stroke-width="${r === 380 ? 3 : 1.8}" ${r === 510 ? 'stroke-dasharray="12 10"' : ""}/>`;
    }
    b += `</g>`;
  }

  // Radial sunburst rays coming from the hero
  const rayCount = 14 + (hash(h.id + ":rays") % 5) * 2;
  b += `<g opacity="0.42">`;
  for (let i = 0; i < rayCount; i++) {
    const a = (i / rayCount) * Math.PI * 2 + (hash(h.id + ":rot") % 100) / 160;
    const r1 = 255;
    const r2 = i % 2 === 0 ? 780 : 610;
    const w = i % 2 === 0 ? 0.07 : 0.045;
    const p1 = [HCX + Math.cos(a - w) * r1, HCY + Math.sin(a - w) * r1];
    const p2 = [HCX + Math.cos(a + w) * r1, HCY + Math.sin(a + w) * r1];
    const p3 = [HCX + Math.cos(a + w * 2.2) * r2, HCY + Math.sin(a + w * 2.2) * r2];
    const p4 = [HCX + Math.cos(a - w * 2.2) * r2, HCY + Math.sin(a - w * 2.2) * r2];
    b += `<polygon points="${p1.map(f).join(",")} ${p2.map(f).join(",")} ${p3.map(f).join(",")} ${p4.map(f).join(",")}" fill="${i % 3 === 0 ? C : A}" opacity="${i % 2 === 0 ? 0.2 : 0.12}"/>`;
  }
  b += `</g>`;

  // Diagonal shards across the left half for motion
  const shardCount = 3 + (hash(h.id + ":shards") % 3);
  for (let i = 0; i < shardCount; i++) {
    const x = -140 + i * (200 + (hash(h.id + ":sx" + i) % 70));
    const y = 80 + ((hash(h.id + ":sy" + i) % 420));
    const w = 60 + (hash(h.id + ":sw" + i) % 90);
    const len = 420 + (hash(h.id + ":sl" + i) % 280);
    const col = i % 2 === 0 ? C : A;
    b += `<polygon points="${f(x)},${f(y)} ${f(x + w)},${f(y - 40)} ${f(x + w + 190)},${f(y + len)} ${f(x + 170)},${f(y + len + 36)}" fill="${col}" opacity="${0.06 + (i % 2) * 0.04}"/>`;
  }

  // Ground silhouettes (mountains / waves) in the hero's dark tones
  const hillStyle = hash(h.id + ":hill") % 3;
  if (hillStyle === 0) {
    b += `<path d="M0 720 C190 650 330 700 500 660 C690 615 830 720 1010 690 C1190 660 1350 600 1600 670 L1600 900 L0 900 Z" fill="${shade(S, -0.5)}" opacity="0.62"/>`;
    b += `<path d="M0 770 C240 720 420 770 640 740 C860 710 1040 780 1260 740 C1400 715 1510 725 1600 750 L1600 900 L0 900 Z" fill="${shade(P, -0.62)}" opacity="0.8"/>`;
  } else if (hillStyle === 1) {
    b += `<path d="M0 700 L170 610 L310 680 L470 560 L640 690 L800 620 L980 710 L1160 590 L1330 690 L1470 630 L1600 700 L1600 900 L0 900 Z" fill="${shade(S, -0.52)}" opacity="0.55"/>`;
    b += `<path d="M0 790 L240 700 L430 770 L660 690 L900 790 L1140 710 L1370 790 L1600 730 L1600 900 L0 900 Z" fill="${shade(P, -0.65)}" opacity="0.82"/>`;
  } else {
    b += `<path d="M0 740 C150 690 260 760 400 740 C540 720 640 660 800 710 C960 760 1080 700 1240 720 C1400 740 1500 690 1600 720 L1600 900 L0 900 Z" fill="${shade(S, -0.48)}" opacity="0.6"/>`;
    b += `<path d="M0 800 C200 750 380 810 580 780 C780 750 960 820 1180 780 C1360 748 1480 780 1600 760 L1600 900 L0 900 Z" fill="${shade(P, -0.66)}" opacity="0.84"/>`;
  }
  b += `<path d="M0 742 C190 672 330 718 500 680 C690 636 830 738 1010 708 C1190 678 1350 620 1600 688" fill="none" stroke="${A}" stroke-width="2.4" opacity="0.22"/>`;

  // Motes + sparkles
  for (let i = 0; i < 44; i++) {
    const x = 20 + rand() * 1560;
    const y = 20 + rand() * 760;
    const r = 1.2 + rand() * 3.2;
    const col = [A, "#fff3d6", C, "#ffffff"][Math.floor(rand() * 4)];
    b += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 2.8)}" fill="${col}" opacity="${f(0.07 + rand() * 0.1)}"/>`;
    b += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${col}" opacity="${f(0.35 + rand() * 0.5)}"/>`;
  }
  for (let i = 0; i < 9; i++) {
    b += star4(40 + rand() * 1500, 30 + rand() * 720, 7 + rand() * 10, i % 2 ? A : "#fff3d6", 0.75);
  }
  // Streak lights in upper sky
  b += `<g stroke="${A}" stroke-linecap="round" opacity="0.32">`;
  for (let i = 0; i < 4; i++) {
    const x = 260 + i * 310 + rand() * 90;
    const y = 70 + rand() * 120;
    b += `<line x1="${f(x)}" y1="${f(y)}" x2="${f(x + 150 + rand() * 140)}" y2="${f(y - 26 - rand() * 30)}" stroke-width="${f(1.6 + rand() * 2.4)}"/>`;
  }
  b += `</g>`;

  // Left + top + bottom readability fades (in addition to CSS tints)
  b += `<rect width="${W}" height="${H}" fill="url(#wleft)"/>`;
  b += `<rect width="${W}" height="${H}" fill="url(#wtop)"/>`;

  // Embedded hero card, faded into the wide backdrop
  const inner = cardInner(h.cardPath);
  b += `<g mask="url(#wmask)"><svg x="${CX}" y="${CY}" width="${SIZE}" height="${SIZE}" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice">${inner}</svg></g>`;

  // Hero ambience in front of the faded edges + final vignette / bottom fade
  b += `<rect width="${W}" height="${H}" fill="url(#wvig)"/>`;
  b += `<rect width="${W}" height="${H}" fill="url(#wbot)"/>`;
  b += `<circle cx="${HCX}" cy="${HCY}" r="300" fill="url(#wglow)" opacity="0.5"/>`;
  b += `<g filter="url(#wglowfx)" opacity="0.85">`;
  for (let i = 0; i < 5; i++) {
    const x = 150 + rand() * 1300;
    const y = 120 + rand() * 560;
    b += star4(x, y, 8 + rand() * 9, i % 2 ? "#fff3d6" : A, 0.8);
  }
  b += `</g>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" fill="none">\n<defs>${defs}</defs>\n${b}\n</svg>\n`;
}

let count = 0;
for (const h of HEROES) {
  writeFileSync(join(OUT, `bg-${h.id}.svg`), build(h), "utf8");
  count++;
}
console.log(`Generated ${count} hero title backgrounds in public/art/characters/bg-*.svg`);
