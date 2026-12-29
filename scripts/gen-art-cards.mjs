import {
  COMMON_DEFS,
  cornerFoliage,
  f,
  leaf,
  lin,
  motes,
  mulberry,
  rad,
  save,
  spark,
  squareBack,
} from "./art-common.mjs";

/* ================================================================== */
/*  WEAPONS                                                            */
/* ================================================================== */

function spear(x, y, rot, scale = 1) {
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">
    <line x1="-176" y1="0" x2="40" y2="0" stroke="url(#wood)" stroke-width="7" stroke-linecap="round"/>
    <g stroke="#3e2510" stroke-width="2" opacity="0.7"><line x1="-150" y1="-3.5" x2="-150" y2="3.5"/><line x1="-60" y1="-3.5" x2="-60" y2="3.5"/><line x1="10" y1="-3.5" x2="10" y2="3.5"/></g>
    <path d="M38 -6 L58 -15 L94 0 L58 15 L38 6 Z" fill="url(#steel)" stroke="#fff3c4" stroke-width="1.2"/>
    <line x1="42" y1="0" x2="88" y2="0" stroke="#fff8e0" stroke-width="1.6" opacity="0.85"/>
    <path d="M36 -13 Q 21 -24 6 -17" stroke="#e8b949" stroke-width="3" fill="none" stroke-linecap="round"/>
    <circle cx="34" cy="0" r="4.2" fill="#f2c14e"/>
  </g>`;
}

{
  const { defs, body } = squareBack("#f2c14e", 11);
  const rand = mulberry(11);
  let d =
    defs +
    lin("steel", [
      [0, "#fff6d6"],
      [0.5, "#f2c14e"],
      [1, "#a8651a"],
    ]) +
    lin("wood", [
      [0, "#e0b06a"],
      [1, "#6d4420"],
    ]);
  let b = body;
  b += cornerFoliage(rand, "#031710");
  // golden wind streaks
  b += `<g stroke="#f2c14e" stroke-linecap="round" opacity="0.5" filter="url(#glowSm)">
    <path d="M28 306 C 110 250 238 150 356 66" stroke-width="3" stroke-dasharray="26 14"/>
    <path d="M52 350 C 150 286 252 200 350 122" stroke-width="2" stroke-dasharray="10 12" opacity="0.7"/>
    <path d="M64 250 C 140 208 230 132 322 42" stroke-width="1.6" stroke-dasharray="6 12" opacity="0.6"/>
  </g>`;
  b += `<g filter="url(#glow)">`;
  b += spear(210, 250, -33, 0.92);
  b += spear(180, 210, -33, 1.06);
  b += spear(150, 168, -33, 0.86);
  b += `</g>`;
  // flying leaves
  b += leaf(78, 302, 42, -42, "#f2c14e", 0.55);
  b += leaf(318, 300, 38, 150, "#2f8a68", 0.7);
  b += leaf(96, 96, 34, 24, "#2f8a68", 0.55);
  b += spark(300, 96, 13, "#fff3c4");
  b += spark(92, 152, 8, "#ffe6a3");
  b += spark(330, 214, 7, "#ffe6a3");
  save("weapon-sibat", 400, 400, d, b);
}

{
  const { defs, body } = squareBack("#7fe4ff", 12, {
    c0: "#0c3340",
    c1: "#08202b",
    c2: "#030c12",
  });
  const rand = mulberry(12);
  let d =
    defs +
    rad("bolt", [
      [0, "#ffffff"],
      [0.45, "#9fe9ff"],
      [1, "#3fb6ff"],
    ]) +
    lin("storm", [
      [0, "#1b5a7a", 0.55],
      [1, "#08202b", 0],
    ]);
  let b = body;
  // storm clouds
  b += `<g fill="url(#storm)" filter="url(#blur4)"><ellipse cx="70" cy="52" rx="120" ry="54"/><ellipse cx="330" cy="68" rx="130" ry="60"/><ellipse cx="200" cy="34" rx="150" ry="40"/></g>`;
  b += `<g fill="#143f52" opacity="0.85"><path d="M28 68 C 44 36 86 30 110 48 C 132 22 182 24 196 56 C 222 44 252 56 258 78 C 214 96 74 96 28 68 Z"/><path d="M232 48 C 252 20 300 18 320 42 C 350 26 388 44 392 68 C 356 88 270 78 232 48 Z"/></g>`;
  // secondary bolts
  b += `<g stroke="#7fe4ff" stroke-linecap="round" fill="none" filter="url(#glowSm)" opacity="0.75">
    <path d="M118 84 L 96 136 L 112 140 L 78 208" stroke-width="4"/>
    <path d="M304 96 L 288 138 L 304 142 L 278 198" stroke-width="3.5"/>
    <path d="M192 214 L 166 268 L 180 272 L 152 330" stroke-width="3"/>
    <path d="M238 72 L 300 118 L 286 128 L 344 168" stroke-width="2.4"/>
  </g>`;
  // arcs
  b += `<g stroke="#bff2ff" stroke-width="2.2" fill="none" opacity="0.7"><path d="M64 174 Q 120 150 158 182"/><path d="M252 246 Q 300 220 344 250"/><path d="M86 294 Q 128 276 160 300"/></g>`;
  // rain
  b += `<g stroke="#9fe9ff" stroke-opacity="0.3" stroke-width="2" stroke-linecap="round">${Array.from({ length: 22 }, () => {
    const x = 30 + rand() * 340;
    const y = 40 + rand() * 320;
    return `<line x1="${f(x)}" y1="${f(y)}" x2="${f(x - 10)}" y2="${f(y + 26)}"/>`;
  }).join("")}</g>`;
  // main bolt
  const bolt =
    "M268 20 L182 178 L230 178 L134 388 L288 196 L238 196 L322 20 Z";
  b += `<path d="${bolt}" fill="#4fc7ff" opacity="0.55" filter="url(#soft)" transform="translate(0 0)"/>`;
  b += `<path d="${bolt}" fill="url(#bolt)" filter="url(#glow)"/>`;
  b += `<path d="M244 74 L200 162 L226 166 L166 300 L246 202 L218 198 L268 74 Z" fill="#ffffff" opacity="0.85"/>`;
  // ground flare
  b += `<ellipse cx="140" cy="356" rx="86" ry="18" fill="#7fe4ff" opacity="0.3" filter="url(#soft)"/>`;
  b += spark(110, 118, 12, "#d9f6ff");
  b += spark(306, 168, 9, "#d9f6ff");
  b += spark(238, 306, 8, "#ffffff");
  save("weapon-kidlat", 400, 400, d, b);
}

{
  const { defs, body } = squareBack("#f2c14e", 13);
  const rand = mulberry(13);
  let d =
    defs +
    rad("orb", [
      [0, "#fffbe6"],
      [0.35, "#ffe08a"],
      [0.7, "#f2a93b"],
      [1, "#f2a93b", 0],
    ]);
  let b = body;
  const glyphs = [
    `<path d="M0 -15 V15 M0 0 H12 M-10 12 H10"/>`,
    `<path d="M-11 -10 H11 M0 -15 V15 M-9 15 Q0 6 9 15"/>`,
    `<path d="M0 -16 V16 M-13 -8 L0 2 L13 -8 M-8 10 H8"/>`,
    `<path d="M0 -9 A 10 10 0 1 1 -11 3 M0 -17 V-9"/>`,
    `<path d="M-12 -12 L12 12 M12 -12 L-12 12 M0 -17 V17"/>`,
    `<path d="M0 17 V-4 Q0 -15 11 -15 M-11 -6 H5 M-9 9 H9"/>`,
    `<path d="M-10 13 V-13 H9 V6 H-5 M5 -5 V5"/>`,
    `<path d="M0 -17 V17 M-13 0 H13 M-8 -11 L8 11"/>`,
  ];
  // outer rings
  b += `<g fill="none" filter="url(#glowSm)">
    <circle cx="200" cy="190" r="142" stroke="#f2c14e" stroke-opacity="0.35" stroke-width="1.6" stroke-dasharray="2 12"/>
    <circle cx="200" cy="190" r="126" stroke="#ffe6a3" stroke-opacity="0.75" stroke-width="3" stroke-dasharray="34 16"/>
    <circle cx="200" cy="190" r="86" stroke="#f2c14e" stroke-opacity="0.5" stroke-width="1.6"/>
    <ellipse cx="200" cy="190" rx="158" ry="48" stroke="#f2c14e" stroke-opacity="0.4" stroke-width="1.6" transform="rotate(-24 200 190)"/>
    <ellipse cx="200" cy="190" rx="158" ry="48" stroke="#ffe6a3" stroke-opacity="0.3" stroke-width="1.4" transform="rotate(52 200 190)"/>
  </g>`;
  // glyph runes orbiting
  b += `<g stroke="#ffe6a3" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" filter="url(#glowSm)">`;
  glyphs.forEach((g, i) => {
    const a = (i / glyphs.length) * 360 + 12;
    b += `<g transform="translate(200 190) rotate(${a}) translate(0 -106) rotate(${-a * 0.35})">${g}</g>`;
  });
  b += `</g>`;
  // inner glyph square
  b += `<g stroke="#f2c14e" stroke-width="2.4" fill="none" opacity="0.85" transform="translate(200 190) rotate(45)"><rect x="-44" y="-44" width="88" height="88" rx="6"/><rect x="-30" y="-30" width="60" height="60" rx="4" opacity="0.6"/></g>`;
  // core orb
  b += `<circle cx="200" cy="190" r="64" fill="url(#orb)"/>`;
  b += `<circle cx="200" cy="190" r="21" fill="#fff8dd" filter="url(#glow)"/>`;
  b += `<circle cx="200" cy="190" r="10" fill="#ffffff"/>`;
  // sparkles & motes
  for (let i = 0; i < 10; i++) {
    const a = rand() * Math.PI * 2;
    const rr = 40 + rand() * 130;
    b += spark(200 + Math.cos(a) * rr, 190 + Math.sin(a) * rr * 0.9, 4 + rand() * 8, i % 2 ? "#fff3c4" : "#f2c14e", 0.85);
  }
  save("weapon-alibata", 400, 400, d, b);
}

{
  const { defs, body } = squareBack("#ff8a3d", 14, {
    c0: "#3a1a12",
    c1: "#1d0d0a",
    c2: "#0a0404",
  });
  const rand = mulberry(14);
  let d =
    defs +
    lin("flame", [
      [0, "#fff3c4"],
      [0.3, "#ffd166"],
      [0.62, "#ff8a2f"],
      [1, "#b3261e"],
    ]) +
    lin("flame2", [
      [0, "#ffe6a3"],
      [0.5, "#ff9a3d"],
      [1, "#a81f16", 0.85],
    ]) +
    rad("fireGlow", [
      [0, "#ffb347", 0.55],
      [0.55, "#ff6a2a", 0.22],
      [1, "#ff6a2a", 0],
    ]);
  let b = body;
  b += `<circle cx="200" cy="206" r="180" fill="url(#fireGlow)"/>`;
  // ember swirl ring
  b += `<g fill="none" stroke="#ffb347" stroke-linecap="round" opacity="0.6" filter="url(#glowSm)">
    <path d="M56 300 C 18 214 62 92 178 58" stroke-width="4" stroke-dasharray="46 20"/>
    <path d="M344 96 C 376 190 328 300 214 348" stroke-width="3" stroke-dasharray="30 18"/>
  </g>`;
  // smoke/flame backdrop
  b += `<path d="M200 58 C 232 118 268 148 288 206 C 300 262 270 322 200 338 C 130 322 100 262 112 206 C 132 148 168 118 200 58 Z" fill="#ff7a2a" opacity="0.28" filter="url(#soft)"/>`;
  // wings - outer flame shape
  const wingL =
    "M198 182 C 156 148 104 128 46 76 C 82 116 108 146 144 172 C 114 160 84 158 50 142 C 84 178 124 194 168 200 Z";
  const wingR =
    "M224 172 C 258 140 294 132 342 92 C 312 128 288 158 256 180 C 282 172 310 174 338 160 C 308 192 270 204 236 202 Z";
  // tail feathers
  const tail1 = "M200 228 C 178 270 164 314 140 360 C 176 328 198 288 206 242 Z";
  const tail2 = "M206 232 C 202 280 202 322 196 366 C 212 322 220 282 222 236 Z";
  const tail3 = "M214 228 C 236 268 250 310 272 350 C 254 308 240 274 228 234 Z";
  b += `<g filter="url(#glow)">`;
  b += `<path d="${tail1}" fill="url(#flame2)"/><path d="${tail2}" fill="url(#flame)"/><path d="${tail3}" fill="url(#flame2)"/>`;
  b += `<path d="${wingL}" fill="url(#flame)"/><path d="${wingR}" fill="url(#flame2)"/>`;
  // wing feather lines
  b += `<g stroke="#b3261e" stroke-opacity="0.45" stroke-width="2" fill="none"><path d="M188 186 C 146 156 102 130 60 92"/><path d="M180 192 C 140 176 102 168 62 150"/><path d="M230 180 C 268 152 300 140 330 108"/><path d="M238 190 C 272 182 300 180 324 170"/></g>`;
  // body
  b += `<path d="M198 240 C 178 220 176 194 190 172 C 200 156 216 142 236 134 C 248 148 254 164 248 180 C 240 202 224 224 206 242 Z" fill="url(#flame)"/>`;
  // head + beak + crest
  b += `<circle cx="238" cy="132" r="17" fill="#ffe6a3"/>`;
  b += `<path d="M222 128 L 190 138 L 222 142 Z" fill="#ffd166"/>`;
  b += `<path d="M244 116 C 248 98 260 92 272 88 C 264 98 262 108 262 118 C 270 108 280 104 290 104 C 280 114 272 124 262 132 Z" fill="url(#flame2)"/>`;
  b += `<circle cx="243" cy="128" r="3" fill="#3a1206"/>`;
  // inner body highlight
  b += `<path d="M204 232 C 192 214 192 194 204 178 C 212 190 216 208 214 228 Z" fill="#fff3c4" opacity="0.7"/>`;
  b += `</g>`;
  // embers
  b += motes(rand, 30, {
    x0: 30,
    y0: 30,
    x1: 370,
    y1: 370,
    colors: ["#ffd166", "#ff9a3d", "#fff3c4", "#ff6a2a"],
    rmin: 1.2,
    rmax: 3,
    op: 1,
  });
  b += spark(104, 210, 10, "#ffe6a3");
  b += spark(314, 252, 12, "#ffe6a3");
  b += spark(140, 92, 8, "#ffd166");
  save("weapon-apoy", 400, 400, d, b);
}

{
  const { defs, body } = squareBack("#f2c14e", 15);
  const rand = mulberry(15);
  let d =
    defs +
    lin("gong", [
      [0, "#ffe9a8"],
      [0.35, "#f2c14e"],
      [0.75, "#b8741e"],
      [1, "#6f3f0f"],
    ]) +
    lin("rim", [
      [0, "#8a5314"],
      [0.5, "#f2c14e"],
      [1, "#5d350c"],
    ]);
  let b = body;
  // shockwaves
  b += `<g fill="none" stroke="#f2c14e" filter="url(#glowSm)">
    <circle cx="200" cy="232" r="170" stroke-opacity="0.22" stroke-width="2" stroke-dasharray="4 10"/>
    <circle cx="200" cy="232" r="146" stroke-opacity="0.35" stroke-width="2.4" stroke-dasharray="24 10"/>
    <circle cx="200" cy="232" r="122" stroke-opacity="0.55" stroke-width="3" stroke-dasharray="56 14"/>
    <circle cx="200" cy="232" r="98" stroke-opacity="0.35" stroke-width="1.6"/>
  </g>`;
  // sound arcs from top gongs
  b += `<g fill="none" stroke="#ffe6a3" stroke-linecap="round" opacity="0.8" filter="url(#glowSm)">
    <path d="M118 104 Q 84 134 86 176" stroke-width="4"/>
    <path d="M100 88 Q 54 128 56 184" stroke-width="3" opacity="0.7"/>
    <path d="M296 100 Q 326 130 324 172" stroke-width="4"/>
    <path d="M314 82 Q 356 122 356 178" stroke-width="3" opacity="0.7"/>
  </g>`;
  // ornate top bar
  b += `<g><rect x="118" y="70" width="164" height="16" rx="8" fill="url(#gong)"/><circle cx="118" cy="78" r="15" fill="url(#gong)" stroke="#ffe9a8" stroke-width="1.4"/><circle cx="282" cy="78" r="15" fill="url(#gong)" stroke="#ffe9a8" stroke-width="1.4"/><circle cx="118" cy="78" r="5" fill="#6f3f0f"/><circle cx="282" cy="78" r="5" fill="#6f3f0f"/></g>`;
  // five gongs in an arc (small to large)
  const gongs = [
    [86, 296, 42],
    [142, 270, 36],
    [200, 260, 32],
    [258, 270, 36],
    [314, 296, 42],
  ];
  for (const [gx, gy, gr] of gongs) {
    const hang = `M${gx} 88 L ${gx} ${gy - gr}`;
    b += `<g filter="url(#glowSm)">`;
    b += `<line x1="${gx}" y1="86" x2="${gx}" y2="${gy - gr + 4}" stroke="#c89444" stroke-width="3"/>`;
    b += `<circle cx="${gx}" cy="${gy}" r="${gr}" fill="url(#gong)" stroke="url(#rim)" stroke-width="5"/>`;
    b += `<circle cx="${gx}" cy="${gy}" r="${gr - 9}" fill="none" stroke="#6f3f0f" stroke-opacity="0.55" stroke-width="1.8"/>`;
    // boss knob
    b += `<circle cx="${gx}" cy="${gy}" r="${gr * 0.36}" fill="url(#rim)"/>`;
    b += `<circle cx="${gx - gr * 0.12}" cy="${gy - gr * 0.12}" r="${gr * 0.2}" fill="#fff0b8" opacity="0.65"/>`;
    // rim studs
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      b += `<circle cx="${f(gx + Math.cos(a) * (gr - 5))}" cy="${f(gy + Math.sin(a) * (gr - 5))}" r="2.2" fill="#ffe6a3" opacity="0.85"/>`;
    }
    b += `</g>`;
  }
  b += motes(rand, 18, { colors: ["#ffe6a3", "#f2c14e"], rmin: 1, rmax: 2.6 });
  b += spark(70, 120, 11, "#fff3c4");
  b += spark(332, 124, 9, "#fff3c4");
  b += spark(200, 62, 7, "#ffe6a3");
  save("weapon-kulintang", 400, 400, d, b);
}

/* ================================================================== */
/*  PASSIVE BLESSINGS                                                  */
/* ================================================================== */

{
  // TAPANG - sun medallion
  const { defs, body } = squareBack("#ffb347", 21);
  const rand = mulberry(21);
  let d =
    defs +
    lin("gold", [
      [0, "#fff3c4"],
      [0.45, "#f2c14e"],
      [1, "#a65c12"],
    ]) +
    rad("med", [
      [0, "#5a1a14"],
      [0.7, "#3a0f0c"],
      [1, "#220706"],
    ]) +
    lin("heart", [
      [0, "#fff6d6"],
      [0.4, "#ffd166"],
      [1, "#ff7a2a"],
    ]);
  let b = body;
  // sun rays
  b += `<g filter="url(#glowSm)">`;
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    const r1 = 108;
    const r2 = i % 2 === 0 ? 168 : 142;
    const w = i % 2 === 0 ? 0.16 : 0.1;
    b += `<path d="M${f(200 + Math.cos(a - w) * r1)} ${f(188 + Math.sin(a - w) * r1)} L${f(200 + Math.cos(a) * r2)} ${f(188 + Math.sin(a) * r2)} L${f(200 + Math.cos(a + w) * r1)} ${f(188 + Math.sin(a + w) * r1)} Z" fill="url(#gold)" opacity="${i % 2 === 0 ? 0.95 : 0.6}"/>`;
  }
  b += `</g>`;
  // cord
  b += `<g stroke="#b3261e" stroke-width="7" stroke-linecap="round" fill="none"><path d="M200 186 C 188 130 172 70 200 8"/><path d="M200 186 C 212 130 228 70 200 8"/><path d="M200 8 Q 176 26 186 52" stroke-width="5"/><path d="M200 8 Q 224 26 214 52" stroke-width="5"/></g>`;
  // medallion body
  b += `<circle cx="200" cy="212" r="106" fill="url(#gold)" stroke="#6f3f0f" stroke-width="5" filter="url(#glowSm)"/>`;
  b += `<circle cx="200" cy="212" r="92" fill="url(#med)" stroke="#ffe6a3" stroke-width="2.5"/>`;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    b += `<circle cx="${f(200 + Math.cos(a) * 99)}" cy="${f(212 + Math.sin(a) * 99)}" r="4" fill="#6f3f0f"/>`;
  }
  // inner small sun rays
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    b += `<line x1="${f(200 + Math.cos(a) * 44)}" y1="${f(212 + Math.sin(a) * 44)}" x2="${f(200 + Math.cos(a) * 68)}" y2="${f(212 + Math.sin(a) * 68)}" stroke="#f2c14e" stroke-width="5" stroke-linecap="round" opacity="0.75"/>`;
  }
  // heart-flame
  b += `<path d="M200 276 C 158 244 142 218 147 190 C 151 166 180 158 200 182 C 220 158 249 166 253 190 C 258 218 242 244 200 276 Z" fill="url(#heart)" filter="url(#glowSm)"/>`;
  b += `<path d="M200 252 C 182 236 174 222 177 206 C 180 196 192 204 200 218 C 208 204 220 196 223 206 C 226 222 218 236 200 252 Z" fill="#fff6d6" opacity="0.85"/>`;
  b += motes(rand, 16, { colors: ["#ffe6a3", "#ffb347"], rmin: 1, rmax: 2.8 });
  b += spark(86, 112, 12, "#fff3c4");
  b += spark(318, 132, 9, "#fff3c4");
  save("passive-tapang", 400, 400, d, b);
}

{
  // BILIS - wind spirals & leaves
  const { defs, body } = squareBack("#9fe8d8", 22, {
    c0: "#0f3a3a",
    c1: "#082424",
    c2: "#030f10",
  });
  const rand = mulberry(22);
  let d =
    defs +
    lin("wind", [
      [0, "#e6fff9", 0],
      [0.3, "#c8f5ec", 0.95],
      [0.8, "#7fd8c8", 0.85],
      [1, "#7fd8c8", 0],
    ]) +
    lin("leafg", [
      [0, "#d4f28a"],
      [1, "#3c9a66"],
    ]);
  let b = body;
  // sweeping wind ribbons
  const ribbons = [
    "M32 152 C 120 84 240 106 300 152 C 340 182 360 210 372 252",
    "M22 214 C 110 168 200 176 268 214 C 310 238 330 274 332 312",
    "M82 312 C 150 264 226 262 288 294 C 314 308 336 326 352 346",
    "M92 110 C 148 66 224 52 292 72",
  ];
  ribbons.forEach((p, i) => {
    b += `<path d="${p}" stroke="url(#wind)" stroke-width="${i === 3 ? 6 : 11 - i}" stroke-linecap="round" fill="none" opacity="${0.9 - i * 0.08}"/>`;
    b += `<path d="${p}" stroke="#ffffff" stroke-width="2" stroke-linecap="round" fill="none" opacity="0.45" transform="translate(-2 -5)"/>`;
  });
  // curls
  b += `<g stroke="#c8f5ec" stroke-width="5" stroke-linecap="round" fill="none" opacity="0.85"><path d="M292 152 C 330 146 350 166 338 188 C 330 202 308 198 310 182 C 311 174 320 172 324 178"/><path d="M268 214 C 300 214 318 236 304 252"/><path d="M150 96 C 170 76 198 76 204 96 C 208 110 190 116 184 104"/></g>`;
  // leaves flying
  const leaves = [
    [120, 128, 62, -32, 1],
    [252, 128, 54, 26, 2],
    [186, 196, 70, 12, 3],
    [300, 268, 58, 44, 1],
    [104, 268, 60, 26, 2],
    [220, 320, 52, -18, 3],
  ];
  for (const [x, y, len, rot, kind] of leaves) {
    b += `<g transform="translate(${x} ${y}) rotate(${rot})" filter="url(#glowSm)"><path d="M0 0 C ${f(len * 0.32)} ${f(-len * 0.34)}, ${f(len * 0.78)} ${f(-len * 0.28)}, ${len} 0 C ${f(len * 0.78)} ${f(len * 0.28)}, ${f(len * 0.32)} ${f(len * 0.34)}, 0 0 Z" fill="${kind === 1 ? "#f2c14e" : "url(#leafg)"}"/><path d="M4 0 L ${len - 6} 0" stroke="#062018" stroke-opacity="0.5" stroke-width="2"/><path d="M${len * 0.3} 0 L ${len * 0.42} -8 M${len * 0.52} 0 L ${len * 0.64} 9" stroke="#062018" stroke-opacity="0.4" stroke-width="2"/></g>`;
  }
  // speed dots
  b += `<g fill="#c8f5ec" opacity="0.55"><circle cx="64" cy="96" r="3"/><circle cx="332" cy="204" r="2.4"/><circle cx="70" cy="326" r="2.6"/><circle cx="322" cy="108" r="2"/><circle cx="250" cy="356" r="2.2"/></g>`;
  b += motes(rand, 18, { colors: ["#c8f5ec", "#e6fff9", "#f2c14e"], rmin: 1, rmax: 2.6 });
  save("passive-bilis", 400, 400, d, b);
}

{
  // BUHAY - glowing heart-leaf
  const { defs, body } = squareBack("#7ee0a8", 23, {
    c0: "#123b2f",
    c1: "#0a231f",
    c2: "#040e0c",
  });
  const rand = mulberry(23);
  let d =
    defs +
    lin("heart", [
      [0, "#fff6c4"],
      [0.3, "#b9f27c"],
      [0.7, "#4fc98a"],
      [1, "#1f7a5c"],
    ]) +
    lin("stem", [
      [0, "#8fe6a4"],
      [1, "#1f5a3c"],
    ]);
  let b = body;
  // glow beams
  b += `<g stroke="#b9f27c" stroke-opacity="0.22" stroke-width="3" stroke-linecap="round" filter="url(#glowSm)">${Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return `<line x1="${f(200 + Math.cos(a) * 118)}" y1="${f(176 + Math.sin(a) * 118)}" x2="${f(200 + Math.cos(a) * 168)}" y2="${f(176 + Math.sin(a) * 168)}"/>`;
  }).join("")}</g>`;
  // stem
  b += `<path d="M196 300 C 202 328 226 344 254 356" stroke="url(#stem)" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  b += `<path d="M212 332 C 240 306 272 304 296 314 C 276 334 246 342 212 332 Z" fill="#4fc98a"/>`;
  b += `<path d="M232 344 C 208 356 184 356 162 348 C 182 334 208 332 232 344 Z" fill="#3aa878"/>`;
  // heart-leaf
  b += `<g filter="url(#glowSm)">`;
  b += `<path d="M200 300 C 122 250 84 204 92 150 C 98 106 150 90 200 138 C 250 90 302 106 308 150 C 316 204 278 250 200 300 Z" fill="url(#heart)" stroke="#eaffc4" stroke-opacity="0.5" stroke-width="2"/>`;
  b += `</g>`;
  // veins
  b += `<g stroke="#0d3d2c" stroke-opacity="0.5" stroke-linecap="round" fill="none"><path d="M200 152 V 282" stroke-width="4"/><path d="M200 196 C 172 182 150 164 132 140" stroke-width="3"/><path d="M200 196 C 228 182 250 164 268 140" stroke-width="3"/><path d="M200 236 C 176 228 160 216 144 198" stroke-width="2.6"/><path d="M200 236 C 224 228 240 216 256 198" stroke-width="2.6"/></g>`;
  // highlight
  b += `<path d="M138 138 C 146 116 172 112 190 128" stroke="#fffbe0" stroke-opacity="0.65" stroke-width="5" stroke-linecap="round" fill="none"/>`;
  // dew drops
  b += `<g fill="#eaffd0" opacity="0.85"><ellipse cx="150" cy="196" rx="6" ry="9"/><ellipse cx="262" cy="172" rx="5" ry="8"/><ellipse cx="236" cy="234" rx="4" ry="6.5"/></g>`;
  // rising motes
  b += motes(rand, 26, {
    x0: 40,
    y0: 30,
    x1: 360,
    y1: 340,
    colors: ["#b9f27c", "#eaffc4", "#f2c14e"],
    rmin: 1,
    rmax: 3,
  });
  b += spark(96, 110, 11, "#eaffc4");
  b += spark(318, 236, 9, "#eaffc4");
  save("passive-buhay", 400, 400, d, b);
}

{
  // ALIPATO - ember crystal vortex
  const { defs, body } = squareBack("#ffd166", 24, {
    c0: "#3a2410",
    c1: "#1c1008",
    c2: "#090403",
  });
  const rand = mulberry(24);
  let d =
    defs +
    lin("ember", [
      [0, "#fff6d6"],
      [0.4, "#ffd166"],
      [1, "#ff7a2a"],
    ]) +
    rad("core", [
      [0, "#fffbe6"],
      [0.35, "#ffd166", 0.95],
      [0.7, "#ff7a2a", 0.45],
      [1, "#ff7a2a", 0],
    ]);
  let b = body;
  b += `<circle cx="200" cy="196" r="150" fill="url(#core)" opacity="0.7"/>`;
  // spiral arcs
  b += `<g fill="none" stroke="#ffd166" stroke-linecap="round" filter="url(#glowSm)">`;
  for (let k = 0; k < 3; k++) {
    let path = "";
    for (let i = 0; i <= 40; i++) {
      const t = i / 40;
      const ang = k * 2.094 + t * 4.6;
      const rr = 148 * (1 - t * 0.82);
      const x = 200 + Math.cos(ang) * rr;
      const y = 196 + Math.sin(ang) * rr * 0.92;
      path += `${i === 0 ? "M" : "L"}${f(x)} ${f(y)} `;
    }
    b += `<path d="${path}" stroke-width="${4 - k * 0.8}" stroke-opacity="${0.7 - k * 0.14}" stroke-dasharray="18 12"/>`;
  }
  b += `</g>`;
  // crystal shards spiraling in
  for (let i = 0; i < 16; i++) {
    const t = i / 16;
    const ang = i * 1.9 + 0.4;
    const rr = 156 * (1 - t * 0.74);
    const x = 200 + Math.cos(ang) * rr;
    const y = 196 + Math.sin(ang) * rr * 0.9;
    const s = 20 - t * 9;
    const rot = (ang * 180) / Math.PI + 28;
    b += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})" filter="url(#glowSm)"><path d="M0 ${-s} L ${s * 0.62} 0 L 0 ${s} L ${-s * 0.62} 0 Z" fill="url(#ember)" stroke="#fff3c4" stroke-opacity="0.6" stroke-width="1.2"/><path d="M0 ${-s} L 0 ${s}" stroke="#fff6d6" stroke-opacity="0.55" stroke-width="1.4"/></g>`;
  }
  // core
  b += `<circle cx="200" cy="196" r="30" fill="url(#core)"/>`;
  b += spark(200, 196, 30, "#fffbe6");
  b += spark(200, 196, 16, "#ffffff");
  // scattered embers
  b += motes(rand, 34, {
    x0: 24,
    y0: 24,
    x1: 376,
    y1: 376,
    colors: ["#ffd166", "#ff9a3d", "#fff3c4", "#ff6a2a"],
    rmin: 1.1,
    rmax: 3.2,
    op: 1,
  });
  save("passive-alipato", 400, 400, d, b);
}

{
  // GALAW - pocket watch & lightning
  const { defs, body } = squareBack("#ffd166", 25, {
    c0: "#12303a",
    c1: "#0a1e28",
    c2: "#030b10",
  });
  let d =
    defs +
    lin("gold", [
      [0, "#fff3c4"],
      [0.45, "#f2c14e"],
      [1, "#8f5312"],
    ]) +
    lin("bolt", [
      [0, "#fffbe6"],
      [0.5, "#ffd166"],
      [1, "#ff8a2a"],
    ]) +
    rad("dial", [
      [0, "#1b4a58"],
      [0.75, "#0c2631"],
      [1, "#07161d"],
    ]);
  let b = body;
  // lightning behind
  b += `<path d="M330 46 L 250 178 L 294 182 L 196 356 L 232 242 L 190 236 Z" fill="url(#bolt)" opacity="0.9" filter="url(#glowSm)"/>`;
  b += `<path d="M60 112 L 104 168 L 84 174 L 132 228" stroke="#ffe6a3" stroke-width="4" stroke-linecap="round" fill="none" filter="url(#glowSm)" opacity="0.8"/>`;
  // chain
  b += `<g fill="none" stroke="url(#gold)" stroke-width="6">`;
  for (let i = 0; i < 5; i++) {
    b += `<ellipse cx="${f(200 + i * 7)}" cy="${f(84 - i * 15)}" rx="10" ry="14" transform="rotate(${18 + i * 4} ${f(200 + i * 7)} ${f(84 - i * 15)})"/>`;
  }
  b += `</g>`;
  // crown
  b += `<rect x="182" y="94" width="36" height="22" rx="7" fill="url(#gold)"/>`;
  b += `<rect x="190" y="80" width="20" height="16" rx="6" fill="url(#gold)"/>`;
  // watch body
  b += `<circle cx="200" cy="216" r="108" fill="url(#gold)" stroke="#5d350c" stroke-width="5" filter="url(#glowSm)"/>`;
  b += `<circle cx="200" cy="216" r="90" fill="url(#gold)" opacity="0.45"/>`;
  b += `<circle cx="200" cy="216" r="84" fill="url(#dial)" stroke="#ffe6a3" stroke-width="2.5"/>`;
  // ticks
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r1 = i % 3 === 0 ? 62 : 70;
    b += `<line x1="${f(200 + Math.cos(a) * r1)}" y1="${f(216 + Math.sin(a) * r1)}" x2="${f(200 + Math.cos(a) * 77)}" y2="${f(216 + Math.sin(a) * 77)}" stroke="#ffe6a3" stroke-width="${i % 3 === 0 ? 4.5 : 2.4}" stroke-linecap="round" opacity="${i % 3 === 0 ? 0.95 : 0.65}"/>`;
  }
  // hands
  b += `<g stroke="#fff6d6" stroke-linecap="round"><line x1="200" y1="216" x2="166" y2="166" stroke-width="7"/><line x1="200" y1="216" x2="252" y2="192" stroke-width="5"/></g>`;
  b += `<circle cx="200" cy="216" r="10" fill="url(#gold)"/><circle cx="200" cy="216" r="4" fill="#fff6d6"/>`;
  // glass highlight
  b += `<path d="M144 166 A 84 84 0 0 1 232 142" stroke="#ffffff" stroke-opacity="0.4" stroke-width="6" stroke-linecap="round" fill="none"/>`;
  // motion arcs
  b += `<g fill="none" stroke="#ffe6a3" stroke-linecap="round" opacity="0.65"><path d="M52 188 A 156 156 0 0 1 142 66" stroke-width="3" stroke-dasharray="20 12"/><path d="M322 296 A 156 156 0 0 1 262 368" stroke-width="3" stroke-dasharray="14 10"/></g>`;
  b += spark(88, 302, 11, "#fff3c4");
  b += spark(320, 120, 9, "#ffe6a3");
  save("passive-galaw", 400, 400, d, b);
}

{
  // BALAT - carabao shield
  const { defs, body } = squareBack("#a9c98a", 26, {
    c0: "#1c3324",
    c1: "#102016",
    c2: "#050d09",
  });
  let d =
    defs +
    lin("wood", [
      [0, "#a9713c"],
      [0.5, "#6f4420"],
      [1, "#3a2210"],
    ]) +
    lin("brass", [
      [0, "#fff0b8"],
      [0.5, "#f2c14e"],
      [1, "#93601a"],
    ]) +
    lin("horn", [
      [0, "#fff6dc"],
      [0.6, "#d8c491"],
      [1, "#7e6a3f"],
    ]) +
    lin("hide", [
      [0, "#5e7a58"],
      [0.6, "#2f4a3a"],
      [1, "#152a22"],
    ]);
  let b = body;
  // shield base
  b += `<circle cx="200" cy="202" r="140" fill="url(#wood)" stroke="#24140a" stroke-width="6" filter="url(#glowSm)"/>`;
  // wood planks & grain
  b += `<g stroke="#2c190c" stroke-opacity="0.5" stroke-width="2.4" fill="none"><path d="M64 202 H336"/><path d="M86 138 C 140 152 260 152 314 138"/><path d="M86 266 C 140 252 260 252 314 266"/></g>`;
  b += `<g stroke="#c18a52" stroke-opacity="0.35" stroke-width="2" fill="none"><path d="M120 112 C 170 124 230 124 280 112"/><path d="M108 302 C 160 290 240 290 292 302"/><path d="M78 172 C 96 176 108 178 120 176"/><path d="M322 236 C 310 232 298 232 286 236"/></g>`;
  // brass rim with studs
  b += `<circle cx="200" cy="202" r="132" fill="none" stroke="url(#brass)" stroke-width="14"/>`;
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    b += `<circle cx="${f(200 + Math.cos(a) * 132)}" cy="${f(202 + Math.sin(a) * 132)}" r="4.2" fill="#5d370c"/><circle cx="${f(200 + Math.cos(a) * 132 - 1)}" cy="${f(202 + Math.sin(a) * 132 - 1)}" r="1.8" fill="#ffe6a3"/>`;
  }
  // moss patches
  b += `<g fill="#6f9a4e" opacity="0.65"><path d="M92 258 C 104 244 128 244 138 260 C 126 276 104 276 92 258 Z"/><path d="M268 128 C 284 122 298 132 300 146 C 284 152 270 144 268 128 Z"/><circle cx="318" cy="240" r="7"/><circle cx="120" cy="126" r="5"/></g>`;
  // horns
  b += `<path d="M156 166 C 112 150 72 112 64 62 C 92 86 122 104 156 122 C 170 132 174 148 166 164 Z" fill="url(#horn)" stroke="#4a3a1e" stroke-width="2"/>`;
  b += `<path d="M244 166 C 288 150 328 112 336 62 C 308 86 278 104 244 122 C 230 132 226 148 234 164 Z" fill="url(#horn)" stroke="#4a3a1e" stroke-width="2"/>`;
  b += `<g stroke="#6f5a30" stroke-opacity="0.6" stroke-width="2" fill="none"><path d="M146 140 Q 112 118 84 88"/><path d="M254 140 Q 288 118 316 88"/></g>`;
  // carabao head
  b += `<path d="M200 124 C 232 124 250 154 250 194 C 250 242 232 270 200 288 C 168 270 150 242 150 194 C 150 154 168 124 200 124 Z" fill="url(#hide)" stroke="#0d1d17" stroke-width="4"/>`;
  // ears
  b += `<path d="M152 156 C 122 142 104 148 96 166 C 114 176 136 176 156 168 Z" fill="#22382c"/>`;
  b += `<path d="M248 156 C 278 142 296 148 304 166 C 286 176 264 176 244 168 Z" fill="#22382c"/>`;
  // face highlight
  b += `<path d="M184 134 C 194 130 206 130 216 134" stroke="#9fc39a" stroke-opacity="0.5" stroke-width="3" stroke-linecap="round"/>`;
  // snout
  b += `<ellipse cx="200" cy="242" rx="34" ry="26" fill="#13241d" stroke="#0a1612" stroke-width="3"/>`;
  b += `<ellipse cx="188" cy="240" rx="5.5" ry="7" fill="#3a5a4a"/><ellipse cx="212" cy="240" rx="5.5" ry="7" fill="#3a5a4a"/>`;
  b += `<path d="M186 258 Q 200 266 214 258" stroke="#3a5a4a" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  // eyes glow
  b += `<g filter="url(#glowSm)"><circle cx="172" cy="188" r="6" fill="#ffe08a"/><circle cx="228" cy="188" r="6" fill="#ffe08a"/></g>`;
  b += `<circle cx="172" cy="188" r="2.6" fill="#231a0a"/><circle cx="228" cy="188" r="2.6" fill="#231a0a"/>`;
  b += `<path d="M156 174 L 184 180 M244 174 L 216 180" stroke="#0d1d17" stroke-width="4" stroke-linecap="round"/>`;
  b += spark(84, 330, 10, "#eaffc4");
  save("passive-balat", 400, 400, d, b);
}

{
  // PUSO - diwata blossom
  const { defs, body } = squareBack("#ff9ad5", 27, {
    c0: "#2a1836",
    c1: "#160d20",
    c2: "#07040c",
  });
  const rand = mulberry(27);
  let d =
    defs +
    lin("petalO", [
      [0, "#ffe6f4"],
      [0.4, "#ff9ad5"],
      [1, "#a8327e"],
    ]) +
    lin("petalI", [
      [0, "#fff6d6"],
      [0.5, "#ffd0ea"],
      [1, "#f27ab8"],
    ]) +
    rad("core", [
      [0, "#fffbe6"],
      [0.5, "#ffe08a"],
      [1, "#ffb347", 0],
    ]);
  let b = body;
  // rays
  b += `<g stroke="#ffd0ea" stroke-opacity="0.2" stroke-width="3" stroke-linecap="round">${Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2;
    return `<line x1="${f(200 + Math.cos(a) * 112)}" y1="${f(186 + Math.sin(a) * 112)}" x2="${f(200 + Math.cos(a) * 176)}" y2="${f(186 + Math.sin(a) * 176)}"/>`;
  }).join("")}</g>`;
  // stem & leaves
  b += `<path d="M200 300 C 202 326 196 344 184 360" stroke="#4fc98a" stroke-width="8" stroke-linecap="round" fill="none"/>`;
  b += `<path d="M198 334 C 228 316 258 318 280 332 C 256 350 224 350 198 334 Z" fill="#3aa878"/>`;
  b += `<path d="M196 342 C 168 342 148 332 132 316 C 158 312 182 322 196 342 Z" fill="#4fc98a"/>`;
  // outer petals
  b += `<g filter="url(#glowSm)">`;
  for (let i = 0; i < 8; i++) {
    b += `<g transform="translate(200 188) rotate(${i * 45})"><path d="M0 -18 C -24 -48 -22 -102 0 -128 C 22 -102 24 -48 0 -18 Z" fill="url(#petalO)" opacity="0.95"/><path d="M0 -34 L0 -108" stroke="#7a1d5a" stroke-opacity="0.35" stroke-width="2"/></g>`;
  }
  for (let i = 0; i < 8; i++) {
    b += `<g transform="translate(200 188) rotate(${i * 45 + 22.5})"><path d="M0 -12 C -16 -36 -15 -72 0 -92 C 15 -72 16 -36 0 -12 Z" fill="url(#petalI)"/></g>`;
  }
  b += `</g>`;
  // center
  b += `<circle cx="200" cy="188" r="46" fill="url(#core)"/>`;
  b += `<circle cx="200" cy="188" r="20" fill="#fffbe6" filter="url(#glow)"/>`;
  // tiny stamens
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    b += `<circle cx="${f(200 + Math.cos(a) * 30)}" cy="${f(188 + Math.sin(a) * 30)}" r="3.4" fill="#fff6d6"/>`;
  }
  // fairy wisp
  b += `<g transform="translate(118 104)" filter="url(#glowSm)"><ellipse cx="-12" cy="-4" rx="15" ry="6" fill="#ffd0ea" opacity="0.7" transform="rotate(-28 -12 -4)"/><ellipse cx="12" cy="-4" rx="15" ry="6" fill="#ffd0ea" opacity="0.7" transform="rotate(28 12 -4)"/><circle r="8" fill="#fff6d6"/><circle r="3.4" fill="#ffffff"/></g>`;
  b += `<path d="M118 118 C 140 142 150 152 164 160" stroke="#ffd0ea" stroke-opacity="0.5" stroke-width="3" stroke-dasharray="3 7" stroke-linecap="round" fill="none"/>`;
  // dew drops & motes
  b += `<g fill="#eafff6" opacity="0.85"><ellipse cx="256" cy="252" rx="4.6" ry="7"/><ellipse cx="132" cy="236" rx="3.8" ry="6"/></g>`;
  b += motes(rand, 22, { colors: ["#ffd0ea", "#fff6d6", "#ffe6a3"], rmin: 1, rmax: 2.8 });
  b += spark(318, 96, 11, "#ffe6f4");
  b += spark(72, 318, 8, "#ffe6f4");
  save("passive-puso", 400, 400, d, b);
}

/* ================================================================== */
/*  CHARACTERS                                                         */
/* ================================================================== */

function faceBase(skinDark = "#c48a5b", skinLight = "#e7b383") {
  return lin("skin", [
    [0, skinLight],
    [1, skinDark],
  ]);
}

function eyes(cx = 200, cy = 190, opt = {}) {
  const { gap = 19, y = -2, rx = 10, ry = 6.4, iris = "#1b1420", glowC = null } = opt;
  let s = `<g>`;
  for (const dir of [-1, 1]) {
    const ex = cx + dir * gap;
    const ey = cy + y;
    s += `<path d="M${ex - rx} ${ey} Q ${ex} ${ey - ry - 2} ${ex + rx} ${ey - 0.5} Q ${ex} ${ey + ry * 0.8} ${ex - rx} ${ey} Z" fill="#f7efe0"/>`;
    if (glowC) s += `<circle cx="${ex}" cy="${ey}" r="${ry - 0.6}" fill="${glowC}" filter="url(#glowSm)"/>`;
    s += `<circle cx="${ex + 0.6}" cy="${ey}" r="${ry - 1.2}" fill="${iris}"/>`;
    s += `<circle cx="${ex - 1.6}" cy="${ey - 1.8}" r="1.6" fill="#fff" opacity="0.9"/>`;
    s += `<path d="M${ex - rx - 1} ${ey - 1} Q ${ex} ${ey - ry - 3} ${ex + rx + 1} ${ey - 0.5}" stroke="#1b1420" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
  }
  s += `</g>`;
  return s;
}

function salakot(cx, topY, baseY, halfW, bandY, opt = {}) {
  const { c0 = "#f7df9c", c1 = "#c28d45", c2 = "#8a5a24", weave = "#7c4a1a" } = opt;
  let s = `<g>`;
  // brim
  s += `<ellipse cx="${cx}" cy="${bandY + 2}" rx="${halfW * 1.12}" ry="${halfW * 0.24}" fill="${c1}" stroke="${c2}" stroke-width="3"/>`;
  // cone
  s += `<path d="M${cx} ${topY} L ${cx - halfW} ${bandY} Q ${cx} ${bandY + halfW * 0.34} ${cx + halfW} ${bandY} Z" fill="url(#hat)" stroke="${c2}" stroke-width="3.4" stroke-linejoin="round"/>`;
  // weave arcs
  for (let i = 1; i <= 3; i++) {
    const yy = bandY - ((bandY - topY) * i) / 4.2;
    const ww = halfW * (i / 4.2);
    s += `<path d="M${cx - ww} ${yy} Q ${cx} ${yy + ww * 0.22} ${cx + ww} ${yy}" stroke="${weave}" stroke-opacity="0.45" stroke-width="2.2" fill="none"/>`;
  }
  s += `<path d="M${cx} ${topY + 6} L ${cx - halfW * 0.52} ${bandY - 3} M${cx} ${topY + 6} L ${cx + halfW * 0.52} ${bandY - 3}" stroke="${weave}" stroke-opacity="0.3" stroke-width="2"/>`;
  // band
  s += `<path d="M${cx - halfW * 0.94} ${bandY - 4} Q ${cx} ${bandY + halfW * 0.28} ${cx + halfW * 0.94} ${bandY - 4}" stroke="${weave}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  s += `<ellipse cx="${cx}" cy="${topY}" rx="${halfW * 0.07}" ry="${halfW * 0.06}" fill="#ffe6a3" stroke="${c2}" stroke-width="2"/>`;
  s += `</g>`;
  return s;
}

// --- BABAYLAN ---
{
  const accent = "#f2c14e";
  const { defs, body } = squareBack(accent, 31);
  let d =
    defs +
    faceBase() +
    lin("robe", [
      [0, "#364b86"],
      [0.55, "#22315c"],
      [1, "#131b36"],
    ]) +
    lin("hat", [
      [0, "#f9e3a6"],
      [0.6, "#d3a053"],
      [1, "#9c6a2a"],
    ]) +
    rad("halo", [
      [0, "#ffe6a3", 0.5],
      [0.6, "#f2c14e", 0.18],
      [1, "#f2c14e", 0],
    ]) +
    rad("orb", [
      [0, "#fffbe6"],
      [0.4, "#ffe08a"],
      [1, "#f2a93b", 0],
    ]);
  let b = body;
  // halo
  b += `<circle cx="200" cy="176" r="158" fill="url(#halo)"/>`;
  b += `<circle cx="200" cy="176" r="138" stroke="#f2c14e" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="4 10"/>`;
  // cape behind
  b += `<path d="M120 400 C 60 356 38 300 46 250 C 86 286 120 304 150 300 Z" fill="#6e1b1b"/>`;
  b += `<path d="M280 400 C 340 356 362 300 354 250 C 314 286 280 304 250 300 Z" fill="#5c1616"/>`;
  // hair back
  b += `<ellipse cx="200" cy="212" rx="92" ry="104" fill="#12141f"/>`;
  b += `<path d="M118 200 C 100 260 104 320 128 356 C 142 322 140 268 148 236 Z" fill="#12141f"/>`;
  b += `<path d="M282 200 C 300 260 296 320 272 356 C 258 322 260 268 252 236 Z" fill="#12141f"/>`;
  // robe shoulders
  b += `<path d="M70 400 C 76 330 124 286 200 280 C 276 286 324 330 330 400 Z" fill="url(#robe)" stroke="#0b1226" stroke-width="4"/>`;
  // gold collar trims
  b += `<path d="M138 294 C 152 330 168 362 178 400 M262 294 C 248 330 232 362 222 400" stroke="#e8b949" stroke-width="5" fill="none" stroke-linecap="round" opacity="0.9"/>`;
  b += `<path d="M112 336 C 128 344 142 352 154 362 M288 336 C 272 344 258 352 246 362" stroke="#f2c14e" stroke-width="2.4" fill="none" opacity="0.55"/>`;
  // red sash
  b += `<path d="M258 290 L 292 306 L 172 400 L 132 400 Z" fill="#b3261e"/>`;
  b += `<path d="M262 300 L 280 308 L 166 400 L 152 400 Z" fill="#d43a2c" opacity="0.6"/>`;
  // gold brooch
  b += `<circle cx="252" cy="300" r="11" fill="#f2c14e" stroke="#7c4a1a" stroke-width="2.4"/><circle cx="252" cy="300" r="4.4" fill="#b3261e"/>`;
  // neck
  b += `<path d="M182 244 H 218 V 288 Q 200 300 182 288 Z" fill="#c48a5b"/>`;
  // face
  b += `<path d="M200 124 C 238 124 254 156 252 196 C 250 238 228 262 200 264 C 172 262 150 238 148 196 C 146 156 162 124 200 124 Z" fill="url(#skin)" stroke="#8f5a34" stroke-width="2.4"/>`;
  // ears
  b += `<ellipse cx="148" cy="198" rx="8" ry="14" fill="#d49a6a"/><ellipse cx="252" cy="198" rx="8" ry="14" fill="#d49a6a"/>`;
  // hair fringe
  b += `<path d="M148 178 C 146 142 172 120 200 120 C 228 120 254 142 252 178 C 238 162 222 148 204 140 C 188 158 168 172 148 178 Z" fill="#12141f"/>`;
  // eyes, brows, nose, mouth
  b += eyes(200, 196, { gap: 19, iris: "#231726" });
  b += `<path d="M174 180 Q 184 175 194 179 M226 180 Q 216 175 206 179" stroke="#12141f" stroke-width="3" stroke-linecap="round" fill="none"/>`;
  b += `<path d="M200 202 C 198 210 194 214 198 218" stroke="#9c6238" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
  b += `<path d="M188 232 Q 200 240 212 232" stroke="#8a3a2c" stroke-width="3.2" stroke-linecap="round" fill="none"/>`;
  b += `<ellipse cx="172" cy="220" rx="11" ry="6" fill="#e08a70" opacity="0.35"/><ellipse cx="228" cy="220" rx="11" ry="6" fill="#e08a70" opacity="0.35"/>`;
  // earrings
  b += `<circle cx="148" cy="226" r="5" fill="#f2c14e"/><circle cx="252" cy="226" r="5" fill="#f2c14e"/>`;
  // salakot
  b += salakot(200, 46, 138, 104, 138);
  // ribbon at hat
  b += `<path d="M298 132 C 322 140 328 164 312 182" stroke="#b3261e" stroke-width="5" fill="none" stroke-linecap="round"/>`;
  // arm holding charm
  b += `<path d="M300 354 C 322 328 330 292 316 262" stroke="url(#robe)" stroke-width="34" stroke-linecap="round" fill="none"/>`;
  b += `<path d="M300 354 C 322 328 330 292 316 262" stroke="#e8b949" stroke-width="3" stroke-dasharray="3 10" opacity="0.7" fill="none"/>`;
  b += `<circle cx="314" cy="252" r="17" fill="#d9a06b" stroke="#8f5a34" stroke-width="2.4"/>`;
  // glowing anting-anting
  b += `<circle cx="314" cy="228" r="58" fill="url(#orb)" opacity="0.75"/>`;
  b += `<circle cx="314" cy="228" r="17" fill="#fff6d6" filter="url(#glow)"/>`;
  b += `<circle cx="314" cy="228" r="8" fill="#ffffff"/>`;
  b += `<ellipse cx="314" cy="228" rx="34" ry="10" stroke="#ffe6a3" stroke-width="2.4" opacity="0.75" transform="rotate(-24 314 228)"/>`;
  // sparkles
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9 + 0.2;
    b += spark(314 + Math.cos(a) * (40 + (i % 3) * 16), 228 + Math.sin(a) * (38 + (i % 2) * 16), 5 + (i % 3) * 2, "#fff3c4", 0.9);
  }
  save("char-babaylan", 400, 400, d, b);
}

// --- BAGANI ---
{
  const accent = "#ff9a4d";
  const { defs, body } = squareBack(accent, 32, {
    c0: "#33201c",
    c1: "#1a1010",
    c2: "#0a0505",
  });
  let d =
    defs +
    lin("skin", [
      [0, "#d99a66"],
      [0.6, "#b27345"],
      [1, "#7c4a28"],
    ]) +
    lin("blade", [
      [0, "#f7f4e8"],
      [0.5, "#b9c4c8"],
      [1, "#5c6a70"],
    ]) +
    lin("shield", [
      [0, "#a9713c"],
      [1, "#4b2c12"],
    ]) +
    lin("hair", [
      [0, "#1d1c24"],
      [1, "#0b0b10"],
    ]) +
    rad("halo", [
      [0, "#ffb347", 0.4],
      [0.6, "#ff9a4d", 0.14],
      [1, "#ff9a4d", 0],
    ]);
  let b = body;
  b += `<circle cx="200" cy="180" r="160" fill="url(#halo)"/>`;
  b += `<circle cx="200" cy="180" r="140" stroke="#ffb347" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="4 10"/>`;
  // shield behind left
  b += `<g transform="translate(94 300)"><circle r="82" fill="url(#shield)" stroke="#2a1708" stroke-width="5"/><circle r="74" fill="none" stroke="#f2c14e" stroke-width="9"/><circle r="46" fill="#5b3616" stroke="#f2c14e" stroke-width="3"/><circle r="18" fill="#f2c14e" stroke="#6f3f0f" stroke-width="3"/>${Array.from({ length: 8 }, (_, i) => {
    const a = (i / 8) * Math.PI * 2;
    return `<circle cx="${f(Math.cos(a) * 74)}" cy="${f(Math.sin(a) * 74)}" r="3.4" fill="#6f3f0f"/>`;
  }).join("")}</g>`;
  // kampilan sword behind right
  b += `<g transform="translate(322 214) rotate(8)" filter="url(#glowSm)">
    <path d="M0 -172 C 16 -140 26 -100 24 -58 C 22 -30 16 -6 12 36 L -12 36 C -16 -6 -22 -30 -24 -58 C -26 -100 -16 -140 0 -172 Z" fill="url(#blade)" stroke="#2f3a3e" stroke-width="2.4"/>
    <path d="M0 -150 L 0 24" stroke="#ffffff" stroke-opacity="0.6" stroke-width="2"/>
    <path d="M-24 -58 C -48 -44 -52 -22 -40 -6 L -30 -22 Z" fill="#cfd8da" stroke="#2f3a3e" stroke-width="2"/>
    <rect x="-38" y="36" width="76" height="12" rx="5" fill="#f2c14e" stroke="#6f3f0f" stroke-width="2.4"/>
    <rect x="-11" y="48" width="22" height="66" rx="7" fill="#6d4420" stroke="#2a1708" stroke-width="2.4"/>
    <path d="M-11 60 L 11 66 M-11 74 L 11 80 M-11 88 L 11 94" stroke="#e0b06a" stroke-width="3"/>
    <circle cx="0" cy="122" r="10" fill="#f2c14e" stroke="#6f3f0f" stroke-width="2.4"/>
  </g>`;
  // hair long behind
  b += `<path d="M126 180 C 100 240 100 300 122 352 C 142 318 142 262 152 226 Z" fill="url(#hair)"/>`;
  b += `<path d="M274 180 C 300 240 300 300 278 352 C 258 318 258 262 248 226 Z" fill="url(#hair)"/>`;
  // shoulders & torso
  b += `<path d="M58 400 C 66 324 122 278 200 272 C 278 278 334 324 342 400 Z" fill="url(#skin)" stroke="#3f2412" stroke-width="4"/>`;
  // chest shading
  b += `<path d="M146 302 C 166 310 184 312 200 312 C 216 312 234 310 254 302" stroke="#7c4a28" stroke-opacity="0.6" stroke-width="3" fill="none"/>`;
  b += `<path d="M200 330 V 400" stroke="#7c4a28" stroke-opacity="0.45" stroke-width="3"/>`;
  // shoulder tattoos
  b += `<g stroke="#2a1810" stroke-opacity="0.55" stroke-width="4" fill="none" stroke-linecap="round"><path d="M84 346 C 96 332 112 330 124 340 M96 366 C 108 352 124 352 134 362 M84 388 C 100 374 118 376 128 386"/><path d="M274 340 C 288 332 304 336 314 350 M266 362 C 280 352 298 356 308 368 M272 386 C 286 376 302 380 312 392"/><circle cx="108" cy="352" r="5"/><circle cx="292" cy="352" r="5"/></g>`;
  // red bahag sash
  b += `<path d="M120 282 L 160 276 L 320 400 L 270 400 Z" fill="#a8231b"/>`;
  b += `<path d="M136 282 L 148 280 L 300 400 L 284 400 Z" fill="#e05a3a" opacity="0.55"/>`;
  b += `<path d="M160 276 L 320 400" stroke="#f2c14e" stroke-width="3" opacity="0.85"/>`;
  // gold shoulder ornaments
  b += `<circle cx="200" cy="300" r="20" fill="#f2c14e" stroke="#6f3f0f" stroke-width="3"/><circle cx="200" cy="300" r="9" fill="#a8231b"/>`;
  // necklace beads
  b += `<path d="M158 286 Q 200 322 242 286" stroke="#f2c14e" stroke-width="3" fill="none" stroke-dasharray="2 8" stroke-linecap="round"/>`;
  // neck
  b += `<path d="M172 236 H 228 V 284 Q 200 300 172 284 Z" fill="#a86a40"/>`;
  // face (strong jaw)
  b += `<path d="M200 120 C 240 120 256 152 252 194 C 250 236 232 264 200 268 C 168 264 150 236 148 194 C 144 152 160 120 200 120 Z" fill="url(#skin)" stroke="#5c371d" stroke-width="2.6"/>`;
  b += `<ellipse cx="147" cy="196" rx="8" ry="14" fill="#b97a4c"/><ellipse cx="253" cy="196" rx="8" ry="14" fill="#b97a4c"/>`;
  // hair top
  b += `<path d="M148 176 C 144 138 170 116 200 116 C 230 116 256 138 252 176 C 240 156 224 146 204 138 C 186 154 166 168 148 176 Z" fill="#17161d"/>`;
  // headband
  b += `<path d="M148 162 Q 200 142 252 162 L 252 178 Q 200 158 148 178 Z" fill="#a8231b" stroke="#5c1210" stroke-width="2.4"/>`;
  b += `<path d="M254 166 C 278 160 296 166 310 182 C 292 184 276 180 262 182 Z" fill="#a8231b"/>`;
  b += `<path d="M200 150 L 210 162 L 200 176 L 190 162 Z" fill="#f2c14e" stroke="#6f3f0f" stroke-width="2"/>`;
  // brows, eyes, nose, mouth
  b += `<path d="M166 184 L 196 190 M234 184 L 204 190" stroke="#17161d" stroke-width="5" stroke-linecap="round"/>`;
  b += eyes(200, 198, { gap: 19, iris: "#3a1c10", rx: 9, ry: 5.6 });
  b += `<path d="M200 200 C 194 210 192 216 199 218 L 204 216" stroke="#7c4524" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
  b += `<path d="M184 236 Q 200 232 216 238" stroke="#5c2a1b" stroke-width="3.6" stroke-linecap="round" fill="none"/>`;
  // war paint
  b += `<path d="M166 224 L 178 228 M164 232 L 176 236" stroke="#a8231b" stroke-width="4" stroke-linecap="round"/>`;
  // earring
  b += `<circle cx="147" cy="222" r="6" fill="#f2c14e" stroke="#6f3f0f" stroke-width="2"/>`;
  // sparks
  b += motes(mulberry(32), 16, { colors: ["#ffd166", "#ff9a4d", "#fff3c4"], rmin: 1, rmax: 2.6 });
  b += spark(62, 94, 11, "#ffe6a3");
  b += spark(350, 110, 9, "#ffe6a3");
  save("char-bagani", 400, 400, d, b);
}

// --- ALBULARYO ---
{
  const accent = "#8fe6a4";
  const { defs, body } = squareBack(accent, 33, {
    c0: "#113a2e",
    c1: "#0a231d",
    c2: "#030f0c",
  });
  let d =
    defs +
    lin("skin", [
      [0, "#e3b58c"],
      [1, "#b07b52"],
    ]) +
    lin("barong", [
      [0, "#f2e8d2"],
      [0.6, "#d6c5a2"],
      [1, "#a3906b"],
    ]) +
    lin("hat", [
      [0, "#d9b77c"],
      [0.6, "#a97e45"],
      [1, "#6f4c22"],
    ]) +
    rad("halo", [
      [0, "#a9f2b8", 0.4],
      [0.6, "#8fe6a4", 0.14],
      [1, "#8fe6a4", 0],
    ]) +
    rad("greenGlow", [
      [0, "#d4ffd9", 0.95],
      [0.45, "#7ee08f", 0.55],
      [1, "#7ee08f", 0],
    ]);
  let b = body;
  b += `<circle cx="200" cy="180" r="160" fill="url(#halo)"/>`;
  b += `<circle cx="200" cy="180" r="140" stroke="#8fe6a4" stroke-opacity="0.35" stroke-width="2" stroke-dasharray="4 10"/>`;
  // white hair sides
  b += `<path d="M126 190 C 108 224 106 268 120 302 C 136 274 138 236 146 212 Z" fill="#eef0ea"/>`;
  b += `<path d="M274 190 C 292 224 294 268 280 302 C 264 274 262 236 254 212 Z" fill="#eef0ea"/>`;
  // barong shoulders
  b += `<path d="M70 400 C 78 330 126 288 200 282 C 274 288 322 330 330 400 Z" fill="url(#barong)" stroke="#6b5a3c" stroke-width="4"/>`;
  // barong embroidery lines
  b += `<g stroke="#a3906b" stroke-width="2.2" opacity="0.8" fill="none"><path d="M118 338 Q 160 360 200 362 Q 240 360 282 338"/><path d="M104 368 Q 154 388 200 390 Q 246 388 296 368"/></g>`;
  b += `<g fill="#a3906b" opacity="0.55">${Array.from({ length: 11 }, (_, i) => `<circle cx="${f(128 + i * 14.4)}" cy="${f(354 + Math.sin((i / 10) * Math.PI) * 16)}" r="2.2"/>`).join("")}</g>`;
  // collar
  b += `<path d="M172 280 L 200 322 L 228 280 L 244 288 L 200 348 L 156 288 Z" fill="#fbf5e6" stroke="#8c7a58" stroke-width="2.4"/>`;
  // neck
  b += `<path d="M180 244 H 220 V 292 Q 200 304 180 292 Z" fill="#b07b52"/>`;
  // face
  b += `<path d="M200 126 C 236 126 252 156 250 196 C 248 236 228 260 200 262 C 172 260 152 236 150 196 C 148 156 164 126 200 126 Z" fill="url(#skin)" stroke="#7e5434" stroke-width="2.4"/>`;
  // wrinkles
  b += `<g stroke="#8a5f3c" stroke-opacity="0.65" stroke-width="2.2" stroke-linecap="round" fill="none"><path d="M176 168 Q 200 164 224 168"/><path d="M180 176 Q 200 172 220 176"/><path d="M158 200 L 168 204 M160 208 L 169 210"/><path d="M242 200 L 232 204 M240 208 L 231 210"/><path d="M182 222 Q 176 232 182 240"/><path d="M218 222 Q 224 232 218 240"/></g>`;
  // eyebrows (white, bushy)
  b += `<path d="M166 182 Q 180 172 194 180 M234 182 Q 220 172 206 180" stroke="#f2f2ec" stroke-width="7" stroke-linecap="round" fill="none"/>`;
  // eyes (kind, narrower)
  b += `<g><path d="M174 196 Q 184 188 194 196 Q 184 202 174 196 Z" fill="#f7efe0"/><circle cx="185" cy="196" r="4.4" fill="#2a1c12"/><circle cx="184" cy="195" r="1.3" fill="#fff"/><path d="M174 196 Q 185 198 195 195" stroke="#5c3c24" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M226 196 Q 216 188 206 196 Q 216 202 226 196 Z" fill="#f7efe0"/><circle cx="215" cy="196" r="4.4" fill="#2a1c12"/><circle cx="214" cy="195" r="1.3" fill="#fff"/><path d="M226 196 Q 215 198 205 195" stroke="#5c3c24" stroke-width="2" fill="none" stroke-linecap="round"/></g>`;
  // nose
  b += `<path d="M200 198 C 194 208 190 216 198 220 Q 202 222 206 219" stroke="#8a5f3c" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
  // mustache & beard
  b += `<path d="M164 230 C 174 220 190 224 200 232 C 210 224 226 220 236 230 C 226 242 212 240 200 236 C 188 240 174 242 164 230 Z" fill="#f4f5f0" stroke="#c9ccc2" stroke-width="2"/>`;
  b += `<path d="M166 236 C 164 274 180 316 200 344 C 220 316 236 274 234 236 C 222 246 212 246 200 242 C 188 246 178 246 166 236 Z" fill="#eef0ea" stroke="#c9ccc2" stroke-width="2.4"/>`;
  b += `<g stroke="#c9ccc2" stroke-width="2.4" stroke-linecap="round" fill="none"><path d="M186 256 C 184 282 190 302 198 322"/><path d="M214 256 C 216 282 210 302 202 322"/><path d="M200 262 V 316"/></g>`;
  b += `<path d="M186 242 Q 200 250 214 242" stroke="#8a4a34" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  // ears
  b += `<ellipse cx="150" cy="200" rx="8" ry="14" fill="#c9946a"/><ellipse cx="250" cy="200" rx="8" ry="14" fill="#c9946a"/>`;
  // hat
  b += salakot(200, 42, 136, 106, 136, {
    c0: "#e2c084",
    c1: "#b3854a",
    c2: "#6f4c22",
    weave: "#5c3c1a",
  });
  b += `<path d="M276 134 C 296 146 300 166 288 182" stroke="#8fe6a4" stroke-width="4" fill="none" stroke-linecap="round" opacity="0.8"/>`;
  // left arm with potion
  b += `<path d="M112 356 C 92 326 88 288 104 262" stroke="url(#barong)" stroke-width="32" stroke-linecap="round" fill="none"/>`;
  b += `<circle cx="106" cy="254" r="15" fill="#c9946a" stroke="#7e5434" stroke-width="2.4"/>`;
  // clay pot glowing
  b += `<g transform="translate(102 222)"><circle r="54" fill="url(#greenGlow)" opacity="0.8"/><path d="M-24 2 C -24 -16 -12 -22 0 -22 C 12 -22 24 -16 24 2 C 26 20 16 30 0 30 C -16 30 -26 20 -24 2 Z" fill="#8a5a34" stroke="#4c2e18" stroke-width="2.6"/><ellipse cx="0" cy="-16" rx="18" ry="7" fill="#d4ffd9" stroke="#4c2e18" stroke-width="2.4"/><path d="M-12 10 Q 0 18 12 10" stroke="#4c2e18" stroke-width="2.2" fill="none" opacity="0.6"/><circle cx="0" cy="-18" r="14" fill="#d4ffd9" opacity="0.7" filter="url(#glowSm)"/></g>`;
  // right arm with herb bundle
  b += `<path d="M288 356 C 310 330 318 296 304 268" stroke="url(#barong)" stroke-width="32" stroke-linecap="round" fill="none"/>`;
  b += `<circle cx="300" cy="258" r="15" fill="#c9946a" stroke="#7e5434" stroke-width="2.4"/>`;
  b += `<g transform="translate(300 236)" filter="url(#glowSm)"><path d="M0 22 C -22 6 -34 -12 -28 -32 C -12 -26 0 -12 0 8 C 2 -16 14 -34 32 -40 C 36 -20 26 0 6 14" fill="#4fc98a" stroke="#1f5a3c" stroke-width="2"/><path d="M0 22 C 4 0 10 -14 22 -24 M0 14 C -10 0 -16 -10 -20 -20" stroke="#b9f27c" stroke-width="2.2" fill="none" opacity="0.8"/><rect x="-7" y="8" width="14" height="18" rx="4" fill="#b3261e"/></g>`;
  // fireflies
  b += motes(mulberry(33), 20, { colors: ["#b9f27c", "#eaffc4", "#8fe6a4"], rmin: 1, rmax: 2.8 });
  b += spark(78, 122, 9, "#eaffc4");
  save("char-albularyo", 400, 400, d, b);
}

/* ================================================================== */
/*  ITEMS                                                              */
/* ================================================================== */

{
  // ANTING - golden amulet with cord
  const { defs, body } = squareBack("#ffd166", 41);
  let d =
    defs +
    lin("gold", [
      [0, "#fff3c4"],
      [0.45, "#f2c14e"],
      [1, "#8f5312"],
    ]) +
    rad("inner", [
      [0, "#5a1a14"],
      [1, "#260908"],
    ]);
  let b = body;
  // cord
  b += `<g stroke="#b3261e" stroke-width="9" stroke-linecap="round" fill="none"><path d="M200 210 C 168 150 128 80 190 6"/><path d="M200 210 C 232 150 272 80 210 6"/></g>`;
  b += `<g stroke="#e05a3a" stroke-width="2.4" stroke-linecap="round" fill="none" opacity="0.7" stroke-dasharray="5 6"><path d="M200 210 C 168 150 128 80 190 6"/><path d="M200 210 C 232 150 272 80 210 6"/></g>`;
  b += `<path d="M176 72 C 186 58 214 58 224 72" stroke="#f2c14e" stroke-width="7" stroke-linecap="round" fill="none"/>`;
  // medallion
  b += `<circle cx="200" cy="236" r="102" fill="url(#gold)" stroke="#5d350c" stroke-width="5" filter="url(#glowSm)"/>`;
  b += `<circle cx="200" cy="236" r="86" fill="url(#inner)" stroke="#ffe6a3" stroke-width="3"/>`;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    b += `<circle cx="${f(200 + Math.cos(a) * 94)}" cy="${f(236 + Math.sin(a) * 94)}" r="4.4" fill="#5d350c"/><circle cx="${f(200 + Math.cos(a) * 94 - 1)}" cy="${f(236 + Math.sin(a) * 94 - 1)}" r="1.6" fill="#fff3c4"/>`;
  }
  // sun rays inside
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    b += `<path d="M${f(200 + Math.cos(a - 0.09) * 44)} ${f(236 + Math.sin(a - 0.09) * 44)} L${f(200 + Math.cos(a) * (i % 2 ? 62 : 72))} ${f(236 + Math.sin(a) * (i % 2 ? 62 : 72))} L${f(200 + Math.cos(a + 0.09) * 44)} ${f(236 + Math.sin(a + 0.09) * 44)} Z" fill="#f2c14e" opacity="${i % 2 ? 0.55 : 0.95}"/>`;
  }
  // eye
  b += `<path d="M158 236 Q 200 204 242 236 Q 200 268 158 236 Z" fill="#f2c14e" stroke="#fff3c4" stroke-width="2"/>`;
  b += `<circle cx="200" cy="236" r="14" fill="#3a0f0c"/><circle cx="200" cy="236" r="6" fill="#ffe6a3"/><circle cx="204" cy="232" r="2.4" fill="#fff"/>`;
  // tassel
  b += `<g stroke="#b3261e" stroke-width="7" stroke-linecap="round"><line x1="200" y1="338" x2="200" y2="362"/><line x1="186" y1="368" x2="182" y2="394"/><line x1="200" y1="368" x2="200" y2="396"/><line x1="214" y1="368" x2="218" y2="394"/></g>`;
  b += `<circle cx="200" cy="344" r="10" fill="#f2c14e" stroke="#6f3f0f" stroke-width="2.4"/>`;
  b += spark(96, 128, 11, "#fff3c4") + spark(312, 160, 8, "#fff3c4") + spark(86, 326, 8, "#ffe6a3");
  save("item-anting", 400, 400, d, b);
}

{
  // SALAKOT
  const { defs, body } = squareBack("#ffcf6e", 42);
  const rand = mulberry(42);
  let d =
    defs +
    lin("straw", [
      [0, "#fbe6ac"],
      [0.45, "#e0b25f"],
      [1, "#96622a"],
    ]) +
    lin("brim", [
      [0, "#d9aa5c"],
      [0.6, "#a06c30"],
      [1, "#5d3a16"],
    ]);
  let b = body;
  // brim
  b += `<ellipse cx="200" cy="248" rx="158" ry="50" fill="url(#brim)" stroke="#4f3013" stroke-width="5" filter="url(#glowSm)"/>`;
  b += `<ellipse cx="200" cy="242" rx="152" ry="44" fill="none" stroke="#ffe6a3" stroke-opacity="0.5" stroke-width="2.4" stroke-dasharray="3 8"/>`;
  // cone
  b += `<path d="M200 68 L 58 236 Q 200 284 342 236 Z" fill="url(#straw)" stroke="#4f3013" stroke-width="5" stroke-linejoin="round"/>`;
  // weave arcs
  for (let i = 1; i <= 6; i++) {
    const t = i / 7;
    const yy = 68 + (236 - 68) * t;
    const half = 142 * t;
    b += `<path d="M${f(200 - half)} ${f(yy)} Q 200 ${f(yy + half * 0.28)} ${f(200 + half)} ${f(yy)}" stroke="#7c4e1e" stroke-opacity="0.5" stroke-width="2.6" fill="none"/>`;
  }
  // cross weave lines
  for (let i = -3; i <= 3; i++) {
    b += `<path d="M200 70 Q ${f(200 + i * 60)} 170 ${f(200 + i * 118)} 252" stroke="#7c4e1e" stroke-opacity="0.32" stroke-width="2" fill="none"/>`;
  }
  // rim band
  b += `<path d="M64 232 Q 200 278 336 232" stroke="#8a5622" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  b += `<path d="M70 230 Q 200 274 330 230" stroke="#f2c14e" stroke-width="3" fill="none" stroke-dasharray="2 10" stroke-linecap="round"/>`;
  // finial
  b += `<ellipse cx="200" cy="66" rx="14" ry="9" fill="#f2c14e" stroke="#6f3f0f" stroke-width="3"/>`;
  // red ribbon
  b += `<path d="M214 74 C 248 88 262 116 250 150 C 242 128 228 112 208 100 Z" fill="#b3261e"/>`;
  b += `<path d="M208 86 C 232 100 236 126 222 150" stroke="#e05a3a" stroke-width="3" fill="none" opacity="0.6"/>`;
  // highlight
  b += `<path d="M120 186 C 142 130 176 96 196 86" stroke="#fff6d6" stroke-opacity="0.55" stroke-width="6" stroke-linecap="round" fill="none"/>`;
  // floating straw dust
  b += motes(rand, 18, { colors: ["#ffe6a3", "#f2c14e"], rmin: 1, rmax: 2.6 });
  b += spark(92, 108, 10, "#fff3c4") + spark(318, 128, 8, "#fff3c4");
  save("item-salakot", 400, 400, d, b);
}

{
  // BAYONG - basket of embers
  const { defs, body } = squareBack("#ffd166", 43, {
    c0: "#3a2a12",
    c1: "#1e1409",
    c2: "#0a0503",
  });
  const rand = mulberry(43);
  let d =
    defs +
    lin("weave", [
      [0, "#e6bd7e"],
      [0.5, "#b07f43"],
      [1, "#6b4520"],
    ]) +
    rad("emberGlow", [
      [0, "#fffbe6", 0.95],
      [0.35, "#ffd166", 0.6],
      [0.7, "#ff8a2a", 0.25],
      [1, "#ff8a2a", 0],
    ]);
  let b = body;
  const clip = `<clipPath id="basketClip"><path d="M94 208 L 306 208 L 274 346 Q 200 366 126 346 Z"/></clipPath>`;
  d += clip;
  // glow from inside
  b += `<ellipse cx="200" cy="196" rx="150" ry="110" fill="url(#emberGlow)"/>`;
  // back rim
  b += `<ellipse cx="200" cy="206" rx="108" ry="26" fill="#3a2410" stroke="#8a5c28" stroke-width="8"/>`;
  // embers inside
  b += `<g filter="url(#glow)"><circle cx="172" cy="196" r="20" fill="#ffd166"/><circle cx="222" cy="188" r="16" fill="#ffe6a3"/><circle cx="198" cy="202" r="24" fill="#fff0b8"/><circle cx="244" cy="204" r="12" fill="#ff9a3d"/><circle cx="152" cy="206" r="12" fill="#ff9a3d"/></g>`;
  // handles
  b += `<g stroke="url(#weave)" stroke-width="12" fill="none" stroke-linecap="round"><path d="M118 200 C 112 96 288 96 282 200"/></g>`;
  b += `<g stroke="#6b4520" stroke-width="3" fill="none" stroke-dasharray="8 9" opacity="0.7"><path d="M118 200 C 112 96 288 96 282 200"/></g>`;
  // basket body
  b += `<path d="M94 208 L 306 208 L 274 346 Q 200 366 126 346 Z" fill="url(#weave)" stroke="#3a2410" stroke-width="5" stroke-linejoin="round"/>`;
  // weave pattern clipped
  b += `<g clip-path="url(#basketClip)" stroke="#5c3a18" stroke-opacity="0.55" stroke-width="4" fill="none">`;
  for (let i = -4; i < 10; i++) {
    b += `<path d="M${60 + i * 34} 200 L ${120 + i * 34} 370"/><path d="M${340 - i * 34} 200 L ${280 - i * 34} 370"/>`;
  }
  b += `</g>`;
  b += `<g clip-path="url(#basketClip)" stroke="#ffe0a3" stroke-opacity="0.25" stroke-width="2" fill="none">`;
  for (let y = 228; y <= 340; y += 28) b += `<path d="M80 ${y} Q 200 ${y + 14} 320 ${y}"/>`;
  b += `</g>`;
  // rim braid
  b += `<ellipse cx="200" cy="208" rx="106" ry="24" fill="none" stroke="url(#weave)" stroke-width="18"/>`;
  b += `<ellipse cx="200" cy="208" rx="106" ry="24" fill="none" stroke="#5c3a18" stroke-width="3" stroke-dasharray="10 12" opacity="0.7"/>`;
  b += `<ellipse cx="200" cy="200" rx="98" ry="17" fill="#ffd166" opacity="0.35" filter="url(#blur4)"/>`;
  // rising embers
  for (let i = 0; i < 12; i++) {
    const x = 130 + rand() * 140;
    const y = 52 + rand() * 120;
    const s = 2.4 + rand() * 4;
    b += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(s * 2.4)}" fill="#ffd166" opacity="0.2"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(s)}" fill="#ffe6a3" opacity="0.95"/>`;
  }
  b += spark(126, 96, 10, "#fff3c4") + spark(274, 74, 8, "#fff3c4") + spark(236, 130, 6, "#ffe6a3");
  save("item-bayong", 400, 400, d, b);
}

{
  // BAKYA - wooden clogs with pearl inlay
  const { defs, body } = squareBack("#9fe8d8", 44, {
    c0: "#0f3a3a",
    c1: "#082424",
    c2: "#030f10",
  });
  let d =
    defs +
    lin("bakya", [
      [0, "#c98753"],
      [0.5, "#93592f"],
      [1, "#4f2b12"],
    ]) +
    lin("bakya2", [
      [0, "#b87946"],
      [0.5, "#7c4a24"],
      [1, "#3d200c"],
    ]) +
    lin("pearl", [
      [0, "#ffffff"],
      [0.5, "#cdeef2"],
      [1, "#8fb6c9"],
    ]);
  let b = body;
  // wind swooshes
  b += `<g stroke="#c8f5ec" stroke-linecap="round" fill="none"><path d="M36 168 C 96 140 140 140 196 152" stroke-width="6" opacity="0.55"/><path d="M28 204 C 76 186 108 186 138 192" stroke-width="4" opacity="0.4" stroke-dasharray="28 12"/><path d="M262 132 C 310 120 348 128 372 150" stroke-width="5" opacity="0.45"/><path d="M300 320 C 336 312 356 296 368 274" stroke-width="4" opacity="0.35" stroke-dasharray="18 10"/></g>`;
  // clog helper
  function clog(x, y, scale, rot, grad) {
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">
      <path d="M-70 20 C -70 6 -54 0 -30 0 L 58 0 C 82 0 96 8 96 22 L 96 38 C 96 48 86 54 70 54 L -54 54 C -66 54 -72 46 -70 34 Z" fill="url(#${grad})" stroke="#2a1608" stroke-width="4"/>
      <rect x="-64" y="52" width="46" height="30" rx="8" fill="url(#${grad})" stroke="#2a1608" stroke-width="4"/>
      <ellipse cx="10" cy="6" rx="82" ry="12" fill="#e0a878" opacity="0.3"/>
      <path d="M-34 10 C -12 24 22 22 52 8" stroke="#3a1f0c" stroke-width="3" fill="none" opacity="0.6"/>
      <path d="M14 4 C 6 -26 1 -42 -6 -58 M14 4 C 26 -22 42 -36 62 -46 M14 4 C 20 -12 30 -22 44 -28" stroke="#2a1608" stroke-width="17" fill="none" stroke-linecap="round"/>
      <path d="M14 4 C 6 -26 1 -42 -6 -58 M14 4 C 26 -22 42 -36 62 -46 M14 4 C 20 -12 30 -22 44 -28" stroke="url(#${grad})" stroke-width="11" fill="none" stroke-linecap="round"/>
      <circle cx="14" cy="6" r="15" fill="url(#pearl)" stroke="#4f6470" stroke-width="2.4"/>
      <circle cx="-6" cy="-58" r="6" fill="url(#pearl)"/><circle cx="62" cy="-46" r="6" fill="url(#pearl)"/>
      <!-- pearl floral inlay -->
      <g fill="url(#pearl)" stroke="#6a8b99" stroke-width="1.4">
        <circle cx="-34" cy="34" r="6"/><circle cx="-20" cy="34" r="6"/><circle cx="-27" cy="24" r="6"/><circle cx="-27" cy="44" r="6"/><circle cx="-27" cy="34" r="4" fill="#ffe6a3"/>
        <circle cx="42" cy="34" r="5"/><circle cx="54" cy="34" r="5"/><circle cx="48" cy="26" r="5"/><circle cx="48" cy="42" r="5"/><circle cx="48" cy="34" r="3.4" fill="#ffe6a3"/>
        <circle cx="-54" cy="66" r="4"/><circle cx="-44" cy="66" r="4"/><circle cx="-34" cy="66" r="4"/>
      </g>
    </g>`;
  }
  b += clog(228, 168, 0.82, 6, "bakya2");
  b += clog(172, 242, 1.02, -4, "bakya");
  b += motes(mulberry(44), 16, { colors: ["#c8f5ec", "#fff6d6"], rmin: 1, rmax: 2.4 });
  b += spark(88, 110, 10, "#e6fff9") + spark(322, 300, 8, "#e6fff9");
  save("item-bakya", 400, 400, d, b);
}

{
  // PUSO NG DIWATA - heart-seed & wisp
  const { defs, body } = squareBack("#ffb3d9", 45, {
    c0: "#2a1836",
    c1: "#160d20",
    c2: "#07040c",
  });
  let d =
    defs +
    lin("fruit", [
      [0, "#fff6c4"],
      [0.35, "#b9f27c"],
      [0.7, "#4fc98a"],
      [1, "#1f7a5c"],
    ]) +
    rad("halo", [
      [0, "#fff6d6", 0.85],
      [0.5, "#ffd0ea", 0.3],
      [1, "#ffd0ea", 0],
    ]);
  let b = body;
  b += `<circle cx="200" cy="210" r="170" fill="url(#halo)" opacity="0.55"/>`;
  // leaves
  b += `<path d="M196 128 C 168 96 128 84 96 94 C 118 122 154 138 190 140 Z" fill="#3aa878"/>`;
  b += `<path d="M204 126 C 226 92 262 74 296 80 C 284 112 252 132 214 138 Z" fill="#4fc98a"/>`;
  b += `<path d="M118 100 C 146 104 170 114 188 130 M278 90 C 252 100 230 114 214 130" stroke="#0d3d2c" stroke-opacity="0.5" stroke-width="3" fill="none"/>`;
  b += `<path d="M200 132 C 206 110 214 96 228 84" stroke="#1f5a3c" stroke-width="9" stroke-linecap="round" fill="none"/>`;
  // heart fruit
  b += `<g filter="url(#glowSm)"><path d="M200 322 C 118 268 80 222 88 164 C 94 120 148 106 200 154 C 252 106 306 120 312 164 C 320 222 282 268 200 322 Z" fill="url(#fruit)" stroke="#eaffc4" stroke-opacity="0.55" stroke-width="3"/></g>`;
  b += `<g stroke="#0d3d2c" stroke-opacity="0.45" stroke-linecap="round" fill="none"><path d="M200 170 V 302" stroke-width="4.4"/><path d="M200 214 C 170 200 146 180 128 156" stroke-width="3"/><path d="M200 214 C 230 200 254 180 272 156" stroke-width="3"/><path d="M200 254 C 174 246 156 234 140 216" stroke-width="2.6"/><path d="M200 254 C 226 246 244 234 260 216" stroke-width="2.6"/></g>`;
  b += `<path d="M136 152 C 144 132 172 128 190 144" stroke="#fffbe0" stroke-opacity="0.65" stroke-width="6" stroke-linecap="round" fill="none"/>`;
  // diwata wisp
  b += `<g transform="translate(292 118)"><circle r="60" fill="url(#halo)" opacity="0.8"/><ellipse cx="-16" cy="-4" rx="19" ry="8" fill="#ffd0ea" opacity="0.75" transform="rotate(-28 -16 -4)"/><ellipse cx="16" cy="-4" rx="19" ry="8" fill="#ffd0ea" opacity="0.75" transform="rotate(28 16 -4)"/><circle r="11" fill="#fff6d6" filter="url(#glow)"/><circle r="4.6" fill="#ffffff"/></g>`;
  b += `<path d="M278 136 C 254 164 238 176 222 186" stroke="#ffd0ea" stroke-opacity="0.55" stroke-width="3.4" stroke-dasharray="3 8" stroke-linecap="round" fill="none"/>`;
  b += motes(mulberry(45), 20, { colors: ["#ffd0ea", "#fff6d6", "#ffe6a3"], rmin: 1, rmax: 2.8 });
  b += spark(84, 300, 10, "#ffe6f4") + spark(334, 254, 8, "#ffe6f4");
  save("item-puso", 400, 400, d, b);
}

{
  // KANDILA NG PAG-ASA
  const { defs, body } = squareBack("#ffd166", 46);
  const rand = mulberry(46);
  let d =
    defs +
    lin("wax", [
      [0, "#fff3d0"],
      [0.5, "#f2d693"],
      [1, "#b9893f"],
    ]) +
    rad("flameG", [
      [0, "#ffffff"],
      [0.35, "#ffe6a3"],
      [0.65, "#ffb347", 0.8],
      [1, "#ff8a2a", 0],
    ]);
  let b = body;
  // protective circles
  b += `<g fill="none" stroke="#f2c14e" filter="url(#glowSm)"><circle cx="200" cy="248" r="164" stroke-opacity="0.25" stroke-width="2" stroke-dasharray="4 10"/><circle cx="200" cy="248" r="146" stroke-opacity="0.35" stroke-width="2.4" stroke-dasharray="26 12"/></g>`;
  // halo
  b += `<circle cx="200" cy="110" r="120" fill="url(#flameG)" opacity="0.5"/>`;
  // holder dish
  b += `<ellipse cx="200" cy="336" rx="88" ry="20" fill="#c89444" stroke="#5d350c" stroke-width="4"/>`;
  b += `<ellipse cx="200" cy="330" rx="66" ry="13" fill="#7c4a1a"/>`;
  // candle body
  b += `<path d="M164 156 L 236 156 L 238 324 Q 200 338 162 324 Z" fill="url(#wax)" stroke="#6f4a1f" stroke-width="4"/>`;
  // drips
  b += `<path d="M164 158 C 158 186 168 196 172 170 C 176 198 186 206 190 172 C 194 190 202 190 206 164 L 236 156 Z" fill="#fdf0cd"/>`;
  b += `<path d="M232 200 C 240 226 232 244 226 222 Z" fill="#f7e3b0"/>`;
  // carved bands
  b += `<g fill="#b9853a" stroke="#7c4a1a" stroke-width="2"><rect x="163" y="206" width="74" height="12" rx="3"/><rect x="162" y="264" width="76" height="12" rx="3"/></g>`;
  b += `<g fill="#fff0c4">${[174, 190, 206, 222].map((x) => `<path d="M${x} 202 L ${x + 6} 212 L ${x} 222 L ${x - 6} 212 Z"/>`).join("")}</g>`;
  b += `<g fill="#fff0c4" opacity="0.85">${[172, 190, 208, 226].map((x) => `<circle cx="${x}" cy="282" r="2.6"/>`).join("")}</g>`;
  // wax highlight
  b += `<path d="M176 170 L 176 316" stroke="#fffdf0" stroke-opacity="0.6" stroke-width="6" stroke-linecap="round"/>`;
  // wick & flame
  b += `<path d="M200 156 C 198 142 200 134 204 126" stroke="#3a2410" stroke-width="5" stroke-linecap="round" fill="none"/>`;
  b += `<path d="M200 42 C 228 82 230 108 214 126 C 204 138 184 136 176 122 C 162 100 182 76 200 42 Z" fill="#ff9a3d" opacity="0.85" filter="url(#glowSm)"/>`;
  b += `<path d="M200 66 C 218 92 220 108 208 122 C 202 129 190 127 186 118 C 178 102 190 86 200 66 Z" fill="#ffe08a"/>`;
  b += `<path d="M200 92 C 208 104 208 114 202 120 C 197 124 190 120 190 112 C 190 104 196 100 200 92 Z" fill="#fffbe6"/>`;
  // sparkles
  b += motes(rand, 20, { colors: ["#ffe6a3", "#fff3c4", "#ffb347"], rmin: 1, rmax: 2.8 });
  b += spark(104, 146, 12, "#fff3c4") + spark(304, 190, 9, "#fff3c4") + spark(118, 292, 8, "#ffe6a3");
  save("item-kandila", 400, 400, d, b);
}

console.log("card art generated");
