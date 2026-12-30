# ANITO: Gabi ng Aswang — Master Development Plan

_Last updated: 2026-12-30 (Session 1, continued across context interruptions)_

This file is the persistent source of truth for the autonomous expansion mission.
Read this first when resuming work; continue from **Next actions** and never
re-mark an unfinished item as complete.

---

## 1. Project Objectives

Transform **ANITO: Gabi ng Aswang** (Next.js 16 + React 19 + TypeScript + Tailwind v4,
single-canvas horde-survival roguelite) into a large, polished, mobile-friendly
Filipino folklore survival game:

| Target | Goal | Achieved |
| --- | --- | --- |
| Stories | ≥ 100 unique playable folklore stories | **108** (+ 4 legacy chapters) |
| Playable characters | ≥ 24 with passive, active, ultimate, art, upgrades | **24** |
| Enemies | ≥ 100 distinct, attributed, classed, AI-driven | **146** (32 bosses) |
| Items / relics | ≥ 60 with rarity, slots, stats, passives/actives, sets, upgrades, unlock | **64** + 9 sets |
| Map | Interactive accurate PH map, 17 regions, zoom/pan, markers, discovery | **Done** |
| Systems | Combat, progression, survival, exploration, economy, achievements | **Done** |
| Mobile | Responsive, touch joystick + skill buttons, safe areas | **Done & QA'd at 369px** |
| Quality | Lint, typecheck, build, tests, browser QA; honest reporting | **Done** (see §9) |

## 2. Final Baseline Comparison

| Area | Session start | Now |
| --- | --- | --- |
| Stories | 4 chapters | 4 chapters + 108 Alamat tales (6 acts) |
| Heroes | 5 | 24 (19 new, each with active + ultimate + barks) |
| Enemies | 10 | 146 (12 AI archetypes, 7 classes, procedural sprites + cards) |
| Bosses | 2 | 32 |
| Weapons | 5 | 10 |
| Passives | 7 | 10 |
| Relics/items | 6 (auto-stacking) | 64 + 9 sets + 4-slot loadout + Lv1–5 upgrades |
| Maps | 2 | 6 themes (baryo, gubat, dagat, bundok, latian, lungsod) |
| Regions | none | 17 with accurate PSGC geometry, folklore, landmarks, sources |
| Achievements | none | 44 auto-granting |
| Progression | profile v3 | profile v4 (migration, weapon mastery, exploration, bestiary, stats) |
| Art | 43 SVG | 292 SVG (new heroes, items, enemies, weapons, passives, maps + 24 widescreen hero title backgrounds) |
| SFX | 46 procedural | +10 (slash, frost, bell, dodge, active, ultimate, shield, heal, arrow, boomerang) |
| Tests | none | `npm test` 576 assertions + browser QA |

## 3. Architecture

- **Types**: `game/types.ts` — open string ids, optional-Tagalog `L` + `loc`/`Lx`,
  6 `MapId` themes, 10 weapons, 10 passives, extended `HeroBonuses` (crit, critMul,
  lifesteal, thorns, activeRate, ultRate, goldMul, areaMul), expanded `HudState`,
  `RunConfig` (itemLevels, weaponMastery) and `RunResult`/`RunRewards` (kill maps,
  bossesDefeated, topHit, goldCollected, discoveredRegions, newEnemies, newAchievements,
  achievementGold, lootGold).
- **Content data separated from logic** in `game/data/` (see structure in README):
  - `ph-map.ts` generated from PSGC lowres GeoJSON (`scripts/ph-geo/` + `scripts/build-ph-map.mjs`).
  - `regions.ts` 17 regions (cultural groups, folklore, landmarks, sources).
  - `enemies.ts` 136 new enemies + `content.ts` legacy 10 normalized into `EnemySeed`.
  - `characters.ts` 19 new heroes + legacy 5 given active/ultimate/look/barks in `content.ts`.
  - `items.ts` 58 new items + 9 sets; legacy 6 normalized; slot/set balancing patch in `content.ts`.
  - `stories-part1.ts` (s001–s054) + `stories-part2.ts` (s055–s108) → `storyToChapter()`
    compiles each into a `ChapterDef` with wave timeline, boss and rewards.
  - `achievements.ts` 44 definitions.
- **Content library (`game/content.ts`)** merges everything; exports `ALL_CHAPTERS`,
  `getChapterDef`, `STORY_SEEDS`, `STORY_CHAPTERS`, `ITEM_SETS`, helpers.
- **Engine (`game/engine.ts`)**:
  - 12 archetype AIs (`runArchetypeAI`) + legacy tuned AI for the original 10;
    generic multi-pattern boss AI (volley / summon / charge / enrage).
  - Procedural hero renderer (`drawGenericHero`) and enemy renderer
    (`drawGenericEnemy`) driven by `look` / `visual` recipes; status overlays,
    burrow mounds, boss rings, particles.
  - Combat: crits, lifesteal, thorns, burn/slow/stun, shields, dodge roll with
    stamina, active (`E`) and ultimate (`Q`) skills with 8 active + 6 ultimate
    effects, fields (burn/slow/holy/blackhole/frost), slashes, spirit allies,
    item triggers (novaOnHurt, healOnKill, slowAura, shieldStart, ultBurst, revive).
  - 10 weapons with distinct mechanics & renders; 10 passives; area scaling.
  - 6 theme backgrounds (`THEME_PALETTES` + `tileTheme` decor), theme-aware torch
    glow, music/ambience routing.
  - Kill tracking per enemy type, bossesDefeated, topHit, gold pickups/coins,
    generic boss intro/death lines + voice/sfx fallbacks.
- **Profile v4 (`game/profile.ts`)**: migration from v3, 4 loadout slots,
  auto-equip, item upgrade levels, 9 set bonuses, weapon mastery, discovered
  regions, seen enemies, lifetime stats, achievement auto-completion/rewards,
  `recordRun` for 108 stories + main chapters + exploration + endless.
- **UI**:
  - `TitleScreen` — 6 illustrated plaques (Story Mode, Mapa, Endless, Heroes,
    Tindahan, Bestiary), keyboard 1–6; Story plaque shows the next unfinished
    chapter/tale and prologue progress pips.
  - `StoryLibraryScreen` (`components/StoryLibrary.tsx`) — combined Story Mode:
    the 4 prologue chapters (Prologue filter) and the 108 Alamat tales in one
    library, search/filter/pagination and one shared detail panel. The separate
    Alamat plaque and the old 4-card StoryScreen were removed.
  - `WorldMapScreen` (`components/WorldMap.tsx`) — interactive PH map.
  - `CodexScreen` (`components/Menus.tsx`) — Bestiary (146, filters/search/detail
    modal/locked unseen) + Achievements (44 with progress).
  - `ShopScreen` — Items (loadout, filters, search, equip/unequip, buy, upgrade,
    sets), Heroes (24), Panday (forge + weapon mastery).
  - `CharacterScreen` — 24 heroes, level, kit, strengths/weaknesses, background,
    stats, gear.
  - `Hud` — stamina, shield, active/ultimate/dodge buttons with cooldown/charge
    rings (touch-friendly, also clickable on desktop with key hints), kills pill,
    boss bar with generated boss portraits.
  - Result overlay — loot gold, discoveries, new bestiary entries, achievements,
    story outro, next tale/main chapter.
  - `i18n.ts` — all new UI keys translated EN + TL.

## 4. Roadmap Status

### M0 — Foundation & planning — DONE
- [x] Inspect codebase, baseline lint/tsc
- [x] Master plan created and maintained
- [x] PH map data generated (17 regions, PSGC source)
- [x] Expanded types + schemas
- [x] Regions + achievements data
- [x] Content libraries (enemies, characters, items, stories) authored & validated
- [x] Art generated (292 SVGs, all referenced paths exist)

### M1 — Content libraries — DONE
- [x] 146 enemies, 17 regions covered (≥ 6 per region), 7 classes, 12 archetypes, sources
- [x] 24 heroes, 8 active kinds, 6 ultimate kinds, 10 starting weapons all used
- [x] 64 items, 5 rarities, 22 triggered items, 9 equippable sets, 12 story item rewards
- [x] 108 stories with references, sequential unlock chains, 8 hero unlocks, 12 item rewards
- [x] Regions with cultural groups, folklore, 3 landmarks each, sources

### M2 — Engine gameplay systems — DONE
- [x] Archetype AI for all 12 archetypes
- [x] Procedural enemy + hero rendering
- [x] New weapons (kampilan, pana, kris, batingaw, yelo) + passives (kritiko, sipsik/sipsip, lawak)
- [x] Crits, status effects, crit popups
- [x] Dodge roll + stamina, active skill, ultimate, shields
- [x] Item triggers
- [x] 6 map themes + decor
- [x] Kill tracking, any-boss support, story timelines, boss defeat flow
- [x] Boss intro/death subtitles + synthesized vocal fallbacks
- [x] Gold coin drops / in-run loot

### M3 — Profile / progression / economy — DONE
- [x] Profile v4 migration from v3 (same storage key)
- [x] Loadout slots, item levels/upgrades, sets, weapon mastery
- [x] Discovered regions, seen enemies, stats, achievements + rewards
- [x] `recordRun` for all stories/main chapters/endless/exploration
- [x] Shop overhaul (64 items, filters, loadout, upgrade, hero roster, forge, mastery)

### M4 — UI screens — DONE
- [x] Title with 6 plaques + responsive desktop command bar / mobile grid
- [x] Story Mode (combined 4 prologue chapters + 108 Alamat tales in one screen)
- [x] Interactive PH map (zoom/pan/pinch/click, labels, landmarks, progress, region panel)
- [x] Codex (Bestiary + Achievements)
- [x] Character Hall (24 heroes + kit + lore)
- [x] HUD skills/stamina/shield, touch buttons, kill counter repositioned
- [x] Result screen extras
- [x] i18n EN/TL for all new UI

### M5 — Polish, testing, QA — DONE
- [x] `npx tsc --noEmit` — clean
- [x] `npm run lint` — clean (0 errors/warnings)
- [x] `npm run build` — success (Next.js 16.5.3, static `/`)
- [x] `npm test` — 576 passed, 0 failed
- [x] Browser QA — desktop (1009×880) and mobile (369×521) viewports:
  title, Alamat library, Mapa (region click, labels, discovery), Bestiary
  filters + achievements, Character Hall, Shop (buy/equip/loadout), Endless,
  Story screen, gameplay (E/Q/Space/buttons, pause/resume, level-ups), boss
  defeat → victory → rewards → next tale, defeat → result, persistence.
- [x] Content audit script — 0 issues; asset audit — 0 missing
- [x] Docs: README rewritten, master plan updated

## 5. Discovered Bugs & Issues Fixed

| Issue | Fix |
| --- | --- |
| `parseFloat(hex, 16)` in ult flash | `parseInt(..., 16)` |
| Legacy `HERO_VOICE` duplicated after merge | single derived `HERO_VOICE` from hero seeds |
| Stories included bosses in regular encounters (part 1) | `storyToChapter` filters boss entries out of regular waves; boss only in final boss event |
| 7 of 9 item sets had duplicate slots (unwearable) | slot patch (`habing_pina`→talisman, `anting_ng_panday`→charm, `bawang_ng_lola`→charm, `kudyapi_ng_gabi`→weapon, legacy `kandila`→charm) + set piece overrides to 2–3 distinct-slot pieces; legacy items linked with `setId`; verified by tests |
| No "ambush" class in bestiary | normalized ambusher-arch elites/commons to `classification: "ambush"` |
| Achievement `enemiesSeen` goal 110 vs 146 enemies | goal set to 146 |
| New `Ambush`/class labels & UI not translated | added EN/TL keys |
| Grid/flex min-content blowouts (CharacterScreen aside 4493px wide, StoryLibrary grid 4352px, HeroPicker) | `minmax(0,…)` grid tracks, `min-w-0` on columns/articles, HeroPicker `w-full min-w-0 max-w-full` scroll container; verified 0 horizontal overflow on mobile & desktop |
| Map label clutter & tiny labels | short map labels, hand-placed label anchors, 24–31px fonts; removed duplicate landmark text; moved zoom hint below map |
| XP pacing too fast on new maps (~Lv 6 at 25s) | `xpForLevel` 12×1.235^(l-1); spawn interval 1.15→0.24s ramp; base pool weight 5 |
| Endless lock hints all referenced Chapter 1 | per-map lock hint using `mapUnlockHint` + `endless.lockedMap` key |
| Result "new chapter unlocked" labeled stories as "Chapter 2" | story labels use `#index · title` |
| Codex/Shop/Title copy outdated ("Ten creatures", "Relics work automatically") | i18n copy updated EN + TL |
| `storyEncountersLabel`/other unused imports & lint warnings | cleaned; lint 0 warnings |
| Boss killed during shot update froze the run before the result screen (`updateShots`: `this.shots[i]` undefined after victory cleared the array) | guard missing shot entries in `updateShots` / `updateEShots` loops when victory or revive clears projectiles mid-iteration |

## 6. Test Results (executed, not assumed)

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | PASS (0 errors) |
| `npm run lint` | PASS (0 errors, 0 warnings) |
| `npm run build` | PASS — Next.js 16.5.3 compiled, TypeScript OK, static `/` generated |
| `npm test` (`scripts/run-tests.mjs`) | **583 passed · 0 failed** — content integrity (counts, uniqueness, classes, regions coverage, sets equippable, 108 story validity, assets exist, map shapes), profile v3→v4 migration, active-hero persistence/validation, shop/loadout/upgrade/set/mastery/forge flows, simulated 108-tale campaign (all heroes/items/regions/achievements unlocked), unlock chain rules, ch1 first-clear/replay rewards, endless stats/achievements |
| Browser QA (in-app browser) — desktop 1009×880 | Title (7 plaques + Active Hero widget, cycling + persistence), Character Hall (roster activation, persisted), Codex (inline detail, 0 dialogs), Shop tabs, gameplay start/level-up cards, HUD |
| Browser QA — mobile 369×521 | Title, Alamat, Mapa (labels readable, region selection, progress 1/17 after victory), Endless, Story, Character Hall, Shop equip (profile updated), gameplay with touch-sized DODGE/ACTIVE/ULTIMATE buttons, pause/resume, subtitle |
| Browser QA — full-screen menu redesign (this session) | Desktop 1009×880 + title fits at 1280×720/1366×768/1920×1080; phone-landscape iframes 844×390 and 667×375: every menu (Title, Story, Mapa, Endless, Shop, Characters, Codex) has 0 page scroll and 0 horizontal overflow with bounded inner panes; portrait 390×844 shows rotate overlay; 58 item + 19 hero SVGs visually checked on a contact sheet for uniqueness |
| Browser E2E run s001 (strong test profile, mobile viewport) | 00:00→01:23, level-ups picked, active/dodge/ultimate used, boss Amomongo spawned & defeated, victory overlay with outro, +398 gold, FIRST CLEAR, Region discovered: Ilocos Region (+25 gold), 8 new bestiary entries, 11 achievements (+1830 gold), next tale unlocked; localStorage v4 persisted (s001 complete, region1 discovered, 8 seen, stats) |
| Browser E2E run s001 (fresh profile, 1009×880) | Defeat at 00:55 with new weapons (Kris, Kampilan, Yelong Bundok), result overlay + rewards (+150g, 4 new bestiary entries, 1 achievement), best time saved |
| Browser console errors during QA | 0 |

## 7. Content Creation Progress

| Library | Target | Achieved | Notes |
| --- | --- | --- | --- |
| Stories | ≥ 100 | 108 | 6 acts × 18; all 17 regions ≥ 4 tales; 21 bosses used; 8 hero unlocks; 12 item rewards |
| Heroes | ≥ 24 | 24 | 5 legacy + 19 new; story unlocks at s018/27/36/45/54/72/90/108 |
| Enemies | ≥ 100 | 146 | 10 legacy + 136 new; 32 bosses; 7 classes; 12 archetypes |
| Items | ≥ 60 | 64 | 6 legacy + 58 new; 9 sets; 22 triggered; 5 rarities |
| Regions | 17 | 17 | PSGC map shapes + folklore/landmarks/sources |
| Achievements | 30–40 | 44 | auto-complete + gold rewards |
| Art assets | - | 292 SVGs | all referenced files verified |
| Weapons/Passives | — | 10 / 10 | new cards generated |

## 8. Known Limitations / Honest Caveats

- Only 5 legacy heroes and 2 legacy bosses have recorded neural voicelines; new
  heroes/bosses use subtitles and synthesized creature/hero SFX fallbacks.
- Long-form folklore content (enemy lore, story prose, region folklore, item
  lore) is English-primary with Tagalog for most item/story titles + short intros;
  all UI chrome is fully bilingual EN/TL with automatic fallback.
- The Tagalog in 108 story `narrativeL` fields is largely English (fields present
  but optional `tl` omitted for long prose in many entries).
- Browser QA was performed via the embedded in-app browser at desktop width
  1009×880 (earlier) and mobile width 369×521 (later); native-device testing
  (real iOS/Android hardware, real multitouch pinch) was not available. Pinch
  zoom logic is implemented via two-pointer events but was not exercised on a
  true multitouch device.
- Lighthouse / automated accessibility audit tooling is not bundled in the
  embedded browser; accessibility verified manually (labels on buttons, aria
  labels, keyboard shortcuts, color contrast in theme).
- Saves are device-local only; no cloud sync/PWA service worker.
- Only 21 of 32 bosses are story finales; the other 11 (Burikay,
  Inlablabbuut, Laho, Tekbeken, Mameleu, Mantiw, Talahiang, Seven-Headed Bird of
  Gurayu, Tame, Amakay, Ta-Awi) appear in the bestiary and as Endless-mode
  bosses (added to `ENDLESS_BOSSES` for forest/sea/mountain/marsh maps) — they
  do not yet have Alamat stories of their own.

## 9. Next Actions / Opportunities (if work continues)

1. Give the 11 Endless-only folklore bosses their own Alamat finales.
2. Record voicelines for new heroes/bosses or add more battle barks.
3. Add PWA/service worker for offline play + install prompt; cloud saves.
4. Add a dedicated Relic/Item codex screen (currently item lore in Shop cards).
5. Expand Tagalog long-form prose for all 108 stories.
6. Optional: extra weapon evolutions, hero skill trees, daily seeded Endless.
7. Optional: real-device QA & automated Playwright/CI test pipeline.

## 10. Session Log

- **2026-12-29/30 — Session 1**: Full expansion delivered: inspected baseline,
  generated PH map data, wrote schemas, delegated content batches (enemies,
  characters, items, stories ×2), rewrote types/content/profile/engine, built
  Alamat + Mapa + Codex + Shop + Character Hall + HUD upgrades, generated 225 new
  SVGs, added 10 SFX/ambience variants, wrote 576-assertion test suite, fixed
  bugs found in audits/tests (sets, ambush class, min-width overflow, labels,
  pacing), rebuilt and QA'd in browser desktop+mobile including a full boss
  victory E2E, updated README + master plan.
- **2026-12-30 — Follow-up**: Combined **Alamat into Story Mode** — removed the
  separate Alamat title plaque and the old 4-card StoryScreen; `StoryLibraryScreen`
  now merges the 4 prologue chapters (Prologue filter) with the 108 Alamat tales
  (112 total, shared filters/search/detail panel). Title has 6 plaques (keys
  1–6), Story plaque shows next unfinished chapter/tale. Map "open stories" now
  routes to Story Mode. Verified with tsc, lint, tests, build and browser QA.
- **2026-12-30 — Follow-up 2 (full-screen redesign)**: menus now fill the
  landscape viewport with zero page scroll — `MenuFrame`/`TopBar` shell, inline
  master–detail panes for Story, Mapa, Endless, Tindahan, Character Hall and
  Codex (modal removed), no infinite scroll, click-to-describe everywhere.
  Persisted active hero (`activeCharacter`) on the title screen with inline
  cycling and Character Hall activation; per-game hero pickers removed from
  Story/Mapa/Endless. Landscape-phone title grid + short-height compaction +
  portrait rotate overlay. Rewrote both art generators: 58 unique item glyphs
  and 19 unique hero scenes (contact-sheet verified). Added active-hero tests
  (583 passing), rebuilt, re-ran `tsc`/lint/build and browser QA at desktop
  1009×880, 1280×720, 1366×768, 1920×1080 and landscape-phone sizes 844×390 /
  667×375 plus portrait 390×844.
- **2026-12-30 — Follow-up 3 (large-screen scale, mobile overlays, multi-touch)**:
  Added `--ui-scale` zoom scaling for menus/HUD/overlays (1.12 → 1.65 from
  1280×680 to 2800×1300) and big-screen title dock/plaque rules (verified
  1280×720, 1536×864, 1600×900, 1920×1080, 2200×1200, 2560×1440 with zero
  overflow). Reworked Level-up (all 3 cards fit side by side, no page scroll),
  Pause (compact fit) and Result (pinned CTA footer, bounded details scroll);
  verified on 667×375. Made Dodge/Active/Ultimate fire on `pointerdown` with
  `touch-action: none` for true multi-touch alongside the joystick; simulated
  simultaneous joystick + Active + Dodge with independent pointer IDs. Fixed
  engine mid-iteration projectile clear crash at boss kill (victory now reaches
  the result screen — verified with a full 2:20 victory on 667×375). Added
  `?touch=1` QA override. tsc/lint/583 tests/build pass.
- **2026-12-30 — Follow-up 4 (multi-touch on real mobile)**: Reworked
  multi-touch so it no longer depends on a second `pointerdown`/`click` while
  pointer capture is active: `TouchJoystick` now tracks its pointer via window
  `pointermove` / `pointerup` / `pointercancel` listeners (capture removed);
  Dodge / Active / Ultimate are handled by a document-level non-passive
  `touchstart` listener (plus `pointerdown` for mouse/pen/touch-less browsers)
  and trigger immediately per finger. Verified with synthetic pointer drag +
  native `TouchEvent` injections: joystick stayed at `translate(45px, 8px)`
  while Active started cooldown, Dodge spent stamina (100% → 72%) and Ultimate
  accepted input; releasing the joystick reset it to `translate(0px, 0px)`.
  tsc/lint/build pass.
- **2026-12-30 — Follow-up 5 (active hero as title background)**: The landing
  screen now uses the active hero as its full-bleed backdrop. Added
  `scripts/gen-art-hero-bg.mjs` generating 24 widescreen 1600×900 backgrounds
  (`public/art/characters/bg-<id>.svg`) that embed each hero's card scene into
  a palette-matched cinematic backdrop (rings/rays, shards, hills, particles,
  fade mask; works for legacy + new heroes). Reworked `TitleScreen`: removed the
  old village key-art layer and keyed village props, added animated hero
  background with crossfade/drift, hero-coloured aura, readability tints, and
  replaced the thumbnail pill with a new hero nameplate (name, level,
  archetype, region, prev/next arrows, click opens Character Hall). Verified
  layout fits at 568×320, 667×375, 844×390, 960×600, 1024×600, 1280×650/720,
  1366×768, 1536×864, 1600×900, 1920×1080, 2200×1200, 2560×1440 (0 overflow)
  and visually checked Bantay, Mandirigma, Magsasaka, Manunulat, Babaylan.
