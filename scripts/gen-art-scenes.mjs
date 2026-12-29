import {
  COMMON_DEFS,
  f,
  lin,
  motes,
  mulberry,
  rad,
  save,
  spark,
  vig,
  vigDefs,
} from "./art-common.mjs";

function stars(rand, count, x1, y1, colors = ["#fff6d6", "#ffe6a3", "#bfe9ff"]) {
  let s = "";
  for (let i = 0; i < count; i++) {
    const x = rand() * x1;
    const y = rand() * y1;
    const r = 0.6 + rand() * 1.8;
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${colors[Math.floor(rand() * colors.length)]}" opacity="${f(0.35 + rand() * 0.6)}"/>`;
  }
  return s;
}

function palm(x, baseY, height, lean, color, rand) {
  const topX = x + lean;
  const topY = baseY - height;
  let s = `<g fill="${color}">`;
  s += `<path d="M${x - 8} ${baseY} C ${x - 4 + lean * 0.3} ${f(baseY - height * 0.4)}, ${x + lean * 0.7} ${f(baseY - height * 0.75)}, ${topX} ${topY} L ${topX + 9} ${topY + 6} C ${x + lean * 0.7 + 10} ${f(baseY - height * 0.7)}, ${x + 6} ${f(baseY - height * 0.35)}, ${x + 8} ${baseY} Z"/>`;
  for (let i = 0; i < 8; i++) {
    const a = -2.85 + i * 0.52 + (rand() - 0.5) * 0.2;
    const len = 66 + rand() * 36;
    const ex = topX + Math.cos(a) * len;
    const ey = topY + Math.sin(a) * len * 0.75 + len * 0.28;
    const cx = topX + Math.cos(a) * len * 0.5;
    const cy = topY + Math.sin(a) * len * 0.5 - len * 0.28;
    s += `<path d="M${topX} ${topY} Q ${f(cx)} ${f(cy)} ${f(ex)} ${f(ey)} Q ${f(cx)} ${f(cy + 12)} ${topX} ${topY + 6} Z"/>`;
  }
  s += `<circle cx="${topX}" cy="${topY + 6}" r="9"/></g>`;
  return s;
}

function parol(cx, cy, r, glowId = "parolGlow", core = "#ffd166") {
  let s = `<g>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${r * 2.5}" fill="url(#${glowId})"/>`;
  // 5-point star
  let pts = "";
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 === 0 ? r : r * 0.55;
    pts += `${f(cx + Math.cos(a) * rr)},${f(cy + Math.sin(a) * rr)} `;
  }
  s += `<polygon points="${pts}" fill="${core}" stroke="#b3261e" stroke-width="${r * 0.12}" stroke-linejoin="round"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="${r * 0.26}" fill="#b3261e"/><circle cx="${cx}" cy="${cy}" r="${r * 0.12}" fill="#fff6d6"/>`;
  // tails
  s += `<g stroke="${core}" stroke-width="${r * 0.1}" stroke-linecap="round"><line x1="${cx - r * 0.4}" y1="${cy + r * 0.8}" x2="${cx - r * 0.7}" y2="${cy + r * 1.7}"/><line x1="${cx}" y1="${cy + r * 0.9}" x2="${cx}" y2="${cy + r * 2.0}"/><line x1="${cx + r * 0.4}" y1="${cy + r * 0.8}" x2="${cx + r * 0.7}" y2="${cy + r * 1.7}"/></g>`;
  s += `</g>`;
  return s;
}

function nipaHut(x, baseY, w, h, rand, lit = true) {
  // x = center, baseY = ground line
  let s = `<g>`;
  const bodyW = w * 0.72;
  // posts
  s += `<g stroke="#1a140c" stroke-width="${w * 0.045}"><line x1="${x - bodyW * 0.44}" y1="${baseY}" x2="${x - bodyW * 0.44}" y2="${baseY - h * 0.34}"/><line x1="${x + bodyW * 0.44}" y1="${baseY}" x2="${x + bodyW * 0.44}" y2="${baseY - h * 0.34}"/></g>`;
  // walls (bamboo)
  s += `<rect x="${x - bodyW / 2}" y="${baseY - h * 0.7}" width="${bodyW}" height="${h * 0.4}" fill="#2a2a1c" stroke="#0c0e08" stroke-width="${w * 0.018}"/>`;
  s += `<g stroke="#46422c" stroke-width="2" opacity="0.6">${Array.from({ length: 5 }, (_, i) => `<line x1="${x - bodyW / 2}" y1="${f(baseY - h * 0.68 + i * h * 0.075)}" x2="${x + bodyW / 2}" y2="${f(baseY - h * 0.68 + i * h * 0.075)}"/>`).join("")}</g>`;
  // window
  if (lit) {
    const ww = w * 0.2;
    s += `<rect x="${x - ww / 2}" y="${baseY - h * 0.6}" width="${ww}" height="${ww * 0.9}" fill="#ffcf6e" stroke="#3a2410" stroke-width="3"/>`;
    s += `<circle cx="${x}" cy="${baseY - h * 0.52}" r="${ww * 1.9}" fill="url(#warmGlow)"/>`;
    s += `<line x1="${x}" y1="${baseY - h * 0.6}" x2="${x}" y2="${baseY - h * 0.6 + ww * 0.9}" stroke="#3a2410" stroke-width="2.4"/><line x1="${x - ww / 2}" y1="${baseY - h * 0.55}" x2="${x + ww / 2}" y2="${baseY - h * 0.55}" stroke="#3a2410" stroke-width="2.4"/>`;
  }
  // ladder
  s += `<g stroke="#3a2c16" stroke-width="${w * 0.02}"><line x1="${x + bodyW * 0.2}" y1="${baseY}" x2="${x + bodyW * 0.12}" y2="${baseY - h * 0.3}"/><line x1="${x + bodyW * 0.32}" y1="${baseY}" x2="${x + bodyW * 0.24}" y2="${baseY - h * 0.3}"/></g>`;
  // roof (layered thatch)
  const roofTop = baseY - h * 1.32;
  const roofW = w * 0.95;
  const roofBase = baseY - h * 0.66;
  s += `<path d="M${x} ${roofTop} L ${x - roofW / 2} ${roofBase} L ${x + roofW / 2} ${roofBase} Z" fill="#26301f" stroke="#0b0f08" stroke-width="${w * 0.025}" stroke-linejoin="round"/>`;
  s += `<path d="M${x} ${roofTop + h * 0.08} L ${x - roofW * 0.36} ${roofBase - h * 0.04} L ${x + roofW * 0.36} ${roofBase - h * 0.04} Z" fill="#38442a" opacity="0.8"/>`;
  // thatch layers
  s += `<g stroke="#0f150c" stroke-width="3" opacity="0.7">${Array.from({ length: 4 }, (_, i) => {
    const t = (i + 1) / 5;
    const yy = roofTop + (roofBase - roofTop) * t;
    const half = (roofW / 2) * t;
    return `<path d="M${f(x - half)} ${f(yy)} Q ${x} ${f(yy + 8)} ${f(x + half)} ${f(yy)}" fill="none"/>`;
  }).join("")}</g>`;
  // crossed finial
  s += `<g stroke="#3a2c16" stroke-width="${w * 0.035}" stroke-linecap="round"><line x1="${x - w * 0.1}" y1="${roofTop - h * 0.08}" x2="${x + w * 0.12}" y2="${roofTop + h * 0.06}"/><line x1="${x + w * 0.1}" y1="${roofTop - h * 0.08}" x2="${x - w * 0.12}" y2="${roofTop + h * 0.06}"/></g>`;
  s += `</g>`;
  return s;
}

/* ================================================================== */
/*  MAP: BARYO                                                         */
/* ================================================================== */
{
  const rand = mulberry(101);
  const W = 800;
  const H = 450;
  let d = COMMON_DEFS;
  d += lin("sky", [
    [0, "#05131d"],
    [0.55, "#0c2a32"],
    [1, "#154038"],
  ]);
  d += lin("ground", [
    [0, "#16382c"],
    [0.5, "#0c241d"],
    [1, "#04100c"],
  ]);
  d += rad("moonG", [
    [0, "#fff3c4", 0.9],
    [0.4, "#f7e3a1", 0.35],
    [1, "#f7e3a1", 0],
  ]);
  d += rad("warmGlow", [
    [0, "#ffcf6e", 0.6],
    [0.5, "#ff9a3d", 0.2],
    [1, "#ff9a3d", 0],
  ]);
  d += rad("parolGlow", [
    [0, "#ffd166", 0.6],
    [0.5, "#ff8a3d", 0.22],
    [1, "#ff8a3d", 0],
  ]);
  d += lin("mist", [
    [0, "#9fe0d0", 0],
    [0.5, "#9fe0d0", 0.18],
    [1, "#9fe0d0", 0],
  ]);
  d += vigDefs();
  let b = `<rect width="${W}" height="${H}" fill="url(#sky)"/>`;
  b += stars(rand, 90, W, 250);
  // moon
  b += `<circle cx="640" cy="92" r="150" fill="url(#moonG)"/>`;
  b += `<circle cx="640" cy="92" r="58" fill="#f7ecc9"/>`;
  b += `<circle cx="620" cy="78" r="11" fill="#d9c79d" opacity="0.6"/><circle cx="662" cy="106" r="15" fill="#d9c79d" opacity="0.5"/><circle cx="650" cy="66" r="7" fill="#d9c79d" opacity="0.55"/>`;
  // cloud wisps
  b += `<g fill="#0b222b" opacity="0.75"><ellipse cx="520" cy="118" rx="110" ry="12"/><ellipse cx="160" cy="70" rx="130" ry="10"/><ellipse cx="720" cy="150" rx="80" ry="9"/></g>`;
  // distant mountains
  b += `<path d="M0 286 L 90 236 L 170 264 L 260 222 L 350 268 L 450 240 L 560 276 L 660 236 L 760 270 L 800 256 L 800 320 L 0 320 Z" fill="#0a1f23"/>`;
  b += `<path d="M0 302 C 120 278 240 292 360 282 C 480 272 620 292 800 276 L 800 330 L 0 330 Z" fill="#0c241f"/>`;
  // mid palm trees
  b += palm(110, 312, 150, -18, "#06151a", rand);
  b += palm(720, 316, 130, 16, "#06151a", rand);
  // ground
  b += `<rect x="0" y="300" width="${W}" height="${H - 300}" fill="url(#ground)"/>`;
  b += `<path d="M0 300 C 160 292 300 306 420 300 C 560 294 680 304 800 296 L 800 330 L 0 330 Z" fill="#0a1e18"/>`;
  // clearing glow & path
  b += `<ellipse cx="400" cy="396" rx="300" ry="62" fill="#3a3420" opacity="0.4"/>`;
  b += `<ellipse cx="400" cy="398" rx="170" ry="34" fill="#0a1a14" opacity="0.5"/>`;
  // faint mandala
  b += `<g stroke="#f2c14e" stroke-opacity="0.22" fill="none"><ellipse cx="400" cy="400" rx="150" ry="30" stroke-width="1.6" stroke-dasharray="5 8"/><ellipse cx="400" cy="400" rx="110" ry="22" stroke-width="1.2"/><ellipse cx="400" cy="400" rx="60" ry="12" stroke-width="1.2"/></g>`;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    b += `<line x1="${f(400 + Math.cos(a) * 158)}" y1="${f(400 + Math.sin(a) * 31)}" x2="${f(400 + Math.cos(a) * 180)}" y2="${f(400 + Math.sin(a) * 36)}" stroke="#f2c14e" stroke-opacity="0.18" stroke-width="1.6"/>`;
  }
  // huts
  b += nipaHut(214, 352, 150, 112, rand, true);
  b += nipaHut(566, 346, 118, 92, rand, true);
  b += nipaHut(402, 328, 86, 62, rand, false);
  // fence foreground
  b += `<g>`;
  for (let x = -10; x <= 820; x += 46) {
    b += `<rect x="${x}" y="352" width="9" height="54" rx="3" fill="#1c2a1b"/><circle cx="${x + 4.5}" cy="354" r="5" fill="#263a24"/>`;
  }
  b += `<rect x="0" y="366" width="800" height="7" fill="#263820"/><rect x="0" y="386" width="800" height="6" fill="#1c2c1a"/>`;
  b += `</g>`;
  // hanging parol across the sky
  b += `<path d="M40 40 Q 240 110 400 66 Q 560 110 760 40" stroke="#0c1c16" stroke-width="3" fill="none"/>`;
  b += parol(190, 86, 25);
  b += parol(400, 82, 32);
  b += parol(610, 86, 25);
  // mist
  b += `<rect x="0" y="284" width="800" height="44" fill="url(#mist)"/>`;
  // fireflies
  b += motes(rand, 46, {
    x0: 20,
    y0: 300,
    x1: 780,
    y1: 440,
    colors: ["#ffe08a", "#f2ffb3", "#ffb347"],
    rmin: 1,
    rmax: 2.6,
    op: 0.95,
  });
  // foreground grass
  b += `<g stroke="#0a1e14" stroke-width="4" stroke-linecap="round" opacity="0.9">${Array.from({ length: 40 }, () => {
    const x = rand() * 800;
    const y = 446;
    const l = 14 + rand() * 26;
    return `<path d="M${f(x)} ${y} Q ${f(x + (rand() - 0.5) * 20)} ${f(y - l * 0.6)} ${f(x + (rand() - 0.5) * 34)} ${f(y - l)}"/>`;
  }).join("")}</g>`;
  b += vig();
  save("map-baryo", W, H, d, b);
}

/* ================================================================== */
/*  MAP: GUBAT                                                         */
/* ================================================================== */
{
  const rand = mulberry(102);
  const W = 800;
  const H = 450;
  let d = COMMON_DEFS;
  d += lin("sky", [
    [0, "#04141a"],
    [0.5, "#0a2624"],
    [1, "#0c2e26"],
  ]);
  d += lin("ground", [
    [0, "#122e26"],
    [0.5, "#0a1c18"],
    [1, "#030b09"],
  ]);
  d += lin("trunk", [
    [0, "#26301f"],
    [0.5, "#141c13"],
    [1, "#080d08"],
  ]);
  d += lin("canopy", [
    [0, "#124034"],
    [1, "#061a16"],
  ]);
  d += rad("shroom", [
    [0, "#b9fff0", 0.9],
    [0.4, "#3fe0d0", 0.45],
    [1, "#3fe0d0", 0],
  ]);
  d += lin("mist", [
    [0, "#9fe8d8", 0],
    [0.5, "#9fe8d8", 0.16],
    [1, "#9fe8d8", 0],
  ]);
  d += rad("moonG", [
    [0, "#d9fff4", 0.5],
    [1, "#d9fff4", 0],
  ]);
  d += vigDefs();
  let b = `<rect width="${W}" height="${H}" fill="url(#sky)"/>`;
  // moon glow + light shafts
  b += `<circle cx="470" cy="30" r="240" fill="url(#moonG)"/>`;
  b += `<g fill="#c9fff0" opacity="0.06"><path d="M430 0 L 520 0 L 300 450 L 140 450 Z"/><path d="M560 0 L 620 0 L 560 450 L 440 450 Z"/><path d="M360 0 L 400 0 L 130 450 L 80 450 Z"/></g>`;
  // background trunks silhouettes
  b += `<g fill="#071814" opacity="0.8"><path d="M240 0 L 280 0 L 264 320 L 232 320 Z"/><path d="M330 0 L 352 0 L 346 280 L 328 280 Z"/><path d="M400 0 L 430 0 L 420 320 L 396 320 Z"/><path d="M470 0 L 490 0 L 486 300 L 466 300 Z"/></g>`;
  // canopy top
  b += `<g fill="url(#canopy)"><ellipse cx="70" cy="10" rx="170" ry="86"/><ellipse cx="300" cy="-10" rx="150" ry="70"/><ellipse cx="760" cy="0" rx="190" ry="96"/><ellipse cx="520" cy="-20" rx="130" ry="56"/></g>`;
  // hanging vines
  b += `<g stroke="#0a1f18" stroke-width="4" fill="none" stroke-linecap="round"><path d="M170 40 C 176 100 160 140 172 190"/><path d="M216 20 C 210 80 226 120 218 160"/><path d="M318 30 C 322 90 310 120 318 170"/><path d="M590 40 C 582 110 600 160 590 210"/><path d="M660 30 C 668 100 654 140 664 180"/></g>`;
  b += `<g fill="#1c5a44"><ellipse cx="172" cy="192" rx="6" ry="11"/><ellipse cx="218" cy="162" rx="6" ry="11"/><ellipse cx="318" cy="172" rx="6" ry="11"/><ellipse cx="590" cy="212" rx="6" ry="11"/><ellipse cx="664" cy="182" rx="6" ry="11"/></g>`;
  // giant balete tree right
  b += `<g>`;
  b += `<path d="M580 450 C 610 400 618 340 606 280 C 592 210 610 130 650 60 L 720 30 C 690 110 682 190 690 260 C 698 340 692 400 724 450 Z" fill="url(#trunk)" stroke="#050b07" stroke-width="5"/>`;
  // buttress roots
  b += `<path d="M580 450 C 540 420 496 408 452 404 C 502 398 548 404 588 416 Z" fill="#101810"/><path d="M724 450 C 760 424 790 414 800 410 L 800 440 C 780 436 754 438 724 450 Z" fill="#101810"/>`;
  b += `<g stroke="#0a110b" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.8"><path d="M622 430 C 626 360 620 290 628 220 C 634 170 646 120 660 80"/><path d="M672 430 C 666 360 676 300 668 240"/></g>`;
  // hollow with eyes
  b += `<ellipse cx="648" cy="252" rx="20" ry="26" fill="#030806"/><circle cx="642" cy="250" r="3.4" fill="#8ff2e0"/><circle cx="656" cy="250" r="3.4" fill="#8ff2e0"/><circle cx="642" cy="250" r="9" fill="url(#shroom)" opacity="0.6"/><circle cx="656" cy="250" r="9" fill="url(#shroom)" opacity="0.6"/>`;
  // branches
  b += `<path d="M646 70 C 600 46 548 40 500 56 L 508 68 C 552 56 596 62 640 88 Z" fill="#101810"/><path d="M690 60 C 730 40 770 44 800 62 L 800 84 C 766 64 730 62 700 82 Z" fill="#101810"/>`;
  b += `</g>`;
  // left twisted tree
  b += `<path d="M0 450 L 0 200 C 30 230 46 290 56 340 C 62 380 58 420 44 450 Z" fill="url(#trunk)" stroke="#050b07" stroke-width="5"/>`;
  b += `<path d="M10 210 C 50 176 100 168 150 182 L 146 198 C 100 186 58 194 24 226 Z" fill="#101810"/>`;
  // ground
  b += `<rect x="0" y="336" width="${W}" height="${H - 336}" fill="url(#ground)"/>`;
  b += `<path d="M0 338 C 120 322 250 346 400 336 C 540 326 660 344 800 330 L 800 360 L 0 360 Z" fill="#0a1d17"/>`;
  // winding path & pond
  b += `<path d="M330 450 C 340 414 392 402 420 378 C 444 358 480 352 512 344 L 540 352 C 486 368 452 380 430 406 C 408 432 396 442 388 450 Z" fill="#1c2c20" opacity="0.65"/>`;
  b += `<ellipse cx="300" cy="404" rx="86" ry="20" fill="#0d3a3c" opacity="0.8"/><ellipse cx="284" cy="400" rx="40" ry="7" fill="#9fe8d8" opacity="0.2"/>`;
  // roots across ground
  b += `<g fill="none" stroke="#14200f" stroke-width="12" stroke-linecap="round"><path d="M520 368 C 450 360 380 376 310 372"/><path d="M600 380 C 660 372 720 386 800 380"/><path d="M80 380 C 140 366 190 384 240 378"/></g>`;
  // mossy rocks
  b += `<g fill="#22342b" stroke="#0a130e" stroke-width="3"><ellipse cx="126" cy="416" rx="45" ry="24"/><ellipse cx="182" cy="430" rx="28" ry="16"/><ellipse cx="652" cy="414" rx="40" ry="22"/></g>`;
  b += `<g fill="#3d7a50" opacity="0.65"><ellipse cx="126" cy="404" rx="30" ry="10"/><ellipse cx="652" cy="404" rx="24" ry="8"/></g>`;
  // glowing mushrooms
  const shrooms = [
    [166, 392, 1.1],
    [214, 372, 0.8],
    [468, 408, 1.2],
    [512, 398, 0.8],
    [722, 392, 1],
    [88, 366, 0.7],
    [580, 376, 0.6],
  ];
  for (const [x, y, s] of shrooms) {
    b += `<g transform="translate(${x} ${y}) scale(${s})">`;
    b += `<circle cx="0" cy="-16" r="46" fill="url(#shroom)" opacity="0.75"/>`;
    b += `<ellipse cx="0" cy="4" rx="16" ry="5" fill="#04100c" opacity="0.6"/>`;
    b += `<path d="M-3 0 C -4 -8 -2 -14 0 -16 C 2 -14 4 -8 3 0 Z" fill="#b9d9c9"/>`;
    b += `<path d="M-18 -14 C -18 -32 18 -32 18 -14 C 10 -9 -10 -9 -18 -14 Z" fill="#3fe0d0" stroke="#0c5a55" stroke-width="2"/>`;
    b += `<circle cx="-6" cy="-20" r="3" fill="#e6fff8"/><circle cx="6" cy="-17" r="2.4" fill="#e6fff8"/><circle cx="0" cy="-24" r="1.8" fill="#e6fff8"/>`;
    b += `</g>`;
  }
  // mist bands
  b += `<rect x="0" y="300" width="800" height="60" fill="url(#mist)"/>`;
  b += `<rect x="0" y="366" width="800" height="46" fill="url(#mist)" opacity="0.7"/>`;
  // rune circle hint on ground
  b += `<g stroke="#8ff2e0" stroke-opacity="0.18" fill="none"><ellipse cx="400" cy="410" rx="130" ry="26" stroke-width="1.6" stroke-dasharray="5 9"/><ellipse cx="400" cy="410" rx="86" ry="16" stroke-width="1.2"/></g>`;
  // wisps
  b += motes(rand, 44, {
    x0: 30,
    y0: 260,
    x1: 770,
    y1: 440,
    colors: ["#8ff2e0", "#d4fff4", "#a9ffcf", "#ffe08a"],
    rmin: 1,
    rmax: 2.8,
    op: 0.95,
  });
  // foreground ferns
  b += `<g stroke="#07160f" stroke-width="5" stroke-linecap="round" opacity="0.9">${Array.from({ length: 46 }, () => {
    const x = rand() * 800;
    const y = 448;
    const l = 16 + rand() * 28;
    return `<path d="M${f(x)} ${y} Q ${f(x + (rand() - 0.5) * 22)} ${f(y - l * 0.6)} ${f(x + (rand() - 0.5) * 40)} ${f(y - l)}"/>`;
  }).join("")}</g>`;
  b += vig();
  save("map-gubat", W, H, d, b);
}

/* ================================================================== */
/*  SHOP HEADER                                                        */
/* ================================================================== */
{
  const rand = mulberry(103);
  const W = 800;
  const H = 450;
  let d = COMMON_DEFS;
  d += lin("wall", [
    [0, "#0a1f1c"],
    [0.6, "#0e2a24"],
    [1, "#061310"],
  ]);
  d += lin("counter", [
    [0, "#8a5a2c"],
    [0.5, "#5b3818"],
    [1, "#2a180a"],
  ]);
  d += lin("shelf", [
    [0, "#6d4520"],
    [1, "#2c180a"],
  ]);
  d += rad("lamp", [
    [0, "#ffe6a3", 0.9],
    [0.35, "#ffb347", 0.45],
    [1, "#ffb347", 0],
  ]);
  d += rad("jarGold", [
    [0, "#fff6d6", 0.95],
    [0.5, "#ffd166", 0.55],
    [1, "#ffd166", 0],
  ]);
  d += rad("jarGreen", [
    [0, "#eafff0", 0.95],
    [0.5, "#7ee08f", 0.5],
    [1, "#7ee08f", 0],
  ]);
  d += rad("jarPink", [
    [0, "#fff0f8", 0.95],
    [0.5, "#ff9ad5", 0.5],
    [1, "#ff9ad5", 0],
  ]);
  d += vigDefs();
  let b = `<rect width="${W}" height="${H}" fill="url(#wall)"/>`;
  // wall planks
  b += `<g stroke="#061310" stroke-width="3" opacity="0.7">${Array.from({ length: 9 }, (_, i) => `<line x1="${i * 100}" y1="0" x2="${i * 100}" y2="${H}"/>`).join("")}</g>`;
  // shelves (back)
  for (const y of [128, 232]) {
    b += `<rect x="330" y="${y}" width="450" height="14" rx="3" fill="url(#shelf)"/>`;
    b += `<rect x="330" y="${y + 14}" width="450" height="6" fill="#0a0704" opacity="0.6"/>`;
  }
  b += `<rect x="330" y="118" width="450" height="6" fill="#8a5c2c" opacity="0.4"/>`;
  // helper: jar
  const jar = (x, y, w, h, glow, cap = "#3a2410") => {
    return `<g><circle cx="${x}" cy="${y - h * 0.45}" r="${w * 1.1}" fill="url(#${glow})" opacity="0.8"/><path d="M${x - w * 0.36} ${y} L ${x - w * 0.5} ${y - h * 0.7} C ${x - w * 0.5} ${y - h} ${x - w * 0.2} ${y - h} ${x - w * 0.22} ${y - h * 1.04} L ${x + w * 0.22} ${y - h * 1.04} C ${x + w * 0.2} ${y - h} ${x + w * 0.5} ${y - h} ${x + w * 0.5} ${y - h * 0.7} L ${x + w * 0.36} ${y} Z" fill="#8a6a44" opacity="0.9" stroke="#2a1a0c" stroke-width="3"/><path d="M${x - w * 0.34} ${y - h * 0.62} L ${x + w * 0.34} ${y - h * 0.62} L ${x + w * 0.26} ${y - h * 0.2} L ${x - w * 0.26} ${y - h * 0.2} Z" fill="#ffd166" opacity="0.65"/><rect x="${x - w * 0.24}" y="${y - h * 1.14}" width="${w * 0.48}" height="${h * 0.12}" rx="3" fill="${cap}"/><path d="M${x - w * 0.3} ${y - h * 0.8} C ${x - w * 0.36} ${y - h * 0.6} ${x - w * 0.3} ${y - h * 0.4} ${x - w * 0.26} ${y - h * 0.3}" stroke="#fff" stroke-opacity="0.4" stroke-width="3" fill="none"/></g>`;
  };
  // shelf items top row
  b += jar(370, 128, 44, 64, "jarGold");
  b += jar(436, 128, 36, 52, "jarGreen", "#1c4a2c");
  b += jar(498, 128, 40, 58, "jarPink", "#4a1c38");
  // little parol on shelf
  b += `<g><circle cx="566" cy="86" r="44" fill="url(#lamp)"/><polygon points="566,62 573,78 590,78 577,88 582,104 566,94 550,104 555,88 542,78 559,78" fill="#ffd166" stroke="#b3261e" stroke-width="3" stroke-linejoin="round"/></g>`;
  // books/boxes on top right
  b += `<g><rect x="628" y="76" width="46" height="52" rx="4" fill="#5a2a2a" stroke="#2a1010" stroke-width="3"/><rect x="638" y="70" width="26" height="58" rx="4" fill="#2c4a5a" stroke="#10202a" stroke-width="3"/><rect x="622" y="96" width="58" height="8" fill="#f2c14e" opacity="0.7"/><rect x="690" y="84" width="54" height="44" rx="4" fill="#3a4a2a" stroke="#18240f" stroke-width="3"/><path d="M700 96 H 734 M700 108 H 724" stroke="#f2c14e" stroke-width="3" opacity="0.7"/></g>`;
  // hanging charms & amulets from top
  b += `<g stroke="#c89444" stroke-width="2.6" fill="none"><line x1="700" y1="0" x2="700" y2="34"/><line x1="744" y1="0" x2="744" y2="52"/><line x1="764" y1="0" x2="764" y2="26"/></g>`;
  b += `<g><circle cx="700" cy="48" r="16" fill="#f2c14e" stroke="#6f3f0f" stroke-width="3"/><circle cx="700" cy="48" r="6" fill="#5a1a14"/><path d="M744 52 L 754 78 L 744 92 L 734 78 Z" fill="#b3261e" stroke="#4a0c0a" stroke-width="3"/><path d="M754 0 L 774 18 L 764 34 L 744 18 Z" fill="#3a8f6a" stroke="#0f3a28" stroke-width="3"/></g>`;
  // shelf items second row
  b += jar(372, 232, 46, 64, "jarGreen", "#1c4a2c");
  b += jar(444, 232, 40, 54, "jarGold");
  b += jar(508, 232, 44, 62, "jarPink", "#4a1c38");
  b += jar(574, 232, 36, 48, "jarGold", "#3a2410");
  // basket & scrolls
  b += `<g><path d="M620 232 L 690 232 L 678 210 L 632 210 Z" fill="#8a5c2c" stroke="#2c180a" stroke-width="3"/><path d="M636 204 L 674 204 M640 196 L 670 196" stroke="#5b3818" stroke-width="5" stroke-linecap="round"/></g>`;
  b += `<g><rect x="706" y="176" width="52" height="56" rx="6" fill="#c9b27a" stroke="#4a3a18" stroke-width="3" transform="rotate(8 732 204)"/><path d="M716 192 H 754 M714 208 H 752" stroke="#6a5630" stroke-width="3" transform="rotate(8 732 204)"/></g>`;
  // counter front
  b += `<rect x="0" y="336" width="${W}" height="${H - 336}" fill="url(#counter)"/>`;
  b += `<rect x="0" y="332" width="${W}" height="18" rx="4" fill="#a06a34"/>`;
  b += `<rect x="0" y="348" width="${W}" height="8" fill="#2a180a" opacity="0.65"/>`;
  b += `<g stroke="#3a220e" stroke-width="3" opacity="0.7">${Array.from({ length: 7 }, (_, i) => `<line x1="${40 + i * 120}" y1="356" x2="${40 + i * 120}" y2="450"/>`).join("")}</g>`;
  // warm lamp glows
  b += `<circle cx="150" cy="90" r="170" fill="url(#lamp)" opacity="0.8"/>`;
  b += `<circle cx="600" cy="110" r="150" fill="url(#lamp)" opacity="0.45"/>`;
  // hanging lamps
  b += `<g><line x1="120" y1="0" x2="120" y2="46" stroke="#3a2410" stroke-width="4"/><path d="M86 66 C 86 44 154 44 154 66 L 144 82 L 96 82 Z" fill="#f2c14e" stroke="#5d350c" stroke-width="4"/><ellipse cx="120" cy="84" rx="24" ry="10" fill="#fff3c4"/><circle cx="120" cy="86" r="34" fill="url(#lamp)"/></g>`;
  b += `<g><line x1="470" y1="0" x2="470" y2="40" stroke="#3a2410" stroke-width="3.4"/><path d="M444 54 C 444 38 496 38 496 54 L 488 66 L 452 66 Z" fill="#d98a2b" stroke="#5d350c" stroke-width="3.4"/><ellipse cx="470" cy="68" rx="18" ry="8" fill="#fff3c4"/><circle cx="470" cy="70" r="26" fill="url(#lamp)"/></g>`;
  // shopkeeper behind counter (left-center)
  b += `<g>`;
  // body / apron shirt
  b += `<path d="M196 336 C 200 270 236 236 276 232 C 316 236 350 270 356 336 Z" fill="#2f3e66" stroke="#0e1428" stroke-width="4"/>`;
  b += `<path d="M232 336 C 234 296 252 274 276 270 C 300 274 318 296 320 336 Z" fill="#d9c9a4" stroke="#5a4a2a" stroke-width="3"/>`;
  // back hair
  b += `<ellipse cx="276" cy="188" rx="56" ry="54" fill="#d9dcd6"/>`;
  // neck
  b += `<rect x="262" y="224" width="28" height="26" fill="#b07b52"/>`;
  // face
  b += `<path d="M276 132 C 308 132 324 156 322 190 C 320 220 302 240 276 242 C 250 240 232 220 230 190 C 228 156 244 132 276 132 Z" fill="#d9a878" stroke="#7e5434" stroke-width="3.4"/>`;
  // eyes
  b += `<g><path d="M250 184 Q 260 176 270 184 Q 260 190 250 184 Z" fill="#f7efe0"/><circle cx="261" cy="184" r="4.4" fill="#2a1c12"/><path d="M302 184 Q 292 176 282 184 Q 292 190 302 184 Z" fill="#f7efe0"/><circle cx="291" cy="184" r="4.4" fill="#2a1c12"/><path d="M246 172 Q 258 166 270 172 M306 172 Q 294 166 282 172" stroke="#eef0ea" stroke-width="6" stroke-linecap="round" fill="none"/></g>`;
  // nose & smile
  b += `<path d="M276 188 C 270 200 268 206 276 210" stroke="#8a5f3c" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  b += `<path d="M258 220 Q 276 228 294 220" stroke="#6a3a24" stroke-width="3.4" fill="none" stroke-linecap="round"/>`;
  // mustache & beard
  b += `<path d="M244 214 C 254 204 268 208 276 216 C 284 208 298 204 308 214 C 300 226 288 224 276 220 C 264 224 252 226 244 214 Z" fill="#f4f5f0" stroke="#c9ccc2" stroke-width="2"/>`;
  b += `<path d="M246 220 C 246 250 260 282 276 300 C 292 282 306 250 306 220 C 294 230 286 230 276 226 C 266 230 258 230 246 220 Z" fill="#eef0ea" stroke="#c9ccc2" stroke-width="2.6"/>`;
  // straw hat
  b += `<ellipse cx="276" cy="138" rx="94" ry="20" fill="#b3854a" stroke="#5c3c1a" stroke-width="3.4"/><path d="M276 58 L 196 134 Q 276 160 356 134 Z" fill="#d9b77c" stroke="#5c3c1a" stroke-width="3.4"/><path d="M232 112 Q 276 130 320 112 M214 124 Q 276 144 338 124" stroke="#7c4e1e" stroke-width="2.6" opacity="0.6" fill="none"/><circle cx="276" cy="58" r="7" fill="#f2c14e" stroke="#5d350c" stroke-width="2.4"/>`;
  b += `</g>`;
  // counter props: coin pouch, scales, small glowing jar
  b += `<g><ellipse cx="430" cy="330" rx="30" ry="12" fill="#2a180a"/><path d="M408 328 C 406 306 434 296 452 306 C 464 314 458 330 444 334 Z" fill="#7a4a24" stroke="#2a180a" stroke-width="3"/><path d="M416 306 L 428 298 L 442 302" stroke="#f2c14e" stroke-width="3" fill="none"/><circle cx="438" cy="304" r="7" fill="#f2c14e" stroke="#5d350c" stroke-width="2.4"/></g>`;
  b += `<g transform="translate(690 302)"><line x1="0" y1="-42" x2="0" y2="24" stroke="#c89444" stroke-width="5"/><line x1="-36" y1="-28" x2="36" y2="-28" stroke="#c89444" stroke-width="5"/><path d="M-36 -28 L -52 2 L -20 2 Z" fill="#f2c14e" stroke="#5d350c" stroke-width="3"/><path d="M36 -28 L 20 2 L 52 2 Z" fill="#f2c14e" stroke="#5d350c" stroke-width="3"/><rect x="-18" y="22" width="36" height="10" rx="4" fill="#f2c14e" stroke="#5d350c" stroke-width="3"/></g>`;
  b += jar(556, 334, 42, 50, "jarGold");
  // warm dust motes
  b += motes(rand, 30, {
    x0: 40,
    y0: 40,
    x1: 760,
    y1: 420,
    colors: ["#ffe6a3", "#ffd166", "#fff3c4"],
    rmin: 1,
    rmax: 2.6,
    op: 0.8,
  });
  b += spark(168, 150, 8, "#fff3c4") + spark(624, 64, 8, "#fff3c4");
  b += vig();
  save("shop-header", W, H, d, b);
}

/* ================================================================== */
/*  TITLE KEY ART                                                      */
/* ================================================================== */
{
  const rand = mulberry(104);
  const W = 1600;
  const H = 900;
  let d = COMMON_DEFS;
  d += lin("sky", [
    [0, "#04101a"],
    [0.45, "#0a232c"],
    [0.78, "#123b34"],
    [1, "#0c2823"],
  ]);
  d += lin("ground", [
    [0, "#123026"],
    [0.5, "#0a1f19"],
    [1, "#030b09"],
  ]);
  d += lin("robe", [
    [0, "#3d5496"],
    [0.55, "#243462"],
    [1, "#121b39"],
  ]);
  d += lin("hat", [
    [0, "#fbe6ac"],
    [0.55, "#d3a053"],
    [1, "#96622a"],
  ]);
  d += lin("skin", [
    [0, "#e7b383"],
    [1, "#c48a5b"],
  ]);
  d += lin("cap", [
    [0, "#7a1e1e"],
    [1, "#3a0d0d"],
  ]);
  d += rad("moonG", [
    [0, "#fff3c4", 0.9],
    [0.35, "#f7e3a1", 0.4],
    [1, "#f7e3a1", 0],
  ]);
  d += rad("warmGlow", [
    [0, "#ffcf6e", 0.6],
    [0.5, "#ff9a3d", 0.2],
    [1, "#ff9a3d", 0],
  ]);
  d += rad("parolGlow", [
    [0, "#ffd166", 0.65],
    [0.5, "#ff8a3d", 0.24],
    [1, "#ff8a3d", 0],
  ]);
  d += rad("shroom", [
    [0, "#8ff2e0", 0.8],
    [1, "#8ff2e0", 0],
  ]);
  d += rad("orbG", [
    [0, "#fffbe6", 0.98],
    [0.35, "#ffe08a", 0.65],
    [0.7, "#ffb347", 0.22],
    [1, "#ffb347", 0],
  ]);
  d += rad("heroHalo", [
    [0, "#ffe6a3", 0.42],
    [0.55, "#f2c14e", 0.14],
    [1, "#f2c14e", 0],
  ]);
  d += lin("mist", [
    [0, "#8fd8c8", 0],
    [0.5, "#8fd8c8", 0.22],
    [1, "#8fd8c8", 0],
  ]);
  d += vigDefs();
  let b = `<rect width="${W}" height="${H}" fill="url(#sky)"/>`;
  b += stars(rand, 190, W, 480);
  // moon
  b += `<circle cx="1260" cy="176" r="300" fill="url(#moonG)"/>`;
  b += `<circle cx="1260" cy="176" r="112" fill="#f7ecc9"/>`;
  b += `<circle cx="1220" cy="150" r="22" fill="#d9c79d" opacity="0.55"/><circle cx="1300" cy="204" r="30" fill="#d9c79d" opacity="0.45"/><circle cx="1282" cy="128" r="13" fill="#d9c79d" opacity="0.5"/><circle cx="1216" cy="216" r="10" fill="#d9c79d" opacity="0.5"/>`;
  // cloud bands
  b += `<g fill="#0b222b" opacity="0.8"><ellipse cx="1010" cy="222" rx="240" ry="20"/><ellipse cx="1440" cy="276" rx="190" ry="16"/><ellipse cx="300" cy="130" rx="220" ry="15"/><ellipse cx="760" cy="92" rx="200" ry="12"/></g>`;
  // distant mountains
  b += `<path d="M0 590 L 150 500 L 290 552 L 420 470 L 560 548 L 700 494 L 860 560 L 1010 486 L 1180 556 L 1330 500 L 1480 560 L 1600 520 L 1600 660 L 0 660 Z" fill="#0a1f24"/>`;
  b += `<path d="M0 614 C 220 578 420 602 640 584 C 900 562 1190 594 1600 566 L 1600 680 L 0 680 Z" fill="#0b241f"/>`;
  // far tree line & giant balete right
  b += `<g fill="#071813"><ellipse cx="1500" cy="560" rx="170" ry="120"/><ellipse cx="1360" cy="600" rx="130" ry="80"/><ellipse cx="80" cy="580" rx="150" ry="90"/></g>`;
  b += `<path d="M1230 700 C 1250 560 1236 430 1284 320 C 1310 262 1360 228 1420 230 L 1470 268 C 1404 286 1370 344 1364 430 C 1358 540 1392 620 1436 700 Z" fill="#051210" opacity="0.95"/>`;
  b += `<g fill="#051210"><ellipse cx="1330" cy="240" rx="160" ry="70"/><ellipse cx="1480" cy="290" rx="150" ry="80"/></g>`;
  // kapre silhouette in mist
  {
    const K = { x: 1210, y: 660 };
    b += `<g transform="translate(${K.x} ${K.y})" opacity="0.96">`;
    // aura mist
    b += `<ellipse cx="0" cy="-150" rx="240" ry="210" fill="#0a2a24" opacity="0.55" filter="url(#soft)"/>`;
    // shoulders / torso
    b += `<path d="M-190 10 C -180 -120 -120 -208 0 -220 C 120 -208 180 -120 190 10 Z" fill="#04100e"/>`;
    // arms
    b += `<path d="M-170 -110 C -240 -80 -270 -10 -266 60 L -214 60 C -218 0 -196 -50 -150 -70 Z" fill="#04100e"/>`;
    b += `<path d="M170 -110 C 240 -80 270 -10 266 60 L 214 60 C 218 0 196 -50 150 -70 Z" fill="#04100e"/>`;
    // head
    b += `<path d="M0 -330 C 76 -330 106 -282 100 -220 C 94 -160 54 -128 0 -128 C -54 -128 -94 -160 -100 -220 C -106 -282 -76 -330 0 -330 Z" fill="#05130f"/>`;
    // ears
    b += `<path d="M-96 -270 C -150 -286 -184 -262 -192 -228 C -160 -228 -124 -240 -98 -252 Z" fill="#05130f"/>`;
    b += `<path d="M96 -270 C 150 -286 184 -262 192 -228 C 160 -228 124 -240 98 -252 Z" fill="#05130f"/>`;
    // rim light
    b += `<path d="M-88 -290 C -56 -322 -20 -332 14 -330" stroke="#2a6a5e" stroke-opacity="0.55" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    b += `<path d="M-184 -104 C -160 -160 -120 -196 -72 -208" stroke="#2a6a5e" stroke-opacity="0.4" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    // eyes glow
    b += `<circle cx="-38" cy="-232" r="42" fill="#ff6a2a" opacity="0.22" filter="url(#soft)"/><circle cx="38" cy="-232" r="42" fill="#ff6a2a" opacity="0.22" filter="url(#soft)"/>`;
    b += `<circle cx="-38" cy="-232" r="12" fill="#ff7a36" filter="url(#glowSm)"/><circle cx="38" cy="-232" r="12" fill="#ff7a36" filter="url(#glowSm)"/>`;
    b += `<circle cx="-38" cy="-232" r="5" fill="#ffe0b0"/><circle cx="38" cy="-232" r="5" fill="#ffe0b0"/>`;
    // brow
    b += `<path d="M-82 -262 C -52 -278 52 -278 82 -262" stroke="#020807" stroke-width="18" fill="none" stroke-linecap="round"/>`;
    // cigar
    b += `<path d="M46 -196 L 140 -176" stroke="#0a0806" stroke-width="14" stroke-linecap="round"/>`;
    b += `<circle cx="142" cy="-176" r="18" fill="#ff8a3d" opacity="0.4" filter="url(#soft)"/><circle cx="142" cy="-176" r="6" fill="#ffb347"/>`;
    // smoke
    b += `<g stroke="#5a7a6e" stroke-opacity="0.3" stroke-width="8" stroke-linecap="round" fill="none" filter="url(#blur4)"><path d="M154 -196 C 190 -240 150 -276 178 -320 C 196 -350 180 -386 190 -420"/><path d="M130 -206 C 104 -244 138 -276 112 -316"/></g>`;
    // moss beard hint
    b += `<g stroke="#123026" stroke-width="6" stroke-linecap="round" opacity="0.8" fill="none"><path d="M-60 -170 C -66 -130 -52 -100 -58 -74"/><path d="M0 -160 C 4 -120 -4 -92 0 -64"/><path d="M60 -170 C 66 -130 52 -100 58 -74"/></g>`;
    b += `</g>`;
  }
  // monster eyes in the dark
  for (let i = 0; i < 9; i++) {
    const ex = 700 + i * 86 + (rand() - 0.5) * 40;
    const ey = 610 + rand() * 40;
    if (ex > 1080 && ex < 1400) continue;
    const col = i % 2 === 0 ? "#ff5a36" : "#ffe36e";
    b += `<g opacity="${f(0.45 + rand() * 0.45)}"><circle cx="${ex - 11}" cy="${ey}" r="10" fill="${col}" opacity="0.2"/><circle cx="${ex + 11}" cy="${ey}" r="10" fill="${col}" opacity="0.2"/><circle cx="${ex - 11}" cy="${ey}" r="3.6" fill="${col}"/><circle cx="${ex + 11}" cy="${ey}" r="3.6" fill="${col}"/></g>`;
  }
  // palms
  b += palm(200, 690, 230, -26, "#04120f", rand);
  b += palm(470, 676, 180, 22, "#04120f", rand);
  b += palm(1070, 668, 190, 18, "#04120f", rand);
  // ground
  b += `<rect x="0" y="648" width="${W}" height="${H - 648}" fill="url(#ground)"/>`;
  b += `<path d="M0 648 C 260 630 520 660 800 646 C 1080 632 1340 656 1600 636 L 1600 692 L 0 692 Z" fill="#0a1e18"/>`;
  // clearing & mandala
  b += `<ellipse cx="560" cy="812" rx="480" ry="86" fill="#3a3420" opacity="0.38"/>`;
  b += `<g stroke="#f2c14e" stroke-opacity="0.3" fill="none"><ellipse cx="560" cy="812" rx="330" ry="54" stroke-width="3" stroke-dasharray="8 14"/><ellipse cx="560" cy="812" rx="248" ry="40" stroke-width="2.4"/><ellipse cx="560" cy="812" rx="150" ry="24" stroke-width="2.4"/></g>`;
  for (let i = 0; i < 28; i++) {
    const a = (i / 28) * Math.PI * 2;
    b += `<line x1="${f(560 + Math.cos(a) * 338)}" y1="${f(812 + Math.sin(a) * 56)}" x2="${f(560 + Math.cos(a) * 382)}" y2="${f(812 + Math.sin(a) * 64)}" stroke="#f2c14e" stroke-opacity="0.22" stroke-width="3"/>`;
  }
  // huts mid-left
  b += `<g transform="translate(120 36) scale(0.9)">${nipaHut(120, 640, 170, 128, rand, true)}</g>`;
  b += `<g transform="translate(900 40) scale(0.8)">${nipaHut(320, 640, 150, 110, rand, true)}</g>`;
  // fence
  b += `<g>`;
  for (let x = 0; x <= 1600; x += 52) {
    b += `<rect x="${x}" y="672" width="11" height="58" rx="4" fill="#16241a"/><circle cx="${x + 5.5}" cy="674" r="6" fill="#223624"/>`;
  }
  b += `<rect x="0" y="688" width="1600" height="8" fill="#1f3122"/><rect x="0" y="708" width="1600" height="7" fill="#16241a"/></g>`;
  // parol strings
  b += `<path d="M0 70 Q 300 190 600 110 Q 860 180 1120 84" stroke="#0b1a15" stroke-width="4" fill="none"/>`;
  for (const [px, py, pr] of [
    [150, 122, 26],
    [380, 146, 34],
    [610, 112, 26],
    [840, 140, 30],
    [1040, 102, 22],
  ]) {
    b += parol(px, py, pr);
  }
  // mist band
  b += `<rect x="0" y="586" width="1600" height="86" fill="url(#mist)"/>`;
  // ---------------- HERO (babaylan) ----------------
  b += `<g transform="translate(540 690)">`;
  // aura & halo
  b += `<circle cx="10" cy="-60" r="280" fill="url(#heroHalo)"/>`;
  b += `<circle cx="10" cy="-60" r="214" stroke="#f2c14e" stroke-opacity="0.28" stroke-width="3" stroke-dasharray="6 16" fill="none"/>`;
  // ground shadow
  b += `<ellipse cx="0" cy="176" rx="112" ry="24" fill="#020806" opacity="0.7" filter="url(#blur4)"/>`;
  b += `<ellipse cx="0" cy="178" rx="170" ry="32" fill="#f2c14e" opacity="0.14" filter="url(#soft)"/>`;
  // left cape
  b += `<path d="M-42 -36 C -128 -8 -160 74 -174 160 C -118 138 -66 146 -30 164 Z" fill="url(#cap)" stroke="#2a0808" stroke-width="4"/>`;
  // right cape
  b += `<path d="M42 -36 C 118 -10 156 56 172 132 C 122 116 76 128 34 152 Z" fill="url(#cap)" stroke="#2a0808" stroke-width="4"/>`;
  b += `<g stroke="#a83232" stroke-opacity="0.45" stroke-width="3" fill="none"><path d="M-64 -10 C -104 46 -128 100 -136 142"/><path d="M-96 18 C -124 66 -140 104 -146 128"/><path d="M66 -12 C 102 36 122 76 134 108"/></g>`;
  // legs
  b += `<g fill="#131c36" stroke="#070c1c" stroke-width="4"><path d="M-44 120 L -10 120 L -12 172 L -44 172 Z"/><path d="M10 120 L 44 120 L 44 172 L 12 172 Z"/></g>`;
  b += `<g fill="#0a0f1e"><ellipse cx="-28" cy="176" rx="26" ry="11"/><ellipse cx="28" cy="176" rx="26" ry="11"/></g>`;
  // robe
  b += `<path d="M-50 -40 C -76 10 -86 82 -90 138 L 90 138 C 86 82 76 10 50 -40 C 22 -58 -22 -58 -50 -40 Z" fill="url(#robe)" stroke="#091126" stroke-width="5" stroke-linejoin="round"/>`;
  // robe folds
  b += `<g stroke="#4a63a8" stroke-opacity="0.45" stroke-width="4" fill="none" stroke-linecap="round"><path d="M-34 -18 C -42 30 -50 84 -52 126"/><path d="M26 -20 C 36 26 46 82 50 126"/></g>`;
  // gold hem
  b += `<path d="M-88 130 Q 0 146 88 130" stroke="#e8b949" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  b += `<path d="M-86 142 Q 0 158 86 142" stroke="#b9812d" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  // front embroidery line
  b += `<path d="M0 -34 L 0 132" stroke="#e8b949" stroke-opacity="0.7" stroke-width="4"/>`;
  for (let i = 0; i < 5; i++) {
    b += `<path d="M0 ${-10 + i * 30} l 10 8 l -10 8 l -10 -8 Z" fill="#f2c14e" opacity="0.85"/>`;
  }
  // red sash
  b += `<path d="M44 -40 L 74 -26 L -42 132 L -80 132 Z" fill="#b3261e" stroke="#5a0f0c" stroke-width="4"/>`;
  b += `<path d="M52 -32 L 62 -28 L -54 132 L -68 132 Z" fill="#e05a3a" opacity="0.55"/>`;
  // shoulder brooch
  b += `<circle cx="56" cy="-34" r="17" fill="#f2c14e" stroke="#6f3f0f" stroke-width="4"/><circle cx="56" cy="-34" r="6.5" fill="#b3261e"/>`;
  // neck & collar
  b += `<path d="M-18 -64 H 18 V -34 Q 0 -22 -18 -34 Z" fill="#c48a5b"/>`;
  b += `<path d="M-24 -44 L 0 -16 L 24 -44" stroke="#f2c14e" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  // left arm (down)
  b += `<path d="M-46 -32 C -76 -6 -92 40 -92 82" stroke="url(#robe)" stroke-width="34" stroke-linecap="round" fill="none"/>`;
  b += `<path d="M-46 -32 C -76 -6 -92 40 -92 82" stroke="#e8b949" stroke-width="3.4" stroke-dasharray="3 12" opacity="0.7" fill="none"/>`;
  b += `<circle cx="-92" cy="90" r="19" fill="#d9a06b" stroke="#8f5a34" stroke-width="4"/>`;
  // right arm raised holding charm
  b += `<path d="M46 -34 C 82 -34 108 -46 124 -64" stroke="url(#robe)" stroke-width="34" stroke-linecap="round" fill="none"/>`;
  b += `<path d="M46 -34 C 82 -34 108 -46 124 -64" stroke="#e8b949" stroke-width="3.4" stroke-dasharray="3 12" opacity="0.7" fill="none"/>`;
  // charm glow
  b += `<circle cx="150" cy="-92" r="128" fill="url(#orbG)"/>`;
  b += `<circle cx="150" cy="-92" r="40" fill="url(#orbG)"/>`;
  b += `<circle cx="150" cy="-92" r="19" fill="#fff6d6" filter="url(#glow)"/>`;
  b += `<circle cx="150" cy="-92" r="8" fill="#ffffff"/>`;
  b += `<ellipse cx="150" cy="-92" rx="46" ry="14" stroke="#ffe6a3" stroke-opacity="0.7" stroke-width="3" transform="rotate(-26 150 -92)"/>`;
  // hand gripping orb
  b += `<circle cx="136" cy="-78" r="18" fill="#d9a06b" stroke="#8f5a34" stroke-width="4"/>`;
  // hair back
  b += `<ellipse cx="0" cy="-112" rx="66" ry="62" fill="#10121c"/>`;
  b += `<path d="M-56 -108 C -78 -64 -84 -20 -74 22 C -56 -6 -48 -46 -42 -86 Z" fill="#10121c"/>`;
  b += `<path d="M56 -108 C 78 -64 84 -20 74 22 C 56 -6 48 -46 42 -86 Z" fill="#10121c"/>`;
  // head
  b += `<path d="M0 -170 C 34 -170 52 -142 50 -108 C 48 -72 28 -48 0 -46 C -28 -48 -48 -72 -50 -108 C -52 -142 -34 -170 0 -170 Z" fill="url(#skin)" stroke="#8f5a34" stroke-width="4"/>`;
  // ears
  b += `<ellipse cx="-51" cy="-106" rx="9" ry="15" fill="#d49a6a" stroke="#8f5a34" stroke-width="2.4"/><ellipse cx="51" cy="-106" rx="9" ry="15" fill="#d49a6a" stroke="#8f5a34" stroke-width="2.4"/>`;
  b += `<circle cx="-51" cy="-76" r="6" fill="#f2c14e"/><circle cx="51" cy="-76" r="6" fill="#f2c14e"/>`;
  // fringe
  b += `<path d="M-50 -120 C -48 -154 -26 -172 0 -172 C 26 -172 48 -154 50 -120 C 34 -140 18 -150 4 -156 C -14 -142 -32 -130 -50 -120 Z" fill="#10121c"/>`;
  // eyes
  for (const dir of [-1, 1]) {
    const ex = dir * 19;
    b += `<path d="M${ex - 12} -108 Q ${ex} -116 ${ex + 12} -108 Q ${ex} -100 ${ex - 12} -108 Z" fill="#f7efe0"/>`;
    b += `<circle cx="${ex + 1}" cy="-108" r="6" fill="#221624"/><circle cx="${ex - 1}" cy="-110" r="2" fill="#fff"/>`;
    b += `<path d="M${ex - 13} -111 Q ${ex} -118 ${ex + 13} -111" stroke="#10121c" stroke-width="3.4" stroke-linecap="round" fill="none"/>`;
  }
  b += `<path d="M-30 -124 Q -18 -130 -6 -124 M30 -124 Q 18 -130 6 -124" stroke="#10121c" stroke-width="4" stroke-linecap="round" fill="none"/>`;
  // nose & mouth
  b += `<path d="M0 -104 C -2 -96 -6 -92 -1 -88" stroke="#9c6238" stroke-width="3" stroke-linecap="round" fill="none"/>`;
  b += `<path d="M-13 -74 Q 0 -66 13 -74" stroke="#8a3a2c" stroke-width="4" stroke-linecap="round" fill="none"/>`;
  b += `<ellipse cx="-30" cy="-86" rx="12" ry="7" fill="#e08a70" opacity="0.35"/><ellipse cx="30" cy="-86" rx="12" ry="7" fill="#e08a70" opacity="0.35"/>`;
  // salakot
  b += `<ellipse cx="0" cy="-142" rx="112" ry="28" fill="#b98a45" stroke="#5c3c1a" stroke-width="5"/>`;
  b += `<path d="M0 -238 L -86 -144 Q 0 -112 86 -144 Z" fill="url(#hat)" stroke="#5c3c1a" stroke-width="5" stroke-linejoin="round"/>`;
  for (let i = 1; i <= 3; i++) {
    const yy = -238 + (( -144 + 238) * i) / 4.2;
    const hw = 86 * (i / 4.2);
    b += `<path d="M${f(-hw)} ${f(yy)} Q 0 ${f(yy + hw * 0.26)} ${f(hw)} ${f(yy)}" stroke="#7c4a1a" stroke-opacity="0.5" stroke-width="4" fill="none"/>`;
  }
  b += `<path d="M-80 -150 Q 0 -120 80 -150" stroke="#7c4a1a" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  b += `<ellipse cx="0" cy="-240" rx="11" ry="8" fill="#f2c14e" stroke="#6f3f0f" stroke-width="3.4"/>`;
  // ribbon
  b += `<path d="M86 -156 C 128 -146 148 -112 136 -72 C 126 -100 108 -122 82 -134 Z" fill="#b3261e"/>`;
  b += `<circle cx="0" cy="-240" r="22" fill="url(#orbG)" opacity="0.5"/>`;
  b += `</g>`;
  // hero sparkles & fireflies foreground
  for (let i = 0; i < 18; i++) {
    const a = rand() * Math.PI * 2;
    const rr = 120 + rand() * 190;
    b += spark(690 + Math.cos(a) * rr * 0.7, 610 + Math.sin(a) * rr * 0.55, 4 + rand() * 8, i % 2 ? "#fff3c4" : "#ffe08a", 0.9);
  }
  b += motes(rand, 66, {
    x0: 40,
    y0: 480,
    x1: 1560,
    y1: 860,
    colors: ["#ffe08a", "#f2ffb3", "#ffb347", "#8ff2e0"],
    rmin: 1.2,
    rmax: 3.2,
    op: 0.95,
  });
  // foreground foliage silhouettes
  b += `<g fill="#020a08">`;
  for (let i = 0; i < 26; i++) {
    const x = i < 13 ? rand() * 250 : W - rand() * 250;
    const y = H + 10;
    const len = 120 + rand() * 160;
    const rot = (i < 13 ? -60 : -120) + (rand() - 0.5) * 40;
    b += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})"><path d="M0 0 C ${f(len * 0.3)} ${f(-len * 0.32)}, ${f(len * 0.8)} ${f(-len * 0.26)}, ${f(len)} 0 C ${f(len * 0.8)} ${f(len * 0.26)}, ${f(len * 0.3)} ${f(len * 0.32)}, 0 0 Z"/></g>`;
  }
  b += `</g>`;
  b += `<g stroke="#03100c" stroke-width="7" stroke-linecap="round" opacity="0.9">${Array.from({ length: 60 }, () => {
    const x = rand() * W;
    const y = H + 4;
    const l = 26 + rand() * 50;
    return `<path d="M${f(x)} ${f(y)} Q ${f(x + (rand() - 0.5) * 40)} ${f(y - l * 0.6)} ${f(x + (rand() - 0.5) * 70)} ${f(y - l)}" fill="none"/>`;
  }).join("")}</g>`;
  b += vig();
  save("title-key", W, H, d, b);
}

console.log("scene art generated");
