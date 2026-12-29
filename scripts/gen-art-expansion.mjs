import {
  cornerFoliage,
  f,
  lin,
  motes,
  mulberry,
  rad,
  save,
  spark,
  squareBack,
} from "./art-common.mjs";

/* ================================================================== */
/*  NEW HEROES                                                         */
/* ================================================================== */

// --- MANDARAGAT (sailor / tidecaller) ---
{
  const accent = "#5fd8ff";
  const { defs, body } = squareBack(accent, 71, {
    c0: "#0d3142",
    c1: "#08202c",
    c2: "#030b11",
  });
  const rand = mulberry(71);
  let d =
    defs +
    lin("skin", [
      [0, "#d9a06b"],
      [0.65, "#b3763f"],
      [1, "#7a4a24"],
    ]) +
    lin("vest", [
      [0, "#2b7e8e"],
      [0.6, "#175260"],
      [1, "#0a2c36"],
    ]) +
    lin("bandana", [
      [0, "#e0563a"],
      [1, "#7c1f16"],
    ]) +
    rad("halo", [
      [0, "#8fe6ff", 0.4],
      [0.6, "#5fd8ff", 0.12],
      [1, "#5fd8ff", 0],
    ]) +
    rad("orb", [
      [0, "#fffbe6"],
      [0.4, "#a9f0ff"],
      [1, "#3fb6e6", 0],
    ]);
  let b = body;
  b += `<circle cx="200" cy="180" r="160" fill="url(#halo)"/>`;
  // stylized waves behind
  b += `<g fill="none" stroke="#5fd8ff" stroke-opacity="0.3" stroke-width="5" stroke-linecap="round"><path d="M20 150 Q 60 118 100 150 T 180 150"/><path d="M240 110 Q 280 80 320 110 T 400 110"/><path d="M30 300 Q 70 270 110 300 T 190 300"/><path d="M260 330 Q 300 302 340 330 T 420 330"/></g>`;
  // flowing hair back
  b += `<ellipse cx="200" cy="196" rx="86" ry="82" fill="#12141c"/>`;
  // shoulders / vest
  b += `<path d="M64 400 C 72 324 124 282 200 276 C 276 282 328 324 336 400 Z" fill="url(#skin)" stroke="#3a2414" stroke-width="4"/>`;
  // vest open
  b += `<path d="M118 300 C 138 288 162 284 178 300 L 166 400 L 98 400 Z" fill="url(#vest)" stroke="#071c22" stroke-width="4"/>`;
  b += `<path d="M282 300 C 262 288 238 284 222 300 L 234 400 L 302 400 Z" fill="url(#vest)" stroke="#071c22" stroke-width="4"/>`;
  b += `<g stroke="#8ff0ff" stroke-opacity="0.35" stroke-width="3" fill="none"><path d="M108 330 Q 132 316 160 330"/><path d="M112 356 Q 134 344 158 356"/><path d="M292 330 Q 268 316 240 330"/><path d="M288 356 Q 266 344 242 356"/></g>`;
  // chest / necklace with shell
  b += `<path d="M166 282 Q 200 320 234 282" stroke="#f2c14e" stroke-width="3.4" fill="none" stroke-dasharray="2 8" stroke-linecap="round"/>`;
  b += `<path d="M200 312 C 186 302 184 290 194 288 C 200 288 200 296 200 296 C 200 296 200 288 206 288 C 216 290 214 302 200 312 Z" fill="#ffe6a3" stroke="#8a5a24" stroke-width="2.4"/>`;
  // neck
  b += `<path d="M178 236 H 222 V 284 Q 200 296 178 284 Z" fill="#a86a40"/>`;
  // face
  b += `<path d="M200 112 C 238 112 256 144 252 190 C 249 232 230 258 200 262 C 170 258 151 232 148 190 C 144 144 162 112 200 112 Z" fill="url(#skin)" stroke="#5c371d" stroke-width="2.8"/>`;
  // ears
  b += `<ellipse cx="147" cy="196" rx="8" ry="14" fill="#b97a4c"/><ellipse cx="253" cy="196" rx="8" ry="14" fill="#b97a4c"/>`;
  // hair sides
  b += `<path d="M150 180 C 140 150 160 116 200 112 C 240 116 260 150 250 180 C 240 152 220 140 200 138 C 180 152 164 166 150 180 Z" fill="#17161d"/>`;
  // red bandana with knot & tails
  b += `<path d="M146 160 Q 200 136 254 160 L 252 176 Q 200 152 148 176 Z" fill="url(#bandana)" stroke="#3a0d0a" stroke-width="2.6"/>`;
  b += `<path d="M252 162 C 276 152 296 156 312 172 C 294 176 278 174 262 180 Z" fill="url(#bandana)" stroke="#3a0d0a" stroke-width="2.4"/>`;
  b += `<circle cx="252" cy="168" r="8" fill="#f2c14e" stroke="#6f3f0f" stroke-width="2.4"/>`;
  b += `<g fill="#ffe6a3"><circle cx="176" cy="166" r="3"/><circle cx="200" cy="160" r="3.6"/><circle cx="226" cy="166" r="3"/></g>`;
  // eyes & brows
  for (const dir of [-1, 1]) {
    const ex = 200 + dir * 20;
    b += `<path d="M${ex - 12} 192 Q ${ex} 184 ${ex + 12} 192 Q ${ex} 199 ${ex - 12} 192 Z" fill="#f7efe0"/>`;
    b += `<circle cx="${ex + 1}" cy="192" r="5.6" fill="#1f3a44"/><circle cx="${ex - 1}" cy="190" r="1.8" fill="#fff"/>`;
    b += `<path d="M${ex - 14} 184 Q ${ex} 176 ${ex + 13} 182" stroke="#17161d" stroke-width="4.4" stroke-linecap="round" fill="none"/>`;
  }
  // nose & confident grin
  b += `<path d="M200 196 C 196 206 192 212 199 216" stroke="#7c4524" stroke-width="2.8" stroke-linecap="round" fill="none"/>`;
  b += `<path d="M178 232 Q 200 246 224 230" stroke="#5c2a1b" stroke-width="4" stroke-linecap="round" fill="none"/>`;
  b += `<path d="M184 236 Q 200 242 218 232" stroke="#f7efe0" stroke-width="3" fill="none" opacity="0.6"/>`;
  // ear ring
  b += `<circle cx="147" cy="220" r="6" fill="none" stroke="#f2c14e" stroke-width="3"/>`;
  // paddle / sagwan held on right
  b += `<g transform="translate(320 250) rotate(16)"><rect x="-10" y="-190" width="20" height="270" rx="9" fill="#8a5a2c" stroke="#3a2210" stroke-width="4"/><path d="M-10 60 C -34 88 -34 142 -10 170 L 10 170 C 34 142 34 88 10 60 Z" fill="#b9834a" stroke="#3a2210" stroke-width="4"/><path d="M0 76 V 156" stroke="#6b4420" stroke-width="3" opacity="0.6"/><path d="M-22 108 Q 0 98 22 108" stroke="#ffd166" stroke-width="4" fill="none" opacity="0.8"/></g>`;
  // hand & water orb
  b += `<circle cx="298" cy="290" r="17" fill="url(#skin)" stroke="#5c371d" stroke-width="3"/>`;
  b += `<circle cx="322" cy="162" r="52" fill="url(#orb)" opacity="0.8"/>`;
  b += `<circle cx="322" cy="162" r="17" fill="#d9f8ff" filter="url(#glowSm)"/><circle cx="316" cy="156" r="6" fill="#fff"/>`;
  b += `<path d="M292 176 Q 306 162 326 166 Q 344 170 350 154" stroke="#bff2ff" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.85"/>`;
  b += motes(rand, 18, { colors: ["#8fe6ff", "#fff6d6", "#5fd8ff"], rmin: 1, rmax: 2.8 });
  b += spark(80, 104, 10, "#d4f6ff") + spark(344, 240, 8, "#d4f6ff");
  save("char-mandaragat", 400, 400, d, b);
}

// --- PARALUMAN (star dancer) ---
{
  const accent = "#ffb3f0";
  const { defs, body } = squareBack(accent, 72, {
    c0: "#2a1740",
    c1: "#190d28",
    c2: "#07030d",
  });
  const rand = mulberry(72);
  let d =
    defs +
    lin("skin", [
      [0, "#f2c9a8"],
      [0.65, "#d99f7c"],
      [1, "#a36d52"],
    ]) +
    lin("dress", [
      [0, "#7a4fc4"],
      [0.55, "#4a2a8a"],
      [1, "#1f1240"],
    ]) +
    lin("starcape", [
      [0, "#ff9ad5"],
      [0.5, "#8a5cff"],
      [1, "#2a1a5e"],
    ]) +
    rad("halo", [
      [0, "#ffe6fb", 0.42],
      [0.6, "#ffb3f0", 0.14],
      [1, "#ffb3f0", 0],
    ]) +
    rad("starglow", [
      [0, "#ffffff"],
      [0.45, "#ffe6a3"],
      [0.8, "#ff9ad5", 0.5],
      [1, "#ff9ad5", 0],
    ]);
  let b = body;
  b += `<circle cx="200" cy="176" r="162" fill="url(#halo)"/>`;
  // constellation dots
  b += `<g stroke="#ffd0f4" stroke-opacity="0.35" stroke-width="1.6" fill="none"><path d="M40 110 L 96 74 L 148 92 L 176 44"/><path d="M262 60 L 318 88 L 360 62 L 384 110"/><path d="M40 292 L 86 318 L 140 300"/></g>`;
  for (const [x, y] of [
    [40, 110],
    [96, 74],
    [148, 92],
    [176, 44],
    [262, 60],
    [318, 88],
    [360, 62],
    [384, 110],
    [40, 292],
    [86, 318],
    [140, 300],
  ]) {
    b += spark(x, y, 6, "#ffe6fb", 0.85);
  }
  // star cape behind
  b += `<path d="M120 250 C 56 300 36 356 44 400 L 140 400 C 118 350 124 300 148 268 Z" fill="url(#starcape)" opacity="0.95"/>`;
  b += `<path d="M280 250 C 344 300 364 356 356 400 L 260 400 C 282 350 276 300 252 268 Z" fill="url(#starcape)" opacity="0.95"/>`;
  b += `<g fill="#fff6d6"><circle cx="92" cy="340" r="2.6"/><circle cx="120" cy="374" r="2"/><circle cx="72" cy="378" r="1.8"/><circle cx="308" cy="340" r="2.6"/><circle cx="280" cy="374" r="2"/><circle cx="330" cy="378" r="1.8"/></g>`;
  // flowing long hair back
  b += `<path d="M200 108 C 142 108 116 152 118 214 C 120 280 100 340 74 390 C 122 372 152 326 162 268 Z" fill="#1a1230"/>`;
  b += `<path d="M200 108 C 258 108 284 152 282 214 C 280 280 300 340 326 390 C 278 372 248 326 238 268 Z" fill="#1a1230"/>`;
  // shoulders / dress
  b += `<path d="M88 400 C 92 336 136 292 200 286 C 264 292 308 336 312 400 Z" fill="url(#dress)" stroke="#120a24" stroke-width="4"/>`;
  // off-shoulder neckline skin
  b += `<path d="M146 300 C 160 286 178 280 200 278 C 222 280 240 286 254 300 C 238 320 222 330 200 332 C 178 330 162 320 146 300 Z" fill="url(#skin)"/>`;
  // dress trim
  b += `<path d="M146 300 C 162 320 178 330 200 332 C 222 330 238 320 254 300" stroke="#f2c14e" stroke-width="4" fill="none"/>`;
  b += `<path d="M126 342 Q 200 372 274 342" stroke="#ffb3f0" stroke-width="3" fill="none" opacity="0.75"/>`;
  b += `<g fill="#ffe6a3"><circle cx="158" cy="346" r="3.4"/><circle cx="200" cy="356" r="4.2"/><circle cx="242" cy="346" r="3.4"/></g>`;
  // choker & neck
  b += `<path d="M182 246 H 218 V 288 Q 200 298 182 288 Z" fill="#c58a66"/>`;
  b += `<path d="M180 262 Q 200 270 220 262" stroke="#f2c14e" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  b += `<path d="M200 268 L 208 278 L 200 290 L 192 278 Z" fill="#ffd166" stroke="#8a5a24" stroke-width="2"/>`;
  // face
  b += `<path d="M200 118 C 236 118 251 148 248 192 C 245 232 228 258 200 262 C 172 258 155 232 152 192 C 149 148 164 118 200 118 Z" fill="url(#skin)" stroke="#7a4a34" stroke-width="2.6"/>`;
  b += `<ellipse cx="151" cy="198" rx="8" ry="14" fill="#d09a78"/><ellipse cx="249" cy="198" rx="8" ry="14" fill="#d09a78"/>`;
  // hair fringe
  b += `<path d="M150 188 C 148 146 172 118 200 116 C 228 118 252 146 250 188 C 238 162 220 148 200 142 C 184 160 166 176 150 188 Z" fill="#1a1230"/>`;
  // eyes (large, starry)
  for (const dir of [-1, 1]) {
    const ex = 200 + dir * 20;
    b += `<path d="M${ex - 12} 196 Q ${ex} 186 ${ex + 12} 196 Q ${ex} 205 ${ex - 12} 196 Z" fill="#fdf6ff"/>`;
    b += `<circle cx="${ex + 1}" cy="196" r="6.4" fill="#6a3fbf"/><circle cx="${ex + 1}" cy="196" r="2.8" fill="#1d0e3a"/><circle cx="${ex - 1.4}" cy="193.6" r="2.2" fill="#fff"/><circle cx="${ex + 3}" cy="198.6" r="1.2" fill="#ffd0f4"/>`;
    b += `<path d="M${ex - 13} 188 Q ${ex} 181 ${ex + 13} 187" stroke="#1a1230" stroke-width="3.6" stroke-linecap="round" fill="none"/>`;
    b += `<path d="M${ex - 12} 192 L ${ex - 16} 188" stroke="#1a1230" stroke-width="2.6" stroke-linecap="round"/>`;
  }
  // nose & gentle smile
  b += `<path d="M200 202 C 197 210 194 214 200 217" stroke="#9c6a4c" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
  b += `<path d="M188 234 Q 200 243 212 234" stroke="#a8445a" stroke-width="3.6" stroke-linecap="round" fill="none"/>`;
  b += `<ellipse cx="172" cy="220" rx="10" ry="5.5" fill="#ff9ab5" opacity="0.35"/><ellipse cx="228" cy="220" rx="10" ry="5.5" fill="#ff9ab5" opacity="0.35"/>`;
  // star crown / tiara
  b += `<g filter="url(#glowSm)"><path d="M158 142 Q 200 122 242 142" stroke="#f2c14e" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M200 102 L 208 122 L 228 126 L 212 140 L 216 160 L 200 148 L 184 160 L 188 140 L 172 126 L 192 122 Z" fill="#ffe6a3" stroke="#c98a2b" stroke-width="2.4"/></g>`;
  b += `<circle cx="162" cy="142" r="6" fill="#ff9ad5" stroke="#8a3a6e" stroke-width="2"/><circle cx="238" cy="142" r="6" fill="#ff9ad5" stroke="#8a3a6e" stroke-width="2"/>`;
  // earrings
  b += `<path d="M151 214 L 146 236 L 151 244 L 156 236 Z" fill="#ffb3f0"/><path d="M249 214 L 244 236 L 249 244 L 254 236 Z" fill="#ffb3f0"/>`;
  // raised arm holding starlight
  b += `<path d="M288 360 C 316 330 330 290 322 250" stroke="url(#dress)" stroke-width="28" stroke-linecap="round" fill="none"/>`;
  b += `<path d="M288 360 C 316 330 330 290 322 250" stroke="#f2c14e" stroke-width="3" stroke-dasharray="3 12" opacity="0.75" fill="none"/>`;
  b += `<circle cx="320" cy="240" r="15" fill="url(#skin)" stroke="#7a4a34" stroke-width="2.6"/>`;
  // star orb
  b += `<circle cx="330" cy="182" r="64" fill="url(#starglow)" opacity="0.75"/>`;
  b += spark(330, 182, 44, "#fff6d6");
  b += spark(330, 182, 26, "#ffffff");
  b += `<circle cx="330" cy="182" r="49" fill="none" stroke="#ffd0f4" stroke-width="2.2" stroke-dasharray="3 8" opacity="0.7"/>`;
  // little orbiting stars
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.4;
    b += spark(330 + Math.cos(a) * 60, 182 + Math.sin(a) * 58, i % 2 ? 8 : 11, i % 2 ? "#ffe6a3" : "#ffb3f0", 0.9);
  }
  b += motes(rand, 22, { colors: ["#ffb3f0", "#ffe6fb", "#ffe6a3"], rmin: 1, rmax: 2.8 });
  save("char-paraluman", 400, 400, d, b);
}

/* ================================================================== */
/*  EQUIPMENT                                                          */
/* ================================================================== */

function gearDefs(extra) {
  return extra;
}

// --- KAMPILAN (Weapon) ---
{
  const { defs, body } = squareBack("#ffb347", 81, {
    c0: "#3a2410",
    c1: "#1e1008",
    c2: "#080302",
  });
  const rand = mulberry(81);
  let d =
    defs +
    lin("blade", [
      [0, "#fff8e6"],
      [0.4, "#d9d2bd"],
      [0.75, "#8f9798"],
      [1, "#4f5a5e"],
    ]) +
    lin("hilt", [
      [0, "#ffe6a3"],
      [0.5, "#d99a2b"],
      [1, "#6f3f0f"],
    ]) +
    lin("grip", [
      [0, "#8a4a2c"],
      [1, "#3a1a10"],
    ]);
  let b = body;
  b += `<circle cx="200" cy="200" r="150" fill="#ffb347" opacity="0.1" filter="url(#soft)"/>`;
  b += `<g transform="translate(210 200) rotate(34)" filter="url(#glowSm)">`;
  // blade
  b += `<path d="M-24 40 C -30 -40 -20 -140 0 -220 C 22 -140 32 -40 26 40 L 12 68 L -12 68 Z" fill="url(#blade)" stroke="#2f3a3e" stroke-width="4"/>`;
  b += `<path d="M0 -196 V 44" stroke="#ffffff" stroke-opacity="0.7" stroke-width="4"/>`;
  b += `<path d="M-16 -20 L -6 -10 L -14 0 M16 -70 L 6 -56 L 18 -46 M-18 -100 L -8 -88" stroke="#5c676b" stroke-width="3" fill="none" opacity="0.7"/>`;
  // ornate guard
  b += `<path d="M-62 66 C -40 50 40 50 62 66 C 46 86 30 92 16 96 L -16 96 C -30 92 -46 86 -62 66 Z" fill="url(#hilt)" stroke="#5d350c" stroke-width="4"/>`;
  b += `<circle cx="0" cy="76" r="13" fill="#b3261e" stroke="#5a0f0c" stroke-width="3"/><circle cx="-4" cy="72" r="4" fill="#ffb3a8" opacity="0.7"/>`;
  // grip
  b += `<rect x="-17" y="92" width="34" height="120" rx="12" fill="url(#grip)" stroke="#2a120a" stroke-width="4"/>`;
  b += `<g stroke="#e0b06a" stroke-width="4" opacity="0.75"><line x1="-17" y1="112" x2="17" y2="122"/><line x1="-17" y1="136" x2="17" y2="146"/><line x1="-17" y1="160" x2="17" y2="170"/><line x1="-17" y1="184" x2="17" y2="194"/></g>`;
  // pommel + tassel
  b += `<circle cx="0" cy="222" r="20" fill="url(#hilt)" stroke="#5d350c" stroke-width="4"/>`;
  b += `<path d="M0 242 C -16 262 -22 282 -10 304 M0 242 C 10 262 16 278 24 292" stroke="#b3261e" stroke-width="7" stroke-linecap="round" fill="none"/>`;
  b += `</g>`;
  b += cornerFoliage(rand, "#120803");
  b += motes(rand, 18, { colors: ["#ffd166", "#fff3c4"], rmin: 1, rmax: 2.6 });
  b += spark(84, 96, 12, "#fff3c4") + spark(318, 132, 9, "#ffe6a3");
  save("gear-kampilan", 400, 400, d, b);
}

// --- SIBAT NG ALON (Weapon) ---
{
  const { defs, body } = squareBack("#7fe4ff", 82, {
    c0: "#0c3340",
    c1: "#08202b",
    c2: "#030c12",
  });
  const rand = mulberry(82);
  let d =
    defs +
    lin("wood", [
      [0, "#e0b06a"],
      [0.5, "#a66c34"],
      [1, "#583413"],
    ]) +
    lin("steel", [
      [0, "#fffbe6"],
      [0.45, "#bfe9f5"],
      [1, "#3a8ab0"],
    ]);
  let b = body;
  b += `<circle cx="200" cy="200" r="150" fill="#7fe4ff" opacity="0.1" filter="url(#soft)"/>`;
  // waves
  b += `<g fill="none" stroke="#7fe4ff" stroke-opacity="0.28" stroke-width="5" stroke-linecap="round"><path d="M34 300 Q 74 268 114 300 T 194 300 T 274 300 T 354 300"/><path d="M50 336 Q 90 308 130 336 T 210 336 T 290 336"/></g>`;
  b += `<g transform="translate(206 198) rotate(38)" filter="url(#glowSm)">`;
  // shaft
  b += `<rect x="-8" y="-40" width="16" height="256" rx="7" fill="url(#wood)" stroke="#2a1608" stroke-width="3.4"/>`;
  b += `<g stroke="#3e2510" stroke-width="2.4" opacity="0.7"><line x1="-8" y1="30" x2="8" y2="30"/><line x1="-8" y1="90" x2="8" y2="90"/><line x1="-8" y1="150" x2="8" y2="150"/><line x1="-8" y1="200" x2="8" y2="200"/></g>`;
  // leaf-shaped blade
  b += `<path d="M0 -212 C -32 -156 -32 -96 0 -44 C 32 -96 32 -156 0 -212 Z" fill="url(#steel)" stroke="#0f3a4e" stroke-width="4"/>`;
  b += `<path d="M0 -190 V -62" stroke="#ffffff" stroke-opacity="0.8" stroke-width="3"/>`;
  b += `<path d="M-22 -140 L -6 -128 M22 -140 L 6 -128 M-18 -108 L -6 -98 M18 -108 L 6 -98" stroke="#2a6a88" stroke-width="2.6" opacity="0.7"/>`;
  // wave guard
  b += `<path d="M-42 -34 C -26 -54 26 -54 42 -34 C 30 -12 12 -8 0 -6 C -12 -8 -30 -12 -42 -34 Z" fill="#2a9ac2" stroke="#0f3a4e" stroke-width="4"/>`;
  b += `<circle cx="0" cy="-30" r="11" fill="#ffe6a3" stroke="#6f3f0f" stroke-width="3"/>`;
  // ribbon
  b += `<path d="M40 -32 C 74 -12 82 18 64 46 C 60 20 48 4 26 -8 Z" fill="#1f8aa8"/>`;
  // butt cap
  b += `<path d="M-12 216 L 0 240 L 12 216 Z" fill="url(#steel)" stroke="#0f3a4e" stroke-width="3"/>`;
  b += `</g>`;
  b += motes(rand, 18, { colors: ["#bff2ff", "#fff6d6"], rmin: 1, rmax: 2.6 });
  b += spark(94, 110, 11, "#d4f6ff") + spark(322, 296, 9, "#bff2ff");
  save("gear-sibat", 400, 400, d, b);
}

// --- BALUTI (Armor: brass horned breastplate) ---
{
  const { defs, body } = squareBack("#e0b25c", 83, {
    c0: "#33260f",
    c1: "#1b1408",
    c2: "#080502",
  });
  let d =
    defs +
    lin("brass", [
      [0, "#ffe9a8"],
      [0.45, "#d9a23b"],
      [1, "#7a4a12"],
    ]) +
    lin("dark", [
      [0, "#3f5a4c"],
      [1, "#13231d"],
    ]) +
    lin("horn", [
      [0, "#fff6dc"],
      [0.6, "#d8c491"],
      [1, "#7e6a3f"],
    ]);
  let b = body;
  // horned shoulders
  b += `<path d="M96 176 C 52 150 28 108 24 58 C 52 92 84 112 118 122 C 134 134 138 152 130 170 Z" fill="url(#horn)" stroke="#4a3a1e" stroke-width="4"/>`;
  b += `<path d="M304 176 C 348 150 372 108 376 58 C 348 92 316 112 282 122 C 266 134 262 152 270 170 Z" fill="url(#horn)" stroke="#4a3a1e" stroke-width="4"/>`;
  // shoulder plates
  b += `<ellipse cx="106" cy="204" rx="58" ry="46" fill="url(#dark)" stroke="#0d1612" stroke-width="5"/>`;
  b += `<ellipse cx="294" cy="204" rx="58" ry="46" fill="url(#dark)" stroke="#0d1612" stroke-width="5"/>`;
  b += `<ellipse cx="106" cy="204" rx="58" ry="46" fill="none" stroke="url(#brass)" stroke-width="9"/>`;
  b += `<ellipse cx="294" cy="204" rx="58" ry="46" fill="none" stroke="url(#brass)" stroke-width="9"/>`;
  // breastplate
  b += `<path d="M118 178 C 150 156 250 156 282 178 C 300 236 286 316 200 356 C 114 316 100 236 118 178 Z" fill="url(#brass)" stroke="#3a2408" stroke-width="5"/>`;
  // center ridge & engraving
  b += `<path d="M200 170 V 342" stroke="#6f450f" stroke-opacity="0.55" stroke-width="5"/>`;
  b += `<path d="M140 212 C 166 226 234 226 260 212" stroke="#6f450f" stroke-opacity="0.6" stroke-width="4" fill="none"/>`;
  b += `<path d="M134 260 C 164 276 236 276 266 260" stroke="#6f450f" stroke-opacity="0.6" stroke-width="4" fill="none"/>`;
  // sun crest
  b += `<circle cx="200" cy="230" r="34" fill="#22392f" stroke="#ffe6a3" stroke-width="4"/>`;
  b += `<circle cx="200" cy="230" r="16" fill="#ffd166"/>`;
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    b += `<line x1="${f(200 + Math.cos(a) * 20)}" y1="${f(230 + Math.sin(a) * 20)}" x2="${f(200 + Math.cos(a) * 28)}" y2="${f(230 + Math.sin(a) * 28)}" stroke="#ffe6a3" stroke-width="3.4" stroke-linecap="round"/>`;
  }
  // rivets
  for (const [x, y] of [
    [132, 196],
    [268, 196],
    [126, 286],
    [274, 286],
    [200, 332],
    [152, 322],
    [248, 322],
  ]) {
    b += `<circle cx="${x}" cy="${y}" r="5" fill="#ffe6a3" stroke="#5d350c" stroke-width="2"/>`;
  }
  // belt / tassets
  b += `<path d="M138 340 C 168 356 232 356 262 340 L 256 376 C 226 390 174 390 144 376 Z" fill="url(#dark)" stroke="#0d1612" stroke-width="4"/>`;
  b += `<circle cx="200" cy="362" r="11" fill="url(#brass)" stroke="#3a2408" stroke-width="3"/>`;
  b += spark(92, 116, 10, "#fff3c4") + spark(316, 132, 8, "#fff3c4");
  save("gear-baluti", 400, 400, d, b);
}

// --- TAPIS (Armor: woven royal cloth) ---
{
  const { defs, body } = squareBack("#e05a3a", 84, {
    c0: "#3a1616",
    c1: "#1f0b0b",
    c2: "#090303",
  });
  const rand = mulberry(84);
  let d =
    defs +
    lin("cloth", [
      [0, "#e8563a"],
      [0.5, "#a8231b"],
      [1, "#5c0f0c"],
    ]) +
    lin("cloth2", [
      [0, "#3a2c6e"],
      [0.5, "#241a48"],
      [1, "#0f0b20"],
    ]) +
    lin("gold", [
      [0, "#fff3c4"],
      [0.5, "#f2c14e"],
      [1, "#9c621c"],
    ]);
  let b = body;
  // hanger bar
  b += `<rect x="66" y="52" width="268" height="16" rx="8" fill="url(#gold)" stroke="#5d350c" stroke-width="4"/>`;
  b += `<circle cx="66" cy="60" r="14" fill="url(#gold)" stroke="#5d350c" stroke-width="4"/><circle cx="334" cy="60" r="14" fill="url(#gold)" stroke="#5d350c" stroke-width="4"/>`;
  // back layer (indigo)
  b += `<path d="M104 76 L 296 76 L 328 350 Q 200 372 72 350 Z" fill="url(#cloth2)" stroke="#0b0718" stroke-width="5" stroke-linejoin="round"/>`;
  // front red wrap
  b += `<path d="M126 84 L 274 84 L 296 340 Q 200 362 104 340 Z" fill="url(#cloth)" stroke="#3a0b08" stroke-width="5" stroke-linejoin="round"/>`;
  // folds
  b += `<g stroke="#5c0f0c" stroke-opacity="0.55" stroke-width="4" fill="none"><path d="M160 96 C 150 180 142 270 136 342"/><path d="M200 96 V 352"/><path d="M240 96 C 250 180 258 270 264 342"/></g>`;
  // gold hem
  b += `<path d="M100 320 Q 200 344 300 320" stroke="url(#gold)" stroke-width="12" fill="none" stroke-linecap="round"/>`;
  b += `<path d="M96 336 Q 200 360 304 336" stroke="#7c4a1a" stroke-width="4" fill="none"/>`;
  // geometric embroidery bands
  for (const y of [112, 156]) {
    b += `<path d="M${f(129 + (y - 100) * 0.1)} ${y} Q 200 ${y + 14} ${f(271 - (y - 100) * 0.1)} ${y}" stroke="url(#gold)" stroke-width="5" fill="none"/>`;
    for (let i = 0; i < 7; i++) {
      const x = 146 + i * 18;
      b += `<path d="M${x} ${y - 12} L ${x + 7} ${y - 4} L ${x} ${y + 4} L ${x - 7} ${y - 4} Z" fill="#ffe6a3" opacity="0.9"/>`;
    }
  }
  // central medallion
  b += `<circle cx="200" cy="236" r="52" fill="url(#cloth2)" stroke="url(#gold)" stroke-width="6"/>`;
  b += `<circle cx="200" cy="236" r="34" fill="none" stroke="#ffe6a3" stroke-width="3" stroke-dasharray="5 6"/>`;
  b += `<path d="M200 204 L 212 226 L 238 230 L 219 248 L 224 274 L 200 260 L 176 274 L 181 248 L 162 230 L 188 226 Z" fill="url(#gold)" stroke="#6f3f0f" stroke-width="2.6"/>`;
  // hanging tassels
  for (const x of [92, 308]) {
    b += `<g stroke="#f2c14e" stroke-width="5" stroke-linecap="round"><line x1="${x}" y1="338" x2="${x - 4}" y2="368"/><line x1="${x + 6}" y1="340" x2="${x + 4}" y2="374"/><line x1="${x - 6}" y1="340" x2="${x - 12}" y2="372"/></g>`;
  }
  b += motes(rand, 16, { colors: ["#ffd166", "#fff3c4", "#ff9a7a"], rmin: 1, rmax: 2.4 });
  b += spark(88, 128, 9, "#fff3c4") + spark(316, 156, 7, "#ffe6a3");
  save("gear-tapis", 400, 400, d, b);
}

// --- AGIMAT (Charm: glowing amulet pouch) ---
{
  const { defs, body } = squareBack("#a9f27c", 85, {
    c0: "#12351f",
    c1: "#0a2013",
    c2: "#030c07",
  });
  const rand = mulberry(85);
  let d =
    defs +
    lin("leather", [
      [0, "#8a5a34"],
      [0.5, "#5b3618"],
      [1, "#2a170a"],
    ]) +
    lin("gold", [
      [0, "#fff3c4"],
      [0.5, "#f2c14e"],
      [1, "#93601a"],
    ]) +
    rad("green", [
      [0, "#f4ffe6", 0.95],
      [0.4, "#9cff8a", 0.6],
      [0.75, "#2fc25a", 0.22],
      [1, "#2fc25a", 0],
    ]);
  let b = body;
  b += `<circle cx="200" cy="210" r="160" fill="url(#green)" opacity="0.55"/>`;
  // cord
  b += `<g stroke="#f2c14e" stroke-width="7" fill="none" stroke-linecap="round"><path d="M200 150 C 168 86 112 44 64 44 C 96 66 130 92 168 132"/><path d="M200 150 C 232 86 288 44 336 44 C 304 66 270 92 232 132"/></g>`;
  b += `<g stroke="#7c4a1a" stroke-width="2.4" fill="none" stroke-dasharray="4 8" opacity="0.7"><path d="M200 150 C 168 86 112 44 64 44"/><path d="M200 150 C 232 86 288 44 336 44"/></g>`;
  // pouch
  b += `<path d="M136 192 C 130 148 160 132 200 130 C 240 132 270 148 264 192 C 286 222 288 286 252 332 C 232 356 168 356 148 332 C 112 286 114 222 136 192 Z" fill="url(#leather)" stroke="#1c0e05" stroke-width="5"/>`;
  // gathered top
  b += `<path d="M132 190 Q 200 212 268 190 C 260 214 236 224 200 224 C 164 224 140 214 132 190 Z" fill="#3a2210" stroke="#1c0e05" stroke-width="4"/>`;
  // gold cord tie + knot
  b += `<path d="M138 190 Q 200 216 262 190" stroke="url(#gold)" stroke-width="10" fill="none"/>`;
  b += `<circle cx="200" cy="214" r="16" fill="url(#gold)" stroke="#5d350c" stroke-width="3"/>`;
  b += `<path d="M188 232 C 176 264 156 284 142 306 M212 232 C 226 262 244 278 260 300" stroke="url(#gold)" stroke-width="6" stroke-linecap="round" fill="none"/>`;
  // glowing seal on pouch
  b += `<circle cx="200" cy="272" r="58" fill="url(#green)" opacity="0.85"/>`;
  b += `<circle cx="200" cy="272" r="42" fill="#0f2a18" stroke="url(#gold)" stroke-width="6"/>`;
  b += `<path d="M200 244 L 208 262 L 228 266 L 213 280 L 217 300 L 200 290 L 183 300 L 187 280 L 172 266 L 192 262 Z" fill="#d4ffc8" stroke="#2fc25a" stroke-width="2.6" filter="url(#glowSm)"/>`;
  // glowing rune marks
  b += `<g stroke="#eaffd0" stroke-width="3.4" stroke-linecap="round" fill="none" opacity="0.9"><path d="M150 250 l 10 8 l -10 8"/><path d="M250 250 l -10 8 l 10 8"/><path d="M160 316 h 80"/></g>`;
  // floating leaf sparks
  b += motes(rand, 22, { colors: ["#d4ffc8", "#a9f27c", "#ffe6a3"], rmin: 1, rmax: 2.8 });
  b += spark(92, 154, 10, "#eaffd0") + spark(318, 100, 9, "#eaffd0") + spark(306, 322, 7, "#d4ffc8");
  save("gear-agimat", 400, 400, d, b);
}

// --- KORONA (Charm: golden feathered crown-salakot) ---
{
  const { defs, body } = squareBack("#ffd166", 86, {
    c0: "#3a2a0e",
    c1: "#1f1507",
    c2: "#080501",
  });
  const rand = mulberry(86);
  let d =
    defs +
    lin("gold", [
      [0, "#fff6d6"],
      [0.4, "#f2c14e"],
      [0.8, "#b8741e"],
      [1, "#6f3f0f"],
    ]) +
    lin("feather", [
      [0, "#fff6d6"],
      [0.5, "#ffb347"],
      [1, "#b3261e"],
    ]) +
    rad("halo", [
      [0, "#fff3c4", 0.5],
      [0.6, "#f2c14e", 0.16],
      [1, "#f2c14e", 0],
    ]);
  let b = body;
  b += `<circle cx="200" cy="190" r="165" fill="url(#halo)"/>`;
  // feathers fan behind (7)
  const feathers = [-66, -44, -22, 0, 22, 44, 66];
  feathers.forEach((deg, i) => {
    b += `<g transform="translate(200 240) rotate(${deg})"><path d="M0 0 C -26 -70 -24 -156 0 -208 C 24 -156 26 -70 0 0 Z" fill="url(#feather)" stroke="#5c1a10" stroke-width="3.4" opacity="${0.95 - Math.abs(deg) / 400}"/><path d="M0 -12 V -190" stroke="#fff6d6" stroke-opacity="0.65" stroke-width="3"/><path d="M0 -40 L -12 -66 M0 -74 L -13 -100 M0 -108 L -11 -132 M0 -40 L 12 -66 M0 -74 L 13 -100 M0 -108 L 11 -132" stroke="#7a2a14" stroke-width="2.2" opacity="0.6"/></g>`;
  });
  // crown band
  b += `<path d="M82 262 C 90 222 132 196 200 194 C 268 196 310 222 318 262 C 300 296 250 316 200 318 C 150 316 100 296 82 262 Z" fill="url(#gold)" stroke="#3a2208" stroke-width="5"/>`;
  // scalloped spikes top
  b += `<path d="M96 236 L 114 184 L 134 222 L 158 166 L 180 212 L 200 148 L 220 212 L 242 166 L 266 222 L 286 184 L 304 236 C 272 214 236 204 200 204 C 164 204 128 214 96 236 Z" fill="url(#gold)" stroke="#3a2208" stroke-width="4.4" stroke-linejoin="round"/>`;
  // gems
  const gems = [
    [114, 184, "#3fe0c5"],
    [158, 166, "#ff5a5a"],
    [200, 148, "#c084fc"],
    [242, 166, "#ff5a5a"],
    [286, 184, "#3fe0c5"],
  ];
  for (const [x, y, c] of gems) {
    b += `<circle cx="${x}" cy="${y}" r="10" fill="${c}" stroke="#fff3c4" stroke-width="3"/><circle cx="${x - 3}" cy="${y - 3}" r="3" fill="#fff" opacity="0.8"/>`;
  }
  // band details: eye / sun motif
  b += `<circle cx="200" cy="256" r="26" fill="#3a0f0c" stroke="#fff3c4" stroke-width="4"/>`;
  b += `<path d="M182 256 Q 200 240 218 256 Q 200 272 182 256 Z" fill="#ffd166"/><circle cx="200" cy="256" r="6" fill="#3a0f0c"/>`;
  b += `<g fill="#3a2208" opacity="0.65">${[122, 146, 254, 278].map((x) => `<circle cx="${x}" cy="${260 + (x === 122 || x === 278 ? 8 : 2)}" r="4.4"/>`).join("")}</g>`;
  b += `<path d="M102 280 C 130 306 166 316 200 318 C 234 316 270 306 298 280" stroke="#7c4a1a" stroke-width="4" fill="none" opacity="0.7"/>`;
  // ribbon ties
  b += `<path d="M82 262 C 52 274 36 296 34 322 C 54 308 76 300 98 300 Z" fill="#b3261e"/>`;
  b += `<path d="M318 262 C 348 274 364 296 366 322 C 346 308 324 300 302 300 Z" fill="#b3261e"/>`;
  b += motes(rand, 24, { colors: ["#ffe6a3", "#fff3c4", "#ffb347"], rmin: 1, rmax: 3 });
  b += spark(86, 112, 12, "#fff3c4") + spark(318, 126, 9, "#fff3c4") + spark(340, 330, 7, "#ffe6a3");
  save("gear-korona", 400, 400, d, b);
}

console.log("expansion art generated");
