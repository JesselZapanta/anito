# ANITO: Gabi ng Aswang — Master Development Plan

_Last updated: 2026-12-30 (Session 2 — Profile v5 screen, Settings, PWA/offline, Act VII)_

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
| Stories | ≥ 100 unique playable folklore stories | **119** (+ 4 legacy prologue chapters = 123) — all 32 bosses featured |
| Playable characters | ≥ 24 with passive, active, ultimate, art, upgrades | **24** |
| Enemies | ≥ 100 distinct, attributed, classed, AI-driven | **146** (32 bosses) |
| Items / relics | ≥ 60 with rarity, slots, stats, passives/actives, sets, upgrades, unlock | **64** + 9 sets |
| Map | Interactive accurate PH map, 17 regions, zoom/pan, markers, discovery | **Done** |
| Systems | Combat, progression, survival, exploration, economy, achievements | **Done** |
| Player profile | Dedicated page: stats, XP/levels, avatar/frames, showcase, milestones, safe saves | **Done (Profile v5)** |
| Settings | Audio mix, effects quality, language, install, save data, credits | **Done** |
| PWA / offline | Installable, offline asset cache, update notices, tested offline | **Done & verified with server stopped** |
| Mobile | Responsive, touch joystick + skill buttons, safe areas | **Done & QA'd at 667×375 / 844×390** |
| Quality | Lint, typecheck, build, tests, browser QA; honest reporting | **Done** (see §6) |

## 2. Final Baseline Comparison

| Area | Session start | Now |
| --- | --- | --- |
| Stories | 4 chapters | 4 chapters + 119 Alamat tales (7 acts) |
| Heroes | 5 | 24 (19 new, each with active + ultimate + barks) |
| Enemies | 10 | 146 (12 AI archetypes, 7 classes, procedural sprites + cards) |
| Bosses | 2 | 32 |
| Weapons | 5 | 10 |
| Passives | 7 | 10 |
| Relics/items | 6 (auto-stacking) | 64 + 9 sets + 4-slot loadout + Lv1–5 upgrades |
| Maps | 2 | 6 themes (baryo, gubat, dagat, bundok, latian, lungsod) |
| Regions | none | 17 with accurate PSGC geometry, folklore, landmarks, sources |
| Achievements | none | 44 auto-granting |
| Progression | profile v3 | profile v5 (v3/v4 migration, weapon mastery, exploration, bestiary, stats, playtime, account XP/levels, frames, showcase, settings) |
| Dedicated Profile / Settings screens | none | Profile (4 tabs) + Settings (4 tabs incl. Credits) |
| PWA / offline | none | manifest + service worker + 5 PNG icons; 356-file precache (~7.64 MB); offline play verified |
| Audio mix | mute only | independent music & SFX/voice volumes + effects quality (High/Low) |
| Art | 43 SVG | 292 SVG (new heroes, items, enemies, weapons, passives, maps + 24 widescreen hero title backgrounds) + PWA icons |
| SFX | 46 procedural | +10 (slash, frost, bell, dodge, active, ultimate, shield, heal, arrow, boomerang) |
| Tests | none | `npm test` 692 assertions + browser QA |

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
  - `stories-part1.ts` (s001–s054) + `stories-part2.ts` (s055–s108) +
    `stories-part3.ts` (s109–s119, Act VII — The Unwritten Names) → `storyToChapter()`
    compiles each into a `ChapterDef` with wave timeline, boss and rewards.
  - `achievements.ts` 44 definitions.
  - `profile.ts` — 7 profile frames (level-gated) + 16 milestone definitions.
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
- **Profile v5 (`game/profile.ts`)**: migration from v3/v4, 4 loadout slots,
  auto-equip, item upgrade levels, 9 set bonuses, weapon mastery, discovered
  regions, seen enemies, lifetime stats (incl. totalPlaytime), per-hero run
  counts, achievement auto-completion/rewards, `recordRun` for 119 stories +
  main chapters + exploration + endless. Session 2 additions: avatar portrait,
  profile frame, 3-achievement showcase, music/SFX volumes, effects quality,
  derived account XP/levels (`accountLevelInfo`), milestones, rolling backup +
  recovery (`anito-profile-v2-backup`), export/import/reset, stronger
  sanitisation.
- **PWA (`game/pwa.ts`, `public/sw.js`, `public/manifest.webmanifest`,
  `scripts/gen-pwa-assets.mjs`)**: SW registration with load-timing guard,
  install prompt capture, update-ready banner + SKIP_WAITING reload, offline
  cache status; pure-Node PNG icon generator; precache manifest of 356 assets.
- **Audio mix / quality**: `Sfx.setMusicVolume`/`setSfxVolume`, `Music.
  setUserVolume`, `AnitoEngine.setMusicVolume/setSfxVolume/setQuality`; low
  quality thins particles (cap 240), reduces shake to 35% and disables CSS
  ambience via `html[data-quality]`.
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
  - `Profile.tsx` — Player Profile screen (Overview / Customize / Showcase /
    Milestones), reachable from the title Profile chip.
  - `Settings.tsx` — Settings screen (Audio / Display / App & Data / Credits),
    reachable from the title Settings button.
  - `i18n.ts` — all new UI keys translated EN + TL (incl. profile/settings/credits).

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

### M6 — Act VII stories (Session 2) — DONE
- [x] 11 new tales s109–s119 (one for each formerly Endless-only boss) in `stories-part3.ts`
- [x] Act VII registered (`ACT_ORDER`, `ACT_TITLES`), 119-tale chain after s108, s119 finale rewards (1300 gold + ★6 gear)
- [x] Tests updated for 119 tales + every boss has a story + Act VII chain rules

### M7 — Profile page, Settings, PWA/offline (Session 2) — DONE
- [x] Profile v5 data layer: XP/levels, rank, playtime, characterRuns, favorite hero, frames, showcase, volumes, quality, backup, export/import/reset, sanitisation
- [x] Profile Screen (4 tabs) + title Profile chip
- [x] Settings Screen (4 tabs) + title Settings button + dedicated Credits section
- [x] Audio mix (music/SFX volumes) + effects quality wired to engine/music/SFX/CSS
- [x] PWA: manifest, icons, service worker, precache manifest, install prompt, update banner/reload, offline cache status, production registration + load-race fix
- [x] Tests: 692 assertions passing (added profile progression/customization/recovery/settings/PWA sections)
- [x] Browser QA: Profile/Settings screens (desktop + 667×375 / 844×390 iframe viewports), export/import/reset UI, Low-quality toggle, service worker update flow, offline reload + offline Story Mode + offline run start with server stopped
- [x] Docs: README + master plan updated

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
| **Session 2:** service worker never registered because `initPwa()` listened for `window.load` after hydration had already passed the load event (observed: no registration/caches in browser QA) | register immediately when `document.readyState === "complete"`, otherwise on `load`; verified SW active, controlling, 357 asset-cache entries |
| **Session 2:** Profile at-a-glance card rendered literal `ACTIVE HERO: {NAME}: BABAYLAN` | pass `{ name }` to `t("profile.activeHero", …)` in the Profile screen card |
| **Session 2:** narrow phone widths truncated long stat labels ("ENEMIES DEFEAT…") | stat tile labels use tighter tracking/size below `lg` |
| **Session 2:** `npm run start -- -p 3105` forwarded args incorrectly on Windows PowerShell (`next start 3105`) | QA used `npx next start -p 3105` instead; no app change needed |

## 6. Test Results (executed, not assumed)

| Check | Result |
| --- | --- |
| `npx tsc --noEmit` | PASS (0 errors) — Session 2 final |
| `npm run lint` | PASS (0 errors, 0 warnings) — Session 2 final |
| `npm run build` | PASS — `gen-pwa-assets` (5 icons, precache 356 files/7.64 MB) then Next.js 16.5.3 compiled, TypeScript OK, static `/` generated |
| `npm test` (`scripts/run-tests.mjs`) | **692 passed · 0 failed** — everything from Session 1 (content integrity, v3→v5 migration, shops/loadout/sets, 119-tale campaign simulation, unlock chains, endless) plus: every boss has an Alamat story, Act VII registered with 11 unique chained bosses, full-campaign level ≥15 / all frames / milestones, profile XP & level curve, playtime & characterRuns, favorite hero, avatar/frame unlock rules & persistence, showcase pin/unpin/cap/persist, export/import validation (malformed, array, unrelated JSON rejected; valid restores), corrupted/missing primary recovery from backup, bad-data sanitisation, reset removes primary+backup, audio volume clamp/round/persist, quality toggle, manifest/icon/SW/precache/layout checks |
| Browser QA (in-app browser) — desktop 1009×880 | Title (7 plaques + Active Hero widget, cycling + persistence), Character Hall (roster activation, persisted), Codex (inline detail, 0 dialogs), Shop tabs, gameplay start/level-up cards, HUD |
| Browser QA — mobile 369×521 | Title, Alamat, Mapa (labels readable, region selection, progress 1/17 after victory), Endless, Story, Character Hall, Shop equip (profile updated), gameplay with touch-sized DODGE/ACTIVE/ULTIMATE buttons, pause/resume, subtitle |
| Browser QA — full-screen menu redesign (this session) | Desktop 1009×880 + title fits at 1280×720/1366×768/1920×1080; phone-landscape iframes 844×390 and 667×375: every menu (Title, Story, Mapa, Endless, Shop, Characters, Codex) has 0 page scroll and 0 horizontal overflow with bounded inner panes; portrait 390×844 shows rotate overlay; 58 item + 19 hero SVGs visually checked on a contact sheet for uniqueness |
| Browser E2E run s001 (strong test profile, mobile viewport) | 00:00→01:23, level-ups picked, active/dodge/ultimate used, boss Amomongo spawned & defeated, victory overlay with outro, +398 gold, FIRST CLEAR, Region discovered: Ilocos Region (+25 gold), 8 new bestiary entries, 11 achievements (+1830 gold), next tale unlocked; localStorage v4 persisted (s001 complete, region1 discovered, 8 seen, stats) |
| Browser E2E run s001 (fresh profile, 1009×880) | Defeat at 00:55 with new weapons (Kris, Kampilan, Yelong Bundok), result overlay + rewards (+150g, 4 new bestiary entries, 1 achievement), best time saved |
| Browser console errors during QA | 0 (Session 1) |
| **Session 2 — Profile screen** (1009×880) | Opened from title Profile chip (fresh profile then a seeded level-7 profile "Bayani"): Overview shows account level 7, 2,949 XP, rank Creature Hunter, XP bar 73%, 16 stats, 3 pinned achievements, frame Gubat Vine; Customize shows 4 unlocked hero portraits (selectable) and 7 frames (3 unlocked/equipped, 4 locked with level requirements); Showcase lists pinned cards + picker; 0 page overflow |
| **Session 2 — Settings screen** (1009×880) | Audio: music/SFX sliders (60%/75%) render and persist; Display: Low quality toggle writes `quality:"low"` + `html[data-quality="low"]` and back to High; App & Data: "Offline cache ready", "Install app" button present (beforeinstallprompt captured), Export save downloaded `anito-save-2026-12-30.json` (1,718 B, valid v5 JSON), Reset required two clicks, removed primary+backup and showed "Progress reset.", Import of the exported file restored "Bayani"/frame/showcase (gold auto-adjusted for achievement rewards), invalid JSON file rejected with "That file is not a valid ANITO save."; Credits tab shows all 8 credit/source paragraphs |
| **Session 2 — mobile iframe QA** (667×375 and 844×390) | Title fits with profile chip + settings; Profile all 4 tabs 0 doc overflow (inner panes scroll: left 431/291 at 667×375, right fits), Customize and Milestones checked; Settings tabs 0 doc overflow with bounded inner scroll; screenshots reviewed |
| **Session 2 — PWA update flow** | Changed SW `VERSION` v1→v2 while serving: reload installed waiting worker, banner "A new version is ready. / Reload to update" appeared; clicking it activated `anito-v2`, page reloaded, `anito-v1-*` caches deleted, new caches populated (`shell` 6, `assets` 357 incl. marker, `runtime` 17) |
| **Session 2 — offline play** (server process stopped) | Reload served cached shell: title rendered (ANITO, 6 plaques, hero background naturalWidth 1600, 0 broken images, SW controller true); Story Mode opened offline (123 tales, Act 7 filter, 0 broken images); "Replay Chapter" started a live run offline (timer 00:03, HUD, Dodge/Active/Ultimate buttons, hero bark subtitle) |
| **Session 2 — Story Mode Act VII** (1009×880) | ACT 7 filter shows 11 tales (#109–#119) with titles/regions; clicking #109 shows "The Ogre of the Isneg Hills" detail; header shows 7/123 tales cleared; all 7 act pills + Prologue fit |

## 7. Content Creation Progress

| Library | Target | Achieved | Notes |
| --- | --- | --- | --- |
| Stories | ≥ 100 | 119 | 6 acts × 18 + Act VII × 11 (s109–s119); all 17 regions ≥ 4 tales; 32/32 bosses featured; 8 hero unlocks; 12 item rewards |
| Profile frames / milestones | — | 7 / 16 | level-gated cosmetic frames; derived milestones with progress bars |
| PWA asset cache | — | 356 files | 7.64 MB art/audio/icons/manifest; hashed bundles cached at runtime |
| Heroes | ≥ 24 | 24 | 5 legacy + 19 new; story unlocks at s018/27/36/45/54/72/90/108 |
| Enemies | ≥ 100 | 146 | 10 legacy + 136 new; 32 bosses; 7 classes; 12 archetypes |
| Items | ≥ 60 | 64 | 6 legacy + 58 new; 9 sets; 22 triggered; 5 rarities |
| Regions | 17 | 17 | PSGC map shapes + folklore/landmarks/sources |
| Achievements | 30–40 | 44 | auto-complete + gold rewards |
| Art assets | - | 292 SVGs + 5 PNG PWA icons | all referenced files verified |
| Weapons/Passives | — | 10 / 10 | new cards generated |

## 8. Known Limitations / Honest Caveats

- Only 5 legacy heroes and 2 legacy bosses have recorded neural voicelines; new
  heroes/bosses (including Act VII bosses) use subtitles and synthesized
  creature/hero SFX fallbacks.
- Long-form folklore content (enemy lore, story prose, region folklore, item
  lore) is English-primary with Tagalog for most item/story titles, short
  intros and endings; all UI chrome (incl. Profile, Settings, Credits) is fully
  bilingual EN/TL with automatic fallback. The 119 story `narrativeL` fields do
  not have full Tagalog long-form prose.
- Browser QA was performed in the embedded browser at 1009×880, with mobile
  layouts exercised via 667×375 and 844×390 iframes. Native-device testing (real
  iOS/Android hardware, real multitouch pinch, real airplane mode) was not
  available; pinch zoom logic is implemented via two-pointer events but was not
  exercised on true multitouch hardware.
- Lighthouse / automated accessibility audit tooling is not bundled in the
  embedded browser; accessibility verified manually (labels on buttons, aria
  labels, keyboard shortcuts, focus styles, color contrast).
- Saves are device-local (`localStorage`) with a rolling backup, corruption
  recovery, export/import and reset; no accounts or cloud sync.
- Offline play requires one online load for the service worker to install and
  for the background asset warm-up to finish. The SW registers in production
  builds only (not `npm run dev`). Offline verification was done by stopping
  the production server (not by disabling the network adapter or on a phone).
- The install button appears only when the browser fires
  `beforeinstallprompt` (observed in the embedded Chromium QA); other browsers
  rely on their own install / Add-to-Home-Screen menu.
- `npm run start -- -p 3105` mis-forwarded args in Windows PowerShell during QA,
  so `npx next start -p 3105` was used instead.
- Profile milestones and frames are cosmetic/derived (no extra gold rewards);
  favorites/prestige stats are derived from stored run data.
- Act VII tales s109–s119 are sequential (s109 requires s108, each next requires
  the previous), so they unlock in a chain after the main 108-tale run.

## 9. Next Actions / Opportunities (if work continues)

1. Record voicelines for new heroes/bosses or add more battle barks.
2. Add a dedicated Relic/Item codex screen (item lore currently lives in Shop
   cards; searchable/filterable there).
3. Expand Tagalog long-form prose for the 119 stories (`narrativeL` en + tl).
4. Cloud saves / cross-device sync (keep local-first, no mandatory sign-in).
5. Optional: extra weapon evolutions, hero skill trees, daily seeded Endless.
6. Optional: real-device QA (true multi-touch, iOS/Android install + offline)
   and an automated Playwright/CI pipeline.
7. Optional: more Endless-only encounters / second act for side characters.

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
- **2026-12-31 — Follow-up 6 (remove landing name editor)**: Removed the
  Babaylan-name input/nameplate state and JSX from the title screen (display
  name is edited in Profile → Overview). Landing profile chip now reads
  "Profile · Account Level N" instead of showing the player name, so no player
  name renders on the landing screen. Verified title fits 568×320 → 2560×1440
  with 0 overflow; tsc/lint/build pass.
- **2026-12-31 — Follow-up 7 (hero backdrop visibility)**: Collapsed the
  desktop title menu to a single-row 6-tile dock (heights 86–172px instead of
  two stacked rows), moved phone-landscape menus into a compact 6-tile bottom
  bar so the hero art owns the upper 70% of the screen, and lightened the
  generated + CSS fades (left/top/bottom/vignette) so the hero illustration is
  clearly visible while text stays readable. Verified 0 overflow and no clipped
  plaque labels at 568×320, 667×375, 844×390, 960×600, 1024×600, 1280×650/720,
  1366×768, 1536×864, 1600×900, 1920×1080, 2200×1200, 2560×1440.
- **2026-12-31 — Follow-up 8 (store + Panday redesign & animations)**:
  Rewrote `ShopScreen`: single-row header with wallet (gold pop animation),
  3 tabs with subtitles; Relics tab with clickable loadout, search + segmented
  owned/shop filter + slot chips with counts, animated cards, rarity-tinted
  detail sections and clear Buy/Equip/Upgrade flow + toasts; Heroes tab with
  price/owned cards, kit detail, story-unlock hint, Recruit/Owned CTA and
  Character Hall shortcut; Panday tab with an animated forge stage (glow,
  embers, hammer swing, anvil shake, spark burst, forging state, rarity reveal)
  and a clearer Weapon Mastery panel (Lv n/10, 10-seg bars, mastered count,
  train feedback). Added 24 EN/TL i18n keys, shop/forge animations + reduced
  motion support. Verified desktop 1009×880 and phone 568×320/667×375/844×390
  (no page overflow; header fits EN + TL); buy/equip/upgrade/recruit/forge/
  train interactions verified. tsc/lint/build pass.
- **2026-12-31 — Follow-up 9 (store navigation, forge mechanics, custom
  sorting)**: Moved store tabs to a consistent full-width bar below the
  title/wallet row (icons + subtitles, active gold state, compact on phones).
  Added forge mechanics in `game/profile.ts`: `FORGE_TIERS` (Basic 110g,
  Fine 260g Rare+, Master 520g Epic+), `forgeRarityOdds`, slot-focused
  `rollGearDef(slot)`, minimum-rarity `rollRarity(min)`, and
  `forgeGear({ slot, tier })`; Panday UI now has slot chips, tier buttons with
  live odds + guarantee badge, possible-gear preview, dynamic cost and results
  (verified Armor + Master → guaranteed Epic/legendary Armor piece). Added a
  reusable custom `ShopDropdown` (no native `<select>`) and sorters for store
  Relics (6 options), store Heroes (5 options) and Character Hall gear
  inventory (4 options, opens upward). Added 21 EN/TL i18n keys + 7 forge
  mechanics tests (699 passing). Verified with headless Chrome CDP screenshots
  at 1009×880, 667×375 and 568×320: zero page overflow, dropdowns un-clipped,
  forge animation + result + sorting working.
- **2026-12-31 — Follow-up 10 (map click fix)**: Clicking a region on the
  Mapa did nothing because `setPointerCapture` on the SVG retargeted the click
  event away from the region `<path>` handlers. Selection is now resolved on
  `pointerup` using the region under the initial press (only when the pointer
  did not drag >5px), with landmark pins set to `pointer-events: none`.
  Verified with trusted CDP mouse events: click Central Luzon → selected,
  drag from Central Visayas → selection unchanged, tap → selected, and
  click after zoom → selected. tsc/lint/build pass.
- **2026-12-31 — Follow-up 11 (Story library active state + animated tale
  thread)**: Replaced the boring 2-column story cards with an animated
  "tale thread" list: act-coloured vertical rail + numbered/lock/check
  medallions, staggered slide-in rows, drifting lantern-light ambience,
  hover light sweep, and a clearly marked active row (glowing act-coloured
  border, pulsing node, animated "ACTIVE" pill, nudging arrow). Clicking the
  active row is now a no-op; the detail pane accents to the act colour with a
  flowing top beam and re-enters on selection. The CTA shows a brief
  "Entering the night..." pending state (disabled + spinner) so double-clicks
  cannot start the tale twice. Story region/difficulty filters now use the
  custom `ShopDropdown` (no native selects), opening on the page holding the
  selected tale (e.g. from the Mapa) and scrolling it into view. Verified with
  trusted CDP mouse events at 1009×880, 667×375 and 568×320: 1 active row at
  all times, re-clicking active is inert, dropdown filtering works, triple
  click on Begin Tale launches one run, zero page overflow, no console errors.
  tsc/lint/build/tests pass.

- **2026-12-30 — Session 2 (Profile page, Settings, PWA/offline, Act VII)**:
  - **Player Profile (Profile v5)**: bumped profile to v5 (v3/v4 auto-migrate);
    added avatar portrait, level-gated cosmetic frames (7), 3-achievement
    showcase, account XP/levels/rank (derived), 16 milestones, total playtime,
    per-hero run counts / favorite hero, music & SFX volumes, effects quality,
    rolling backup + corruption recovery, export/import/reset, stronger
    sanitisation. New `components/Profile.tsx` (Overview / Customize / Showcase
    / Milestones) opened from a new title Profile chip (avatar + name + level);
    new `game/data/profile.ts` metadata.
  - **Settings**: new `components/Settings.tsx` (Audio / Display / App & Data /
    Credits) opened from a new title gear button; credits & folklore sources
    live in a dedicated Credits section; no personal developer branding on any
    player-facing screen. Audio mix wired through `audio.ts` / `music.ts`
    (`setMusicVolume`, `setSfxVolume`, `Music.setUserVolume`); Low quality
    wired to the engine (`setQuality`: particle thinning, 240 cap, 35% shake)
    and CSS (`html[data-quality="low"]`).
  - **PWA / offline**: `public/manifest.webmanifest`, `public/sw.js`,
    `scripts/gen-pwa-assets.mjs` (pure-Node PNG icons 32/180/192/512/maskable +
    `precache-manifest.json` with 356 files / 7.64 MB), `game/pwa.ts`
    (registration, install prompt, update-ready, online state, warm cache),
    Next headers for sw/manifest, layout metadata. Update banner + Reload flow
    in `AnitoGame`. Fixed SW registration load-race found during QA.
  - **Act VII — The Unwritten Names**: `game/data/stories-part3.ts` adds 11
    tales s109–s119 (Burikay, Inlablabbuut, Laho, Tekbeken, Mameleu, Mantiw,
    Talahiang, Seven-Headed Bird of Gurayu, Tame, Amakay, Ta-Awi); ACT_ORDER /
    ACT_TITLES extended; every boss in the bestiary now has an Alamat story
    (119 tales + 4 prologue = 123 playable).
  - **Tests**: 692 passed / 0 failed (was 583); tsc, lint, build clean.
  - **Browser QA**: Profile & Settings on desktop (1009×880) and via 667×375 /
    844×390 iframes (0 document overflow, inner panes scroll); export/import/
    reset UI verified with real downloaded save; Low-quality toggle verified;
    SW update cycle v1→v2 verified (banner, waiting worker, reload, old caches
    deleted, v2 caches populated); offline play verified with the production
    server stopped (title from cache with 0 broken images, Story Mode opened,
    live chapter run started); Act VII story list/detail verified.
