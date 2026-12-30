/**
 * Generates PWA raster icons (pure Node: zlib PNG encoder, no dependencies) and
 * public/precache-manifest.json (the list of art / audio / icon files that the
 * service worker warms for offline play).
 *
 * Usage: node scripts/gen-pwa-assets.mjs   (also runs automatically before `npm run build`)
 */
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const PUBLIC = path.join(ROOT, "public");
const ICON_DIR = path.join(PUBLIC, "icons");

/* ------------------------------------------------------------------ */
/*  Minimal PNG encoder (RGBA, 8-bit, filter 0)                        */
/* ------------------------------------------------------------------ */
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crc]);
}
function encodePng(width, height, rgba) {
  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0;
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // colour type RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/* ------------------------------------------------------------------ */
/*  Icon artwork: golden parol star on a deep night gradient           */
/* ------------------------------------------------------------------ */
function hexToRgb(hex) {
  const n = parseInt(hex.replace("#", ""), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mix(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}
const DEEP = hexToRgb("#04100d");
const MID = hexToRgb("#0d3328");
const GOLD = hexToRgb("#f2c14e");
const GOLD_LIGHT = hexToRgb("#ffe6a3");
const RUST = hexToRgb("#c0522a");

function starPolygon(cx, cy, outer, inner, points = 5, rotation = -Math.PI / 2) {
  const pts = [];
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = rotation + (i * Math.PI) / points;
    pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
  }
  return pts;
}
function inPolygon(x, y, poly) {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
function clamp01(v) {
  return Math.max(0, Math.min(1, v));
}

/**
 * Render the ANITO icon: night gradient, soft halo, ring, five-point parol star
 * with a glowing core. `scale` shrinks artwork for maskable safe-zone icons.
 */
function renderIcon(size, { scale = 1, rounded = false, bg = true } = {}) {
  const buf = Buffer.alloc(size * size * 4);
  const cx = size / 2;
  const cy = size * 0.5;
  const R = size * 0.5 * scale;
  const star = starPolygon(cx, cy, R * 0.66, R * 0.28);
  const starInner = starPolygon(cx, cy, R * 0.42, R * 0.18);
  const radius = size * 0.46;
  const corner = size * 0.22;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const px = x + 0.5;
      const py = y + 0.5;
      const idx = (y * size + x) * 4;
      // Rounded mask (for non-maskable icons the OS/browser usually masks anyway;
      // a rounded tile gives a consistent look in lists and tabs).
      let alpha = 1;
      if (rounded) {
        const qx = Math.max(Math.abs(px - cx) - (size / 2 - corner), 0);
        const qy = Math.max(Math.abs(py - cy) - (size / 2 - corner), 0);
        if (Math.hypot(qx, qy) > corner) alpha = 0;
      }
      if (alpha === 0) {
        buf[idx + 3] = 0;
        continue;
      }
      // Background gradient + radial halo
      const dCenter = Math.hypot(px - cx, py - cy) / (size * 0.72);
      let col = mix(MID, DEEP, clamp01(dCenter * 1.25 + (py / size) * 0.25));
      const halo = Math.exp(-Math.pow(Math.hypot(px - cx, py - cy) / (size * 0.34), 2));
      col = mix(col, GOLD_LIGHT, halo * 0.22);
      // Vignette
      const vig = clamp01(Math.hypot(px - cx, py - cy) / (size * 0.72));
      col = mix(col, DEEP, vig * vig * 0.45);
      // Ring
      const dRing = Math.abs(Math.hypot(px - cx, py - cy) - radius);
      if (dRing < size * 0.012) col = mix(col, GOLD, 0.72 * (1 - dRing / (size * 0.012)));
      // Star body (two layered stars for depth)
      if (inPolygon(px, py, star)) {
        const t = clamp01((py - (cy - R * 0.66)) / (R * 1.32));
        let sc = mix(GOLD_LIGHT, GOLD, t);
        sc = mix(sc, RUST, t * 0.45);
        const edge = inPolygon(px, py, starInner) ? 1 : 0.92;
        col = mix(col, sc, edge);
      }
      // Core circle
      const dCore = Math.hypot(px - cx, py - cy);
      if (dCore < R * 0.15) col = mix(col, DEEP, 0.9);
      if (dCore < R * 0.075) col = mix(col, GOLD_LIGHT, 0.95);
      // Sparkle dots
      for (const [ox, oy, or] of [
        [-0.52, -0.3, 0.022],
        [0.48, -0.38, 0.018],
        [0.56, 0.36, 0.015],
        [-0.44, 0.44, 0.02],
      ]) {
        const dd = Math.hypot(px - (cx + ox * R), py - (cy + oy * R));
        if (dd < or * R) col = mix(col, GOLD_LIGHT, 0.85);
      }
      buf[idx] = Math.round(col[0]);
      buf[idx + 1] = Math.round(col[1]);
      buf[idx + 2] = Math.round(col[2]);
      buf[idx + 3] = 255;
    }
  }
  if (!bg) return buf;
  return buf;
}

function writeIcon(name, size, opts) {
  const png = encodePng(size, size, renderIcon(size, opts));
  fs.writeFileSync(path.join(ICON_DIR, name), png);
  return png.length;
}

/* ------------------------------------------------------------------ */
/*  Generate icons                                                     */
/* ------------------------------------------------------------------ */
fs.mkdirSync(ICON_DIR, { recursive: true });
const written = [];
written.push(["icon-192.png", writeIcon("icon-192.png", 192, { scale: 1, rounded: true })]);
written.push(["icon-512.png", writeIcon("icon-512.png", 512, { scale: 1, rounded: true })]);
written.push(["maskable-512.png", writeIcon("maskable-512.png", 512, { scale: 0.74 })]);
written.push(["apple-touch-icon.png", writeIcon("apple-touch-icon.png", 180, { scale: 1 })]);
written.push(["icon-32.png", writeIcon("icon-32.png", 32, { scale: 1.06, rounded: true })]);

/* ------------------------------------------------------------------ */
/*  Precache manifest: every art, audio and icon file                 */
/* ------------------------------------------------------------------ */
function walk(dir, base = dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full, base));
    else out.push("/" + path.relative(PUBLIC, full).split(path.sep).join("/"));
  }
  return out;
}
const files = [
  ...walk(path.join(PUBLIC, "art")),
  ...walk(path.join(PUBLIC, "audio")),
  ...walk(ICON_DIR),
  "/manifest.webmanifest",
].sort();

const hash = crypto.createHash("sha1");
let totalBytes = 0;
for (const f of files) {
  const stat = fs.statSync(path.join(PUBLIC, f.replace(/^\//, "")));
  totalBytes += stat.size;
  hash.update(f + ":" + stat.size + ";");
}
const manifest = {
  version: hash.digest("hex").slice(0, 12),
  generatedAt: new Date().toISOString(),
  count: files.length,
  totalBytes,
  files,
};
fs.writeFileSync(
  path.join(PUBLIC, "precache-manifest.json"),
  JSON.stringify(manifest, null, 2),
);

console.log(`PWA icons: ${written.map(([n, b]) => `${n} (${b}B)`).join(", ")}`);
console.log(
  `Precache manifest: ${manifest.version} — ${manifest.count} files, ${(totalBytes / 1024 / 1024).toFixed(2)} MB`,
);
