# Scene-craft 7.1 — stale-family rerun (rerun71, private, no adoption)

**HEAD:** `f184ffd394e73e06d184322331820478ea4e8393`. **Scope:** the four STALE families
from `7-1-evidence-map.md` rows D (Khaybar forts), E (camp), G (terrain), O/P (economy:
shadow + ambient). Existing private builders/probes reused; rerun copies are
`.taste-skill/probe-rerun71-{forts,camp,terrain,economy}.mjs` with only the output
prefix/dir changed (plus builder/probe hash stamping). Terrain adaptation: the
stones-only subset of the landscape probe (trees/reeds/scrub swaps removed — those
are families H/I, not G), run per-route because parallel-agent load kept timing out
the combined run; per-route JSONs retained beside the merged files.
All plates are matched 1440×900 desk + 390×844 phone, before and after.
Every row in every JSON below has **zero console errors** (asserted in analysis).
No public `app/js`, ledger, route, checkbox or prior review file was edited by this
rerun (dirty `app/js/mounts.js` and landscape evidence predate it; HEAD unchanged).

## Source / builder / probe hashes (current disk)

| File | SHA-256 |
|---|---|
| `app/js/khaybar.js` | `b1df7c2c1f566353fbe198ab727e910c4ed946945745fb8aa4e6ebb95ab631dd` |
| `app/js/badr.js` | `c1e84df87fb30814a1d4eda3891066dc79196649ef1651699dd58d8c0de4432d` |
| `app/js/hijrah.js` | `80cfe7f3005fa8a073a1bea855514ef92fe27ba425be94987ad705173db73817` |
| `app/js/engine.js` | `89172848acfe91c7575f156366b93d24a441e3290c06665f81e51c16adc40a5e` |
| builder forts `.taste-skill/scene-craft-forts.js` | `cf9d14f4b0070693bf8480817d998a01a75e0828f73ec373c7c128b43dcc0001` |
| builder camp `.taste-skill/scene-craft-camp.js` | `341e311db9e64f7bb920a7ce49a3ef19d6346f201606b68dc221fc3dbe72ca04` |
| builder stones `.taste-skill/scene-craft-stones.js` | `68522b2a0be0acad05e233c63047e41217c5c4a7549d2867401f6074d7aff491` |
| probe forts | `863d0595a804a16ce954c054a775e99e4ca90d77e7fd54fec9f03c12d200e986` |
| probe camp | `f42cd06f467640b731914fc63e70f45f5e76dca382782c3750ffd15e0e90c152` |
| probe terrain | `3a43820d034121261defe4ec5355711816d29a62121b230ed2d922c17b87e7d7` |
| probe economy | `84b142c758a0457b60a38b06dc76e5bebfa3e96ca91bea522f47252aa9267002` |

JSON records: `rerun71-forts-{before,after}.json`, `rerun71-camp-{before,after}.json`,
`rerun71-terrain-{before,after}.json` (+ per-route), `rerun71-economy-{before,after}.json`,
each carrying `sourceSha256` = the current hashes above. 102 `rerun71-*` files total
in this directory (JSONs + matched plates).

## D. Khaybar forts — PASS (rerun evidence fresh; still no adoption)

- Per-compound triangles before→after, both viewports: Naʿīm 6,576→6,960, Az-Zubair
  5,248→5,632, An-Nizār 6,624→7,008, Al-Qamūṣ 5,392→5,776 — **+384 each, +1,920 chain**,
  identical deltas to the stale record. Mesh counts (13), vertex counts and compound
  root positions are **exactly unchanged** before/after.
- Al-Qamūṣ capture-open beat: desk 135 calls / 162 geoms both, tris 1,079,610→1,081,530;
  phone 134 calls / 162 geoms both, tris 1,072,170→1,074,090. `gateOpen:true` in all
  four rows. Zero console errors, 12 plates per mode (4 forts close + open + chain,
  ×2 viewports).
- Contact caveat (inherited gap, unchanged): the probe has no numeric footing table;
  contact evidence is identical root positions + unchanged pad heights + visual
  seating in the close plates. A numeric footing table is still owed before 7.1.

## E. Camp tents/wells/clutter — PASS

- Counts preserved per after-row contacts: Badr 19 tents / 4 wells / 8 clutter,
  Hijrah 2 tents, Khaybar 15 / 2 / 5 — as originally recorded.
- Contact residuals (after): Badr max 3.9e-16 m, Hijrah 0, Khaybar max 4.9e-15 m
  (post/peg/well/clutter points vs scene height function).
- Cost, every matched shot both viewports: **+1 call, +1 geometry** per route;
  triangles Badr +4,968, Hijrah +272, Khaybar +2,072 — identical to the stale record.
  Zero console errors; 14 plates per mode. Sources now current
  (`c1e84df8` / `80cfe7f3` / `b1df7c2c` / engine `89172848`).

## G. Terrain ridges/boulders — PASS with a corrected cost claim

- Contacts (after): Badr 15 rock-base, Hijrah 4 rock-base, Khaybar basalt-foot
  140 desk / 80 phone per row — max abs residual 0 (Badr/Hijrah) and 2.2e-16 m (Khaybar).
  Scrub/reed placement XZ and all placements **identical** before/after (instrumented
  deterministic random). Zero console errors, 8 plates per mode (rocks/field,
  thawr, ridge/field ×2 viewports).
- **Correction to the stale record:** on THREE r128 the ridge geometries measure
  detail-5 = **720 tris** (live) → detail-4 massifBase = **500 tris** (3 variants),
  i.e. −220 tris/ridge (−30.6%), **not** 20,480→5,120 (−75%) as the original review
  claimed (that used a 4^detail formula; r128 subdivides linearly — verified by
  loading `app/assets/three.min.js` in node and from the live `uniqueTris` [720]→[500…]).
- Render deltas (stones-only, both viewports): Badr rocks desk +1 call/+780 tris,
  Hijrah thawr −468/−688 tris, Khaybar ridge/field +9,420 desk tris (basalt loft
  108 tris vs dodecahedron 36, net of ridge savings) — small positive deltas recorded
  exactly in the JSONs; no phone/fps claim made.

## O/P. Shadow + ambient economy (Badr only) — PASS as rerun; scope unchanged

- Shadow pass (before rows): desk 175–261 calls / 781,176–815,914 tris; phone
  161–247 calls / 112,376–147,114 tris (scene has grown since the stale record:
  415 casters / 283 receivers desk). Counts, not fps — no phone claim.
- After rows: **8/8 static ambient** (cloth/palm-crown/smoke hashes identical over
  1.4 s apart) vs before static in only 2/8 (phone duel/advance). Story unit
  positions and counts byte-identical before/after in all 8 rows. Zero console errors.
- Scope is still **Badr only**; the flatter-image tradeoff from the stale review stands.

## Verdict register (this rerun only)

| Family | Verdict |
|---|---|
| D Khaybar forts | PASS — fresh on `b1df7c2c`; numeric footing table still owed |
| E Camp | PASS — fresh on HEAD sources; deltas unchanged |
| G Terrain | PASS — fresh on HEAD sources; ridge cost claim corrected (720→500) |
| O/P Economy | PASS — fresh rerun, Badr scope only |

7.1 is **not** checked and no family is claimed adopted; owner verdicts, the
physical-phone gate (7.4) and the remaining families from `7-1-evidence-map.md`
are still outstanding.
