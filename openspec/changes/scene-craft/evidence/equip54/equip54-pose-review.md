# equip54 pose review — crowd grip formula fixes in a private engine copy

Private only. The public `app/js/engine.js` on disk is untouched (SHA-256
`89172848…a5e`, verified before/after). All work happened in
`.taste-skill/equip54-engine-copy.js`, generated from the public file by
`.taste-skill/equip54-make-engine-copy.mjs` (anchor-asserted, fails loudly on
drift). No timing values, counts, placements, weapons or figures were added
or changed; diff vs public is exactly three hunks, all origin/rotation only.

This continues `equip54-review.md` (bench/cast/banner proof, not repeated):
it fixes only the three measured live-field pose defects left open there.

## The three hunks (private copy diff vs public engine.js)

1. **Spear origin (non-sword men).** The instance origin is slid
   perpendicular to its own axis so the shaft line passes through the weapon
   hand centre (exact arm-matrix hand offsets; lite hand point
   `(0,-0.49596,0.06476)` derived from the merged `armSoloGeo` transform).
   The along-axis component — the grip point including the thrust slide —
   and every angle (`spS2/spC2` lean, `spSlide`, `tk` pulse) are unchanged.
   Sword-swing men's braced spears are deliberately untouched.
2. **Sword origin.** `hz * dir` mirroring removed; origin is the exact hand
   centre from the arm matrix for both lite and non-lite, backed off
   0.02 m along the sword axis so the grip-cylinder centre sits in the fist.
   `bladeS/bladeC` (wrist cock) unchanged.
3. **Flight-arrow rotation only** (`particles.updateArrows`): yaw/pitch from
   the velocity derivative of the existing arc instead of the
   `0.35 - cos(pi*t)*0.6` pitch formula. The position and `t`-progression
   lines are byte-identical in the diff — trajectories and timing cannot
   change; only arrow orientation does.

Algebra verified numerically before probing: hand-formula and sword-grip
errors ≤ 4.5e-16 m over a sweep of arm angles/yaws/scales, both sides,
lite and non-lite; spear perpendicular projection preserves the along-axis
component exactly.

## Measured results (live fields, clash seek, desktop + portrait)

Spearmen = sampled men with no drawn sword grip within 0.10 m of the weapon
hand (sword-swing men reported separately as "braced"). Phone pages use LOD
half-updates: roughly half the sword instances are live at sample instant;
medians are over the live half. Sword pairing by slot-count ratio (proximity
pairing is LOD-stale on phone).

| Field / crowd | Spearmen axis med/max: before → after | Sword grip→hand med/max: before → after |
|---|---|---|
| Badr 313 (dir −1) | 0.281/0.506 → **0 / 0** | 0.478/1.032 → **0 / 0** |
| Badr 1000 (dir +1) | 0.344/0.436 → **0 / 0** | 0.029/0.075 → **0 / 0** |
| Uhud 700 | 0.281/0.344 → **0 / 0** | 0.025/0.073 → **0 / 0** |
| Uhud 3000 (dir −1) | 0.164/0.503 → **0 / 0** | 0.424/0.915 → **0 / 0** |
| Khandaq 3000 lite | 0.216/0.248 → **0 / 0** | 0.050/0.094 → **0 / 0** |
| Khandaq 10000 lite (dir −1) | 0.125/0.482 → **0 / 0** | 0.470/1.066 → **0 / 0** |

Portrait values are the same pattern (after: 0 / 0 everywhere; before:
spearmen 0.06–0.28 med — LOD-stale pairs soften the before-control on phone,
sword dir=−1 medians 0.35–0.49 unchanged). Full per-page numbers in
`equip54-pose-capture.json`.

- **Rates (Badr desktop, before/after):** at 0.5×/1×/1.5×/2× the after-mode
  medians stay exactly 0; before-mode defective medians reproduces at every
  rate (spear 0.26–0.35, dir=−1 sword 0.43–0.49). Scrub-away-and-back reseek
  after-mode: 0 / 0.
- **Reduced motion (after, desktop, all fields):** 0 / 0 everywhere; swords
  drawn normally under reduced motion (pose formulas do not branch on it).
- **Counts/cost:** men and sword-slot counts identical before/after on every
  crowd (313/83, 1000/280, 700/210, 3000/868, 3000/868, 10000/2985);
  `BATTLE.info()` identical where recorded (e.g. Uhud phone 119 calls /
  2,354,022 tris, Khandaq 163 / 6,179,244 — both modes).
- **Errors:** zero console errors on all 15 pose pages (12 live + 3 reduced)
  and both flight pages.
- **Braced spears (sword men, by design untouched):** axis medians
  0.14–0.46 m both modes — the spear is a braced spare while the weapon hand
  chops; not counted against the spear fix.

## Flight pitch (hunk 3)

Live sampling was inconclusive twice (CDP/in-page timer gaps of 3–13 s ≫ the
0.8 s arrow lifetime under software-render load; intervals correctly gated
out, zero accepted pairs — recorded in `equip54-flight-probe.mjs` runs).
Validation is therefore analytic + diff (file
`equip54-flight-analytic.mjs`, exact transcription of both formulas over the
real Uhud/Badr spawn ranges):

| Volley case | Public formula angle(axis, velocity) | Copy formula |
|---|---|---|
| Uhud flat (len 19) | median 17.4°, max 31.5° | **0°** (≤1e-6°) |
| Uhud long (len 35) | median 1.3°, max 24.3° | **0°** |
| Uhud scatter (len 23) | median 14.8°, max 32.6° | **0°** |
| Badr (len 12) | median 14.9°, max 21.1° | **0°** |

Positions are byte-identical (diff shows only the two rotation lines
replaced), so flight timing/trajectories are unchanged by construction.
One live volley screenshot after-mode: `equip54-flight-after-uhud-volley-desk.jpg`
(scene intact, zero errors).

## Files

| File | SHA-256 |
|---|---|
| `.taste-skill/equip54-make-engine-copy.mjs` | `9018b0f8b0766097d57fda1eca7cde47087be0923bf33fb7e251295643b7064c` |
| `.taste-skill/equip54-engine-copy.js` | `21417902fa98adb01b1f139db7319bd52e4f3fceadb1361c2757096bf6f2fd0e` |
| `.taste-skill/equip54-pose-probe.mjs` | `79f3d22008a27122fc3ef0ac8bfe24f10ad83dab052624fcfe5bd16e89f0512e` |
| `.taste-skill/equip54-pose-capture.json` | `9362a6f321245eb5886329196eed88632fe28cd38f0fe33dbc0e795d51a81cb6` |
| `.taste-skill/equip54-flight-probe.mjs` | `cf385644bf44dc905cfb836c3d1870476fa1549cca0fea36abf2ca4510cde96d` |
| `.taste-skill/equip54-flight-analytic.mjs` | `284f7581fae5c5ac9913a53d79e4c7282d971d87022fa6e6ba3f58d8597dfde0` |
| `.taste-skill/equip54-pose-review.md` | this file |

Screenshots: `.taste-skill/inspect/equip54-pose-{before,after}-{field}-{desk,phone}.jpg`
(11 of 12; after-Uhud-desktop timed out twice — phone counterpart genuine),
`equip54-flight-after-uhud-volley-desk.jpg`. Crowd validation was run on the
2-hunk copy (`4b60986e…`); the final 3-hunk copy was re-spot-checked on
Badr-desktop-after (identical zeros, rates + reseek included) — the flight
hunk touches a disjoint code path (`updateArrows`).

## Verdict on 5.4

**Still do not check 5.4 as written** — but the blocker list is now short and
explicit. Passing with measured evidence: standards, cast swords/spears/
shields (previous pass), crowd spear alignment, crowd sword grips on both
sides including lite hand offset, arrow geometry + stuck seating, flight
orientation (analytic + diff proof; live sampling inconclusive).

Remaining, by prior measurement and unchanged here:

1. **Uhud draw hand → string ≈ 0.35 m** — needs an animated two-part string
   in the archer update (choreography/structure, not origin-only). Separate
   verdict required.
2. **Crowd shield racks** have no per-man grip by design (rim ≈ +0.30 m).
3. **Band shoe terrain offsets** at build XZ (placement, not pose formula).
4. Sword-men's braced spears are intentionally not in either hand.

Recommendation stands: split 5.4 — the geometry/pose portion (previous
candidate + this copy) is ready for owner visual review and adoption
decision; item 1 above is the only remaining weapon-contact failure, and it
needs its own scoped change. `node --check` passes on all touched scripts;
no public file was modified.
