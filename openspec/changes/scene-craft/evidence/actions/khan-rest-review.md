# Khandaq remainder — private candidate review (`khan-rest-*`)

**Scope.** Advance beyond the retained crossing subset (KHANDAQ-011/012/038
standard-contact/replay) to the remaining ledger actions: KHANDAQ-013 Saʿd's
arrow marker, KHANDAQ-016 scouts, KHANDAQ-023 storm tents/pots, KHANDAQ-024
night patrol, and the formation withdrawal (KHANDAQ-025). Private only: no
public `app/js`, ledger, route, label text, count, placement, path, timing or
checkbox was changed. Standards-only ʿAlī/ʿAmr depiction throughout (retained
seating re-applied, no figure added); cavalry path untouched; no new named
figure, person or event.

**Probe.** `.taste-skill/khan-rest-probe.mjs` builds the candidate in memory
from the current public sources, serves it on a private page, and captures
matched before/after field + close plates at 1440×900 and 390×844, transformed-
vertex contact clearances, label/carrier projections, counts, and shuffled-
seek replay signatures at 0.5×/1×/1.5×/2× plus reduced motion.
`.taste-skill/khan-rest-diag.mjs` isolates per-carrier replay divergence.

**Hashes.** Public `khandaq.js` `e06c6ab543b681e5…91f7`, public `engine.js`
`89172848acfe91c7…a5e` — identical at start and end of run.
Final candidate `khan-rest-after3`: khandaq `f3a80fe827455d49…1b711`,
engine `10212f1b03c0c40e…2219` (seek-reset only). Superseded iteration
`khan-rest-after2` (candidate `c35fd6ca…a6561`) is retained as evidence: it
exposed a siege label collision and the portrait-covenant miss fixed in after3.

## Candidate deltas vs public (diff-verified, 70 changed lines)

1. Retained crossing subset re-applied: transformed-vertex seating for
   ʿAlī/ʿAmr standards + seek-only `dt=0` engine reset.
2. KHANDAQ-013: one arrow marker seated at the already-authored label anchor
   (8,−12), visible only in the label window (siege t≥0.62). No figure, no body.
3. KHANDAQ-016/023/024: vertex seating for scouts group, fallen tents and
   pots, and the Ḥudhayfah standard; tents additionally tip about their ground
   edge (pivot compensation) instead of rotating about their centre.
4. HUD stale-transform reset while hidden (diag-isolated, below).
5. Camera beats only: siege third beat behind the line at the anchor;
   covenant scout-tracking beat; storm patrol/withdrawal beat. Phase
   durations, event windows, paths and targets of unchanged beats preserved.

## Per-ledger verdicts

### KHANDAQ-013 Saʿd's arrow — PASS (both viewports, field + close)

- Before: label only; nearest stuck-arrow vertex **6.6–8.8 m** from the anchor
  at every sampled siege frame. The ledger event (CERTAIN: struck by an arrow)
  had no carrier at its authored placement.
- After: the single marker arrow seats at the anchor (clearance floating-
  point zero), label and arrow centred in the new siege beat at t 0.8/0.95
  desktop and portrait; close plates show the stuck arrow with fletching in
  the open ground before the line, trench and enemy beyond. No body, no
  figure, no casualty count touched (`BATTLE.army()` unchanged).

### KHANDAQ-016 scouts (the four) — PASS desktop; portrait pass with arrival limit

- Before: off-frame in every authored covenant shot (projected centres well
  outside NDC at t 0.2/0.45/0.65); contact **−0.034 m** mid-path and
  **−0.157 m** on the storm return slope.
- After: contact floating-point zero at every sample; desktop field frames
  show all four spearmen walking the spur path below the fort at t 0.45/0.65,
  arriving at the gate. Portrait: mid-walk in frame at t 0.45; at t 0.65 two
  of the four are visible at the gate wall corner with the group centre
  in-frame — the remaining pair is momentarily behind the fort corner at the
  arrival instant. Recorded as the portrait limit, not hidden.
- Limit preserved: the merged figures translate without a leg gait (existing
  construction, unchanged); contact is seated, stride is not claimed.

### KHANDAQ-023 storm tents/pots — PASS (both viewports)

- Before: tents penetrate **−0.041…−0.088 m** at rest and **−2.37…−2.81 m**
  fallen (centre-pivot rotation swings half the tent underground); pots
  **−0.208 m** overturned. Field framing (storm shot 1) already contained
  all tents/pots.
- After: edge-pivot fall + vertex seating puts every sampled tent and pot at
  floating-point zero in all phases (rest, mid-fall t 0.38, fallen, reckoning).
  Close plates show tents tipped onto their ground edge and pots resting
  overturned on the sand. Tent silhouettes remain rigid slabs — recorded;
  no geometry redesign attempted.

### KHANDAQ-024 night patrol (Ḥudhayfah standard) — PASS with early-window limit

- Before: standard contact was already sound (**+0.019 m**, root follows
  `heightAt`); the defect was framing — off-frame at storm t 0.38/0.65
  desktop and t 0.5/0.65 portrait in the authored shots, and ~125 m from the
  shot-3 camera when finally in frame.
- After: vertex-seated (floating-point zero); the new storm beat centres the
  standard with both patrol labels at t 0.8 desktop and portrait, with the
  withdrawing band and fallen camp behind it. Limit: the t 0.35–0.5 crossing
  of the trench neck is only at the edge of the line-holds shot in the
  authored sequence (the close diagnostic frames it centrally); the beat is
  carried from t 0.66 by the authored patrol beat.
- Replay cause found by diag: outside phase 5 the standard kept its last
  patrol transform while invisible, so shuffled seeks inherited stale
  matrices. Candidate resets it to its path start while hidden (no visual
  change); diag on the final candidate: all 21 carriers deterministic.

### Formation withdrawal (KHANDAQ-025) — PASS (field)

- Bands move plan z 24 → 66 through the storm (measured positions identical
  before/after; no placement change). Before: the movement itself was framed
  only as background in shot 1, with shots 2–3 looking away.
- After: shot 1 keeps the bands receding behind the falling tents, and the
  new patrol beat frames the east band mass drawing north behind the patrol
  standard (t 0.8 both viewports). The disappearance at storm t>0.88 occurs
  inside the final trench shot with the bands at its frame edge; the
  reckoning then opens on the empty camp and fallen tents under the
  unchanged “the Confederates withdraw” label. The pop timing is recorded,
  not disguised.

## Determinism, reduced motion, errors — PASS

- Before: shuffled-seek signatures non-deterministic at both viewports
  (all rates, reduced motion included).
- After (final candidate): identical story-time signatures (cavalry incl.
  legs/yaw, both crossing standards, patrol standard, scouts, tents, pots,
  Saʿd marker, all six band groups) under shuffled seeks at
  **0.5×/1×/1.5×/2×**, desktop and portrait; reduced-motion pages report
  `reduce=true`, hide storm rain, and reproduce the same signatures at all
  four rates. Per-carrier diag (`khan-rest-diag.mjs`): 21/21 carriers pass.
- Signature scope matches the retained subsets: story-time group matrices.
  Engine-designed wall-clock ambient (rain motion, cloth waver, smoke,
  crowd sway/thrust instance matrices from `performance.now()`) is excluded
  by construction and unchanged.
- **Zero console errors** across all 46 before rows/closes and all 46 final
  rows/closes. Counts preserved throughout: 3,000 Muslims / 10,000
  Confederates / 10 horse, 6 bands, 4 scouts, 4 storm tents, 3 pots.

## Is the Khandaq remainder genuinely satisfiable?

- **Yes, privately**, as sampled contact/framing/replay subsets for
  KHANDAQ-013, KHANDAQ-016, KHANDAQ-023, KHANDAQ-024 and the withdrawal —
  inside all preserved constraints (counts, placements, paths, labels,
  honorifics, standards-only depiction, no invented event: the single Saʿd
  arrow occupies the anchor the scene already authored for this CERTAIN
  ledger event).
- Recorded limits, none hidden: portrait scout arrival partially occluded;
  patrol trench-crossing only edge-framed before t 0.66; scout translation
  without gait; rigid tent slabs; withdrawal disappearance timing at the
  frame edge. Cavalry body/leg grounding and riding silhouette remain
  unaccepted from the retained subset and were not in scope here.
- Nothing is live-adopted; **8.5 remains unchecked**. Owner acceptance,
  combined whole-frame review, full-route regression and a named
  physical-phone run remain separate gates.
