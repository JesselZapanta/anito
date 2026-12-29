import {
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
/*  TIYANAK                                                            */
/* ================================================================== */
{
  const { defs, body } = squareBack("#3fe0c5", 51, {
    c0: "#0e3a3c",
    c1: "#082326",
    c2: "#020c0e",
  });
  const rand = mulberry(51);
  let d =
    defs +
    lin("body", [
      [0, "#3f8a8c"],
      [0.55, "#1d4a50"],
      [1, "#0a1f24"],
    ]) +
    rad("eye", [
      [0, "#fffbe6"],
      [0.5, "#ffe36e"],
      [1, "#f2a93b"],
    ]) +
    lin("ear", [
      [0, "#3f8a8c"],
      [1, "#102a30"],
    ]);
  let b = body;
  // moon ring
  b += `<circle cx="200" cy="196" r="126" fill="#0a2a2c" opacity="0.55"/><circle cx="200" cy="196" r="126" stroke="#3fe0c5" stroke-opacity="0.25" stroke-width="2" stroke-dasharray="4 10"/>`;
  // mist
  b += `<ellipse cx="120" cy="348" rx="140" ry="34" fill="#0a2426" opacity="0.85" filter="url(#blur4)"/><ellipse cx="292" cy="356" rx="130" ry="30" fill="#0a2426" opacity="0.85" filter="url(#blur4)"/>`;
  // ears
  b += `<path d="M132 168 L 58 104 L 112 206 Z" fill="url(#ear)" stroke="#061418" stroke-width="4" stroke-linejoin="round"/>`;
  b += `<path d="M268 168 L 342 104 L 288 206 Z" fill="url(#ear)" stroke="#061418" stroke-width="4" stroke-linejoin="round"/>`;
  b += `<path d="M130 160 L 82 122 L 114 184 Z" fill="#0a1c20" opacity="0.6"/><path d="M270 160 L 318 122 L 286 184 Z" fill="#0a1c20" opacity="0.6"/>`;
  // feet / claws
  b += `<ellipse cx="150" cy="330" rx="30" ry="14" fill="#0f2a30"/><ellipse cx="250" cy="330" rx="30" ry="14" fill="#0f2a30"/>`;
  // body
  b += `<path d="M200 116 C 272 116 312 172 310 238 C 308 300 266 334 200 334 C 134 334 92 300 90 238 C 88 172 128 116 200 116 Z" fill="url(#body)" stroke="#04151a" stroke-width="5"/>`;
  // belly
  b += `<ellipse cx="200" cy="280" rx="66" ry="38" fill="#3c7a7c" opacity="0.35"/>`;
  // rim light
  b += `<path d="M108 222 C 114 160 154 124 196 120" stroke="#8ffff0" stroke-opacity="0.55" stroke-width="6" stroke-linecap="round" fill="none"/>`;
  // eye sockets
  b += `<ellipse cx="163" cy="208" rx="36" ry="38" fill="#061317"/><ellipse cx="237" cy="208" rx="36" ry="38" fill="#061317"/>`;
  // eyes
  b += `<ellipse cx="164" cy="210" rx="27" ry="30" fill="url(#eye)" filter="url(#glowSm)"/><ellipse cx="236" cy="210" rx="27" ry="30" fill="url(#eye)" filter="url(#glowSm)"/>`;
  b += `<ellipse cx="166" cy="210" rx="6" ry="21" fill="#1a1208"/><ellipse cx="234" cy="210" rx="6" ry="21" fill="#1a1208"/>`;
  b += `<circle cx="156" cy="198" r="5" fill="#fff" opacity="0.9"/><circle cx="226" cy="198" r="5" fill="#fff" opacity="0.9"/>`;
  // brows
  b += `<path d="M124 172 L 196 196 M276 172 L 204 196" stroke="#0a2025" stroke-width="11" stroke-linecap="round"/>`;
  // nose dots
  b += `<circle cx="194" cy="244" r="3" fill="#0a2025"/><circle cx="206" cy="244" r="3" fill="#0a2025"/>`;
  // mouth
  b += `<path d="M150 272 C 170 252 230 252 250 272 C 256 302 230 320 200 320 C 170 320 144 302 150 272 Z" fill="#071418" stroke="#2b5f63" stroke-width="3"/>`;
  // tongue
  b += `<ellipse cx="200" cy="308" rx="26" ry="12" fill="#b3261e"/><path d="M200 286 V 318" stroke="#7a1410" stroke-width="3"/>`;
  // fangs
  b += `<g fill="#fff6dc" stroke="#061317" stroke-width="2"><path d="M166 270 L 178 302 L 188 274 Z"/><path d="M234 270 L 222 302 L 212 274 Z"/><path d="M182 314 L 188 292 L 194 314 Z"/><path d="M218 314 L 212 292 L 206 314 Z"/></g>`;
  // hands
  b += `<g fill="#102c31" stroke="#04151a" stroke-width="3"><path d="M72 300 C 52 296 44 312 46 330 C 56 322 66 322 74 330 C 78 316 80 308 72 300 Z"/><path d="M328 300 C 348 296 356 312 354 330 C 344 322 334 322 326 330 C 322 316 320 308 328 300 Z"/></g>`;
  b += motes(rand, 20, { colors: ["#3fe0c5", "#a7fff0", "#ffe36e"], rmin: 1, rmax: 2.8 });
  b += spark(76, 92, 9, "#a7fff0") + spark(330, 300, 8, "#a7fff0");
  save("enemy-tiyanak", 400, 400, d, b);
}

/* ================================================================== */
/*  SIGBIN                                                             */
/* ================================================================== */
{
  const { defs, body } = squareBack("#ff7a3d", 52, {
    c0: "#3a1a12",
    c1: "#1e0d0a",
    c2: "#080302",
  });
  const rand = mulberry(52);
  let d =
    defs +
    lin("hide", [
      [0, "#8a3a24"],
      [0.5, "#562015"],
      [1, "#240b0a"],
    ]) +
    lin("ridge", [
      [0, "#ffb347"],
      [0.5, "#ff7a3d"],
      [1, "#8a2a14"],
    ]) +
    rad("eye", [
      [0, "#fff6d6"],
      [0.5, "#ffb347"],
      [1, "#ff4d2e"],
    ]);
  let b = body;
  // ground shadow / mist
  b += `<ellipse cx="200" cy="340" rx="164" ry="28" fill="#0a0403" opacity="0.7" filter="url(#blur4)"/>`;
  b += `<ellipse cx="200" cy="196" rx="150" ry="120" fill="#ff7a3d" opacity="0.08" filter="url(#soft)"/>`;
  // tail (whip)
  b += `<path d="M88 232 C 40 200 26 140 58 96 C 70 78 92 72 108 82 C 90 86 76 100 72 120 C 64 160 84 192 112 214 Z" fill="url(#hide)" stroke="#140606" stroke-width="4"/>`;
  b += `<path d="M100 84 C 88 64 70 58 52 62 C 68 70 76 82 78 96 Z" fill="#ff7a3d" opacity="0.85"/>`;
  // far legs
  b += `<g stroke="#2a0f0c" stroke-width="17" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M262 240 L 288 286 L 280 330"/><path d="M130 250 L 156 292 L 142 330"/></g>`;
  // near legs
  b += `<g stroke="url(#hide)" stroke-width="20" stroke-linecap="round" stroke-linejoin="round" fill="none"><path d="M236 250 L 250 300 L 234 338"/><path d="M118 248 L 106 296 L 122 334"/></g>`;
  // claws
  b += `<g fill="#1a0908" stroke="#ff7a3d" stroke-opacity="0.4" stroke-width="2"><path d="M222 336 L 244 344 L 226 352 Z"/><path d="M110 332 L 130 342 L 112 350 Z"/><path d="M270 332 L 290 338 L 274 348 Z"/><path d="M132 332 L 152 338 L 136 348 Z"/></g>`;
  // body
  b += `<path d="M84 244 C 92 194 138 166 198 168 C 252 170 290 196 300 232 C 284 268 232 286 176 286 C 132 286 100 270 84 244 Z" fill="url(#hide)" stroke="#140606" stroke-width="5"/>`;
  // belly highlight
  b += `<path d="M124 262 C 164 278 226 276 268 252" stroke="#c96a45" stroke-opacity="0.45" stroke-width="6" stroke-linecap="round" fill="none"/>`;
  // back ridges
  b += `<g fill="url(#ridge)" stroke="#3a1008" stroke-width="2.4">`;
  for (let i = 0; i < 7; i++) {
    const x = 112 + i * 27;
    const y = 186 - Math.sin((i / 6) * Math.PI) * 36;
    const h = 30 + Math.sin((i / 6) * Math.PI) * 30;
    b += `<path d="M${x - 14} ${f(y + 12)} L ${x - 4} ${f(y - h)} L ${x + 12} ${f(y + 8)} Z"/>`;
  }
  b += `</g>`;
  // neck/chest fur tufts
  b += `<path d="M262 232 C 276 250 274 268 262 280 C 252 264 250 246 256 230 Z" fill="#3a120c"/>`;
  // head
  b += `<g><path d="M276 178 C 300 156 336 158 356 184 C 368 200 370 218 358 226 L 320 234 C 300 248 270 244 256 224 C 252 208 260 190 276 178 Z" fill="url(#hide)" stroke="#140606" stroke-width="5"/>`;
  // snout / jaw
  b += `<path d="M334 214 L 372 220 C 382 226 380 240 366 244 L 326 246 C 310 244 302 232 310 222 Z" fill="#2a0d0b" stroke="#140606" stroke-width="4"/>`;
  b += `<path d="M352 196 L 372 204 L 356 210 Z" fill="#1c0808"/>`;
  // teeth
  b += `<g fill="#fff3d6" stroke="#140606" stroke-width="1.6"><path d="M322 230 L 328 247 L 336 231 Z"/><path d="M340 232 L 346 250 L 354 233 Z"/><path d="M300 238 L 306 254 L 314 240 Z"/><path d="M332 208 L 338 196 L 344 208 Z"/></g>`;
  // ears
  b += `<path d="M280 172 L 270 122 L 306 158 Z" fill="url(#hide)" stroke="#140606" stroke-width="4"/><path d="M306 164 L 310 120 L 332 158 Z" fill="url(#hide)" stroke="#140606" stroke-width="4"/>`;
  // eye
  b += `<ellipse cx="312" cy="190" rx="18" ry="12" fill="#1c0808"/>`;
  b += `<ellipse cx="314" cy="190" rx="11" ry="8" fill="url(#eye)" filter="url(#glowSm)"/>`;
  b += `<ellipse cx="316" cy="190" rx="2.6" ry="7" fill="#1c0808"/>`;
  b += `<path d="M288 176 L 340 180" stroke="#ff7a3d" stroke-opacity="0.5" stroke-width="3" stroke-linecap="round"/>`;
  b += `</g>`;
  // embers
  b += motes(rand, 26, { colors: ["#ff7a3d", "#ffb347", "#ffe6a3", "#ff4d2e"], rmin: 1.2, rmax: 3, op: 1 });
  b += spark(62, 304, 9, "#ffe6a3") + spark(330, 106, 8, "#ffb347");
  save("enemy-sigbin", 400, 400, d, b);
}

/* ================================================================== */
/*  MANANANGGAL                                                        */
/* ================================================================== */
{
  const { defs, body } = squareBack("#c084fc", 53, {
    c0: "#2c1640",
    c1: "#170b24",
    c2: "#06030b",
  });
  const rand = mulberry(53);
  let d =
    defs +
    lin("wing", [
      [0, "#7a3fa8"],
      [0.5, "#45205e"],
      [1, "#1b0b28"],
    ]) +
    lin("skin", [
      [0, "#ecd4e6"],
      [0.6, "#c7a6c8"],
      [1, "#8a6a94"],
    ]) +
    rad("reye", [
      [0, "#fff0f4"],
      [0.4, "#ff6a8a"],
      [1, "#b91c4b"],
    ]) +
    rad("moon", [
      [0, "#f4e6ff", 0.9],
      [0.7, "#c084fc", 0.25],
      [1, "#c084fc", 0],
    ]);
  let b = body;
  // moon
  b += `<circle cx="92" cy="84" r="70" fill="url(#moon)"/>`;
  b += `<path d="M104 46 A 42 42 0 1 0 126 108 A 34 34 0 1 1 104 46 Z" fill="#f3e6ff" opacity="0.9"/>`;
  // clouds
  b += `<g fill="#1d0f2e" opacity="0.85"><ellipse cx="300" cy="300" rx="140" ry="34" filter="url(#blur4)"/><ellipse cx="110" cy="330" rx="120" ry="28" filter="url(#blur4)"/></g>`;
  // wings
  const wingL =
    "M198 190 C 164 132 104 88 34 84 C 58 116 62 152 46 190 C 74 178 96 188 104 214 C 122 198 144 202 154 222 C 168 208 184 206 198 214 Z";
  const wingR =
    "M202 190 C 236 132 296 88 366 84 C 342 116 338 152 354 190 C 326 178 304 188 296 214 C 278 198 256 202 246 222 C 232 208 216 206 202 214 Z";
  b += `<g filter="url(#glowSm)" opacity="0.95"><path d="${wingL}" fill="url(#wing)" stroke="#b27ae0" stroke-opacity="0.55" stroke-width="2.4"/><path d="${wingR}" fill="url(#wing)" stroke="#b27ae0" stroke-opacity="0.55" stroke-width="2.4"/></g>`;
  // wing ribs
  b += `<g stroke="#c79af0" stroke-opacity="0.5" stroke-width="3" stroke-linecap="round" fill="none"><path d="M194 192 C 154 142 104 108 52 96"/><path d="M190 198 C 146 168 104 156 66 158"/><path d="M188 204 C 150 194 124 194 100 204"/><path d="M206 192 C 246 142 296 108 348 96"/><path d="M210 198 C 254 168 296 156 334 158"/><path d="M212 204 C 250 194 276 194 300 204"/></g>`;
  // hair behind
  b += `<path d="M158 128 C 120 152 108 210 122 274 C 138 248 146 206 164 176 Z" fill="#120a1a"/>`;
  b += `<path d="M242 128 C 280 152 292 210 278 274 C 262 248 254 206 236 176 Z" fill="#120a1a"/>`;
  // torso
  b += `<path d="M200 148 C 230 148 250 172 252 206 C 254 236 244 262 232 286 L 220 274 L 212 300 L 200 280 L 188 302 L 178 276 L 166 288 C 156 262 146 236 148 206 C 150 172 170 148 200 148 Z" fill="#241236" stroke="#0e0618" stroke-width="4"/>`;
  // waist ragged line highlight
  b += `<path d="M166 288 L 178 276 L 188 302 L 200 280 L 212 300 L 220 274 L 232 286" stroke="#7a3fa8" stroke-width="3" fill="none" stroke-linejoin="round"/>`;
  // ribs
  b += `<g stroke="#4a2566" stroke-width="2.6" stroke-linecap="round" opacity="0.8"><path d="M170 224 Q 200 236 230 224"/><path d="M172 242 Q 200 254 228 242"/></g>`;
  // small dangling arms
  b += `<path d="M152 178 C 130 196 122 222 128 246" stroke="#9c7ca4" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M128 246 L 122 258 M128 246 L 132 260 M128 246 L 116 252" stroke="#9c7ca4" stroke-width="4" stroke-linecap="round"/>`;
  b += `<path d="M248 178 C 270 196 278 222 272 246" stroke="#9c7ca4" stroke-width="10" stroke-linecap="round" fill="none"/><path d="M272 246 L 278 258 M272 246 L 268 260 M272 246 L 284 252" stroke="#9c7ca4" stroke-width="4" stroke-linecap="round"/>`;
  // neck
  b += `<path d="M186 132 H 214 V 156 Q 200 164 186 156 Z" fill="#a98bae"/>`;
  // head
  b += `<path d="M200 86 C 228 86 242 110 239 138 C 236 164 220 180 200 180 C 180 180 164 164 161 138 C 158 110 172 86 200 86 Z" fill="url(#skin)" stroke="#3a2644" stroke-width="3"/>`;
  // hair top
  b += `<path d="M160 132 C 154 98 174 76 200 76 C 226 76 246 98 240 132 C 232 112 220 98 202 94 C 186 104 172 116 160 132 Z" fill="#120a1a"/>`;
  // eyes
  b += `<ellipse cx="183" cy="126" rx="14" ry="10" fill="#1c0b1c"/><ellipse cx="217" cy="126" rx="14" ry="10" fill="#1c0b1c"/>`;
  b += `<ellipse cx="183" cy="127" rx="9" ry="6.4" fill="url(#reye)" filter="url(#glowSm)"/><ellipse cx="217" cy="127" rx="9" ry="6.4" fill="url(#reye)" filter="url(#glowSm)"/>`;
  b += `<circle cx="183" cy="127" r="2.4" fill="#3a0612"/><circle cx="217" cy="127" r="2.4" fill="#3a0612"/>`;
  b += `<path d="M166 114 L 196 120 M234 114 L 204 120" stroke="#120a1a" stroke-width="4" stroke-linecap="round"/>`;
  // mouth & fangs & tongue
  b += `<ellipse cx="200" cy="156" rx="13" ry="9" fill="#3a0f1c"/>`;
  b += `<path d="M192 151 L 196 162 L 199 152 M208 151 L 204 162 L 201 152" fill="#fff0f4"/>`;
  b += `<path d="M200 164 C 198 190 214 204 202 232 C 196 244 184 250 178 262" stroke="#d92c5c" stroke-width="7" stroke-linecap="round" fill="none"/>`;
  b += `<path d="M200 164 C 198 190 214 204 202 232 C 196 244 184 250 178 262" stroke="#ff8aa8" stroke-opacity="0.5" stroke-width="2.4" stroke-linecap="round" fill="none"/>`;
  // motes
  b += motes(rand, 24, { colors: ["#c084fc", "#ff6a8a", "#f4e6ff"], rmin: 1.1, rmax: 3, op: 1 });
  b += spark(70, 296, 10, "#ffd0ea") + spark(334, 300, 8, "#c79af0");
  save("enemy-manananggal", 400, 400, d, b);
}

/* ================================================================== */
/*  TIKBALANG                                                          */
/* ================================================================== */
{
  const { defs, body } = squareBack("#ffb020", 54, {
    c0: "#2c2513",
    c1: "#181308",
    c2: "#070503",
  });
  const rand = mulberry(54);
  let d =
    defs +
    lin("hide", [
      [0, "#6b5330"],
      [0.5, "#3d2e18"],
      [1, "#171006"],
    ]) +
    lin("mane", [
      [0, "#2a2114"],
      [1, "#0c0904"],
    ]) +
    rad("eye", [
      [0, "#fff6d6"],
      [0.45, "#ffb020"],
      [1, "#c25e12"],
    ]);
  let b = body;
  // bamboo stalks background
  b += `<g stroke="#3a4022" stroke-width="20" opacity="0.65" stroke-linecap="round">`;
  const stalks = [34, 84, 330, 372];
  for (const x of stalks) {
    b += `<line x1="${x}" y1="0" x2="${x + (x < 200 ? -6 : 6)}" y2="400"/>`;
  }
  b += `</g>`;
  b += `<g stroke="#0a0a05" stroke-width="3" opacity="0.65">`;
  for (const x of stalks) for (let y = 40; y < 400; y += 72) b += `<line x1="${x - 10}" y1="${y}" x2="${x + 10}" y2="${y}"/>`;
  b += `</g>`;
  // mist bands
  b += `<ellipse cx="200" cy="352" rx="190" ry="34" fill="#0d0d07" opacity="0.8" filter="url(#blur4)"/>`;
  b += `<ellipse cx="200" cy="190" rx="140" ry="110" fill="#ffb020" opacity="0.1" filter="url(#soft)"/>`;
  // tail behind
  b += `<path d="M118 306 C 64 300 40 270 34 228 C 58 254 80 262 106 264 Z" fill="url(#mane)"/>`;
  // legs (bent)
  b += `<g fill="none" stroke="url(#hide)" stroke-linecap="round" stroke-linejoin="round">`;
  b += `<path d="M158 276 L 132 322 L 146 358" stroke-width="26"/>`;
  b += `<path d="M242 276 L 270 322 L 256 358" stroke-width="26"/>`;
  b += `</g>`;
  // hooves / claws
  b += `<g fill="#120c05"><ellipse cx="146" cy="364" rx="22" ry="10"/><ellipse cx="256" cy="364" rx="22" ry="10"/></g>`;
  b += `<g stroke="#ffb020" stroke-opacity="0.4" stroke-width="3" stroke-linecap="round"><line x1="130" y1="366" x2="122" y2="374"/><line x1="140" y1="370" x2="134" y2="379"/><line x1="270" y1="366" x2="278" y2="374"/><line x1="260" y1="370" x2="266" y2="379"/></g>`;
  // torso leaning
  b += `<path d="M200 136 C 244 136 272 168 274 214 C 276 252 262 290 240 304 L 160 304 C 138 290 124 252 126 214 C 128 168 156 136 200 136 Z" fill="url(#hide)" stroke="#0b0804" stroke-width="5"/>`;
  // chest highlight & ribs
  b += `<path d="M160 188 C 180 200 220 200 240 188" stroke="#a9834a" stroke-opacity="0.4" stroke-width="5" stroke-linecap="round" fill="none"/>`;
  b += `<path d="M164 216 C 184 226 216 226 236 216 M170 242 C 186 250 214 250 230 242" stroke="#1c1309" stroke-opacity="0.6" stroke-width="4" stroke-linecap="round" fill="none"/>`;
  // long arms
  b += `<g fill="none" stroke="url(#hide)" stroke-linecap="round" stroke-linejoin="round">`;
  b += `<path d="M140 176 C 92 200 76 250 88 300" stroke-width="22"/>`;
  b += `<path d="M260 176 C 308 200 324 250 312 300" stroke-width="22"/>`;
  b += `</g>`;
  // hands with claws
  b += `<g fill="#2c2010" stroke="#0b0804" stroke-width="3"><path d="M88 296 C 66 300 56 318 58 340 C 68 326 78 322 90 324 C 94 314 96 304 88 296 Z"/><path d="M312 296 C 334 300 344 318 342 340 C 332 326 322 322 310 324 C 306 314 304 304 312 296 Z"/></g>`;
  b += `<g stroke="#d9b784" stroke-width="3.4" stroke-linecap="round"><line x1="62" y1="330" x2="50" y2="346"/><line x1="68" y1="322" x2="58" y2="342"/><line x1="338" y1="330" x2="350" y2="346"/><line x1="332" y1="322" x2="342" y2="342"/></g>`;
  // neck fur / mane collar
  b += `<path d="M142 160 C 156 128 244 128 258 160 C 240 176 222 178 200 172 C 178 178 160 176 142 160 Z" fill="url(#mane)"/>`;
  // mane spikes behind head
  b += `<g fill="url(#mane)">`;
  for (let i = 0; i < 7; i++) {
    const a = -2.5 + i * 0.36;
    const bx = 200 + Math.cos(a) * 46;
    const by = 132 + Math.sin(a) * 22;
    const tx = 200 + Math.cos(a) * 112;
    const ty = 120 + Math.sin(a) * 74;
    b += `<path d="M${f(bx - 12)} ${f(by)} L ${f(tx)} ${f(ty)} L ${f(bx + 10)} ${f(by + 8)} Z"/>`;
  }
  b += `</g>`;
  // horse head (3/4 facing right)
  b += `<g transform="translate(200 128) rotate(8)">`;
  b += `<path d="M-52 -8 C -50 -46 -18 -62 14 -56 C 46 -50 72 -28 92 -4 C 104 10 104 30 90 40 L 58 54 C 34 64 6 60 -16 44 C -40 30 -54 12 -52 -8 Z" fill="url(#hide)" stroke="#0b0804" stroke-width="5"/>`;
  // muzzle darker
  b += `<path d="M58 22 C 82 22 102 32 104 46 C 100 62 74 68 52 60 C 40 54 36 42 42 32 Z" fill="#231809" stroke="#0b0804" stroke-width="4"/>`;
  // nostril
  b += `<ellipse cx="88" cy="40" rx="5" ry="7" fill="#0c0804"/>`;
  // jaw / teeth
  b += `<path d="M22 44 C 42 54 62 56 82 52 C 72 66 44 70 22 60 Z" fill="#1a1008"/>`;
  b += `<g fill="#f4ead2" stroke="#0b0804" stroke-width="1.6"><path d="M36 52 L 42 68 L 48 55 Z"/><path d="M54 56 L 58 70 L 64 56 Z"/><path d="M70 54 L 74 64 L 80 52 Z"/></g>`;
  // ears
  b += `<path d="M-34 -40 L -52 -92 L -8 -58 Z" fill="url(#hide)" stroke="#0b0804" stroke-width="4"/>`;
  b += `<path d="M2 -54 L -6 -102 L 34 -62 Z" fill="url(#hide)" stroke="#0b0804" stroke-width="4"/>`;
  // eye socket & glow eye
  b += `<ellipse cx="36" cy="-6" rx="22" ry="15" fill="#0c0804"/>`;
  b += `<ellipse cx="38" cy="-6" rx="13" ry="9" fill="url(#eye)" filter="url(#glowSm)"/>`;
  b += `<ellipse cx="41" cy="-6" rx="2.6" ry="8" fill="#1a0e04"/>`;
  // forelock strands
  b += `<path d="M-10 -56 C 14 -86 52 -84 72 -62 C 46 -68 26 -62 12 -46 Z" fill="url(#mane)"/>`;
  b += `<path d="M-22 -40 C -16 -20 -10 -8 2 2" stroke="#ffb020" stroke-opacity="0.45" stroke-width="3" stroke-linecap="round" fill="none"/>`;
  b += `</g>`;
  b += motes(rand, 24, { colors: ["#ffb020", "#ffd166", "#ffe6a3"], rmin: 1.1, rmax: 3 });
  b += spark(72, 108, 9, "#ffe6a3") + spark(326, 132, 8, "#ffe6a3");
  save("enemy-tikbalang", 400, 400, d, b);
}

/* ================================================================== */
/*  KAPRE                                                              */
/* ================================================================== */
{
  const { defs, body } = squareBack("#ff7a36", 55, {
    c0: "#33261a",
    c1: "#1b130c",
    c2: "#080503",
  });
  const rand = mulberry(55);
  let d =
    defs +
    lin("bark", [
      [0, "#6b5534"],
      [0.5, "#3a2c18"],
      [1, "#140e07"],
    ]) +
    lin("face", [
      [0, "#5b4728"],
      [1, "#241a0c"],
    ]) +
    rad("eye", [
      [0, "#fff6d6"],
      [0.4, "#ffb347"],
      [1, "#ff5a2a"],
    ]) +
    rad("ember", [
      [0, "#fff3c4", 0.95],
      [0.5, "#ff8a3d", 0.6],
      [1, "#ff8a3d", 0],
    ]);
  let b = body;
  // trunk background silhouette
  b += `<path d="M100 0 C 130 90 110 180 78 260 C 50 326 62 380 88 400 L 312 400 C 338 380 350 326 322 260 C 290 180 270 90 300 0 Z" fill="#120d08" opacity="0.65"/>`;
  b += `<g stroke="#2a2013" stroke-width="4" opacity="0.7" fill="none"><path d="M136 0 C 150 100 130 200 104 300"/><path d="M264 0 C 250 100 270 200 296 300"/></g>`;
  b += `<ellipse cx="200" cy="150" rx="160" ry="140" fill="#ff7a36" opacity="0.1" filter="url(#soft)"/>`;
  // shoulders
  b += `<path d="M40 400 C 38 300 92 214 200 200 C 308 214 362 300 360 400 Z" fill="url(#bark)" stroke="#0b0703" stroke-width="5"/>`;
  // bark lines on torso
  b += `<g stroke="#1e150a" stroke-opacity="0.6" stroke-width="5" fill="none" stroke-linecap="round"><path d="M96 300 C 116 320 112 356 102 390"/><path d="M142 260 C 156 288 150 320 144 350"/><path d="M258 260 C 244 288 250 320 256 350"/><path d="M304 300 C 284 320 288 356 298 390"/></g>`;
  b += `<g stroke="#8a6f42" stroke-opacity="0.35" stroke-width="3" fill="none" stroke-linecap="round"><path d="M74 330 C 86 280 112 250 138 238"/></g>`;
  // moss on shoulders
  b += `<g fill="#5d8342" opacity="0.75"><path d="M56 300 C 66 268 96 250 122 256 C 118 284 100 306 78 318 Z"/><path d="M344 306 C 330 272 300 252 276 258 C 284 286 302 308 322 320 Z"/><circle cx="118" cy="226" r="9"/><circle cx="286" cy="230" r="7"/></g>`;
  // ears
  b += `<path d="M132 130 C 92 114 66 128 58 154 C 86 162 112 160 136 148 Z" fill="url(#bark)" stroke="#0b0703" stroke-width="4"/>`;
  b += `<path d="M268 130 C 308 114 334 128 342 154 C 314 162 288 160 264 148 Z" fill="url(#bark)" stroke="#0b0703" stroke-width="4"/>`;
  // head
  b += `<path d="M200 62 C 268 62 304 108 300 170 C 296 232 256 270 200 272 C 144 270 104 232 100 170 C 96 108 132 62 200 62 Z" fill="url(#face)" stroke="#0b0703" stroke-width="5"/>`;
  // brow ridge
  b += `<path d="M106 160 C 140 126 260 126 294 160 C 260 150 140 150 106 160 Z" fill="#1a1208"/>`;
  b += `<path d="M120 150 C 156 134 244 134 280 150" stroke="#8a6f42" stroke-opacity="0.4" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  // eyes
  b += `<ellipse cx="158" cy="178" rx="24" ry="16" fill="#0c0704"/><ellipse cx="242" cy="178" rx="24" ry="16" fill="#0c0704"/>`;
  b += `<ellipse cx="160" cy="178" rx="15" ry="11" fill="url(#eye)" filter="url(#glowSm)"/><ellipse cx="240" cy="178" rx="15" ry="11" fill="url(#eye)" filter="url(#glowSm)"/>`;
  b += `<ellipse cx="162" cy="178" rx="3" ry="9" fill="#1a0a04"/><ellipse cx="238" cy="178" rx="3" ry="9" fill="#1a0a04"/>`;
  // nose
  b += `<path d="M200 172 C 188 192 180 206 186 216 C 194 224 206 224 214 216 C 220 206 212 192 200 172 Z" fill="#33260f" stroke="#0b0703" stroke-width="3"/>`;
  // mouth
  b += `<path d="M144 236 C 168 220 232 220 256 236 C 248 262 222 274 200 274 C 178 274 152 262 144 236 Z" fill="#140d06" stroke="#0b0703" stroke-width="4"/>`;
  // teeth
  b += `<g fill="#e8dcb8" stroke="#0b0703" stroke-width="2"><path d="M160 234 L 168 252 L 176 234 Z"/><path d="M184 230 L 190 250 L 196 230 Z"/><path d="M208 230 L 214 250 L 220 230 Z"/><path d="M232 234 L 238 250 L 246 236 Z"/></g>`;
  // beard / hanging roots & moss
  b += `<g fill="#31451f" stroke="#16200d" stroke-width="2.4"><path d="M128 246 C 120 290 130 330 146 358 C 154 326 156 292 152 256 Z"/><path d="M164 262 C 160 306 168 344 184 372 C 188 338 188 300 184 268 Z"/><path d="M236 262 C 240 306 232 344 216 372 C 212 338 212 300 216 268 Z"/><path d="M272 246 C 280 290 270 330 254 358 C 246 326 244 292 248 256 Z"/></g>`;
  b += `<path d="M192 274 C 190 310 198 342 200 364 C 204 334 208 304 208 274 Z" fill="#3f5929" stroke="#16200d" stroke-width="2"/>`;
  // vines on head
  b += `<path d="M98 132 C 122 92 158 72 200 62" stroke="#5d8342" stroke-width="8" stroke-linecap="round" fill="none" opacity="0.8"/>`;
  b += `<circle cx="128" cy="96" r="7" fill="#6f9a4e"/><circle cx="276" cy="96" r="8" fill="#6f9a4e"/>`;
  // cigar
  b += `<g><path d="M244 246 L 344 216" stroke="#5b3a1e" stroke-width="18" stroke-linecap="round"/><path d="M244 246 L 344 216" stroke="#8a5c2c" stroke-width="8" stroke-linecap="round" opacity="0.55"/><circle cx="346" cy="215" r="26" fill="url(#ember)"/><circle cx="346" cy="215" r="10" fill="#ffe6a3"/></g>`;
  // smoke curls
  b += `<g stroke="#7a6a55" stroke-opacity="0.55" stroke-width="6" stroke-linecap="round" fill="none" filter="url(#blur4)"><path d="M354 190 C 372 160 344 140 356 108 C 366 82 346 62 352 34"/><path d="M340 178 C 320 148 348 124 330 92"/></g>`;
  // embers
  b += motes(rand, 26, { colors: ["#ff7a36", "#ffb347", "#ffe6a3"], rmin: 1.2, rmax: 3.2, op: 1 });
  b += spark(64, 216, 10, "#ffe6a3") + spark(330, 92, 9, "#ffb347");
  save("enemy-kapre", 400, 400, d, b);
}

/* ================================================================== */
/*  DUWENDE                                                            */
/* ================================================================== */
{
  const { defs, body } = squareBack("#8ff27e", 56, {
    c0: "#143a2a",
    c1: "#0b2219",
    c2: "#030c08",
  });
  const rand = mulberry(56);
  let d =
    defs +
    lin("hat", [
      [0, "#ff6a5a"],
      [0.5, "#c22b26"],
      [1, "#6e1210"],
    ]) +
    lin("skin", [
      [0, "#e6b98d"],
      [1, "#b07d54"],
    ]) +
    lin("tunic", [
      [0, "#3f8f62"],
      [1, "#173f2c"],
    ]) +
    rad("lamp", [
      [0, "#fffbe6", 0.95],
      [0.4, "#ffe08a", 0.6],
      [0.75, "#ff8a2a", 0.22],
      [1, "#ff8a2a", 0],
    ]) +
    rad("eye", [
      [0, "#fffbe6"],
      [0.5, "#a9ff9a"],
      [1, "#3fbf5a"],
    ]);
  let b = body;
  // roots/moss
  b += `<g stroke="#0a1c13" stroke-width="16" stroke-linecap="round" fill="none"><path d="M0 344 C 56 322 96 340 128 372"/><path d="M400 348 C 340 326 306 340 280 372"/></g>`;
  b += `<ellipse cx="200" cy="360" rx="120" ry="22" fill="#06120c" opacity="0.8" filter="url(#blur4)"/>`;
  // lantern glow behind
  b += `<circle cx="314" cy="272" r="88" fill="url(#lamp)" opacity="0.8"/>`;
  // legs
  b += `<g fill="url(#tunic)" stroke="#0a1c13" stroke-width="4"><path d="M160 300 L 144 344 C 150 356 172 356 180 344 L 186 310 Z"/><path d="M240 300 L 256 344 C 250 356 228 356 220 344 L 214 310 Z"/></g>`;
  b += `<path d="M134 346 C 112 350 102 336 110 322 C 122 332 134 330 144 334 Z" fill="#3a2a16" stroke="#0a1c13" stroke-width="3.4"/><path d="M266 346 C 288 350 298 336 290 322 C 278 332 266 330 256 334 Z" fill="#3a2a16" stroke="#0a1c13" stroke-width="3.4"/>`;
  // tunic body
  b += `<path d="M200 190 C 244 190 264 226 262 266 C 260 300 240 322 200 322 C 160 322 140 300 138 266 C 136 226 156 190 200 190 Z" fill="url(#tunic)" stroke="#0a1c13" stroke-width="4.4"/>`;
  // belt
  b += `<rect x="140" y="270" width="120" height="16" rx="7" fill="#3a2410"/><rect x="186" y="264" width="28" height="28" rx="6" fill="#f2c14e" stroke="#5d350c" stroke-width="3"/><circle cx="200" cy="278" r="5" fill="#5d350c"/>`;
  // arms
  b += `<path d="M148 222 C 128 244 122 270 128 292" stroke="#2f7450" stroke-width="20" stroke-linecap="round" fill="none"/>`;
  b += `<path d="M252 222 C 272 240 286 254 300 262" stroke="#2f7450" stroke-width="20" stroke-linecap="round" fill="none"/>`;
  b += `<circle cx="124" cy="298" r="13" fill="url(#skin)" stroke="#6f4a2c" stroke-width="3"/><circle cx="304" cy="266" r="13" fill="url(#skin)" stroke="#6f4a2c" stroke-width="3"/>`;
  // head
  b += `<path d="M200 122 C 238 122 256 150 254 186 C 252 220 230 240 200 240 C 170 240 148 220 146 186 C 144 150 162 122 200 122 Z" fill="url(#skin)" stroke="#6f4a2c" stroke-width="4"/>`;
  // ears big
  b += `<path d="M148 172 C 106 156 86 168 82 192 C 104 204 130 200 150 190 Z" fill="url(#skin)" stroke="#6f4a2c" stroke-width="4"/>`;
  b += `<path d="M252 172 C 294 156 314 168 318 192 C 296 204 270 200 250 190 Z" fill="url(#skin)" stroke="#6f4a2c" stroke-width="4"/>`;
  // cheeks
  b += `<ellipse cx="166" cy="204" rx="14" ry="9" fill="#e07a5c" opacity="0.4"/><ellipse cx="234" cy="204" rx="14" ry="9" fill="#e07a5c" opacity="0.4"/>`;
  // eyes glowing green
  b += `<ellipse cx="176" cy="180" rx="15" ry="17" fill="#1a120a"/><ellipse cx="224" cy="180" rx="15" ry="17" fill="#1a120a"/>`;
  b += `<ellipse cx="176" cy="181" rx="10" ry="12" fill="url(#eye)" filter="url(#glowSm)"/><ellipse cx="224" cy="181" rx="10" ry="12" fill="url(#eye)" filter="url(#glowSm)"/>`;
  b += `<circle cx="176" cy="181" r="3.4" fill="#0e2a16"/><circle cx="224" cy="181" r="3.4" fill="#0e2a16"/>`;
  b += `<circle cx="173" cy="176" r="2.4" fill="#fff"/>`;
  // brows
  b += `<path d="M158 160 L 192 166 M242 160 L 208 166" stroke="#3a2410" stroke-width="6" stroke-linecap="round"/>`;
  // nose
  b += `<ellipse cx="200" cy="204" rx="12" ry="10" fill="#d08a62" stroke="#6f4a2c" stroke-width="2.4"/>`;
  // mischievous grin
  b += `<path d="M164 218 C 182 232 218 232 236 216 C 226 240 182 244 164 218 Z" fill="#3a160e" stroke="#6f4a2c" stroke-width="2.4"/>`;
  b += `<path d="M174 224 L 180 234 L 186 226 Z M214 226 L 220 234 L 226 222 Z" fill="#fff6dc"/>`;
  // hat (bent cone)
  b += `<path d="M138 150 C 142 92 198 40 254 28 C 238 52 234 70 240 86 C 252 88 268 84 284 70 C 274 112 244 146 262 150 Z" fill="url(#hat)" stroke="#3a0c0a" stroke-width="4.4" stroke-linejoin="round"/>`;
  b += `<path d="M126 152 C 172 166 232 166 274 152 C 260 172 144 172 126 152 Z" fill="#8a1a16" stroke="#3a0c0a" stroke-width="3.4"/>`;
  b += `<circle cx="256" cy="30" r="8" fill="#f2c14e" stroke="#5d350c" stroke-width="2.6"/>`;
  b += `<path d="M166 130 C 180 92 208 62 238 44" stroke="#ffb3a8" stroke-opacity="0.5" stroke-width="6" stroke-linecap="round" fill="none"/>`;
  // lantern in hand
  b += `<g transform="translate(316 286)"><line x1="-10" y1="-20" x2="0" y2="-38" stroke="#3a2410" stroke-width="3"/><rect x="-16" y="-20" width="32" height="40" rx="6" fill="#ffd166" stroke="#5d350c" stroke-width="3.4"/><rect x="-16" y="-20" width="32" height="40" rx="6" fill="#fff6d6" opacity="0.4"/><rect x="-20" y="-26" width="40" height="8" rx="3" fill="#5d350c"/><rect x="-20" y="18" width="40" height="8" rx="3" fill="#5d350c"/><circle cx="0" cy="0" r="9" fill="#fffbe6" filter="url(#glowSm)"/></g>`;
  // motes
  b += motes(rand, 22, { colors: ["#8ff27e", "#d4ffc8", "#ffe08a"], rmin: 1, rmax: 2.8 });
  b += spark(76, 110, 9, "#d4ffc8") + spark(348, 130, 8, "#ffe6a3");
  save("enemy-duwende", 400, 400, d, b);
}

/* ================================================================== */
/*  NUNO SA PUNSO                                                      */
/* ================================================================== */
{
  const { defs, body } = squareBack("#8fd8ff", 57, {
    c0: "#102c3a",
    c1: "#091a24",
    c2: "#030a10",
  });
  const rand = mulberry(57);
  let d =
    defs +
    lin("rock", [
      [0, "#8fa3a8"],
      [0.45, "#5d6f74"],
      [1, "#263438"],
    ]) +
    lin("rock2", [
      [0, "#6f8488"],
      [1, "#1c2a2e"],
    ]) +
    lin("moss", [
      [0, "#7fb15a"],
      [1, "#2f5a34"],
    ]) +
    rad("eye", [
      [0, "#ffffff"],
      [0.5, "#b9e8ff"],
      [1, "#4fb6ff"],
    ]);
  let b = body;
  // background roots
  b += `<g stroke="#12242a" stroke-width="18" stroke-linecap="round" fill="none"><path d="M0 96 C 60 120 90 150 110 200"/><path d="M400 86 C 344 118 316 144 296 190"/></g>`;
  b += `<ellipse cx="200" cy="356" rx="160" ry="26" fill="#040b0e" opacity="0.85" filter="url(#blur4)"/>`;
  b += `<ellipse cx="200" cy="210" rx="140" ry="120" fill="#8fd8ff" opacity="0.08" filter="url(#soft)"/>`;
  // small base rocks
  b += `<g fill="url(#rock2)" stroke="#0b1215" stroke-width="4"><ellipse cx="86" cy="340" rx="44" ry="26"/><ellipse cx="318" cy="340" rx="48" ry="28"/><ellipse cx="130" cy="356" rx="30" ry="16"/></g>`;
  // main boulder
  b += `<path d="M200 88 C 290 88 342 150 336 226 C 330 300 276 344 200 344 C 124 344 70 300 64 226 C 58 150 110 88 200 88 Z" fill="url(#rock)" stroke="#0b1215" stroke-width="6"/>`;
  // rock facets
  b += `<g stroke="#22323a" stroke-opacity="0.65" stroke-width="4" fill="none" stroke-linecap="round"><path d="M96 250 C 122 270 136 300 132 328"/><path d="M288 128 C 266 142 248 136 236 122"/><path d="M292 288 C 274 296 254 288 244 272"/></g>`;
  // rim light
  b += `<path d="M110 154 C 136 112 172 94 208 92" stroke="#c9ecff" stroke-opacity="0.6" stroke-width="7" stroke-linecap="round" fill="none"/>`;
  // moss cap
  b += `<path d="M104 150 C 118 104 162 76 204 74 C 250 76 290 100 300 146 C 270 128 246 126 224 136 C 204 118 180 118 160 132 C 140 128 120 134 104 150 Z" fill="url(#moss)" stroke="#12240f" stroke-width="4"/>`;
  b += `<g fill="#7fb15a" opacity="0.9"><circle cx="142" cy="128" r="10"/><circle cx="262" cy="130" r="9"/><circle cx="196" cy="98" r="8"/></g>`;
  // grass & flowers on top
  b += `<g stroke="#8fd86a" stroke-width="5" stroke-linecap="round" fill="none"><path d="M150 92 C 142 70 144 56 152 44"/><path d="M158 92 C 162 70 172 56 184 48"/><path d="M236 88 C 240 66 250 52 262 44"/><path d="M246 92 C 256 74 268 62 282 58"/></g>`;
  b += `<g><circle cx="152" cy="42" r="9" fill="#fff6dc"/><circle cx="152" cy="42" r="3.6" fill="#f2c14e"/><circle cx="262" cy="42" r="8" fill="#fff6dc"/><circle cx="262" cy="42" r="3.2" fill="#f2c14e"/></g>`;
  // heavy brow ridges (rock)
  b += `<path d="M118 190 C 144 166 188 168 200 184 C 214 168 258 166 282 190 C 254 180 222 186 200 200 C 178 186 146 180 118 190 Z" fill="#33464c" stroke="#0b1215" stroke-width="3.4"/>`;
  // eyes
  b += `<ellipse cx="156" cy="222" rx="28" ry="20" fill="#0a1216"/><ellipse cx="244" cy="222" rx="28" ry="20" fill="#0a1216"/>`;
  b += `<ellipse cx="158" cy="222" rx="16" ry="12" fill="url(#eye)" filter="url(#glowSm)"/><ellipse cx="242" cy="222" rx="16" ry="12" fill="url(#eye)" filter="url(#glowSm)"/>`;
  b += `<ellipse cx="160" cy="222" rx="3" ry="10" fill="#0a1a22"/><ellipse cx="240" cy="222" rx="3" ry="10" fill="#0a1a22"/>`;
  // grumpy mouth crack
  b += `<path d="M148 282 C 176 268 224 268 252 282 C 230 296 170 296 148 282 Z" fill="#0a1216" stroke="#0b1215" stroke-width="3"/>`;
  b += `<path d="M168 280 L 176 292 L 184 279 M216 279 L 224 292 L 232 280" fill="#c9dce0" opacity="0.7"/>`;
  // cheek cracks
  b += `<g stroke="#22323a" stroke-width="3" stroke-linecap="round" opacity="0.7" fill="none"><path d="M96 246 C 110 252 120 264 124 278"/><path d="M304 246 C 290 252 280 264 276 278"/></g>`;
  // moss side patches
  b += `<path d="M70 262 C 76 294 92 318 112 334 C 104 306 98 280 100 258 Z" fill="url(#moss)" opacity="0.85"/>`;
  // tiny mushrooms
  b += `<g><rect x="322" y="326" width="6" height="16" rx="3" fill="#e6dcc0"/><path d="M310 328 C 310 312 340 312 340 328 Z" fill="#8fd8ff" stroke="#0b1215" stroke-width="2.4"/></g>`;
  b += motes(rand, 22, { colors: ["#8fd8ff", "#d4f2ff", "#a9ffcf"], rmin: 1, rmax: 2.8 });
  b += spark(82, 106, 9, "#d4f2ff") + spark(336, 148, 8, "#d4f2ff");
  save("enemy-nuno", 400, 400, d, b);
}

/* ================================================================== */
/*  ASWANG                                                             */
/* ================================================================== */
{
  const { defs, body } = squareBack("#ff4d4d", 58, {
    c0: "#3a1212",
    c1: "#1e0909",
    c2: "#080202",
  });
  const rand = mulberry(58);
  let d =
    defs +
    lin("flesh", [
      [0, "#7a2a2a"],
      [0.5, "#451414"],
      [1, "#1c0606"],
    ]) +
    lin("wing", [
      [0, "#5a1c1c"],
      [1, "#1e0808"],
    ]) +
    rad("eye", [
      [0, "#fff0e6"],
      [0.4, "#ff7a5a"],
      [1, "#ff2a2a"],
    ]);
  let b = body;
  // red mist
  b += `<ellipse cx="200" cy="330" rx="180" ry="50" fill="#3a0c0c" opacity="0.8" filter="url(#blur4)"/>`;
  b += `<ellipse cx="200" cy="190" rx="160" ry="140" fill="#ff4d4d" opacity="0.1" filter="url(#soft)"/>`;
  // motion streaks
  b += `<g stroke="#ff7a5a" stroke-linecap="round" opacity="0.4"><line x1="30" y1="150" x2="92" y2="170" stroke-width="4"/><line x1="24" y1="196" x2="84" y2="204" stroke-width="3"/><line x1="42" y1="250" x2="92" y2="246" stroke-width="3"/></g>`;
  // tattered wings behind
  b += `<path d="M132 196 C 86 168 54 124 40 72 C 72 100 100 120 128 128 C 118 104 112 84 112 62 C 134 92 148 130 156 176 Z" fill="url(#wing)" stroke="#120404" stroke-width="4" opacity="0.95"/>`;
  b += `<path d="M262 188 C 306 150 332 104 342 54 C 316 86 292 102 266 112 Z" fill="url(#wing)" stroke="#120404" stroke-width="4" opacity="0.9"/>`;
  // rear leg
  b += `<path d="M236 282 C 290 300 316 326 300 352 C 276 346 258 332 246 310 Z" fill="#2a0b0b" stroke="#120404" stroke-width="4"/>`;
  // body crouched
  b += `<path d="M150 236 C 156 196 196 168 238 174 C 278 180 296 214 282 252 C 268 288 224 306 184 298 C 160 292 146 270 150 236 Z" fill="url(#flesh)" stroke="#120404" stroke-width="5"/>`;
  // ribs highlight
  b += `<g stroke="#c25a4a" stroke-opacity="0.45" stroke-width="4" stroke-linecap="round" fill="none"><path d="M196 196 C 216 206 240 206 258 194"/><path d="M190 218 C 214 230 242 230 266 216"/><path d="M186 242 C 208 252 232 250 252 240"/></g>`;
  // spine ridge
  b += `<g fill="#2a0b0b" stroke="#120404" stroke-width="2"><path d="M152 202 L 126 178 L 164 184 Z"/><path d="M166 180 L 150 146 L 184 168 Z"/><path d="M196 166 L 194 132 L 216 162 Z"/><path d="M226 162 L 240 130 L 246 166 Z"/></g>`;
  // near arm reaching forward (right)
  b += `<path d="M262 206 C 300 206 328 226 344 258" stroke="url(#flesh)" stroke-width="26" stroke-linecap="round" fill="none"/>`;
  b += `<path d="M262 206 C 300 206 328 226 344 258" stroke="#120404" stroke-width="4" stroke-linecap="round" fill="none" opacity="0.5"/>`;
  // claws
  b += `<g fill="#1a0606" stroke="#120404" stroke-width="3"><path d="M334 252 C 362 252 380 268 386 290 C 370 280 352 276 334 280 Z"/><path d="M330 276 C 352 292 360 316 354 338 C 344 318 330 304 314 296 Z"/></g>`;
  b += `<g stroke="#f4d6c4" stroke-width="4" stroke-linecap="round"><line x1="372" y1="270" x2="392" y2="296"/><line x1="356" y1="284" x2="372" y2="312"/><line x1="336" y1="292" x2="344" y2="322"/></g>`;
  // left arm (braced)
  b += `<path d="M176 250 C 148 270 126 292 114 316" stroke="url(#flesh)" stroke-width="24" stroke-linecap="round" fill="none"/>`;
  b += `<g fill="#1a0606"><ellipse cx="110" cy="322" rx="22" ry="15"/></g>`;
  // head
  b += `<path d="M214 116 C 252 114 274 140 272 172 C 270 200 248 216 222 214 C 196 212 176 192 176 166 C 176 136 190 118 214 116 Z" fill="url(#flesh)" stroke="#120404" stroke-width="5"/>`;
  // ears
  b += `<path d="M190 130 L 166 96 L 206 116 Z" fill="url(#flesh)" stroke="#120404" stroke-width="4"/><path d="M256 126 L 288 92 L 268 138 Z" fill="url(#flesh)" stroke="#120404" stroke-width="4"/>`;
  // hair mane
  b += `<path d="M178 130 C 190 100 236 92 266 112 C 246 110 228 116 214 128 Z" fill="#180606"/>`;
  // eyes
  b += `<ellipse cx="206" cy="158" rx="15" ry="11" fill="#120404"/><ellipse cx="246" cy="156" rx="13" ry="10" fill="#120404"/>`;
  b += `<ellipse cx="207" cy="158" rx="9" ry="6.4" fill="url(#eye)" filter="url(#glowSm)"/><ellipse cx="246" cy="156" rx="8" ry="6" fill="url(#eye)" filter="url(#glowSm)"/>`;
  b += `<circle cx="207" cy="158" r="2.4" fill="#3a0505"/><circle cx="246" cy="156" r="2.2" fill="#3a0505"/>`;
  b += `<path d="M190 144 L 222 152 M262 142 L 236 150" stroke="#120404" stroke-width="5" stroke-linecap="round"/>`;
  // mouth open & tongue
  b += `<path d="M196 182 C 214 174 246 174 262 184 C 254 204 228 210 208 204 C 198 200 194 190 196 182 Z" fill="#1c0505" stroke="#120404" stroke-width="3"/>`;
  b += `<g fill="#f4d6c4" stroke="#120404" stroke-width="1.6"><path d="M204 182 L 208 196 L 214 181 Z"/><path d="M226 180 L 230 196 L 236 180 Z"/><path d="M246 183 L 248 195 L 255 185 Z"/></g>`;
  b += `<path d="M228 200 C 232 224 252 234 246 262 C 242 278 226 284 218 296" stroke="#d92c3c" stroke-width="8" stroke-linecap="round" fill="none"/>`;
  b += `<path d="M228 200 C 232 224 252 234 246 262 C 242 278 226 284 218 296" stroke="#ff8a96" stroke-opacity="0.5" stroke-width="2.6" stroke-linecap="round" fill="none"/>`;
  b += motes(rand, 26, { colors: ["#ff4d4d", "#ff7a5a", "#ffb3a8"], rmin: 1.2, rmax: 3 });
  b += spark(64, 96, 9, "#ffb3a8") + spark(336, 138, 8, "#ffb3a8");
  save("enemy-aswang", 400, 400, d, b);
}

/* ================================================================== */
/*  MANGKUKULAM                                                        */
/* ================================================================== */
{
  const { defs, body } = squareBack("#7dff9b", 59, {
    c0: "#182a1c",
    c1: "#0d1811",
    c2: "#030906",
  });
  const rand = mulberry(59);
  let d =
    defs +
    lin("shawl", [
      [0, "#2e2340"],
      [0.5, "#1a1226"],
      [1, "#0a0612"],
    ]) +
    lin("skin", [
      [0, "#b9c79a"],
      [1, "#6f7a54"],
    ]) +
    rad("eye", [
      [0, "#f4ffe8"],
      [0.4, "#8dff9a"],
      [1, "#2fc25a"],
    ]) +
    rad("green", [
      [0, "#f0ffe6", 0.95],
      [0.4, "#8dff9a", 0.55],
      [0.75, "#2fc25a", 0.2],
      [1, "#2fc25a", 0],
    ]);
  let b = body;
  // eerie smoke swirls
  b += `<g stroke="#3f9a5a" stroke-opacity="0.35" stroke-width="8" stroke-linecap="round" fill="none" filter="url(#blur4)"><path d="M60 330 C 90 290 66 250 98 220 C 116 202 104 176 128 158"/><path d="M342 300 C 312 270 336 232 306 206"/></g>`;
  // green glow
  b += `<circle cx="200" cy="210" r="150" fill="#7dff9b" opacity="0.09" filter="url(#soft)"/>`;
  // hunched shawl silhouette
  b += `<path d="M200 92 C 250 92 282 122 298 170 C 316 220 340 300 350 400 L 50 400 C 60 300 84 220 102 170 C 118 122 150 92 200 92 Z" fill="url(#shawl)" stroke="#08050f" stroke-width="5"/>`;
  // shawl folds
  b += `<g stroke="#4a3a66" stroke-opacity="0.55" stroke-width="4" fill="none" stroke-linecap="round"><path d="M112 224 C 102 280 96 336 94 392"/><path d="M288 224 C 298 280 304 336 306 392"/><path d="M140 250 C 136 300 132 348 132 396"/><path d="M260 250 C 264 300 268 348 268 396"/></g>`;
  // hood opening
  b += `<path d="M200 112 C 250 112 278 148 274 200 C 270 246 242 280 200 282 C 158 280 130 246 126 200 C 122 148 150 112 200 112 Z" fill="#0d0a14" stroke="#3a2c52" stroke-width="5"/>`;
  // face
  b += `<path d="M200 140 C 234 140 250 166 248 202 C 246 238 228 262 200 262 C 172 262 154 238 152 202 C 150 166 166 140 200 140 Z" fill="url(#skin)" stroke="#2a2a1a" stroke-width="4"/>`;
  // wrinkles
  b += `<g stroke="#3a4026" stroke-opacity="0.65" stroke-width="2.6" stroke-linecap="round" fill="none"><path d="M176 170 Q 200 164 224 170"/><path d="M180 178 Q 200 172 220 178"/><path d="M158 208 L 168 212 M242 208 L 232 212"/><path d="M182 226 C 176 238 182 246 188 250"/><path d="M218 226 C 224 238 218 246 212 250"/></g>`;
  // brows (white/grey wiry)
  b += `<path d="M162 182 Q 180 168 198 180 M238 182 Q 220 168 202 180" stroke="#d8dcc4" stroke-width="7" stroke-linecap="round" fill="none"/>`;
  // glowing green eyes
  b += `<ellipse cx="180" cy="200" rx="15" ry="12" fill="#14200e"/><ellipse cx="220" cy="200" rx="15" ry="12" fill="#14200e"/>`;
  b += `<ellipse cx="180" cy="200" rx="9" ry="7" fill="url(#eye)" filter="url(#glowSm)"/><ellipse cx="220" cy="200" rx="9" ry="7" fill="url(#eye)" filter="url(#glowSm)"/>`;
  b += `<circle cx="180" cy="200" r="2.4" fill="#0e2a12"/><circle cx="220" cy="200" r="2.4" fill="#0e2a12"/>`;
  // hooked nose
  b += `<path d="M200 192 C 194 210 184 226 188 236 C 194 244 204 242 206 234 C 202 226 200 214 202 202 Z" fill="#8f9a6c" stroke="#2a2a1a" stroke-width="3"/>`;
  // toothy grin
  b += `<path d="M166 240 C 184 256 216 256 234 238 C 228 266 176 268 166 240 Z" fill="#1c0a0a" stroke="#2a2a1a" stroke-width="2.6"/>`;
  b += `<path d="M180 248 L 186 260 L 192 250 Z M208 250 L 214 260 L 220 246 Z" fill="#e6e2c2"/>`;
  // hands holding glowing doll
  b += `<g transform="translate(292 300)">`;
  b += `<circle r="74" fill="url(#green)" opacity="0.75"/>`;
  // doll
  b += `<g filter="url(#glowSm)"><path d="M-16 10 C -18 -10 -8 -22 0 -22 C 8 -22 18 -10 16 10 C 12 26 6 34 0 46 C -6 34 -12 26 -16 10 Z" fill="#9cffb0" stroke="#1c5a2c" stroke-width="3"/><circle cx="0" cy="-30" r="15" fill="#c4ffd0" stroke="#1c5a2c" stroke-width="3"/><circle cx="-5" cy="-32" r="2.2" fill="#14401f"/><circle cx="6" cy="-32" r="2.2" fill="#14401f"/><path d="M-4 -24 Q 0 -20 5 -24" stroke="#14401f" stroke-width="2" fill="none"/></g>`;
  // pins
  b += `<g stroke="#f2e6c4" stroke-width="3" stroke-linecap="round"><line x1="-24" y1="-6" x2="10" y2="8"/><line x1="-10" y1="30" x2="22" y2="6"/><line x1="-2" y1="-64" x2="0" y2="-40"/></g>`;
  b += `<g fill="#ff5a5a"><circle cx="-24" cy="-6" r="4"/><circle cx="-10" cy="30" r="4"/><circle cx="-2" cy="-64" r="4"/></g>`;
  b += `</g>`;
  // hand fingers around doll (left hand)
  b += `<g fill="url(#skin)" stroke="#2a2a1a" stroke-width="3"><path d="M236 306 C 252 290 268 282 282 284 C 274 296 262 306 250 318 Z"/><path d="M258 328 C 272 318 286 318 296 326 C 284 336 270 340 256 340 Z"/></g>`;
  // right arm raised with candle
  b += `<g transform="translate(108 250) rotate(-16)">`;
  b += `<circle cx="0" cy="-48" r="58" fill="url(#green)" opacity="0.6"/>`;
  b += `<rect x="-11" y="-14" width="22" height="72" rx="7" fill="#e6dcb8" stroke="#3a3424" stroke-width="3"/>`;
  b += `<path d="M0 -78 C 12 -56 12 -40 2 -32 C -6 -26 -18 -34 -14 -48 C -10 -60 -4 -68 0 -78 Z" fill="#9cffb0" filter="url(#glowSm)"/><path d="M0 -66 C 6 -54 6 -44 1 -38 C -4 -36 -8 -42 -6 -50 Z" fill="#f4ffe8"/>`;
  b += `<path d="M-30 6 C -18 -6 -6 -8 6 -4 L 12 20 C 0 16 -12 20 -24 30 Z" fill="url(#skin)" stroke="#2a2a1a" stroke-width="3"/>`;
  b += `</g>`;
  // hanging charms / bones on shawl
  b += `<g stroke="#c9c2a0" stroke-width="3" fill="none"><path d="M124 292 L 118 322"/><path d="M276 292 L 282 320"/></g>`;
  b += `<circle cx="118" cy="328" r="7" fill="#e6dcb8"/><circle cx="282" cy="326" r="7" fill="#e6dcb8"/>`;
  // motes
  b += motes(rand, 26, { colors: ["#8dff9a", "#d4ffc8", "#2fc25a"], rmin: 1.1, rmax: 3, op: 1 });
  b += spark(72, 96, 9, "#d4ffc8") + spark(330, 130, 8, "#d4ffc8");
  save("enemy-mangkukulam", 400, 400, d, b);
}

/* ================================================================== */
/*  HARING TIKBALANG                                                   */
/* ================================================================== */
{
  const { defs, body } = squareBack("#ffd166", 60, {
    c0: "#2c2310",
    c1: "#181206",
    c2: "#070502",
  });
  const rand = mulberry(60);
  let d =
    defs +
    lin("hide", [
      [0, "#6f5330"],
      [0.5, "#42301a"],
      [1, "#1a1108"],
    ]) +
    lin("armor", [
      [0, "#c9a34e"],
      [0.45, "#8a6a2a"],
      [1, "#3a2a10"],
    ]) +
    lin("mane", [
      [0, "#3a2c16"],
      [1, "#0d0904"],
    ]) +
    lin("bolt", [
      [0, "#fffbe6"],
      [0.5, "#ffe06a"],
      [1, "#ff9a2a"],
    ]) +
    rad("eye", [
      [0, "#ffffff"],
      [0.45, "#ffd166"],
      [1, "#ff7a2a"],
    ]);
  let b = body;
  // storm clouds
  b += `<g fill="#231a0c" opacity="0.85"><ellipse cx="90" cy="56" rx="120" ry="44" filter="url(#blur4)"/><ellipse cx="310" cy="42" rx="130" ry="48" filter="url(#blur4)"/><ellipse cx="200" cy="26" rx="160" ry="40" filter="url(#blur4)"/></g>`;
  // lightning behind
  b += `<g fill="url(#bolt)" filter="url(#glowSm)"><path d="M66 30 L 44 108 L 64 110 L 34 190 L 76 128 L 58 124 L 92 30 Z"/><path d="M340 24 L 316 100 L 336 102 L 302 186 L 348 118 L 330 114 L 360 24 Z"/></g>`;
  b += `<g stroke="#ffe6a3" stroke-width="3" stroke-linecap="round" fill="none" opacity="0.5"><path d="M96 150 Q 150 130 196 152"/><path d="M300 140 Q 256 122 216 142"/></g>`;
  // ground shadow / mist
  b += `<ellipse cx="200" cy="360" rx="180" ry="30" fill="#070402" opacity="0.85" filter="url(#blur4)"/>`;
  b += `<ellipse cx="200" cy="200" rx="150" ry="130" fill="#ffd166" opacity="0.12" filter="url(#soft)"/>`;
  // cape
  b += `<path d="M120 200 C 62 240 36 306 38 372 L 100 360 C 92 320 104 268 134 232 Z" fill="#2a1650" stroke="#0e0820" stroke-width="4"/>`;
  b += `<path d="M280 200 C 338 240 364 306 362 372 L 300 360 C 308 320 296 268 266 232 Z" fill="#2a1650" stroke="#0e0820" stroke-width="4"/>`;
  // legs
  b += `<g fill="none" stroke="url(#hide)" stroke-linecap="round" stroke-linejoin="round"><path d="M158 276 L 124 322 L 142 362" stroke-width="32"/><path d="M242 276 L 276 322 L 258 362" stroke-width="32"/></g>`;
  b += `<g fill="#120c05" stroke="#ffd166" stroke-opacity="0.4" stroke-width="2"><ellipse cx="142" cy="368" rx="26" ry="12"/><ellipse cx="258" cy="368" rx="26" ry="12"/></g>`;
  // torso
  b += `<path d="M200 132 C 256 132 286 166 288 214 C 290 256 272 294 244 308 L 156 308 C 128 294 110 256 112 214 C 114 166 144 132 200 132 Z" fill="url(#hide)" stroke="#0b0804" stroke-width="5"/>`;
  // chest armor
  b += `<path d="M148 170 C 168 158 232 158 252 170 C 262 196 262 232 248 256 C 228 266 172 266 152 256 C 138 232 138 196 148 170 Z" fill="url(#armor)" stroke="#2a1c08" stroke-width="4"/>`;
  b += `<path d="M200 164 V 258 M166 190 C 180 198 220 198 234 190 M160 222 C 178 232 222 232 240 222" stroke="#3a2a10" stroke-width="3.4" fill="none" opacity="0.7"/>`;
  b += `<circle cx="200" cy="212" r="16" fill="#ffd166" stroke="#5d350c" stroke-width="3"/><circle cx="200" cy="212" r="6" fill="#b3261e"/>`;
  // arms with gauntlets
  b += `<g fill="none" stroke="url(#hide)" stroke-linecap="round" stroke-linejoin="round"><path d="M128 176 C 78 200 58 250 70 300" stroke-width="28"/><path d="M272 176 C 322 200 342 250 330 300" stroke-width="28"/></g>`;
  // gauntlets
  b += `<g fill="url(#armor)" stroke="#2a1c08" stroke-width="4"><path d="M56 266 C 82 256 108 268 112 296 L 96 330 C 76 342 52 332 44 308 Z"/><path d="M344 266 C 318 256 292 268 288 296 L 304 330 C 324 342 348 332 356 308 Z"/></g>`;
  b += `<g stroke="#2a1c08" stroke-width="3" fill="none"><path d="M52 292 L 108 282 M52 310 L 104 300 M348 292 L 292 282 M348 310 L 296 300"/></g>`;
  // giant curved antlers (crown)
  b += `<g fill="none" stroke="#ffd166" stroke-linecap="round" filter="url(#glowSm)">`;
  b += `<path d="M160 110 C 128 70 100 40 62 22 C 96 26 128 44 150 72 M96 48 C 84 32 68 22 52 18 M126 68 C 120 48 128 30 142 18" stroke-width="12"/>`;
  b += `<path d="M240 110 C 272 70 300 40 338 22 C 304 26 272 44 250 72 M304 48 C 316 32 332 22 348 18 M274 68 C 280 48 272 30 258 18" stroke-width="12"/>`;
  b += `</g>`;
  b += `<g fill="none" stroke="#8a6a2a" stroke-width="3" stroke-linecap="round"><path d="M160 110 C 128 70 100 40 62 22 M240 110 C 272 70 300 40 338 22"/></g>`;
  // collar
  b += `<path d="M142 146 C 162 172 238 172 258 146 C 250 176 226 188 200 182 C 174 188 150 176 142 146 Z" fill="url(#armor)" stroke="#2a1c08" stroke-width="4"/>`;
  // mane spikes
  b += `<g fill="url(#mane)">`;
  for (let i = 0; i < 9; i++) {
    const a = -2.7 + i * 0.3;
    const bx = 200 + Math.cos(a) * 52;
    const by = 108 + Math.sin(a) * 26;
    const tx = 200 + Math.cos(a) * 128;
    const ty = 92 + Math.sin(a) * 86;
    b += `<path d="M${f(bx - 14)} ${f(by)} L ${f(tx)} ${f(ty)} L ${f(bx + 12)} ${f(by + 9)} Z"/>`;
  }
  b += `</g>`;
  // horse head
  b += `<g transform="translate(200 108) rotate(6)">`;
  b += `<path d="M-58 -8 C -56 -52 -20 -70 16 -64 C 52 -58 82 -32 104 -4 C 118 12 118 34 102 46 L 64 62 C 38 74 6 68 -18 50 C -46 34 -62 14 -58 -8 Z" fill="url(#hide)" stroke="#0b0804" stroke-width="5"/>`;
  // muzzle
  b += `<path d="M66 24 C 94 24 116 36 118 52 C 114 72 84 78 58 68 C 44 62 40 48 48 36 Z" fill="#261a0a" stroke="#0b0804" stroke-width="4"/>`;
  b += `<ellipse cx="100" cy="46" rx="6" ry="8" fill="#0c0804"/>`;
  // jaw & fangs
  b += `<path d="M24 50 C 48 62 70 64 94 58 C 82 76 50 80 24 68 Z" fill="#1a1008"/>`;
  b += `<g fill="#fff3d0" stroke="#0b0804" stroke-width="1.8"><path d="M40 58 L 46 78 L 54 62 Z"/><path d="M62 64 L 66 82 L 74 64 Z"/><path d="M82 60 L 84 74 L 92 58 Z"/></g>`;
  // ears
  b += `<path d="M-40 -44 L -62 -104 L -10 -66 Z" fill="url(#hide)" stroke="#0b0804" stroke-width="4.4"/><path d="M4 -62 L -4 -116 L 40 -70 Z" fill="url(#hide)" stroke="#0b0804" stroke-width="4.4"/>`;
  // eye socket + eye
  b += `<ellipse cx="40" cy="-8" rx="25" ry="17" fill="#0c0804"/>`;
  b += `<ellipse cx="42" cy="-8" rx="15" ry="10" fill="url(#eye)" filter="url(#glowSm)"/>`;
  b += `<ellipse cx="46" cy="-8" rx="3" ry="9" fill="#1a0e04"/>`;
  // golden forelock / crown jewel
  b += `<path d="M-16 -62 C 12 -96 56 -94 78 -68 C 48 -76 26 -68 10 -50 Z" fill="url(#armor)" stroke="#2a1c08" stroke-width="3"/>`;
  b += `<circle cx="-2" cy="-70" r="10" fill="#b3261e" stroke="#ffd166" stroke-width="4"/>`;
  b += `</g>`;
  // lightning arcs around
  b += `<g stroke="#ffe6a3" stroke-width="4" stroke-linecap="round" fill="none" filter="url(#glowSm)"><path d="M78 200 L 92 214 L 80 226 L 94 244"/><path d="M322 196 L 308 212 L 320 224 L 306 242"/><path d="M150 64 L 164 78 L 152 92"/></g>`;
  // motes
  b += motes(rand, 28, { colors: ["#ffd166", "#ffe6a3", "#ff9a2a", "#fff6d6"], rmin: 1.2, rmax: 3.2, op: 1 });
  b += spark(64, 250, 11, "#fff3c4") + spark(342, 128, 10, "#fff3c4") + spark(200, 50, 9, "#fff3c4");
  save("enemy-haring-tikbalang", 400, 400, d, b);
}

console.log("enemy art generated");
