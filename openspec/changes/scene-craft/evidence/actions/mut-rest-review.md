# Muʿtah remainder — private candidate review (`mut-rest-*`)

**Scope.** Advance beyond the retained standard-seating/replay subset
(`after-mutah-actions.*`, MUT-011–014/016 sampled subset) to the full remainder:
succession contact/read (MUT-011–014 + MUT-016 rise), nine-sword close
composition (MUT-016), night flanks/withdrawal (MUT-017, with MUT-018 labels),
and return (MUT-023). Private only: no public `app/js`, ledger, route,
label text, timing, count, site, or checkbox was changed. Standards-only
depiction throughout; no new named figure, person, sword, or event.

**Probe.** `.taste-skill/mut-rest-probe.mjs` builds the candidate in memory
from the current public sources and serves it on a private page.
Candidate deltas vs public `mutah.js` (diff-verified):

1. Retained subset re-applied: transformed-vertex standard seating, static
   identity cloth, seek-only `dt=0` engine reset.
2. Row-aware succession shots (all three standards + next upright in frame per beat).
3. Phased MUT-017 choreography in `bandXZ`: night flank widening
   (t 0.10–0.40), centre advance 4 m, enemy hold to t 0.58 then back,
   ordered withdrawal (t 0.52–0.84), return decay in phase 6; matching
   gait (`bandSpeed`/`marchK`) and continuous cavalry anchors (no phase-boundary pops).
4. `nightK` clamp fix (below).
5. Reckoning return beat (phase 6, t 0.60–0.82); portrait-only v4 reframe to the proven south grid camera.

**Hashes.** Public `mutah.js` `8bf0b1db…1107`, public `engine.js` `89172848…a5e`
(unchanged throughout; verified at start and end).
Candidate engine `10212f1b…2219` (seek-reset only).
Candidate mutah: v2 `ab1e1544…8bf`, v3 `63a53ab3…ddd5`, v4 `ac967ce8…ef44b`
(v3→v4 diff is one portrait shot line). Desktop evidence is v3;
portrait evidence is v3 except 6-0.71, which is v4.

## Public bug found and fixed in candidate: `nightK` blowout (MUT-017 phase)

Public `mutah.js:836` feeds an unclamped argument to the cubic `easeIO`
past the dawn window: `nightK` is −1.09 at t 0.75, −10.84 at t 0.90 and
−27.10 at t 1.00, driving sun to 9.7×/22.7× and hemi to 3.2×/7.3×.
Both viewports, in separate boots, rendered phase 5 t 0.90 as white-out
(`mut-rest-v2-desktop2-5-0_9-desktop.jpg`,
`mut-rest-v2-portrait-5-0_9-portrait.jpg` — retained as rejected evidence).
Candidate clamps the argument (`clamp01((t-0.44)/0.18)`); dawn now ends at
t 0.62 as authored. Desktop and portrait t 0.90 frames are normal daylight
(`mut-rest-v3-desktop2-5-0_9-desktop.jpg`, `mut-rest-v3-portrait3-5-0_9-portrait.jpg`).

## Per-action verdicts

### 1. Succession MUT-011–014 + MUT-016 rise — PASS (both viewports)

- Desktop beats show the row: falling standard + next upright together at
  every handoff (t 0.10/0.27 Zayd, 0.42/0.54 Jaʿfar take/hands, 0.64 Jaʿfar
  falls, 0.80 Rawāḥah falls, 0.90 Khālid rising).
- Portrait v2 beats 1/3/4 cropped the focal standard (t 0.27 Zayd off-frame
  right, t 0.80 Rawāḥah cloth cropped, t 0.90 Khālid absent) — recorded as
  failures, then fixed by v3 portrait reframes (look centred on each fall
  arc: Zayd −10.5, Rawāḥah +7.5, Khālid +16.5). V3 frames show upright,
  falling, and rising standards fully in frame at both beats sampled.
- Contact: worst visible-standard transformed-vertex clearance across all
  52 captured rows is −2.1e-17 m (floating-point zero); dense sweeps
  (phase 3 every 0.08, phase 4 samples) worst −1.7e-17 m. No penetration,
  no floating. This is ground seating of standards — no hand contact is
  claimed, per standards-only depiction.
- Labels/honorifics unchanged; falls read by standard + event label
  (e.g. “Zayd (RA) falls”, “Jaʿfar (RA) falls · fifty wounds, none in his back”).

### 2. Nine swords MUT-016 — sites PASS; exact close REJECTED

- All nine existing sites preserved: `siteCount` 9 and reported count 9 in
  every row; no site moved, added, or removed. Sword vertex clearance
  −0.1198 m is the planted grip below grade (by construction), not a float.
- Grid projections: 9/9 sites in-frame in 9 of 10 sword-grid captures
  (portrait B-s-low 8/9).
- **Visual count fails everywhere.** All ten grid captures (5 desktop +
  5 portrait azimuths/heights) plus both authored beats were inspected at
  full resolution: at best 7–8 gold-guard blades are confidently countable;
  the 9th is occluded by Khālid's shield/pole from southern azimuths and by
  the pole from northern ones; three shortened blades are near-invisible;
  radial blade yaw leaves several edge-on from any single azimuth; and the
  standard's own three base spears are indistinguishable false positives.
  No camera-only change can resolve occlusion + false positives without
  moving sites or altering geometry (both excluded here; geometry is task 5.4).
- **Verdict: the exact nine-sword close composition is explicitly rejected.**
  The carrier that remains is the wider field read (banner + broken-sword
  cluster + “nine swords break in his hand” label), as in the retained subset.
  This failure is preserved in evidence, not hidden.

### 3. MUT-017 night flanks / withdrawal — PASS (with recorded portrait limit)

- Measured band trajectory (both viewports identical): hold to t 0.10 →
  outer bands ±30→±37 and centre −48→−44 by t 0.40 (night shift, in the
  “at night the flanks shift” label window) → enemy holds z 18 through
  t 0.58 (hesitation) → Muslim withdrawal −48→−86 during t 0.52–0.84 →
  enemy backs 18→24 by t 0.90. Desktop t 0.58/0.75/0.90 frames show the
  widened, separated blocks withdrawing in order; enemy holds north.
- Portrait night frames (t 0.05/0.18) keep the south ranks cropped by the
  frame bottom — recorded as a limit; banners, labels, and the measured
  lateral motion still carry the beat, and t 0.38–0.90 portrait frames read.
- The `nightK` clamp (above) is part of this verdict: without it the last
  third of the phase whites out.

### 4. MUT-023 return — PASS (both viewports; portrait via v4)

- Phase 6 bands move −86→−106 southward (widening decays ±37→±30), reaching
  −105.6 by t 0.71 inside the “the army returns to Madinah” label window.
- Desktop authored east beat (t 0.60–0.82) keeps the mass in frame marching
  south across the frame; the south return-grid diagnostic
  (`mut-rest-v3-desktop3-returngrid-south-desktop.jpg`) is stronger
  (army foreground, memorial/standards mid-distance, return label, enemy far).
- Portrait v3 east/south mis-aim (mass-only frame, no label) failed and was
  replaced in v4 by the proven south grid camera:
  `mut-rest-v4-portrait-6-0_71-portrait.jpg` shows army, fallen standards,
  memorial pennons, return label, and enemy together.
- Memorial beats (phase 6 t 0–0.60 and 0.82–1.0) pass at both viewports;
  verse/northern-road labels land in the closing wide shot.

## Determinism, reduced motion, errors — PASS

- Shuffled-seek story-time signatures (standards, bands, cavalry incl. leg
  instances, swords, memorial) identical at 0.5×/1×/1.5×/2×, desktop and
  portrait (`mut-rest-v3-desktop3.json`, `mut-rest-v3-desktop-reduced.json`,
  `mut-rest-v3-portrait3.json`, `mut-rest-v4-portrait.json`).
- Reduced-motion pages report `reduce=true`, reproduce the identical
  signature (`sameStoryTime=true`), contain no live arrows, and pass all
  four rates at both viewports.
- Zero console errors across all 52 field rows and 17 grid captures.
- Transient headless capture timeouts under machine load (other agents'
  SwiftShader processes) killed several runs mid-way; incremental JSON and
  per-row plates preserved progress, and only missing rows were rerun.
  Those timeouts are environment artefact, recorded here, not scene defects.

## Is the Muʿtah remainder genuinely satisfiable?

- **Yes, privately**, for succession contact/read, MUT-017 (including the
  public `nightK` blowout fix), and MUT-023 return — all pass at desktop
  and portrait with deterministic replay and zero errors, under all
  preserved constraints (nine sites/counts, standards-only, labels,
  honorifics, timing, ledger meanings).
- **No for the countable nine-sword exact close** under the preserve-sites /
  camera-only constraints: rejected above with evidence. Satisfying it
  would require geometry/site changes outside this task's remit (5.4).
- Nothing here is live-adopted; task 8.5 remains unchecked, and owner
  acceptance, full-route regression, and physical-phone measurement remain
  separate gates.

## Nine-sword close — v5 geometry / v6 portrait recapture (2026-12-11)

**Verdict: REJECT the exact-nine authored-close claim. Retain the v5/v6
candidate privately as a subset** (the wider field read: banner + broken-sword
cluster + “nine swords break in his hand” label). Nine blades are **not**
confidently countable in both required authored views. The candidate was
not substituted into the live route; no public `app/js`, ledger, route, or
`tasks.md` file was edited for this verdict.

### What changed since the v3 rejection above

- v5 geometry (task 5.4-style profile only, in `.taste-skill/mut-rest-probe.mjs`
  `buildCandidate`): wider/thicker blades (`0.09×0.86×0.03`), larger gold
  guards (`0.27×0.045×0.07`), taller broken stubs, brighter steel, common
  SE-facing yaw. Sites, grip burial, shield, and banner untouched.
- v6 is a camera-only portrait change on the same v5 geometry: the two
  portrait `swords` shot endpoints moved outward
  (`[29,11,-22]→[32,11,-19]`, `[27,9.5,-20]→[31,9.5,-17]`, plus matching
  `p1` endpoints). Diff v5→v6 candidate `mutah.js` is exactly those four
  portrait endpoint lines; candidate `engine.js` is byte-identical.
- This pass ran only the missing v6 portrait recapture
  (`--views=portrait --rows=4-0.32,4-0.52 --grids=sword`). Desktop rows were
  **not** rerun: desktop shots and geometry are unchanged v5→v6 and the
  desktop evidence hashes still verify (below).

### Hashes (SHA-256)

- Probe `.taste-skill/mut-rest-probe.mjs`:
  `afcd087b45944922c8dcdd90c22de81f32b0531c58386e861129ec0713d0a7ae`
- Public `app/js/mutah.js` `8bf0b1db…d1107`, public `app/js/engine.js`
  `89172848…4a5e` (unchanged; also recorded in both JSONs).
- v5 candidate mutah `181337425b…01fe4`; v6 candidate mutah
  `b045cf987561736572178985847f08cbdcbcd9d451bac2e90cd839b784fdd8ea`;
  v5/v6 candidate engine (identical) `10212f1b…2219`.
  The regenerated `mut-rest-v6-portrait-candidate-*.js` hashes match the
  pre-existing `mut-rest-v6-candidate-*.js` exactly.
- Key plates: desktop authored t0.32 `47aaba62…048c521`, t0.52
  `81f8b8bf…7bee523b23`; desktop E-grid `3e8b6c02…d78`;
  portrait v6 authored t0.32 `e5253ae2…70d61`, t0.52
  `b6def9e3…565066e`; portrait v6 grids A `9e213dc4…`, B `d970600d…`,
  D `f4c57ddc…`, E `7672537a…`, G `fdadfcdc…`. Full hashes recomputable
  from the plate files; JSON `mut-rest-v6-portrait.json` `52715b59…`.

### Counts by eye (strict = blade + gold guard confidently separable)

Required authored views (phase 4 `swords` shot):

| View | Frame | Camera (m) | Sites in frame (proj.) | Visual count | Plate |
|---|---|---|---|---|---|
| Desktop authored (v5) | t=0.32 | [26.42,9.42,-21.42] | 9/9, reported 9 | **8 strict + 1 probable** | `mut-rest-v5-desktop-4-0_32-desktop.jpg` |
| Desktop authored (v5) | t=0.52 | [26.05,9.05,-21.05] | 9/9, reported 9 | **8 strict + 1 probable** | `mut-rest-v5-desktop-4-0_52-desktop.jpg` |
| Portrait authored (v6) | t=0.32 | [31.42,10.42,-18.42] | 9/9, reported 9 | **8 strict + 1 probable** | `mut-rest-v6-portrait-4-0_32-portrait.jpg` |
| Portrait authored (v6) | t=0.52 | [31.05,10.05,-18.05] | 9/9, reported 9 | **8 strict + 1 probable** | `mut-rest-v6-portrait-4-0_52-portrait.jpg` |

The probable 9th in every authored frame is the far site behind the banner
pole: only a blade fragment/guard sliver shows beside the pole, interleaved
with the standard’s own thin base spears and the shield edge. It is not
confidently separable from the pole/spears at full resolution (verified on
enlarged cluster crops). The standard’s three grey base spears were not
counted (no gold guard; false-positive risk). The three shortened blades
are the small L-shaped swords and are counted strict where visible.

Diagnostic grids (phase 4, t=0.48, `setCam` overrides — not the authored shot):

- Portrait v6: A-se-high 9/9 proj. (7 strict + 1 frame-clipped + 1 probable);
  B-s-low 8/9 proj. (one site out of frame; <9 strict);
  D-sw-high 9/9 proj. (blades edge-on/thin from SW; <9 strict);
  G-se-med 9/9 proj. (8 strict + 1 probable, same failure as authored);
  **E-s-top 9/9 proj. — 9 strict**: all nine gold-guard blades separable
  from the top azimuth in portrait.
- Desktop v5: E-s-top 9/9 proj. — **9 strict** on inspected plate/crop.
  Other desktop grids: 9/9 by projection in `mut-rest-v5-desktop.json`;
  not re-inspected this pass (desktop not rerun; hash-valid).

Zero console errors on all v6 portrait rows/grids; deterministic replay and
reduced-motion checks pass in `mut-rest-v6-portrait.json` (transport block).
Sword vertex clearance −0.1198 m is the planted grip below grade, unchanged.

### Remaining blockers / next step (not done here)

- The authored SE azimuth occludes the far site behind pole/shield/spears
  in both viewports; the v6 portrait endpoint move did not cure it
  (8 strict + 1 probable, same as v5 portrait).
- The E-s-top diagnostic azimuth separates all nine gold-guard blades in
  both viewports, but it is a probe `setCam` diagnostic, not the authored
  phase-4 `swords` shot. Adopting a top azimuth as the authored shot would
  be a new shot decision requiring its own capture/review cycle.
- Therefore: exact-nine authored close **REJECTED**; v5/v6 candidate retained
  privately as a subset only. No live substitution.
