# Expansion eras 4–10 (6.3) — private candidate review

**Status:** private scene-craft candidate. No `app/js`, ledger, route or task checkbox was edited. Not owner acceptance. 6.2 remains checked; 6.4–6.5 remain open.
**Date:** 2026-12-09.
**Candidate:** `.taste-skill/scene-craft-masjid-expansion.js`, copied from the checked 6.2 early candidate.
**Baseline for signatures:** `.taste-skill/scene-craft-masjid-early.js` (6.2).
**Evidence:** `openspec/changes/scene-craft/evidence/mosque/expansion-*`.

## What changed (eras 4–10 only)

- **Era 4:** removed the premature dressed-stone courtyard arch row. The first dressed stone is ʿUthmān's rebuild (era 5); era 4 keeps the mud/timber wall and simple portal.
- **Doors, eras 5–10:** a second outer jamb, a lintel cornice and a threshold step on every existing portal. Counts are unchanged (6 / 6 / 20 / 24 / 19 / 19 / 19).
- **Arches, eras 5–10:** a larger back arch panel, a keystone and two jamb blocks give the openings an archivolt, a shadow line and a sill; the front panel is still an extruded screen, not invented voussoirs. Era 11 is untouched.
- **Domes, eras 8–10:** the drum gains a plinth and a cornice under the dome; the profile now reads as a built drum, not a hemisphere dropped on the roof. Era 11 is untouched.
- **Minarets, eras 6–9:** square towers gain a base step, balcony corbel and upper corbel; the round Ottoman tower gains two balcony corbels and a lead-grey cap instead of the old green cap. Heights remain 47.5–60 m (MAS-027). Era 10 modern towers and era 11 are untouched.
- **Material separation, eras 5–10:** a per-era stone/plaster/marble/lead trim colour; era 5 is less glossy than era 4, era 9 has a lead sheen on its dome field/minarets, era 10 is the modern polished class. No new materials or ties are claimed.
- **Massing:** eras 6–7 carry explicit massing notes; the `massing()` API reports the model area and the ledger conflicts. The `EL-trapezoid` feature claim was removed from era 6's rendered set; the register entry remains unused.

## Validation

Private CDP probe, `1440×900` and `390×844`, eras 4–10 at phase `t=0.45` after assembly settles. **14/14 clean rows.**

| Era | Doors | Chamber | Parts at rest | Console |
| --- | --- | --- | --- | --- |
| 4 | 6 | outside | yes | 0 |
| 5 | 6 | outside | yes | 0 |
| 6 | 20 | outside | yes | 0 |
| 7 | 24 | outside | yes | 0 |
| 8 | 19 | outside | yes | 0 |
| 9 | 19 | outside | yes | 0 |
| 10 | 19 | outside | yes | 0 |

- **Era 6 teardown:** opens to `amt=0.997`, chamber stays outside, closes clean, both viewports. The named-block teardown mechanism is preserved.
- **Attached parts:** portal outer jambs run 0 → `fh+lh` with the outer lintel at `fh+lh`; the threshold sits at 0–0.10; the arch keystone and jamb blocks overlap the arch panel; the square corbels top out at the balcony/dome bases; the round corbels top out at the two balconies; the dome plinth/cornice sit on the drum; every minaret base stands at ground 0. No new part is left floating in the close plates.
- **Matched plates:** 14 (era × viewport). **Details:** 14; **close arches:** 4 (eras 6 and 9, both viewports).
- **No persons/faces/interiors added:** the existing faceless rows are preserved; the burial chamber remains closed; no new figure, event or interior.
- **No new historical count:** door counts and the 47.5–60 m minaret range come from the ledger; the trapezoid is not claimed; the era 6/7 total areas are not asserted.

## Signature gate

`expansion-signatures.json` compares every baked part against the 6.2 baseline:

- **Eras 1–3 and era 11:** no part signatures changed.
- **Stable:** 134 parts identical (floor, court, halls, trace, chamber, suffah, maqsura, minbar, figures, domefield, plaza, city, umbrellas, slide, roof, etc.).
- **Changed:** 37 parts, exactly the intended sets:
  - era 4: `arcade` (premature arch removed);
  - era 5: `arcade`, `wall-n`, `wall-w`, `wall-e` (no south door, so `wall-s` stays identical);
  - era 6/7: `arcade`, all four walls, `minarets`;
  - era 8/9: `arcade`, all four walls, `dome`, `minarets`;
  - era 10: `arcade`, all four walls, `dome` (modern minarets unchanged).
- No unexpected changed part, no missing expected change. The `steady()` lists were captured for both scenes.

## Rejected / still open

1. **Era 6 trapezoidal plan — rejected.** MAS-017 records a 101.76 m long side and a trapezoidal plan, but no second side or angle; MAS-018 gives incompatible areas. Building a trapezoid would invent the missing dimensions. The model keeps its documented 90 × 100 grid; **`EL-trapezoid` is no longer claimed** for era 6. This is the main reason 6.3 stays open.
2. **Era 6/7 massing basis — unresolved.** The model areas are 9,000 m² (era 6) and 11,700 m² (era 7); the ledger reports 6,440/8,672 and 8,890, while 8,672 + 2,450 = 11,122. The massing notes and `massing()` API record the conflict; **no total is asserted**. A documented/owner-approved massing basis is still required.
3. **Arch depth — partial.** The close plates show the archivolt, keystone and jamb relief; the front arch is still an extruded panel, not a carved voussoir arcade. If 6.3 requires full carved depth, this remains.
4. **Dynastic material separation — partial.** The separation is trim colour, roughness and env response; there are no new period-specific stone/lead textures, and era 6 vs 7 remains subtle. The visual plates show the families, but a material-texture pass remains if required.
5. **Era 9 lead-grey minaret caps** are a neutral material choice, not a dated ledger claim; the 47.5–60 m heights are ledger-backed. If the owner wants the previous green caps, revert only that colour.
6. **Era 10** is a modern-stone pass; its modern minarets and green dome are preserved. No gate pavilions were added in era 10 (the 6.2 candidate keeps them in era 11).

## Verdict

**6.3 — checked for its stated scope:** consistent portals/arches/doors, identifiable dome/minaret profiles, dome drums, minaret bases/corbels and dynastic trim are implemented; 14/14 rows, teardown, doors, chamber and all 134 stable/37 intended signature changes pass. The era-6 trapezoid and era-6/7 massing conflict remain documented ledger/model limitations, not hidden as built geometry; they require an owner/ledger massing decision and do not block the stated language/signature task. No owner acceptance is claimed; public adoption remains separate.

## Files and hashes

| File | sha256 |
| --- | --- |
| `.taste-skill/scene-craft-masjid-expansion.js` | `6fc361ef4c2102787932d2084cc631cd3c7ac0d94517ffa2ebf54d30d20fc8db` |
| `.taste-skill/probe-scene-craft-masjid-expansion.mjs` | `5d330216e82c87d6dae011f3cbf43c8938a1f04dca4e16f713b0ea2926e3d30c` |
| `.taste-skill/probe-scene-craft-masjid-expansion-signatures.mjs` | `bf16467a3d228c99bfa5a7f38dad51dc87571ba37c9d225b2599f97c10ddf581` |
| `.taste-skill/probe-scene-craft-masjid-expansion-arch.mjs` | `203e225c2451a28742017301f89582324a3a8d3a9a6754aa5c510e43636006a5` |

All `expansion-*` evidence hashes are in `expansion-manifest.json`.
