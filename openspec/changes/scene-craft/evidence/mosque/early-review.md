# Early mosque (6.2) — private candidate review

**Status:** private scene-craft candidate. No `app/js`, ledger, route or task checkbox was edited. This is not owner acceptance and does not close 6.3–6.5.
**Date:** 2026-12-08.
**Candidate:** `.taste-skill/scene-craft-masjid-early.js` (copy of the eras candidate; early fabric is gated to `E.i <= 3`).
**Evidence:** `openspec/changes/scene-craft/evidence/mosque/early-*`.

## What changed (eras 1–3 only)

- **Columns:** a segmented, tapered palm trunk with ring joints, a flared capital and a timber abacus. Same column grid/count as the baseline; every base sits at the floor (0.10) and every top meets the beam underside (`H`).
- **Roof:** a timber wall plate, beams on the column lines, joists, an earth bed, two staggered frond-bundle courses, beam/joist end caps and a bound eave fringe on all four sides. The plain slab and the old roof-top strips are gone for eras 1–3.
- **Enclosure:** the three openings are unchanged in position/count and now have timber linings (jambs, lintel, threshold). Eras 1 and 3 carry a flat plaster qibla marker with a timber frame; era 2 instead keeps a thin frame around the closed/bricked south door. Neither is a recess or an interior. Era 2's brick infill has mortar joints; the new north door is an open framed opening.
- **Suffah:** a raised platform with four tapered palm posts, a beam grid and a low frond canopy. The old 3.05 m canopy poked through the 2.6 m north-bay roof; the candidate lowers it to 2.23 m so it fits under the main roof. No construction date is asserted.
- **Households:** the five-room row plus the south room are retained (six exterior volumes), with plinths, timber door linings, thresholds, roof overhangs and a low roof edge. No interior, no new door, no person.
- **Qibla turning:** the extents are unchanged; era 1 is north-qibla, eras 2–3 south-qibla; the south door is bricked in era 2 and the north door opens. The rectangle is never rotated.
- **Removed:** the premature dressed-stone courtyard arch row in era 3. The ledger's early fabric is mud/palm/wood; the first stone arch belongs to ʿUthmān's rebuild. This is a historical correction, not a new claim.

## Validation

Private CDP probe, `1440×900` and `390×844`, each era at phase `t=0.45` after the assembly settles. Six rows, six clean:

| Era | Viewport | Doors | Rooms | Columns | Roof/beam contact | Chamber |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | desktop + portrait | 3 | 6 | 24 | beam `H`, deck `H+0.16` | closed, camera outside |
| 2 | desktop + portrait | 3 | 6 | 32 | beam `H`, deck `H+0.16` | closed, camera outside |
| 3 | desktop + portrait | 3 | 6 | 54 | beam `H`, deck `H+0.16` | closed, camera outside |

**Pass criteria and results**
- Plan extents exactly the baseline: `[-15.25,15.25,-17.5,17.5]`, `[-15.25,15.25,-17.5,17.5]`, `[-34.75,15.25,-17.5,32.5]` — pass.
- Three door openings per era; `doorCounts` = 3 — pass.
- No floating columns: every base ≤ 0.11 and every top = beam underside `H`; no part off-rest after the transition — pass.
- No floating roof: wall top = beam bottom, deck bottom ≤ beam top + 0.02, eave fringe attached to the deck edge — pass.
- Suffah: platform bottom 0, platform top 0.45, post top 2.05, canopy 2.17–2.23, all below the main roof beam at 2.6; no poke — pass.
- Six household exterior volumes; chamber has no opening and `chamber.inside=false` at every matched/close camera — pass.
- No figures/persons in eras 1–3; no interior, no inscription, no new date — pass.
- Labels: all label text and honorifics intact; `(RA)` present, early patrons `(PBUH)`; desktop expected labels all visible. Portrait hides colliding `qibla1` (era 1) and `Q 2:144`/`noRot` (era 2); no text is missing or clipped — known label-engine limit.
- Console errors: zero in all six rows — pass.
- Era gating: part signatures for **era 4** and **era 11** are identical between this candidate and the eras candidate (`early-gating.json`) — pass. No code path for eras 4–11 was changed except the deliberate era-3 arch removal.

**Rejected visual sub-elements (preserved, not claimed)**
- The era-1 north qibla **marker close** is unreadable under the roof shade: it is a flat light panel, not a recess, but the close plate cannot verify its legibility. The qibla **wall/turning** is verified by the plan, the north-bay roof and the `qibla1` label; no interior is exposed.
- The household **west-face door linings** are unreadable in the single dawn key (the east row's court face is shaded). The lit exterior plate verifies the row's massing, plinth and roof edge; the door linings remain geometry-only, not a visual claim.

## Verdict

- **6.2 — checked for the stated core:** palm-trunk columns, roof supports/coverings, enclosure/qibla wall and three doors, suffah, household exteriors, closed chamber, labels/honorifics, extents/counts and era gating all pass the six-row probe and the era-4/11 signature gate. This is a private craft pass, not owner acceptance.
- **Recorded limits:** the era-1 north-qibla marker close remains unreadable in shade; the household west-face door linings remain geometry-only in the single dawn key; and three portrait labels collide. These do not alter the wall/roof turning, massing, chamber closure or plan verification.
- **6.3–6.5 remain open.** No transition, keep-out, present-camera or owner gate is closed here.

## Files and hashes

| File | sha256 |
| --- | --- |
| `.taste-skill/scene-craft-masjid-early.js` | `63ec0b971ac11377902400750cae44990d68f77b953687048e6a55f177b2410c` |
| `.taste-skill/probe-scene-craft-masjid-early.mjs` | `d338aee6d4e5b52f3df59e5ebaf539133713827f954c619fdffc3bc9a5421718` |
| `.taste-skill/probe-scene-craft-masjid-early-gating.mjs` | `731552b64417778c63ef4ee16192be96c857a21ff7ce7d19c8d0f285832a35c8` |
| `evidence/mosque/early-result.json` | `d54155d40384260c65662d5aee997ab2d25e7f69e450c805a715f42121f95484` |
| `evidence/mosque/early-gating.json` | `a4d8c82bc5c36f09137d8d3854afa2390e72c6d669a08409efd474ac032324a4` |

All plate hashes are in `early-manifest.json`. Matched plates: `early-era{1,2,3}-{desktop,portrait}.jpg`. Details: `early-era{1,2,3}-detail-*.jpg`, `early-era{1,2,3}-qibla-*.jpg`, `early-era{2,3}-northdoor-*.jpg`, `early-era{2,3}-suffah-*.jpg`, `early-era1-households-*.jpg`.
