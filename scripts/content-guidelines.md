# ANITO Content Authoring Guidelines (shared for content batches)

Project root: `D:\Jessel Zapanta\CODES\game`.
Schemas: `game/data/types.ts` (read it first). Runtime types: `game/types.ts` (`L`, `loc`, `RegionId`, `MapId`).

## Cultural & research rules (MANDATORY)

- Use real Philippine folklore from published sources. Never invent "ancient" folklore and label it authentic.
- Hedge when traditions vary: "in Ilocano tradition…", "recorded among the Bagobo…", "associated with…".
- Never depict supreme deities (Bathala, Kabunian, Manaam, Kaptan, Magwayen, etc.) or living ritual specialists (mumbaki, mananambal, babaylan) as killable monsters.
- Guardian spirits (e.g. Maria Makiling, Sinukuan) may appear only as respectful *trials* / "guardians of a place" that are calmed rather than truly slain; write their lore accordingly.
- Real sources only (no invented books, no invented page numbers). Preferred works:
  - Ramos, Maximo D. (1971). *Creatures of Philippine Lower Mythology*. University of the Philippines Press.
  - Eugenio, Damiana L. (2002). *Philippine Folk Literature: The Legends*. University of the Philippines Press.
  - Demetrio, Francisco R., S.J. (1991). *Encyclopedia of Philippine Folk Beliefs and Customs*. Xavier University.
  - Jocano, F. Landa (1969). *Outline of Philippine Mythology*. Centro Escolar University.
  - Cole, Fay-Cooper (1913). *The Wild Tribes of Davao District, Mindanao*. Field Museum.
  - Cole, Mabel Cook (1916). *Philippine Folk Tales*. A.C. McClurg.
  - Fansler, Dean S. (1922). *Filipino Popular Tales*. Stechert.
  - Benedict, Laura W. (1913). "Bagobo Myths". *Journal of American Folklore*.
  - Alcina, Francisco Ignacio (1668). *Historia de las Islas e Indios de Bisayas*.
  - Chirino, Pedro (1604). *Relación de las Islas Filipinas*.
  - Plasencia, Juan de (1589). *Customs of the Tagalogs*.
  - Scott, William Henry (1994). *Barangay: Sixteenth-Century Philippine Culture and Society*. Ateneo de Manila University Press.
  - Coronel, Ma. Delia (ed.). *Darangen* (Maranao epic, published ed.).
  - Aguilar, Celedonio (trans./ed.). *Ibalong: The Bikol Folk Epic*.
  - Jocano, F. Landa (1975). *Hinilawod: Adventures of Humadapnon*.
- Localized text (`L`): `{ en: "...", tl?: "..." }`. English is required everywhere. Tagalog is optional (use natural Tagalog where you can for names/titles/short lines; long text may be English-only to avoid bad machine translation). Never use another language's text in `en`.

## Region ids (17): `region1, region2, car, region3, region4a, mimaropa, region5, region6, region7, region8, region9, region10, region11, region12, caraga, barmm, ncr`
Map themes (`MapId`): `baryo, gubat, dagat, bundok, latian, lungsod`.

## Mandatory enemy roster (must exist with these exact ids and classifications)

### Existing legacy ids (already implemented in engine; do NOT rewrite them)
`tiyanak, sigbin, manananggal, tikbalang, kapre (boss), duwende, nuno, aswang, mangkukulam, haring_tikbalang (boss)`

### New mandatory ids (60)
Bosses (`classification` = `"boss"` or `"legendary"`, `boss: true`, `arch: "boss"`):
`bakunawa` (region7, legendary), `minokawa` (region11, legendary), `kurita` (region12, legendary), `tarabusaw` (region12, boss), `pah` (region12, boss), `pugot` (region3, boss), `sinukuan` (region3, legendary — guardian trial), `makiling` (region4a, legendary — guardian trial), `amomongo` (region1, boss), `berberoka` (region1, boss), `naga` (barmm, boss), `white_lady` (ncr, boss), `kugtong` (region7, boss), `bernardo_echo` (region4a, boss — echo/trial of Bernardo Carpio), `kanlaon` (region6, boss), `oryol` (region5, boss), `rabut` (region5, boss), `diwata` (region10, boss — guardian trial), `apo_sandawa` (region11, legendary — guardian trial).

Non-boss mandatory ids:
`batibat` (region1, elite, ambusher), `santelmo` (region6, flying, orbiter), `amalanhig` (region8, elite, chaser), `sarimanok_shade` (barmm, flying, flier), `busaw` (region10, elite, ambusher), `tahamaling` (region10, elite, caster), `kumakatok` (ncr, elite, ambusher), `mangalok` (region7, elite, caster), `hukloban` (region7, elite, dasher), `wakwak` (region6, flying, flier), `ekek` (region7, flying, flier), `tiktik` (region4a, common, swarmer), `ungo` (region6, common, dasher), `balbal` (region9, elite, ambusher), `bungisngis` (region3, elite, tank), `sarangay` (region3, elite, tank), `cafre` (region4a, elite, tank), `anggitay` (region4a, elite, charger), `magindara` (region5, elite, shooter), `dalaketnon` (region7, elite, summoner), `impakto` (region4a, common, chaser), `kaibaan` (region1, common, swarmer), `bulul_guardian` (car, elite, tank), `mambabarang` (region8, elite, caster), `manggagaway` (region6, elite, caster), `alalia` (region1, common, orbiter), `engkanto` (region4a, elite, caster), `lambana` (region4a, flying, flier), `sirena` (region2, ranged, shooter), `siyokoy` (region9, elite, charger), `kataw` (region7, common, shooter), `tigmamanukan` (region3, flying, flier), `aswang_aso` (region6, common, dasher), `aswang_ibon` (region6, flying, flier), `aswang_baboy` (region8, common, charger), `berbalang` (region9, elite, flier), `anito` (car, elite, caster), `kikik` (region1, common, flier), `aswang_pusa` (region6, common, dasher), `anitu` (region2, elite, caster), `gimokud` (region9, common, chaser).

Above that, the enemies batch adds at least 50 more real folklore entities/regional variants (unique names and mechanics — no recoloured clones).

## Engine archetypes (`arch`)

- `chaser` — walks at player, contact damage
- `swarmer` — fast, wobbling swarm chaser
- `dasher` — short telegraphed dash burst
- `charger` — long line-charge telegraph
- `shooter` — keeps range and fires projectiles
- `caster` — teleports/keeps range and casts curse-like shots
- `summoner` — keeps range and summons minions
- `tank` — slow, heavy, knockback-resistant
- `ambusher` — burrows/hides and erupts near the player
- `flier` — circles then swoops at player
- `orbiter` — orbits the player at mid range
- `boss` — multi-pattern boss (stats + flags drive patterns)

Stat bands (existing 10 use: common hp 12–58, elite/tank/charger ~60–200, bosses 1600–1900):
- common: hp 14–95, dmg 4–16, speed 70–170, r 9–24, xp 1–7
- elites/flying/ranged/ambusher/etc.: hp 90–560, dmg 12–30, speed 60–190, r 13–34, xp 7–26
- bosses: hp 1100–3000, dmg 16–34, speed 52–112, r 38–60, xp 35–110
- legendary: hp 3200–6000, dmg 28–48, speed 56–120, r 52–72, xp 140–260

`visual` recipe drives procedural art. Use varied bodies and palettes; each enemy must be visually distinct (body, primary/secondary/accent colours, size, features).
