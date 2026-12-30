# ANITO: Gabi ng Aswang

A Filipino folklore **survival roguelite** that runs in the browser.
You are a babaylan holding the line on the longest night of the year. Choose one
of 24 heroes, upgrade them, equip a four-slot relic loadout, forge star-rated
gear, gather *alipato* (ember XP), choose blessings, and survive more than a
hundred folklore tales — or the endless night.

Built with **Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS v4**.
The game loop runs on a single `<canvas>` (no game engine). In-game sprites,
effects, SFX, creature vocals, ambience and the adaptive soundtrack are
procedural; menus, cards and the bestiary use **292 original SVG illustrations**
in `public/art/`; legacy voiced lines are neural-TTS MP3s in `public/audio/vo/`.

## Play locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. (If port 3000 is busy: `npx next dev -p 3001`.)

## Content at a glance

| Library | Count |
| --- | --- |
| Folklore stories (**Alamat**) | **108** playable tales across 6 acts, 17 regions, 5 difficulty tiers |
| Main story chapters | 4 (prologue prophecy arc) |
| Playable heroes | **24** (5 legacy + 19 new, each with passive, active skill, ultimate and battle barks) |
| Enemies & spirits (Bestiary) | **146** distinct creatures across all 7 classes (common, elite, ambush, ranged, flying, boss, legendary) |
| Bosses | **32** (including Kapre, Haring Tikbalang, Bakunawa, Minokawa, Kurita, Naga, White Lady…) |
| Relics & items | **64** (18 talismans, 14 weapon relics, 18 charms, 14 herbs) + **9 equippable set bonuses** |
| Regions on the interactive map | **17** (PSGC-based geographic boundaries) |
| Weapons | **10** (Sibat, Kidlat, Alibata, Apoy, Kulintang, Kampilan, Pana, Kris, Batingaw, Yelo) |
| Passives | **10** (added Eye of the Hunter crit, Siphon lifesteal, Wide Reach area) |
| Achievements | **44** with automatic gold rewards and progress tracking |
| Map themes | **6** (Barangay, Forest, Sea, Mountain, Marsh, City) |
| Art | 292 SVG illustrations (legacy + generated for new heroes/items/enemies/weapons/passives/maps + 24 widescreen hero title backgrounds) |

## Features

### Story Mode — Prologue + Alamat (one combined screen)
- **112 playable tales in one place**: the 4-chapter prologue (*Kabanata*) and the
  108 **Alamat** folklore tales are now combined inside the single Story Mode
  screen — there is no separate Alamat menu plaque.
- **108 unique Alamat tales** written from published Philippine folklore collections:
  each has a title, act, region, cultural community, difficulty, setting, intro,
  narrative, supernatural threat, featured characters, objectives, encounters,
  boss, rewards, ending and folklore references.
- **Acts**: *Toward the First Dawn*, *Sea and Spirit*, *Heart of the Forest*,
  *Fire and Tide*, *The Midnight Hour*, *The Breaking Dawn* — plus a
  **Prologue** filter for the original four chapters.
- Every tale is **playable**: the engine builds a wave timeline from its
  encounters and spawns its boss at the end. First clears grant gold, gear,
  12 milestone relics and 8 story-unlocked heroes.
- **Full-screen master–detail Story Mode screen**: search, act / Prologue /
  region / difficulty filters, fixed 12-per-page pagination, a bounded list pane
  and a single inline detail pane (narrative, objectives, encounters, boss,
  rewards, references), plus the persisted **active hero** chip and "View on
  Mapa" — no hero picker before each game.

### Interactive Philippine map — Mapa
- Geographically accurate archipelago built from **PSA/PSGC regional boundary
  data** (`scripts/ph-geo/` → `game/data/ph-map.ts`, 17 regions, 1000×1700
  viewBox) — not generic silhouettes.
- **Pan & zoom** with mouse drag, wheel, pinch, and on-screen controls; clickable
  regions with hand-placed non-overlapping labels.
- Regional folklore, cultural groups, legendary landmarks (with map pins),
  creatures (with discovered/undiscovered states), tales and sources.
- **Exploration progress**: completing a tale reveals its region (folklore,
  landmarks, creature list) and pays a +25 gold discovery reward; progress is
  persisted in the profile.

### 24 playable heroes
- Each hero has a **passive**, an **active skill** (`E` / touch button), an
  **ultimate** (`Q` / touch button), strengths/weaknesses, background, region,
  archetype, starting weapon, stats, art, unlock path and level progression.
- 8 active kinds (`nova`, `dash`, `heal`, `volley`, `chain`, `summon`, `slow`,
  `shield`) and 6 ultimates (`storm`, `cataclysm`, `avatar`, `soulPack`,
  `blackhole`, `sunburst`) — every kind is implemented in the engine.
- Legacy heroes: Babaylan, Bagani, Albularyo, Mandaragat, Paraluman.
- New heroes: Bantay, Mangangaso, Mangingisda, Mandirigma, Magsasaka, Panday,
  Katalonan, Tagaawit, Kikilat, Manunulat, Mambubuno, Manghihilot, Tagapalayas,
  Manlalayag, Panglima, Bantugan, Tuwaang, Manlalala, Tanod.
- Character Hall: hero list with live portrait, level up (gold, Lv 1–20),
  active/ultimate cards, strengths & weaknesses, region/archetype/background,
  live battle stats (health, damage, speed, cooldown, resist, pickup, XP,
  regen), 3 equipment slots + gear inventory (equip/sell), and forge.

### 146 enemies & 32 bosses
- Researched from published folklore (Ramos 1971; Eugenio 2002; Demetrio 1991;
  Jocano 1969; Cole 1913/1916; Benedict 1913; Fansler 1922; Alcina 1668;
  Plasencia 1589; the *Darangen*, *Ibalong*, *Hinilawod*, *Indarapatra and
  Sulayman*, and more) with regional origins, cultural communities, alt names,
  lore, attacks, abilities, AI notes, spawn conditions, loot notes and sources.
- **12 AI archetypes** shared across the bestiary: chaser, swarmer, dasher,
  charger, shooter, caster, summoner, tank, ambusher (burrow + erupt), flier,
  orbiter and multi-pattern bosses (radial volleys, summons, telegraphed
  charges, enrage below 50%).
- **Procedural rendering from a visual recipe** (body archetype, palette, size,
  eyes, horns, wings, tail, halo, flames, aura, fangs, cloak, crown, bones,
  shell, mask, orb, smoke) — every creature looks distinct in-game and on its
  generated codex card.
- Bestiary filters by class / region / seen state and search; **inline detail
  pane (no modal)** with stats, lore, attacks, abilities, behaviour, spawn,
  loot and sources. Unseen creatures show a locked entry. Achievements tab uses
  a bounded scrollable grid with automatic rewards.

### 64 relics/items, sets, upgrades & loadout
- Four loadout slots: **Talisman · Weapon Relic · Charm · Herb** (one equipped
  item per slot, level-up overlay still rewards weapons *and* passives).
- Rarity 1–5, stat bonuses (damage, HP, speed, cooldown, resist, pickup, XP,
  regen, crit chance/damage, lifesteal, thorns, skill recharge, ultimate charge,
  gold, area), **triggered actives** (revive, nova when hurt, heal on kill,
  starting shield, slowing aura, ultimate recharge, gold rush).
- **Item levels 1–5** upgraded with gold (+20% effect per level).
- **9 set bonuses**, all equippable within the four slots (verified by tests).
- Shop (**Tindahan**): full-height **master–detail** layout — Items tab (loadout
  strip, slot/owned filters, search, bounded gallery of unique-art relics,
  inline detail pane with equip/unequip, buy, upgrade and set tracking),
  Heroes tab (recruit 11 shop heroes, inline detail), Panday tab (forge
  ★–★5/Legendary gear + **Weapon Mastery** Lv 1–10, +6% weapon damage per
  level). No modal popups and no "load more" infinite scroll.
- Every one of the 58 expanded relics has its own hand-built SVG glyph, palette
  and backdrop (`scripts/gen-art-items-expanded.mjs`); every one of the 19
  expanded heroes has its own scene (`scripts/gen-art-characters-expanded.mjs`).
- Legacy v3 relics migrate automatically into the new loadout.

### Combat systems
- Real-time auto-attack with 10 weapons: piercing sibat, chain lightning,
  orbiting alibata glyphs, burning aura, gong shockwave, **kampilan** front
  cleave arc, **pana** arrow fan, returning **kris** boomerang blades, **batingaw**
  stunning bell toll and **yelo** slowing frost nova.
- **Critical hits** (base 5%, gold popups, crit SFX), **lifesteal**, **thorns**.
- **Status effects**: burn (damage over time), slow, stun — from weapons,
  fields and skill items.
- **Dodge roll** (`Space` / touch button) with i-frames and a stamina bar.
- **Active skill** (`E`), **ultimate** (`Q`, builds charge; shield/heal/fields/
  summoned spirit allies/storm lightning/black hole/sunburst), **shields**.
- Enemy projectiles of 9 elemental kinds (blood, smoke, curse, thunder, venom,
  ice, water, fire, shadow); gold coins drop from loot; day/night-scaled waves.
- Damage numbers, hit flashes, screen shake, knockback, enemy health scaling,
  item nova bursts, cleave arcs, ground fields, spirit allies, low-health
  heartbeat, boss intro/death lines for every boss (voiced for the 2 legacy
  bosses, subtitles + synthesized cries for the rest).

### Progression, economy, exploration & achievements
- XP levels with 3-card blessing choices (weapons + passives; max 5 weapons).
- Profile v4 (same `localStorage` key, auto-migration from v3):
  gold, owned items, loadout, item levels, hero levels, weapon mastery, gear,
  completed chapters & tales, best times, discovered regions, seen enemies,
  claimed achievements, lifetime stats, and the persisted **active hero**
  (`activeCharacter`, defaults to Babaylan, validated against unlocked heroes).
- **44 achievements** across combat/story/exploration/collection/mastery —
  auto-completed with gold rewards and progress bars in Bestiary → Achievements.
- **Endless Mode** on all 6 map themes with rotating regional boss sets, best
  times, relic/gear drops.
- **Audio**: adaptive 9-scene Web Audio soundtrack with live intensity tiers;
  procedural SFX (46 legacy + 10 new: slash, frost, bell, dodge, active,
  ultimate, shield, heal, arrow, boomerang); theme-aware ambience (surf, marsh
  frogs, highland wind, city hum) and creature vocal fallbacks for all 146
  enemies; mute controls respected; autoplay unlock on first gesture.
- **Bilingual EN / TL** UI dictionary (all new screens translated).

### Full-screen landscape & mobile controls
- **Landscape-first full-screen menus**: every menu (Title, Story, Mapa,
  Endless, Tindahan, Characters, Bestiary) fills the viewport exactly — the
  page itself never scrolls; lists, filters and detail panes scroll inside their
  own bounded panes. No infinite scroll and no modal popups.
- **Active hero IS the landing backdrop**: the title screen renders a
  full-bleed 1600×900 hero background (`public/art/characters/bg-<id>.svg`,
  generated by `scripts/gen-art-hero-bg.mjs` from each hero's own card art and
  palette) with a crossfade when cycling. The old thumbnail pill was replaced
  by an integrated hero nameplate (name, level, archetype, region, prev/next
  arrows, click to open Character Hall); the choice persists in the profile and
  is used by Story, Map and Endless. Ambient stars, fireflies, embers, aura
  glow and readability gradients sit on top.
- **Rotate overlay**: phones held upright (portrait, ≤ 900px) see a
  rotate-to-landscape prompt instead of a cramped portrait UI. Landscape phone
  layouts (844×390 and 667×375 verified) use a compact two-column title layout
  and short-height spacing for every menu.
- **Large screens scale up**: menus, HUD, overlays and the title dock enlarge
  automatically on big displays (`--ui-scale` 1.1 → 1.65 from 1280×680 up to
  2800×1300); the title dock widens and plaques/labels grow at 1500×860+,
  1850×960+ and 2200×1150+. Verified at 1280×720, 1600×900, 1920×1080 and
  2560×1440 — nothing looks tiny and nothing overflows.
- **In-game overlays fit; CTA is always visible**: the level-up overlay shows
  all three cards side by side (no page scroll), the pause panel fits fully,
  and game-over/victory pins its action bar at the bottom while only the
  reward details scroll inside their own pane — players never scroll to reach
  Play Again / Next Chapter / Retry.
- **True multi-touch combat**: the joystick tracks its pointer on `window`
  (no pointer capture) and Dodge, Active skill and Ultimate listen to native
  non-passive `touchstart` events as well as `pointerdown`, so holding and
  dragging the joystick with one thumb while tapping dodge/skills/ultimate with
  the other works simultaneously in mobile Safari and Chrome. (`?touch=1`
  forces the touch joystick on desktop for QA.)
- **Victory crash fixed**: clearing a boss inside the projectile update loop
  could empty the shot list mid-iteration and freeze the game before the
  result screen; shot/enemy-projectile loops now tolerate mid-frame clears.
- Responsive layouts tested from 667×375 landscape phones to 1920×1080
  desktop; no horizontal overflow; safe-area-aware viewport; touch joystick
  (bottom-left); large circular **Dodge / Active / Ultimate** buttons (bottom-
  right) with cooldown and charge rings; all HUD buttons are also clickable on
  desktop with keyboard hints.

| Action | Keyboard | Touch |
| --- | --- | --- |
| Move | `WASD` / Arrow keys | On-screen joystick |
| Attack | Automatic | Automatic |
| Active skill | `E` | ACTIVE button |
| Ultimate | `Q` (when charged) | ULTIMATE button |
| Dodge | `Space` | DODGE button |
| Pick blessing | Click card or `1` `2` `3` | Tap card |
| Pause / resume | `P` or `Esc` | Pause button |
| Mute | `M` | Speaker buttons |
| Fullscreen | Fullscreen buttons | Title/menu buttons, HUD |
| Language | `EN | TL` buttons | same |
| Menu quick nav | Arrows/WASD + `Enter` or `1–6` | Tap plaques |
| Retry on result | `Enter` | Tap Try Again |

## Project structure

```
app/                     layout, page, globals.css (Tailwind v4 theme + animations), icon.svg
components/
  AnitoGame.tsx          root state, engine mount, HUD, skill buttons, touch joystick,
                         voice subtitles, level-up/pause/results overlays, routing
  Menus.tsx              Title, Endless, Shop (Items/Heroes/Panday+Mastery),
                         Character Hall, Codex (Bestiary + Achievements)
  StoryLibrary.tsx       Story Mode — combined 4 prologue chapters + 108 Alamat tales
                         with filters, pagination & shared detail panel
  WorldMap.tsx           Interactive PH map — pan/zoom/pinch, regions, folklore, tales
  icons.tsx              inline SVG UI + upgrade icons
game/
  content.ts             runtime content library merging legacy + data modules,
                         story→chapter compiler, maps, weapons, passives, helpers
  engine.ts              canvas engine: archetype AI, procedural enemy/hero sprites,
                         weapons, statuses, crits, dodge, active/ultimate skills, fields,
                         boss patterns, themes, gold drops, kill tracking
  profile.ts             profile v4 store: migration, loadout, item/weapon upgrades, sets,
                         exploration, achievements, recordRun rewards
  audio.ts, music.ts     procedural SFX/vocals/ambience + adaptive soundtrack
  i18n.ts                EN/TL UI dictionary
  types.ts               shared types (L, loc, bonuses, HUD, run results…)
  data/
    types.ts             content schemas
    ph-map.ts            generated 17-region SVG paths (PSGC lowres)
    regions.ts           17 regions: cultural groups, folklore, landmarks, sources
    enemies.ts           136 new folklore creatures (146 total with legacy 10)
    characters.ts        19 new heroes (24 total)
    items.ts             58 new relics + 9 sets (64 items total)
    stories-part1.ts     54 stories (s001–s054, acts I–III)
    stories-part2.ts     54 stories (s055–s108, acts IV–VI)
    achievements.ts      44 achievements
public/art/
  *.svg                  legacy cards + new passive/weapon/map/characters/items/enemies art
  characters/, items/, enemies/, weapons/, maps/
public/audio/vo/{en,tl}/ neural-TTS voicelines (legacy heroes & 2 bosses)
scripts/                 art generators, map builder, voice generator, tests
  art-common.mjs         shared SVG card helpers
  gen-art-enemies-expanded.mjs     → public/art/enemies/*.svg
  gen-art-characters-expanded.mjs  → public/art/characters/*.svg
  gen-art-items-expanded.mjs       → public/art/items/*.svg
  gen-art-extra.mjs                → weapons, passives, maps
  build-ph-map.mjs       → game/data/ph-map.ts (from scripts/ph-geo/)
  run-tests.mjs          automated content + profile tests (npm test)
```

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | Type-check |
| `npm test` | Compiles pure TS modules and runs 500+ assertions (content integrity, profile migration, shop/loadout/upgrades/sets, 108-tale campaign simulation, unlock chains, endless stats) |

### Regenerating art / map data

```bash
node --no-warnings --experimental-strip-types scripts/gen-art-enemies-expanded.mjs
node --no-warnings --experimental-strip-types scripts/gen-art-characters-expanded.mjs
node --no-warnings --experimental-strip-types scripts/gen-art-items-expanded.mjs
node scripts/gen-art-extra.mjs
node scripts/build-ph-map.mjs        # needs scripts/ph-geo/*.json (PSGC lowres data)
```

Legacy generators (`gen-art-cards.mjs`, `gen-art-enemies.mjs`, `gen-art-scenes.mjs`,
`gen-art-expansion.mjs`, `gen_voice.py`) remain for the original 43 illustrations
and 58 voicelines.

## Sources & cultural notes

Folklore content is compiled from published collections including: Ramos (1971)
*Creatures of Philippine Lower Mythology*; Eugenio (2002) *Philippine Folk
Literature: The Legends*; Demetrio (1991) *Encyclopedia of Philippine Folk
Beliefs and Customs*; Jocano (1969) *Outline of Philippine Mythology*; Cole
(1913) *The Wild Tribes of Davao District*; Cole (1916) *Philippine Folk Tales*;
Benedict (1913) *Bagobo Myths*; Fansler (1922) *Filipino Popular Tales*; Alcina
(1668), Chirino (1604), Plasencia (1589); Scott (1994) *Barangay*; the *Darangen*,
*Ibalong*, *Hinilawod*, and *Indarapatra and Sulayman* epics; and NCCA regional
profiles. Guardian spirits (Maria Makiling, Sinukuan, Diwata, Apo Sandawa) and
sacred traditions are treated as respectful trials, not monsters; traditions are
hedged where local variants differ. Every enemy/story/region carries its
references in the data files.

## Known limitations

- Only the 5 legacy heroes and 2 legacy bosses have recorded neural voicelines;
  new heroes and bosses use subtitles + synthesized vocals.
- Long-form folklore text (stories, bestiary lore) is primarily English; names,
  titles and UI are bilingual EN/TL with automatic English fallback.
- Saves are device-local (`localStorage`); no accounts/cloud sync.
- No PWA/service-worker offline install yet.
