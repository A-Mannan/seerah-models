# Closing report (task 7.2)

## Scope of this execution pass

The private figure study was robustness-tested, inspected from every configured camera, reconciled against its melee/bow/near-mass reviews and brought to an explicit acceptance matrix. The turban work was reverted on owner instruction; its existing committed form is retained. No public scene, engine, schema, ledger, asset, audio or UI file was altered in this pass.

## Files behind the candidate

Private lab, ignored by git as required:

- `.taste-skill/figure-craft.js` — original faceless articulated figure, two equipment kits, weapons, contact actions, rig bake and instanced formation.
- `.taste-skill/figure-lab.html` — loopback/research viewer with absolute seek, play/pause/rates, reduced motion and `LAB` diagnostics.
- `.taste-skill/probe-figure-craft.mjs` — pose/contact/action/view capture and costs.
- `.taste-skill/probe-formation.mjs` — same-rig instancing, clip identity, batches, replay and payload/cost.
- `.taste-skill/probe-robustness.mjs` — task 5.3 tests and state-leak regression proof.
- `.taste-skill/probe-inspection.mjs` — task 5.4 all-angle/material/rights/route tests.

The only rig change in this execution pass is in `pose()`: restore the authored spear-shaft translation and identity arrow transform before selecting the action, preventing the previous action's conditional transform from leaking into a new one. The previous accepted turban and all contact geometry are unchanged. There is **no `app/` change** from this work; the earlier committed `app/js/mounts.js` is not loaded by a public route and was not touched here.

## Current canonical evidence

- Figure pose/contact/cost plates at both viewports: [figure-v1-probe.json](figure-v1-probe.json), [current-form review](current-form-review.md).
- Sword/spear full-cycle reviews: [melee-review](melee-review.md), [melee-v1-probe.json](melee-v1-probe.json).
- Bow/string/arrow cycle: [bow-review](bow-review.md), [bow-v1-probe.json](bow-v1-probe.json).
- Near/mass and existing control comparison: [private-review](private-review.md), [formation-probe.json](formation-probe.json), [existing-controls.json](existing-controls.json).
- Robustness and final inspection: [robustness-review](robustness-review.md), [robustness-v1-probe.json](robustness-v1-probe.json), [inspection-review](inspection-review.md), [inspection-v1-probe.json](inspection-v1-probe.json).
- Acceptance synthesis: [acceptance-matrix](acceptance-matrix.md), [owner verdict register](owner-verdicts.md).

## Explicitly rejected / closed candidates

- Inflated smooth figure, separate sausage-like fingers and necktie shamlah: rejected, [visual reset](visual-reset.md).
- Shortened stride, deepened static garment, slow-shuffle front-ease variant: measured and rejected rather than presented as cloth collision, [self-review](self-review.md).
- Screen-space `depthWrite=false` trouser mask and robe `renderOrder=1`: rejected after visual comparison; shadow stain, leg/leg depth ordering failure and impossibility in the single-material instanced path. Reverted in commit `d390414`.
- Broad/flat re-dressed turban attempts of 2026-11-20: **owner said the existing turban was fine** and instructed a revert. Existing turban accepted and now closed to rework. Intermediate private scripts were removed.
- Imported face-bearing `Adventurer.fbx` and optional Quaternius weapons: not adopted. No unrelated alternate bow model, human clip or paid asset was used.

## Three weakest known limits

1. **Walking cloth/leg incompatibility.** The static long garment still allows advancing trouser vertices through the front; the measured peak is `+.25078 m` against `.112 m` cloth front. This is a design issue, not something a numeric probe can certify away. Task 2.4 stays open.
2. **Authored low-poly transitions.** Single angular fists, sleeve/elbow transitions, faceted head/neck and schematic draw posture remain visible at 100% in some views. The contacts are provably attached, but anatomical fidelity is neither asserted nor obtained by importing an unapproved model.
3. **Missing acceptance and device gates.** Only the turban is explicitly owner-accepted; mailed head, overall walking form and field adoption are not. No physical mid-tier phone exists for continuous performance verification. Portrait measurements are emulation and must not be promoted to mobile acceptance.

## Verification of final scripts/probes

- `probe-figure-craft.mjs`: zero console errors; stance `0` flat / `.000395` slope, weapon and attachment tolerances, repeatability, all-speed checks; idle **14 / 3,038**, sword **18 / 3,372**, spear **15 / 3,140**.
- `probe-formation.mjs`: six batches in each formation, zero mixers, near/baked comparison ≤`1e-5`, no clip identity mismatch; near costs meet the private `≤3,500` triangle / `≤16` added-call targets at both viewports.
- `probe-robustness.mjs`: all 26 executed checks pass, covering rapid action churn, deterministic shuffled scrubs, replay, pause, four rates, reduced motion, resize/orientation, hidden-tab resume, accumulation and interactivity.
- `probe-inspection.mjs`: **244** angle/action/kit checks plus formations; no face/identity, textures, transparency or skinning; only standard rig materials plus the two basic-colour string spans; zero executable public route reference; five scripts pass `node --check`; no console errors.
- `openspec validate battle-figure-craft --strict`: valid.

## Public routes and rights

No `app/` source file, asset or ledger entry is changed by this execution pass. There is no new public version/build string, public lab link, new dependency, downloaded model, face texture, synthetic audio or paid service. Three.js remains the existing read-only MIT dependency. The optional local weapon GLBs and face-bearing FBX stay unadopted under [baseline-and-rights](baseline-and-rights.md); their unresolved receipt/validation limitations remain listed rather than silently upgraded.

The public before/after capture and field budget tasks in 6.3 are **not executed** because no approved anonymous figure or ledger-backed field role exists to integrate. A field fallback has therefore not been added to manufacture completeness. Actual mobile work remains [unexecuted here](device.md).

## Next work / open gates

1. **Owner/design decision:** walking remains unaccepted under static cloth. Either approve a static-cloth limitation and a lower gait target, or commission a deliberately simple garment/ease redesign with known tradeoffs; do not continue invisible masking experiments.
2. **Owner visual verdicts:** mailed helmet, sword, spear, bow and instanced representation, recorded explicitly in [owner-verdicts](owner-verdicts.md).
3. **Only after a complete acceptance:** choose a ledger-backed anonymous field role, reconcile depiction permissions, integrate a failure fallback, and run field before/after/regression/route checks for 6.2–6.3.
4. **Only when hardware exists:** perform the named-device 390×844 interactive run and record real fps, stalls and memory for 6.4.
5. **7.3:** obtain explicit owner approval for a particular local commit before committing this record and private implementation; request push approval separately. Nothing is pushed.

This change is **not archived** and is **not ready for public field adoption**.
