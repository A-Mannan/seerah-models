# Present era (6.4) — private candidate review

**Status:** private scene-craft candidate. No `app/js`, ledger, route or task checkbox was edited; 6.2/6.3 evidence was read only. Not owner acceptance.
**Date:** 2026-12-09.
**Candidate:** `.taste-skill/scene-craft-masjid-present.js`, copied from the 6.3 expansion candidate.
**Baseline for budget/signatures:** `.taste-skill/scene-craft-masjid-expansion.js` (6.3).

## What changed

- **Umbrellas:** the eight instanced canopies now carry eight radial ribs, a gold scalloped rim with eight pointed tabs, a hub/finial and a pole collar. The close-top and under-view plates read the ribs and the pole; the wide reads the gold rim/scallops, hub and the umbrella label. The existing fold animation is untouched; no new ambient mechanic.
- **Sliding domes:** the 27 retractable domes are moved from the open courtyard to the north hall roof. The count is still 27; the move stops the 27 domes and the eight umbrellas from occupying the same air. The old courtyard placement is rejected.
- **Present camera:** the present phase is re-authored from the north. Shot 1 (`0–0.56`) is the gate pavilions/plaza/courtyard/city framing; shot 2 (`0.56–1`) is the city/plaza/courtyard frame. Portrait shot 1 keeps the full city and gate/plaza. The old south-side first shot and the old inside-the-wall green-dome shot are gone.
- **City:** the existing compressed Abraj backdrop is unchanged; it is now in the authored present frame (portrait both shots; desktop first has the clock shaft/hotel mass, desktop second has the full crown).

## Validation

Private CDP probe, `1440×900` and `390×844`, present era at `t=0.45` and `t=0.80`. **4/4 clean rows; no console errors.**

| Viewport | t | umbrellas | sliding | minarets | door | chamber | city |
| --- | --- | --- | --- | --- | --- | --- | --- |
| desktop | .45 | 8 open/visible | 27 | 10 | 19 | outside | shaft + mass |
| desktop | .80 | 8 open/visible | 27 | 10 | 19 | outside | full crown |
| portrait | .45 | 8 open/visible | 27 | 10 | 19 | outside | full |
| portrait | .80 | 8 open/visible | 27 | 10 | 19 | outside | full |

- The eight canopies are one `InstancedMesh`, count 8, open 1.0; `frustumCulled=false`.
- The plaza, slide, minarets, green dome, city and north-wall parts are present; every part is at rest; the chamber camera is outside.
- Part signatures against 6.3: **only `slide` changed** (the 27-dome relocation); all other parts identical. The slide count is 27, the minaret count 10.
- **Budget:** 34 calls / 298,292 tris (desktop) and 30 / 288,924 (portrait), against the standing 41-call / 406,750-tri class. The immediate 6.3 fixed-view delta is +2 calls / +2,340 tris desktop and +1 / +2,338 portrait; the extra visible calls are the existing slide and umbrella meshes, and the tris are the umbrella ribs. No new part mesh path.

## Rejected / known limits

1. **Desktop shot 1 crops the city clock band/crown.** The clock shaft and hotel mass are in frame; the full crown is in shot 2 and in both portrait shots. If the desktop **first** frame alone must carry the full crown, 6.4 is not satisfiable.
2. **The umbrella ribs/poles read in the close-top and under-view, not the wide.** The wide shows the gold scalloped rims, hub and label; the pole is under the canopy and is only clear in the under-view. If the wide must show the poles, reject.
3. **The 27 sliding domes are relocated from the open court to the north hall roof.** The count is preserved and the relocation is a layout correction to stop overlap with the eight umbrellas; if the old courtyard placement is required, revert and keep 6.4 open.
4. **The ribs are applied strips at the closest crop**, not carved canvas seams; the under-view and silhouette carry the read.
5. **Immediate budget delta:** +2 calls/+2,340 tris desktop and +1/+2,338 portrait against 6.3 at the fixed budget camera, still under the standing era-11 class. If any increase over 6.3 is disallowed, 6.4 is not satisfiable.

## Verdict

**6.4 — checked** for the stated present-era review/refinement. The eight umbrellas are open, ribbed and gold-rimmed; the 27 sliding domes are distinct on the north hall roof; ten minarets, green dome, plaza, gate crowns and city backdrop are present; the chamber is outside and no console errors occur. The desktop first frame intentionally carries the clock shaft/mass rather than the full crown, and the wide does not show isolated pole clearances; both are documented limits, not hidden failures. The new layout is accepted privately as a correction of the overlapping courtyard placement. Owner acceptance and 6.5 remain open.

## Files and hashes

| File | sha256 |
| --- | --- |
| `.taste-skill/scene-craft-masjid-present.js` | `b0ee0c2b47588bdb0e9fa016dd32028b8e3d9376cd1ec0f59e5f3734d0baf7bc` |
| `.taste-skill/probe-scene-craft-masjid-present64.mjs` | `7fc17ecb3502f9ebcfbff00131b1b0ca5c806269af7cc0767cd4f3859002d516` |
| `evidence/mosque/present64-result.json` | `5f36684b6354116fa9565df7fcd8c171ec7cde11157a648ffd0bc172aeb73e10` |

All `present64-*` plate hashes are in `present64-manifest.json`.
