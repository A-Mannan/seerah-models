# equip54 review — scene-craft 5.4, missing field-prop portion

Private candidate only. No public file, ledger, route or checkbox was edited;
all substitutions happened in served-source memory inside `equip54-probe.mjs`.
Combat timing, counts, placements and choreography are unchanged in both
modes (verified: banner/stuck/cast-grip counts per field are identical
before/after — Badr 32 banners/30 stuck, Uhud 9/20, Khandaq 6/40).

## What figure-lab already fully covers (not redone here)

From `battle-figure-craft` evidence (`.taste-skill/figure-craft.js`):

| Lab item | Proven result | Source |
|---|---|---|
| Sword grip + shield mount | 0 m max sampled error | melee-v1-probe.json |
| Spear primary/support grips, tip/butt/axis | ≤ 8.4e-16 / ≤ 2.3e-15 m | melee-v1-probe.json |
| Bow drawing hand / string / arrow tail / nocks | ≤ 3.3e-16 m (nocks ≤ 5.6e-8 m) | bow-v1-probe.json |
| Release identity/trajectory after shuffled seeks | ≤ 3.4e-16 m | bow-v1-probe.json |

Figure-lab has **no standard/banner builder at all** (grep: only
"MeshStandardMaterial" hits), no pooled flight arrows, no stuck arrows, and
none of the three field grip paths (cast `makeFighter` arms, instanced
crowd, Uhud instanced bows). Exactly that remainder is what this candidate
builds and measures.

## Files

| File | SHA-256 |
|---|---|
| `.taste-skill/equip54-gear.js` | `756c7dbc290efa1cae021cf5fe95bb18e5f62e2d07c914835406780789d17452` |
| `.taste-skill/equip54-lab.html` | `309d7f1314550fcbb1bca18ffab94f33e9587fd7cb0d849a7c245c7eb84a1fdf` |
| `.taste-skill/equip54-lab.js` | `8dcb2237d67a738a7b8441f437f46444666d9ddb4bb1a718f3f5e159ae3236d9` |
| `.taste-skill/equip54-probe.mjs` | `1a1033cdefacbf08b4f72172a7636d576d5c8ad2f91fa24a624b3b38c2a5d63f` |
| `.taste-skill/equip54-capture.json` | `c9a126da5d38fc1226974eb8b5e7a1db9b3a15b683306ed0e530954bd19678f7` |
| `.taste-skill/equip54-review.md` | this file |

Inputs read-only: `app/js/engine.js` `89172848…`, `badr.js` `c1e84df8…`,
`uhud.js` `90f07cc1…`, `khandaq.js` `e06c6ab5…`, `figure-craft.js` `12a6788b…`
(full hashes in capture.json `inputs`; its `probe` hash predates the
resume/guard-only edits — measurement strings are unchanged since).

Screenshots: `.taste-skill/inspect/equip54-bench-{before,after}-{overview,
standards,champions,fighters,arrows,bow}-{desk,phone}.jpg` (24, prior
deterministic runs) and `equip54-live-{before,after}-{field}-{shot}-{desk,
phone}.jpg`. Failed/stale captures are listed under Gaps, not counted.

## Candidate (after mode), scoped to the missing portion only

- Cast weapons: candidate spear (socket wrapping shaft+tip, butt overlap
  0.05 m), sword (guard seated on hilt, blade overlap 0.02 m, pommel seated
  0.019 m), shield (disc back on forearm front + leather strap). Group
  origin moved from arm-local `(0,-0.58,0.06)` to the hand-sphere centre
  `(0,-0.58,0.02)`. Same envelopes (spear tip 1.87 / butt −0.37, blade tip
  0.76, disc r 0.30). Materials are the public `cast.mats` Lambert palette.
- Banners: bar extended through the pole (right end fixed), cloth left edge
  onto the pole surface and top edge up to loops/bar, rose seated proud of
  the pole, tassels raised to the bar, band-spear collars socketed over
  blade bases, band shields lowered so the rim rests at −0.01 m local.
- Event standards: tip cone overlapped onto the pole, cloth edge onto pole.
- Arrows: socket + binding added at the existing joints; envelope identical
  (tip z 0.59, tail −0.46). Stuck Badr/Khandaq arrows re-seated by head tip
  (−0.09 m) via served-source insertion after their existing rotation line.
- Uhud bow geometry: string made nock-to-nock exactly (half-span 0.60 at
  z −0.02). Limbs, grip, placements unchanged.

## Measured results — candidate portion (PASS)

Predeclared thresholds: hand-origin ≤ 1e-4 m; joint gaps ≤ 0.01 m (negative
= embedded/overlapped, i.e. attached); stuck tip −0.09 m by construction;
bench `EQUIP54.audit().bad == []`.

| Measure | Before | After | Verdict |
|---|---|---|---|
| Cast spear/sword hand-origin error (world) | 0.040–0.048 m | **0.0000 m** (all fields) | PASS |
| Cast spear shaft-axis → hand centre | 0.040 m | **0.000 m** | PASS |
| Cast shield disc → forearm axis (world) | 0.114–0.128 m | 0.065–0.073 m (= forearm r + half disc, back face on forearm) | PASS |
| Banner bar left end → pole surface | +0.094…+0.099 m floating | −0.101…−0.106 m (through pole) | PASS |
| Banner cloth → pole surface | +0.073…+0.078 m | −0.005 m (seated) | PASS |
| Banner cloth top → bar / loops | +0.048…0.060 / +0.020 m | +0.003…0.015 m / −0.025 m (overlaps loops) | PASS |
| Banner rose front vs pole surface | −0.015…−0.022 m (buried inside pole) | +0.016 m proud | PASS |
| Banner tassel top → bar | +0.028…0.040 m | −0.007…+0.005 m | PASS |
| Band spear collar → blade | −0.005 m gap | +0.025 m overlap | PASS |
| Band shield rim (local) | +0.0813 m floating | −0.010 m resting | PASS (see live-rim caveat) |
| Event standard tip → pole | +0.010 m floating | −0.010 m overlap | PASS |
| Arrow joints | head overlap 0.01 m, fletch flush | socket overlaps shaft 0.07 / head 0.03 m | PASS |
| Stuck arrows Badr (30) tip clearance | −0.243…−0.312 m | **−0.090 m all** | PASS |
| Stuck arrows Khandaq (40) tip clearance | −0.220…−0.310 m | **−0.090 m all** | PASS |
| Stuck arrows bench (sloped, ×3) | −0.248…−0.310 m | −0.090 m all | PASS |
| Uhud bow string endpoint / nock-line error | 0.010 / 0.005 m | **0 / 0 m** | PASS |
| Console errors (bench + 12 live pages) | 0 | 0 | PASS |
| Counts per field (banners/stuck/cast grips) | — | identical to before | PASS |

## Measured results — field paths the candidate does not alter (FAIL / remain)

These are measured in actual fields, identical in both modes (the candidate
is geometry-only there by design). Medians at the clash seek, desktop.

| Path | Result | Reading |
|---|---|---|
| Crowd spear hand-centre → shaft axis | median 0.16–0.35 m, max ≈0.53 m (all six crowds) | FAIL vs lab discipline. Spear instance pose is independent of the arm pose in `ENGINE.crowd.update`. |
| Crowd sword grip → nearest hand, dir = +1 side | median 0.024–0.027 m, 89–94 % ≤ 0.05 m | PASS at maquette scale. |
| Crowd sword grip → nearest hand, dir = −1 side | median 0.39–0.47 m, ≤2.4 % ≤ 0.05 m | FAIL. Matches the analytic prediction: sword origin uses `hz * dir` while the arm matrix does not mirror — swords detach on the dir=−1 crowds (Badr Muslims, Uhud enemy, larger Khandaq host). |
| Crowd sword grip, Khandaq lite near side | median 0.068–0.073 m | Formula hand point `(0,-0.54,0.07)` vs lite arm end `(0,-0.50,0.02)` — systematic ~0.07 m offset. |
| Crowd shield racks | rim median +0.29…+0.37 m above ground; squad-level instances, not per-man | No grip exists to measure; floating rack by design. |
| Uhud bow grip → baked forearm end | median 0.053–0.129 m, max 0.184 m (5 squads) | Touching at maquette scale (hand+forearm radii ≈0.09 m), not lab-exact. |
| Uhud draw hand → string segment | median ≈0.35 m (all squads/phases) | FAIL. Field string is a fixed box; the draw arm never reaches it. Fixing requires string animation (bow-action choreography). |
| Flight-arrow axis vs velocity | **inconclusive live** (sample gaps ≫ 0.8 s arrow life under load; matched angles are artefacts) | Analytic estimate from `updateArrows`: pitch formula vs arc derivative mismatch ≈5° early flight rising to ≈35° late. Not counted as measured. |
| Band shoe vs terrain at build XZ | Badr −0.087…+0.020 m; Uhud min −0.59 m (one band buried); Khandaq max +0.72 m (band at (56,−20) floats over the trench dip) |Scene placement is group y=0 (no ground-following in the runner); unchanged by candidate. |
| Band shield rim vs terrain (after) | Badr min −0.105 m (partial burial on rises), median −0.012 m | Constant local sink vs undulating terrain. |
| Fallen event standards (Badr ×3) | cloth lowest vertex +0.93…0.95 m (pole leans at 72°, butt ≈0.18 m up) | Unchanged. |
| Uhud stuck shafts (×20) | lowest vertex −0.066…−0.073 m (butt buried by design); no fletch/socket family | Unchanged; different prop family from Badr/Khandaq. |

## Gaps (honest)

- Screenshots: 20 of 24 live captures OK. Failures: `before-khandaq-standard-desk`,
  `after-khandaq-crossing-desk`, `after-khandaq-standard-desk` (CDP screenshot
  timeouts; the desk jpgs at those paths are stale files from an aborted
  earlier attempt and are **not** counted). Phone counterparts for all three
  exist and are genuine. `BATTLE.info()` returned null for Khandaq (eval
  timeout); cost delta is therefore only recorded for Badr (187→181 calls,
  932,898→933,426 tris at differing seek instants — indicative only).
- Bench close-ups are from prior deterministic runs of identical bench/gear
  sources (the final run re-collected bench JSON + overview shots only).
- Pre-merge banner ground clearances are build-position readings; units move
  along plans afterwards (runner does not ground-follow unit y, verified in
  `applyPose`), so readings remain representative but vary along paths.
- Flight-axis live measurement failed methodologically (above); no live
  number is claimed for it.

## Verification

- `node --check` passes on `equip54-gear.js`, `equip54-lab.js`,
  `equip54-probe.mjs`.
- Bench: `EQUIP54.audit().bad == []` after; zero console errors before/after
  at 1440×900 and 390×844.
- Live: zero console errors on all 12 field loads (Badr/Uhud/Khandaq ×
  before/after × desktop/portrait); `battleReady` true on all 12.
- No public diff from this workstream (`app/js/mounts.js` dirty state
  predates it and is another workstream's).

## Verdict on scene-craft 5.4

**Not genuinely satisfiable as written, under its own constraints** — and
this candidate proves the satisfiable subset rather than claiming the whole:

- **Satisfied and verified here:** standards (all joints), cast-fighter
  swords/spears/shields (grip origin 0.0000 m, socketed joints), arrow
  geometry, stuck-arrow seating in actual Badr/Khandaq fields, Uhud bow
  string/nock geometry — all at the figure-lab attachment discipline, with
  zero timing/count/placement changes.
- **Not satisfiable without breaking the stated constraints:** crowd spear
  and dir=−1 crowd-sword grips and Uhud draw-hand/string contact live in
  `ENGINE.crowd.update` / archer pose math (choreography), crowd shields
  would need per-man instances (count change), and flight-axis alignment
  needs a rotation-only change in `ENGINE.particles` update. Each is a
  one-to-few-line engine change, but they are engine choreography changes,
  which 5.4's "do not alter combat timing" and this candidate's
  geometry-only scope exclude.

Recommendation: do **not** check 5.4. Either (a) split 5.4 into a
geometry-only part (this candidate, ready for owner visual review) and an
engine-pose part (crowd grip coupling, dir mirror fix, animated field
string, flight pitch), or (b) explicitly accept maquette-distance
tolerances for the crowd paths. The figure-lab ≤1e-5 m discipline is met
everywhere this candidate was allowed to touch.
