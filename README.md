# ANITO: Gabi ng Aswang

A Filipino folklore **horde-survival roguelite** that runs in the browser.
You are a babaylan holding the line on the longest night of the year. Choose a
hero, upgrade them, equip star-forged gear, gather *alipato* (ember XP), choose
blessings, and survive four story chapters or an endless night.

Built with **Next.js (App Router) + TypeScript + Tailwind CSS v4**. The game
loop runs on a single `<canvas>` — no game engine. In-game sprites, effects,
sound effects, creature vocals, ambience and the adaptive background music are
procedural; menus, cards and
bestiary use 43 original illustrations in `public/art/`; voiced lines are 58
neural-TTS MP3s (English + Tagalog) in `public/audio/vo/{en,tl}/`.

## Play locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. (If port 3000 is busy: `npx next dev -p 3001`.)

## Features

- **2 languages — English (default) & Tagalog** — `EN | TL` toggle on every
  menu; all UI, items, relics, gear, chapters, lore, banners, voiceline subtitles
  and share text are localized and persisted.
- **Fullscreen** and a **160px mobile touch joystick** (appears on touch devices
  during play) with responsive HUD/overlays.
- **5 playable heroes**, each with a unique signature passive, starting weapon,
  **unique in-game sprite**, signature **cast animation** (colored cast ring +
  burst + hero-specific pose/wave/star/wind effects) and voiced lines:
  | Hero | Signature passive | Starting weapon | Unlock |
  | --- | --- | --- | --- |
  | Babaylan | Alab ng Diwata (+20% pickup, +10% XP) | Sibat ng Bayan | Starter |
  | Bagani | Puso ng Mandirigma (+40 HP, +15% dmg, −12% dmg taken, −5% speed) | Kulintang ng Lahi | Ch. 1 / 450g |
  | Albularyo | Hago ng Damo (+1 HP/s, +15% XP, −5% dmg) | Kidlat ng Diwata | Ch. 2 / 700g |
  | Mandaragat | Indayog ng Alon (+12% speed, +10% cooldown rate) | Apoy ng Adarna | Ch. 3 / 1100g |
  | Paraluman | Liwanag ng Bituin (+12% dmg, +15% pickup, +15% XP) | Alibata Ring | Ch. 4 / 1500g |
- **Character Hall** (Characters card on the title):
  - **Hero levels** — 1→20 using gold (+7 max HP and +3% damage per level,
    level-up progress bar, cost display).
  - **Battle stats live preview** — Max HP, Damage, Move speed, Cooldown,
    Damage taken, Pickup radius, XP gain, Regen/s (base + level + equipped gear).
  - **Equipment system** — 3 slots (Weapon / Armor / Charm), 6 gear designs with
    printed illustrations, **rarity 1★–5★ + Legendary** (rarity-scaled stats;
    Legendary has an animated holographic border/text). Equipment can be
    equipped/removed per hero, filtered by slot, and spare gear can be **sold**
    for gold.
  - **Gear inventory** — shows who equips each piece, equip/sell actions and
    rarity colors (gray/green/blue/purple/gold/legendary).
- **Tindahan (Shop)** with three tabs:
  - **Relics** — 6 permanent relics (Anting-anting of Valor, Lola's Salakot,
    Bayong of Embers, Bakya of the Breeze, Heart of the Diwata, Candle of Hope).
  - **Heroes** — recruit Bagani, Albularyo, Mandaragat, Paraluman with gold (or
    unlock them through Story).
  - **Panday (Forge)** — spend 110 gold to forge random gear; odds
    ★34% · ★★27% · ★★★20% · ★★★★11% · ★★★★★6% · Legendary 2%, with an
    animated reveal card and rarity-specific SFX.
- **Story Mode — 4 chapters** with prologues/outros, objectives, first-clear
  rewards, unlocks and a Next Chapter flow:
  1. *The First Night* — Barangay Maligaya vs. Kapre (relic + Bagani).
  2. *Gubat ng Balete* — forest vs. Haring Tikbalang (relic + Albularyo).
  3. *Two Beasts* — **boss rush**: defeat Kapre then Haring Tikbalang in one
     night (+300g, Mandaragat, guaranteed ★★★★ gear).
  4. *The Last Night* — empowered Haring Tikbalang + storm-swollen Kapre
     (+450g, Paraluman, guaranteed ★★★★★ gear).
- **Endless Mode** — pick any unlocked map & hero; scaled looping waves, bosses
  at 1:30 then every 1:40 (alternating and growing stronger), per-map best
  times, relic/gear drop chances.
- **2 maps** — Barangay Maligaya and Gubat ng Balete (procedural themed ground,
  spirit flames, glowing mushrooms, roots).
- **5 weapons** (Sibat ng Bayan, Kidlat ng Diwata, Alibata Ring, Apoy ng Adarna,
  Kulintang ng Lahi) with 5 levels each + illustrated level-up cards and
  **7 passive blessings** with illustrated cards.
- **10 enemies** (Tiyanak, Sigbin, Manananggal, Tikbalang, Duwende, Nuno sa
  Punso, Aswang, Mangkukulam, Kapre boss, Haring Tikbalang boss), now rendered
  with soft contact shadows, gradient shading, highlights, bounce/sway, cast
  flashes and pulsing glow eyes for a grounded, 3D-like look; full bestiary
  with illustrations, lore and stats.
- **Animated game title screen** — full-bleed key art with layered motion
  (eased pointer parallax across three depths, slow camera drift, breathing
  moon halo, flickering parol lantern glows, drifting mist, a smoking Kapre
  with pulsing eyes, blinking eyes in the bushes, flowing rune ring and
  rotating charm rings around the babaylan, shooting stars, twinkling stars,
  fireflies, rising embers, logo sheen and staggered entrance).
  The menu is a row of **custom illustrated plaques** framed around the art:
  a gilded Story plate with the barrio map, parol-star watermark, chapter
  pips and sweeping shine, plus four art tiles (Gubat forest for Endless,
  Paraluman for Heroes, Mang Tandang's shop for Tindahan, an Aswang for the
  Bestiary) with per-mode accent colours, okir-inspired filigree corners,
  chamfered hotkey seals, animated hover zoom, floating sparks and a light
  sweep on the active plaque. A chamfered scroll ribbon shows the live mode
  description, and the whole menu is navigable with arrows / WASD, Enter and
  1–5. Responsive from phones to ultrawide desktops.
- **Voicelines & audio**
  - **Adaptive mystical soundtrack** (`game/music.ts`, Web Audio, no audio
    assets) — nine live-synthesized scenes with 8–16 bar arrangements:
    **menu**, **Character Hall** (kundiman-like harp & flute), **Tindahan shop**
    (bouncy marimba plucks & bamboo knocks), **story mode** (heroic march),
    **Barrio**, **Gubat** (darker forest theme), **boss** (104 BPM urgent
    flute, pulsing bass, war drums), **victory** (D-major celebration) and
    **defeat** (mournful low choir). Layers include low drone pads, formant
    "aah" choir pads, breathing wind, lead + answering bamboo flutes,
    two-register kulintang/babandil bells, kudyapi plucks, agung gongs, hand
    drums, shakers and bamboo knocks.
  - **Live intensity tiers** — the soundtrack reacts to the fight: boss on the
    field adds war-drum heartbeat + off-beat shakers + a tension shimmer;
    boss below 50% HP (enraged) adds driving octave bass, double-time drums,
    16th shakers and eerie bells; dropping below 30% HP triggers the danger
    layer too. Music ducks on pause and level-up overlays, crossfades on scene
    changes and respects the mute toggle.
  - **58 ElevenLabs `eleven_v3` voiceline MP3s** (29 English + 29 Tagalog),
    cast per character from the 21 premium premade voices:
    - Babaylan → **Sarah** · Bagani → **Harry (Fierce Warrior)** · Albularyo →
      **Alice** · Mandaragat → **Liam (Energetic)** · Paraluman → **Lily
      (Velvety Actress)** · Kapre → **Brian (Deep, Resonant)** · Haring
      Tikbalang → **Adam (Dominant, Firm)**.
    - `eleven_v3` performs both English and Tagalog natively and uses **audio
      tags** as acting direction (`[excited]` on level-ups/victories, `[sighs]`
      on defeats) plus natural laughs/shouts in the scripts.
    - Boss lines get a light cinematic monster master (pitch drop, echo/reverb,
      bass EQ, low-pass) on top of the raw ElevenLabs performance.
    - Automatic fallback chain if no `ELEVENLABS_API_KEY` is configured:
      Kokoro-82M for English + Microsoft `fil-PH` neural voices for Tagalog.
  - **Creature vocals** synthesized per enemy type (tiyanak giggle, sigbin
    growl, manananggal shriek, tikbalang neigh, kapre laugh, duwende chirps,
    nuno rumble, aswang snarl, mangkukulam cackle, haring storm-neigh) fired on
    spawn, wind-ups, casts and charges, plus **enemy death cries** per type.
  - **46 procedural SFX** through a master dynamics compressor:
    - **Weapon-specific**: sibat javelin whoosh, fire burst with crackle,
      baybayin shimmer, thunder+rumble lightning, gong shockwave.
    - **Hero signature casts**: Babaylan chant sparkle, Bagani war-drum thump,
      Albularyo rattle, Mandaragat wave + conch, Paraluman ethereal glide.
    - **Enemy telegraphs**: hex bolt, blood dart, smoke burst, stampede
      charge, dash whoosh, summon pop, rolling boss thunderclap, armoured
      clank hits for Nuno/Kapre/Haring Tikbalang.
    - **Combat feel**: war horn (budyong) on wave events, rising pentatonic
      gem-pickup combo ladder, low-health heartbeat, footstep foley, revive
      fanfare, forge/equip/star/recruit/legendary/deny.
    - **UI**: soft button taps on every click, open/back screen whooshes, tab
      ticks, pause/resume cues.
  - **Ambience** — layered night bed per map: Barrio gets wind, rustling
    leaves, low pad, crickets, distant askal barks, night birds, wind chimes
    and fire embers; Gubat gets canopy wind with LFO, insects, far-off owl,
    dripping water, frog croaks, gusts and distant thunder (pauses with game).
- **Player name & device-local saves** — the title screen has a *Babaylan
  name* nameplate under the logo (EN/TL labels, placeholder, 20-character
  limit, whitespace/control-character cleanup). The name is written to the
  local profile immediately (short autosave debounce, Enter/blur commit,
  Escape cancels) and shown on the result screen. A "Saved on this device
  only" note under the field (which warns if `localStorage` is unavailable)
  makes it clear that the name, gold, relics, heroes, gear, chapters, best
  times and settings live only in this browser's `localStorage` — there is no
  account, server or network sync, and reloading or reopening the browser
  restores everything.
- **Progression data** — profile v3 stored in `localStorage` (gold, relics,
  unlocked heroes, completed chapters, best times, hero levels, gear inventory,
  equipped gear, language, mute, player name) with automatic migration from
  older saves and cross-tab sync via the `storage` event.

## Controls

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move | `WASD` / Arrow keys | On-screen joystick (bottom-left) |
| Attack | Automatic | Automatic |
| Pick blessing | Click card or `1` `2` `3` | Tap card |
| Pause / resume | `P` or `Esc` | Pause button (top-right) |
| Mute | `M` | Speaker buttons |
| Fullscreen | Fullscreen buttons | Title/menu buttons, HUD (sm+) |
| Language | `EN | TL` buttons on menus | same |
| Retry on result | `Enter` | Tap Try Again |

## Art & audio pipelines

All assets are generated locally (no external services):

```bash
node scripts/gen-art-cards.mjs      # 5 weapons, 7 blessings, 3 heroes, 6 relics
node scripts/gen-art-enemies.mjs    # 10 bestiary illustrations
node scripts/gen-art-scenes.mjs     # title key art, 2 maps, shop header
node scripts/gen-art-expansion.mjs  # 2 new heroes, 6 equipment illustrations
pip install edge-tts imageio-ffmpeg kokoro-onnx soundfile
python scripts/gen_voice.py         # 29 EN + 29 TL voiceline MP3s
```

- **ElevenLabs (primary):** put `ELEVENLABS_API_KEY=...` in `.env.local`
  (git-ignored) or the environment. The script detects it and renders all 58
  clips with `eleven_v3`, per-character voices and audio-tag direction.
- **Fallback (no key):** English is rendered with Kokoro-82M
  (`scripts/_models/kokoro-v1.0.onnx` + `voices-v1.0.bin`, ~340 MB,
  auto-downloaded and git-ignored) and Tagalog with `fil-PH` neural voices via
  edge-tts.

- `public/art/` — 43 SVG illustrations (weapons, blessings, heroes, enemies,
  maps, items, gear, shop, title key art).
- `public/audio/vo/en/` & `public/audio/vo/tl/` — 29 hero/boss voiceline MP3s
  each (start, levelup, boss, victory, defeat per hero + kapre/haring
  intro/death), voiced with neural TTS and mastered per character.
- In-game sprites, projectiles, particles, map ground art and UI icons are drawn
  procedurally with canvas/SVG code.

## Project structure

```
app/                  layout, page, globals.css (Tailwind v4 theme + animations), icon.svg
components/
  AnitoGame.tsx       root state, engine mount, HUD, joystick, voice subtitles,
                      level-up/pause/results overlays, screen routing
  Menus.tsx           Title, Story, Endless, Character Hall, Shop (3 tabs), Codex
  icons.tsx           inline SVG UI + upgrade icons
game/
  audio.ts            procedural SFX, creature vocals, ambience, neural voice clips
  music.ts            adaptive Web Audio soundtrack (9 scenes, live crossfades,
                      3 intensity tiers)
  content.ts          weapons, blessings, enemies, heroes (+voice), relics, gear,
                      maps, 4 story chapters, localisation helpers, gear math
  engine.ts           canvas engine: runs, waves, endless bosses, hero bonuses/casts,
                      boss-rush counters, waves of enemies, procedural hero/enemy art,
                      voiceline/ambience triggers
  i18n.ts             EN/TL UI dictionary + share strings
  profile.ts          profile v3 store: gold, unlocks, hero levels, gear, rewards
  types.ts            shared types
public/art/*.svg      43 illustrations
public/audio/vo/{en,tl}/  29 neural voiceline MP3s per language
scripts/              local art + voice generators
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | Type-check |

## Ideas for v3+

- More gear sets with set bonuses, gear enhancement levels, hero skill trees.
- Daily seeded Endless challenge + leaderboards; cloud saves/accounts.
- More maps/chapters (Banawe terraces, sea voyage with Bakunawa), more bosses.
- Extra battle barks + adaptive music layers, more gear/rune systems.
- PWA/offline install, gamepad support, haptic feedback.
