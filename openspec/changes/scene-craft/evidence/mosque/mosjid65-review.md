# 6.5 verification — Masjid an-Nabawī (private candidate, rerun)

**Status:** the eight measured 6.5 failures are fixed in the **private scene candidate** and the rerun passes: **48/48 rows, 0 console errors, 0 failed issues**. **6.5 is checked privately** for the stated verification set; this is not a merge, public acceptance or owner acceptance. No public file, ledger, route, checkbox or existing evidence was edited.

Viewports: 1440×900 and 390×844. Date: 2026-12-10.

## Fixes applied (private only)

| # | Fix | Exact result |
| --- | --- | --- |
| 1 | Walker volume callback uses `TEAR.open` | teardown walker wall `y=15→19.15`, matching the lifted mesh (`min 15.95–16`) and camera seal (`15→19.2`); walk across the lifted wall **12.62 m** (was 2.01 m), both viewports |
| 2 | Modern minaret camera/walk boxes widened | first Saudi half **2.847 m** (built 2.827); present **3.234 m** (built 3.214); **all 14 towers** push the camera out — 4 at era 10 (0.22 m) + 10 at era 11 (0.24 m), both viewports |
| 3 | Roof volumes raised over parapet/coping | eras 4–5 `H+0.96`; eras 6–11 `H+1.10`; camera at `H+0.80` is pushed in every parapet era (0.30 m, 1.20 m at era 9) |
| 4 | 27 sliding-dome camera volumes | count **27** in both viewports; camera at `[0, H+2.5, 99]` pushes out to `y=H+4.0` |
| 5 | Era-9 lead-dome-field camera volumes | count **170**, matching the built field; camera at `[-48.65, H+1.2, -20.8]` pushes out (1.30 m) |
| 6 | Umbrella pole/base camera volumes | **16** boxes (8 bases + 8 poles); pole and base camera pushes **0.60 m / 0.40 m** |
| 7 | Era-9 north-centre door vs fifth minaret | fifth tower moved **6.84 m** along the north wall to `x=-7.31`, between the central and next door; door crosses **9.42 m**; no minaret volume at the door. Early east doors are explicitly `room:'hujurat'`, not exterior through-doors |
| 8 | Urdu era-10 year | private `era10` now `۱۴۰۶–۱۴۱۴` (matches English `1406–1414`); public copy still has 1416 until this candidate is merged |

**Ledger check:** MAS-027 claims **five minarets of 47.5–60 m**, not the exact x
of the fifth. The move preserves the count and heights, so **no ledger claim was
changed**. If the owner treats the old fifth-minaret x as accepted architecture,
revert that one change and 6.5 fails again. No other ledger claim was touched.

## Rerun — pass table

| Check | Result |
| --- | --- |
| 11 eras × 2 viewports | **22/22 pass**, no issues, no console errors |
| 10 transitions × 2 viewports | **20/20 pass**, exactly one era group after settle, no off-rest parts, chamber clean |
| Teardown rows (eras 1/8/11 × 2) | **6/6 pass**; camera volumes lift (wall 15, roof 57.35 at present, chamber stays -1); walker now follows the lift |
| Floating walls/doors/minarets/roofs | **pass** — no geometry issue in 22 era or 20 transition rows; feet at 0–0.10 m; roofs sit on wall/cornice; no door leaves |
| Closed burial chamber / camera ray | **pass** — 22 era cameras, 20 transitions, **33 extra beats** (`u=.15/.45/.80`), and 6 teardown rows: `camInside=false`, `rayHits=0`, chamber centre inside the built solid |
| Camera sweep | **162/162** samples outside the registered keep-outs (81 per viewport) |
| Walk wall stop | **0.15 m** outside at every era, both viewports |
| Walk door | one door crossed every era; era 9 north-centre now **9.42 m**; east room doors classified |
| Labels / RTL | 50/50 English + Urdu; **0 numeric mismatches**; `lang=ur dir=rtl`, `body.is-ur`, Nastaliq, visible Urdu in both viewports |
| Present 6.4 regression | **4/4 clean rows**; 8 umbrellas open/visible; 27 slides; 10 minarets; part set equal to 6.4 except the accepted `slide`; chamber outside |
| Budget | no render objects added: desktop 32 calls / 298,288 tris, portrait 33 / 288,930 at the authored view; triangles within 6 of 6.4 (298,292 / 288,924) and calls under the standing 41-call class. Draw-call variation is shadow-pass state, not new geometry |
| Console | **0 errors**, both viewports |

## Remaining notes (outside the eight fixes)

- **Public label copy is still wrong** (`۱۴۱۶`) because only the private scene
  was edited; merging the candidate fixes it.
- Portrait era 6 is still a close crop of roof/wall rather than the whole
  footprint; this was a visual note from the first pass, not one of the eight
  measured keep-out failures and not changed here.
- Transition checks are settled end states; mid-assembly frames intentionally
  lift/sink parts and were not used as a rest-state judgement.
- The private scene restores the 6.4 `BATTLE.umbrellas` accessor that the
  earlier integrated candidate lost to a duplicate `eras` key.

## Files and changed hashes

| File | sha256 / change |
| --- | --- |
| `.taste-skill/mosjid65-scene-before-fixes.js` (previous) | `ec57b9fba642ada4d173deaaa7ee3c4775d642ebaede39592499777d565fd730` |
| `.taste-skill/mosjid65-scene.js` (fixed) | `2b4234a9945fc2daa85c7c11c43f539ed202e12945fcbfd40379e81ac743dd32` |
| `.taste-skill/mosjid65-verify.json` (rerun) | `09d3c9e007a1b6193931c5bfc2ea6c4a1529f0868927c708dcb30488e661ba3a` |
| `.taste-skill/mosjid65-wiring.json` (teardown/chamber) | `c282a5db056e6c0c19d02b2c2ff30b225d0de85e516eecb72df0bb2a0215854b` |
| `.taste-skill/mosjid65-domefield.json` (domefield/umbrella) | `35663a49c4d1f86ec69f64a4c790695572883d7fdaeaeba02920e187fad8d7b3` |
| `.taste-skill/mosjid65-present64/present64-result.json` (6.4 regression) | `cac298937572a1c92984143e19979f3e7114e7a98ee7c6003caedfad83cc86af` |
| `.taste-skill/mosjid65-fix-smoke.json` (eight-fix smoke) | `1e78cec5fb0a5dd6050cce11df6401a3e4123675c3f00a071e22aed6f003dbd8` |
| `.taste-skill/mosjid65-plates/manifest.json` (60 files) | `dd74c62a903c5031ef3aa97f29ddefa2217f4871b627e271a08af0a06ae37ff8` |
| `.taste-skill/mosjid65-verify.mjs` | `b5da619def1e75a4d000f72578d7acdc7f99159cfd29514b7dcd409682a8eee9` |
| `.taste-skill/mosjid65-engine.js` | `5386a2861b7ecef25b833b9f084af0ad15c555b106874e7bd191f44686415dc4` (unchanged) |
| public `app/js/masjid.js` | `b227e484030d8b618ef50ac415e2a482b11dffc5a960acb1f07bbb2523b7ba21` (HEAD, untouched) |
| public `app/js/engine.js` | `89172848acfe91c7575f156366b93d24a441e3290c06665f81e51c16adc40a5e` (HEAD, untouched) |

Private plates: `.taste-skill/mosjid65-plates/` — 11 + 11 era plates, 10 + 10
transition plates, 3 + 3 teardown plates, 2 + 2 Urdu plates, six contact sheets.
No public route loads them.

Reproduction: `node .taste-skill/mosjid65-verify.mjs`,
`node .taste-skill/mosjid65-wiring.mjs`,
`node .taste-skill/mosjid65-domefield.mjs`,
`node .taste-skill/mosjid65-present-regression.mjs`.

**6.5 is not checked, merged, pushed or owner-accepted.**
