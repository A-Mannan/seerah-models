# Human and event action review

**Scope:** private `scene-craft` candidates only. No live route, public scene module, ledger, label, count or camera has been substituted. Visual inspection is required in addition to the numerical probes.

## Uhud archer descent — retain the private candidate

**Evidence:** [before JSON](before-uhud-descent.json), [after JSON](after-uhud-descent.json), [desktop after plate](after-uhud-descent-desktop.jpg), [portrait after plate](after-uhud-descent-portrait.jpg), and the unobstructed [desktop](after-uhud-descent-close-desktop.jpg) / [portrait](after-uhud-descent-close-portrait.jpg) close views.

The candidate corrects the leg meshes' hip-relative local coordinates and then solves the descending men's alternating support feet against the scene's own terrain sampler. It does not lift the whole body to conceal contacts or change the long static qamīṣ. The tenth squad's later fall choreography is reported separately rather than being counted as descent walking.

- All **40** descending archers still arrive; **10** crest holders remain.
- Sampled descent support-foot error is **0.000 m** at the recorded frames; worst sampled descent swing clearance is **−0.022 m**.
- Maximum arrival error is **0.000 m** and the shuffled-seek matrix comparison is deterministic at both viewports.
- The final close camera shows the feet and lower legs without the earlier foreground-rock occlusion. The figures retain their existing faceless bodies, bows and formation positions.
- The all-squad aggregate still includes the separate falling squad and must not be cited as a walking-contact result. At 50 s its reported support error is **0.075 m**; that fall remains an event-review defect, not a hidden pass.

- The expanded fixed-snapshot transport run passes at both viewports: **0.5× / 1× / 1.5× / 2×** all reproduce identical story-time matrices after shuffled seeks; reduced-motion pages report `reduce=true`, reproduce the same descent and contain **zero live arrows or console errors**. [Reduced desktop](after-uhud-descent-reduced-desktop.jpg) and [reduced portrait](after-uhud-descent-reduced-portrait.jpg) frames were inspected as whole-field compositions; the close contact evidence remains the separate unobstructed pair above.

**Open gates:** the later station attack/rally/fall actions, other fields' human combat, combined whole-frame review, owner visual acceptance, full route regression and a named physical-phone run. This verdict completes the descent's sampled transport/contact subset but does not close task 8.3 or authorise public adoption.

### Uhud remainder — private mechanics subset (`uhud-rest-*`)

Evidence: [uhud-rest-review.md](uhud-rest-review.md), before/after JSON and 76 matched plates.

- Tenth-squad fall, station attack, rally/raised standard, cavalry-wheel seating and bow-release synchronisation pass their sampled contact/replay subsets at both viewports: fallen/station/standard/horse vertices seat at **+0.002 m**, arrows originate at each grip (**0.000 m**) on a pure story-time cycle, shuffled seeks are deterministic at all rates, reduced motion has zero live arrows, and console errors are zero.
- A real merge bug was found and fixed privately: station ring fighters and `raisedStd` had been baked into the static merge with zero meshes, so their falls/swings were invisible live.
- **Visual limits remain rejected:** bow close pose is stiff (vertical bow, horizontal draw arm), gallop legs dangle, a fallen-standard shoe can hover when seated by spear tip, portrait crest field framing is edge-cropped, and portrait turn still crops the station pole. Mechanics/contact pass is not close-range action acceptance.
- 8.3/8.5 remain open for those visual defects and cross-field combat; no public file was edited.

## Khandaq crossing — retain the private standard/replay subset

**Evidence:** [before JSON](replay-before-khandaq-crossing.json), [after JSON](replay-after-khandaq-crossing.json), matched [desktop](replay-after-khandaq-crossing-desktop.jpg) / [portrait](replay-after-khandaq-crossing-portrait.jpg) sheets, and unobstructed ʿAlī (RA) standard close-ups at [desktop](replay-after-khandaq-crossing-close-ali-advance-desktop.jpg) / [portrait](replay-after-khandaq-crossing-close-ali-advance-portrait.jpg) and ʿAmr's fallen standard at [desktop](replay-after-khandaq-crossing-close-amr-fallen-desktop.jpg) / [portrait](replay-after-khandaq-crossing-close-amr-fallen-portrait.jpg). Fixed inputs: Khandaq SHA-256 `e06c6ab543b681e5052c82f49dadb11388f92735d5dc50cf8334b3a8050b91f7`, engine SHA-256 `277f32970276580ca0ddf5cfcc9ff266849220039f06283a6b6ac8c8bf7283cd`.

The candidate combines the clearer three-beat crossing cameras with two measured repairs. It does not add a named figure or change the ledger-backed standards-only depiction, cavalry count/path, event timing, labels or honorifics.

1. **Standard seating:** transformed mesh vertices—not a fixed root offset—are seated against the scene's terrain sampler. Before, ʿAlī's (RA) upright standard had **0.327–0.399 m** minimum vertex clearance in the sampled advance/return frames and ʿAmr's settled standard had **0.155 m**. After, both report zero within floating-point precision at every sampled field and close frame. The replacement close cameras show the actual bases and fallen pole without looking through foreground ranks; the earlier obstructed close evidence is not reused as a pass.
2. **Seek determinism:** the live cavalry yaw smoother used the previous frame's `dt` during `BATTLE.seek()`, so identical story times depended on the preceding seek. The private engine response resets `dt` only for the seek call and restores it afterward; normal playback turns are unchanged. Shuffled replay and **0.5× / 1× / 1.5× / 2×** comparisons now pass at both viewports. Reduced-motion pages report `reduce=true`, hide storm rain and reproduce the same story-time transforms, also at all four rates. There are **zero console errors**.

**Decision:** retain privately for KHANDAQ-011/012/038's standard-contact and deterministic-replay subset. The three-beat framing is useful, although some portrait field views still contain heavy foreground ranks. **The cavalry body/leg grounding and riding silhouette are not accepted**: the close views still expose crude lower-body relationships, and the group-bounds/root-ground metric is not a hoof-contact proof. Saʿd's marker, scouts, tents/pots, patrol, withdrawal, whole-frame combination, owner acceptance, full route regression and a named physical-phone run remain open. This does not close 8.3 or 8.5 and does not authorise live adoption.

### Khandaq remainder (`khan-rest-*`) — Saʿd/scouts/storm/patrol/withdrawal pass privately

Evidence: [khan-rest-review.md](khan-rest-review.md), `khan-rest-after3.*` (final; after2 superseded for two framing defects), per-carrier diagnostic 21/21 deterministic. Candidate SHA-256 `f3a80fe8…` (scene) / `10212f1b…` (seek-reset engine), built privately from public `e06c6ab5…`/`89172848…` (both unchanged start→end).

- **KHANDAQ-013 Saʿd arrow — PASS both viewports:** single marker arrow seated at the authored anchor (8,−12) (before: label-only, nearest stuck arrow 6.6–8.8 m), in window only, no figure added.
- **KHANDAQ-016 scouts — PASS desktop, portrait pass with arrival limit:** member vertex seating takes contact from −0.157/−0.034 m to floating-point zero; all four in frame mid-walk at both viewports. Portrait t0.65 shows 2 of 4 at the gate corner (recorded limit); merged figures still translate without gait (unchanged, recorded).
- **KHANDAQ-023 storm tents/pots — PASS both viewports:** edge-pivot fall + vertex seating clears the headline −2.81 m centre-pivot penetration to zero at rest/mid-fall/fallen/reckoning; pots −0.208 m → zero.
- **KHANDAQ-024 night patrol — PASS with early-window limit:** contact was already +0.019 m; new beat centres standard + both labels t0.66–0.92 both viewports (t0.35–0.5 only edge-framed in the authored sequence; diagnostic close passes).
- **Withdrawal (KHANDAQ-025) — PASS field:** band movement framed in storm shot 1 background + patrol beat both viewports; t>0.88 disappearance recorded at frame edge.
- Determinism: shuffled seeks identical at 0.5×/1×/1.5×/2× and reduced motion (`reduce=true`, rain hidden) at both viewports, zero console errors. Counts preserved (3,000/10,000/10 horse, 6 bands, 4 scouts, 4 tents, 3 pots); standards-only ʿAlī/ʿAmr depiction unchanged.

**Decision:** retain privately for KHANDAQ-013/016/023/024/025. Cavalry grounding/silhouette (retained subset), scout gait, portrait arrival occlusion and patrol early window remain open; 8.3/8.5 stay unchecked, no live adoption.

## Muʿtah standards and nine swords — retain only the contact/replay and event-framing subset

**Evidence:** [before JSON](before-mutah-actions.json), [after JSON](after-mutah-actions.json), matched [desktop](after-mutah-actions-desktop.jpg) / [portrait](after-mutah-actions-portrait.jpg) sheets, and the full-resolution field/close frames under the same prefix. Fixed inputs: Muʿtah SHA-256 `8bf0b1db864b9eb833b78c4c166fdbb1ab4644e0927e937ae4c840668c9d1107`, engine SHA-256 `277f32970276580ca0ddf5cfcc9ff266849220039f06283a6b6ac8c8bf7283cd`; ledger scope MUT-011–014/016.

The private candidate gives each command beat its own camera, seats all four existing standards from their transformed vertices, keeps identity cloth static and applies the same seek-only `dt=0` reset used in the Khandaq subset. It adds no person, named-figure depiction, sword, count or new event.

- Sampled visible-standard ground penetration improves from **0.2936 m / 0.2933 m / 0.2225 m / 0.0467 m** before to zero within floating-point precision after. The Zayd fall, Jaʿfar take/fall and Rawāḥah fall frames are substantially easier to identify at both viewports; the close frames still privilege large cloth/pole forms over a nuanced handoff, so this is an event-framing improvement, not a newly depicted human handoff.
- All **nine existing sword sites** remain, and the wider after-field views keep the group around Khālid's (RA) banner readable. The exact-close composition is **rejected**: desktop loses lower blades against the deck and portrait crops the banner and outer sites. The recorded per-site `0.020 m` values are root elevations, not deformed-blade ground-contact proof.
- Shuffled seeks reproduce identical story-time transforms at **0.5× / 1× / 1.5× / 2×** at both viewports. Reduced motion reports `reduce=true`, no live arrows, identical story-time transforms and the same four-rate determinism; there are **zero console errors**. Static identity cloth also removes the control's normal/reduced signature mismatch.

**Decision:** retain privately for the sampled standard-contact, deterministic-replay and clearer event-camera subset. Do not claim completion of the full succession, nine-sword close read, night flanks/withdrawal or return. Those actions, equipment contact, owner acceptance, combined review, full route regression and physical-phone measurement remain open; tasks 5.4, 8.3 and 8.5 stay unchecked.

### Muʿtah remainder (`mut-rest-*`) — succession/night/return pass, sword close rejected

Evidence: [mut-rest-review.md](mut-rest-review.md), v3/v4 JSONs and 113 `mut-rest-*` files. The candidate also clamps the public phase-5 `nightK` blowout (public −10.84 at t=0.9, −27.1 at t=1.0).

- Succession MUT-011–014 + Khālid rise passes privately at both viewports with worst standard clearance at floating-point zero; MUT-017 night widening/withdrawal and MUT-023 return pass their measured choreography windows; replay/reduced motion pass with zero console errors.
- All nine sword sites/counts and planted grips are preserved, but every tested exact-close grid remains visually uncountable (≤8 confident; shield/pole occlusion, edge-on blades and spear false positives). That composition stays **rejected** pending geometry-only sword work; the wider banner+cluster+label carrier is retained. **v6 verdict (2026-12-11):** final authored views count **8 strict + 1 probable** at both desktop (v5) and portrait (v6 recapture) — the probable 9th is a fragment behind the banner pole interleaved with base spears/shield; exact-nine claim formally rejected, candidate retained privately as subset (`b045cf98…`). A diagnostic top-grid shows 9 strict, but adopting that camera needs its own shot decision/review.
- No public file was edited.

## Khaybar KHY-022 — reject the current complete candidate

**Evidence:** [before JSON](before-khy022.json), [after JSON](after-khy022.json), matched [desktop](after-khy022-desktop.jpg) / [portrait](after-khy022-portrait.jpg) plates, and the rejected [desktop](after-khy022-close-desktop.jpg) / [portrait](after-khy022-close-portrait.jpg) close views.

The private lift/plant experiment improved two real measurements: sampled ground-corner clearance is at least **0.040 m** once the carried gate is active, and settled hand-to-panel box distances fall to **0.075–0.135 m**. Those improvements are not sufficient for acceptance.

1. **The early handoff is unsupported.** At phase 4, `t=0.68–0.76`, the gate is approximately **26–28 m** from ʿAlī's (RA) measured hands while it is already lifting. At `t=0.80` the gap is still approximately **16 m**. A correct final plant does not repair this floating handoff.
2. **The first close evidence is invalid.** Its camera sits beyond the large door leaf, so the panel fills the frame and hides the actual contacts. These images are retained as rejected evidence, not visual approval.
3. **The final close composition is unreadable.** The door dominates the frame, the figure is largely behind it, and the hand/grip relationship cannot be judged from the captured views.

**Decision:** reject this as a complete KHY-022 repair. Retain the ground-corner solver and settled offset only as private experimental evidence. A later candidate must author a readable handoff before the lift and recapture unobstructed close views at lift, carry and plant. No mid-scene teleport or distant floating leaf may be used to disguise the path.

### Source-leaf handoff and three camera tests · 2026-12-01

**Evidence:** [mechanics/transport JSON](handoff-after-khy022.json) with its matched field/close plates; [fixed-side diagnostic JSON](handoff-track-khy022.json) and full-resolution `handoff-track-khy022-close-*` frames at both viewports. The rejected intermediate `handoff-cam-khy022-*` and `handoff-edge-khy022-*` plates are retained as occluded evidence. Fixed scene SHA-256 `ff8cc1390ef0e54275a1c5c3ee607f9083b7da160c34eada3284904a02ad5695`, private seek-reset engine SHA-256 `5ca1069b628a765d6d2232bd678e67fcb55e8143d021f01f5a68dc391114c927`; public Khaybar remains `b1df7c2c…` and public engine `277f3297…`.

The new private candidate carries `qamusRec.gateR` itself, binds both measured hand centres before detachment, derives the leaf transform from those assigned grip sites, and extends only the private duel phase from 18 to 42 seconds while preserving the earlier beats' absolute timing. The old proxy substitution and distant gate chase are absent.

- The old **26–28 m** floating-handoff defect is numerically superseded: sampled assigned-grip error is zero within floating-point precision through grip/lift/carry, approximately **0.0017 m** at the sampled plant and **0.0024 m** at release. These are errors to the authored grip sites, not a claim of anatomically solved fingers or complete mesh collision testing.
- Sampled transformed-vertex terrain clearance remains non-negative, the four mantlet probes contain no gate vertices, and the source leaf/proxy visibility is correct. Phase 4→5 transform continuity, shuffled replay, all four rates and reduced motion pass at both viewports with **zero console errors**.
- The first new close set still lets the leaf hide the action. The rotating hinge-side set then moves behind al-Qamūṣ's front wall during the early carry (camera `z≈48.24`) and onto the wall plane at plant (`z≈44.23`); those compositions are rejected for camera/geometry intersection, not used as visual proof.
- A fixed south-east tracking side keeps the lens outside the fort and makes grip, lift, carry, plant and release visible at both viewports. Every key fixed-side frame was inspected. It is useful diagnostic sightline evidence, but **not an accepted action composition**: the carried leaf repeatedly reads as a diagonal beam rather than a supported gate/shield, the two-hand relationship is not visually convincing, and portrait reduces the contact to a very small figure beneath the leaf.

**Decision:** retain the source-leaf binding and replay implementation only for further private work. Reject all three camera sets as release compositions and reject the complete visual action. Task 8.5 remains open; there is no live substitution, owner visual acceptance, named-phone measurement or release claim.

### Upright source-leaf carry and matched waypoint cameras · 2026-12-01

**Evidence:** final desktop [field matrix](handoff-up3-khy022.json), final portrait [field matrix](handoff-up4-khy022.json), and full-resolution field/close plates under both prefixes. Rejected camera sets are preserved as `handoff-up-khy022-*` (phase camera inside/behind the leaf) and `handoff-up2-khy022-*` (linear target overshoots the actor; portrait plant boulder occlusion). Source SHA-256 is `dd5d958f…` for the desktop candidate and `ee3fef40…` for the portrait camera endpoint; both share private engine SHA-256 `5ca1069b…`.

The upright candidate keeps the actual source leaf level under a yaw-only carry and constrains the plant solver to equal hand heights. The matched waypoint cameras stay south-east of the leaf, outside al-Qamūṣ, and follow the sampled actor/leaf positions. No count, identity, event, ledger meaning, label, honorific or public file changed.

- Assigned-grip error is **0** through grip/lift/carry and approximately **0.001 m** at the sampled plant. The settled plant reaches **0.005 m** above the role's sampled terrain; the proxy stays hidden and the source leaf remains visible.
- The upright leaf reads as a carried door/shield rather than a diagonal beam. The desktop carry/plant beats and the corrected portrait carry/plant beats show the actor at the leaf edge with the leaf upright; the portrait plant no longer carries the foreground boulder.
- Both final matrices pass shuffled seeks, **0.5× / 1× / 1.5× / 2×**, reduced-motion parity and phase-boundary continuity with **zero console errors**.
- Remaining visual limits: the mid-carry portrait still has the event standard pole overlapping the actor/leaf, and the action is simple translation rather than a weight-bearing gait. These are not called elite or owner-accepted.
- **Gate-detail follow-up:** `handoff-detail-khy022.*` adds shallow batten seams, two bands and a handle relief to the carried leaf using only its existing stone tones. The grip, terrain, phase, four-rate and reduced-motion results are unchanged, and the leaf no longer reads as a blank slab. The foreground pole and simple translation remain visible limits.

**Decision:** retain privately as the first legible KHY-022 mechanics/camera candidate. The preceding ʿĀmir/Marḥab combat, al-Qamūṣ ram/capture, march/return, equipment/action polish, owner acceptance, full-route regression and named-phone measurement remain open. The public engine changed concurrently to SHA-256 `89172848…`; this candidate remains based on `277f3297…` and has not been rebased or adopted.

## KHY preceding action probe — corrected mapping, partial pass

**Evidence:** `khy-actions3.json`, `khy-actions3-*` field/close plates, and `khy-actions2.json` (rejected prepend).

The earlier report timed out and its evidence failed transport. The real cause of the **18.18 m** ʿAlī jump was a phase-4 remap sign error compounded by a gate path that did not start at the duel-end position. The corrected private candidate restores the gate start and the remapped duel time.

- Both viewports now pass transport: all four rates have `repeat=true` and `sameStoryTime=true`; ʿAlī's boundary residual is **0.0123 m**, the gate **0 m**, and reduced motion passes with zero console errors.
- The added close plates show the corrected ʿĀmir strike, recoil, ʿĀmir/Marḥab falls and ʿAlī's advance toward the gate. Blade-to-target contact is still not accepted: at the sampled contact the measured blade gap is **0.0186 m**, and the ʿAlī/ʿĀmir distance is 17 m because they are different beats. The strike is a readable pose, not proof of a solved hit.
- Gate carry/plant plates remain the same private mechanics already accepted for grip/terrain; this run adds the preceding combat framing, not new combat proof.
- Fall bodies are seeded on terrain at 3–12 mm; the side close plates make the fall direction readable, though the poses remain rigid.

**Decision:** retain privately for KHY-008–014 framing/continuity and the remap fix. The full combat-contact, gate-ram/capture, march/return and owner/device gates remain open; 8.5 stays unchecked.

## Existing figure-lab actions — evidence reused, not duplicated

The separate `battle-figure-craft` change already provides close and distance review for the anonymous private sword/shield, spear and bow actions, including grip/mount attachment, replay, four-rate transport and reduced motion. Those proofs remain valid within that bench. They do **not** establish that Badr, Uhud, Khaybar or the other live fields' own choreography, target contacts, cameras or named-figure staging pass. Scene-craft task 8.3 therefore remains open; qamīṣ redesign is expressly excluded and the accepted long static garment remains unchanged.

## Badr action-framing candidate — camera-only result and concurrent-source review

### Initial matched candidate

[Before JSON](before-badr-actions.json), [camera-only after JSON](after-badr-actions.json), and their matched plates test only two camera changes against the original source hashes: an oblique sword-height 3-v-3 view and an open-side view of the approved Abū Jahl vignette. Counts, placements, standards, event paths, strike timing and figure geometry are unchanged.

- The sand camera makes the five-figure vignette substantially more visible at both viewports and avoids the old survey-distance composition.
- The duel camera is **rejected**: the six full-size standards still mask the exchange and the central pair is not consistently separated.
- Full-resolution sand frames still show translation-led approach motion and rigid arm/fall choreography. A closer camera does not make those actions pass.

### Independent fixed-snapshot review of the concurrent revision

During the probe, `app/js/badr.js` and `app/js/engine.js` changed outside this scene-craft candidate work. Those edits were not reverted or claimed here. A fixed snapshot was then reviewed at Badr SHA-256 `17c1afef05a292231e342df9671e4663db9527c9dae0fc63e31bb9cb80c5b200` and engine SHA-256 `e601ba060e5f4164d1fb2e0502cb1ae2b5665dc11740609a94f4ca8ec23fcfae`.

**Evidence:** [snapshot JSON](current-badr-actions.json), [desktop sheet](current-badr-actions-desktop.jpg), [portrait sheet](current-badr-actions-portrait.jpg), and full-resolution frames under the same prefix. The source continued to change afterward, so this is not a verdict on subsequent revisions.

1. **Retained smaller standards improve the duel read**, but the exchange still relies on simple arm swings and does not yet demonstrate convincing target contact/recoil. This is not visual completion.
2. **The sand camera fails portrait framing.** Large foreground blades and dense spear ranks cross the action; several desktop frames are also substantially obstructed. No camera crop may be used to conceal contact defects.
3. **The new separate-arm/step construction has measured contact failures.** At the settled step, the arm and foot are **0.668 m apart in XZ**. The arm's minimum is **0.106 m below the plinth top**, the step's minimum is **0.181 m above it**, and the later Muʿawwidh fall-step reaches **0.163 m below it**. Their vertical intervals alone must not be misreported as contact.

The snapshot has zero console errors and deterministic sampled transforms, but neither fact overrides the visible occlusion or the failed contacts. Tasks 1.6, 8.3 and 8.5 remain open. No public edit, adoption, checkbox or owner-acceptance claim is made by this review.

### Fixed snapshot `83f0b986…` · 2026-12-01

**Evidence:** [snapshot JSON](snapshot-83f0b986-badr-actions.json), [desktop sheet](snapshot-83f0b986-badr-actions-desktop.jpg), [portrait sheet](snapshot-83f0b986-badr-actions-portrait.jpg), and full-resolution frames under the same prefix. Frozen inputs: Badr SHA-256 `83f0b9866fb5b3fe863880bdcc7a20876104aae6f5f0bc35d4c118566bce4cc4`, engine SHA-256 `277f32970276580ca0ddf5cfcc9ff266849220039f06283a6b6ac8c8bf7283cd`; the live files still matched those hashes after the run. This is a new snapshot, not an overwrite or reassessment of the older `17c1afef…` evidence.

- The 3-v-3 lane is now visibly clearer at both viewports: the smaller pennants no longer form six cloth walls, and the pairs can be followed. The frames still do not prove blade-to-target contact or a weighted recoil; improved visibility is not combat acceptance.
- The sand vignette is more legible than in the earlier snapshot, especially in portrait, although dense ranks still dominate the background. The foot/arm relationship remains visibly wrong.
- At the settled step, the severed-arm/step AABB XZ gap is **0.218 m** (better than the old snapshot's **0.668 m**, but still not contact). The arm's minimum is **0.108 m below** the plinth by AABB and **0.0995 m below** by transformed vertices; the raised step is **0.1828 m above** it. Muʿawwidh's later fall-step is **0.1651 m below** the plinth. These remain failed contacts.
- The harness's shuffled sampled-transform check now reports **false** at both viewports. Zero console errors do not override that replay failure; the divergent channels still need isolation before any four-rate/reduced-motion claim.

**Decision:** retain only as current-source evidence. The camera/readability improvements and smaller XZ gap do not make the combat, severed-arm/step, falls or replay acceptable. Tasks 1.6, 8.3 and 8.5 remain open; no candidate source or public file was edited.

### Private replay-only candidate · 2026-12-01

**Evidence:** [replay JSON](replay-badr-badr-actions.json), normal frames under `replay-badr-badr-actions-*`, and the inspected reduced-motion [desktop](replay-badr-badr-actions-reduced-desktop.jpg) / [portrait](replay-badr-badr-actions-reduced-portrait.jpg) frames. Fixed candidate SHA-256 `1d0dd67f76b046eb1b94ea70b0f15063751853bf2b54ef81eb8653f4a7de09b6`, based on the `83f0b986…` snapshot; engine SHA-256 `277f32970276580ca0ddf5cfcc9ff266849220039f06283a6b6ac8c8bf7283cd`. Public Badr and engine hashes remained unchanged.

The candidate resets each champion figure's local rest orientation/offset before applying the current frame's pose and rebuilds arm/shield channels outside the duel or while fallen. It changes no camera, event timing, count, arm/foot geometry or contact position. The expanded probe compares render-effective world matrices and visibility: stale internals beneath an invisible vignette are not treated as rendered divergence, and that vignette is fully recomputed before becoming visible again.

- Sand-after-duel and duel-after-sand/rout seeks now both pass at desktop and portrait. **0.5× / 1× / 1.5× / 2×** reproduce identical story-time channels after shuffled seeks.
- Reduced-motion pages report `reduce=true`, pass both seek directions and all four rates, match the normal story-time signature, contain no live arrows and produce **zero console errors**. The sampled normal/reduced frames were inspected at both viewports.
- The physical failures are deliberately unchanged: at the settled step the arm/step XZ gap remains **0.218 m**, the arm's transformed-vertex minimum **−0.0995 m**, the raised step **+0.1828 m**, and Muʿawwidh's later fall-step **−0.1651 m** relative to the plinth. The close frames still show rigid, weakly targeted combat and a heavy ranked background.

**Decision:** retain privately for the sampled deterministic-replay subset only. This supersedes neither the failed contacts nor the combat/framing review, and does not close tasks 1.6, 8.3 or 8.5. No live adoption, owner acceptance, physical-phone result or release gate is claimed.

### Private arm/step/fall contact candidate · 2026-12-01

**Evidence:** final [continuous-sweep JSON](contacts4-badr-badr-actions.json), [desktop sheet](contacts4-badr-badr-actions-sheet-desktop.jpg), [portrait sheet](contacts4-badr-badr-actions-sheet-portrait.jpg), [step contact](contacts4-badr-badr-actions-close-step-settled-desktop.jpg), portrait [step](contacts4-badr-badr-actions-close-step-settled-portrait.jpg), [Muʿawwidh fall](contacts4-badr-badr-actions-close-muawwidh-fall-desktop.jpg), [Abū Jahl fall](contacts4-badr-badr-actions-close-abujahl-fall-desktop.jpg), and the inspected field/reduced frames under the same prefix. Fixed candidate SHA-256 `a033561a5784b34ce46f5d77f6501c54eb7116f29c8c34b07c7d8db593d7f781`, built on the replay-repair candidate; engine SHA-256 `277f32970276580ca0ddf5cfcc9ff266849220039f06283a6b6ac8c8bf7283cd`. Public Badr and engine hashes remained unchanged. The failed first and intermediate contact files (`contacts-badr-*`, `contacts2-*`, `contacts3-*`) are retained as rejected evidence rather than overwritten.

The candidate seats the detached forearm from its transformed vertices, lays it flat on the plinth, grounds each standing/falling body from its body/bent-leg vertices rather than its weapons, starts the step with a lifted knee and lowers it onto the forearm, and relaxes Muʿawwidh's arms during the fall. It adds no person, weapon, event, camera, count or cloth simulation.

- **Arm:** minimum transformed-vertex clearance is **0.0020 m** above the plinth.
- **Step:** the sole/forearm contact reaches **0.0020 m** at rest with one forearm contact; the arm/step XZ gap is **0**. A continuous sweep from `t=0.62` to `0.78` reports a worst sole clearance of **0.001988 m** at `t=0.72`, with body/whole-figure minima at **0.0020 m**. The earlier start-frame **−0.0531 m** penetration is gone.
- **Falls:** continuous sweeps over Muʿawwidh's fall (`0.74–1.00`) and Abū Jahl's rout fall (`0.00–0.20` in phase 5) report body and whole-figure minima of **0.0020 m**. The intermediate **−0.0202 m** arm/weapon penetration is gone.
- **Replay:** both seek directions, all **0.5× / 1× / 1.5× / 2×** checks, reduced-motion parity and no-live-arrow checks pass at both viewports; the continuous sweeps agree between normal and reduced motion, with **zero console errors**.
- **Visual limit:** the foot now visibly rests on the forearm and the fallen figures remain above the plinth with their arms alongside. However, the extra stepping leg still reads as a raised rectangular third-leg object rather than a connected human knee, and the close action remains rigid against a dense ranked background. Numerical contact does not make the figure action visually elite.

**Decision:** retain privately for the sampled arm/step/fall contact and deterministic-replay subset only. The third-leg silhouette, combat target contact/recoil, youth approach, pursuit, formation falls/volleys, combined review, owner acceptance, route regression and phone measurement remain open. No checklist item is closed and no public file was edited. Public Badr and engine later changed concurrently to `c1e84df8…` and `89172848…`; this candidate remains based on `83f0b986…` / `277f3297…` and has not been rebased.

### Rebased own-leg candidate · 2026-12-07

The public Badr and engine changed again while this work continued. A new private base rebases the contact/replay changes onto public Badr `c1e84df8…` and a current-engine copy with the seek-only `dt=0` reset. The added third leg is removed: Muʿādh's original right leg is reparented into hip, knee and ankle pivots with its rest transforms preserved.

- The close plates now show a continuous knee/hip chain and the foot landing on the forearm; the extra rectangular limb is gone.
- The principal candidate is **not accepted**. The corrected sole/ankle probe reports a worst opening-swing clearance of **−0.0328 m** and a final hover of **+0.0542 m**; earlier iterations ranged from transient penetration to hover. The previous `contacts4` sampled contact pass remains evidence for that older source, not this re-rig.
- Evidence under `legrebadr*-badr-actions.*` is retained; later iterations are not promoted or hidden. The own-leg geometry is worth keeping, but its motion path needs a dedicated IK/clearance pass.
- **Own-leg follow-up `badr-ownleg2-*`:** the solved keyed march is retained. The hidden whole-figure failure was a shin rim 20 mm below the ankle pivot; correcting the rig removes it. Final evidence: step sole **+0.00209 m** and **5** dense forearm contacts; whole-figure sweep **+0.0020 m** (was **−0.0089 m**); deterministic at both viewports, all rates and reduced motion; zero console errors. This passes the own-leg/step subset, but the 3-v-3 combat, youth approach, formation falls/volleys and hero framing remain open. The forearm flesh remains ~3.3 cm above the plinth because its sword guard props the clone; that is recorded, not hidden.
- Tasks 8.3/8.5 remain open; no public file was edited.

## Hijrah actions (`hij-action-*`) — candidate improved, partials recorded

**Evidence:** `.taste-skill/hij-action/hij-action-review.md` (full per-ledger table), validator desktop 27/27 + portrait 27/27 in-frame after pullbacks, replay trips equal all rates/viewports, reduced signatures match normal (validator `camHeld` artifact recorded, not claimed), zero console errors. Candidate `187969e3…` / private engine `2f48df52…`; public hijrah/engine hashes unchanged. No labels/counts changed; cave empty; both she-camels unridden.

- **Pass:** HIJ-011 (cave mouth/goats shots), HIJ-013 (searchers wide), HIJ-019 (tent/mat/vessel + goats grounded after the measured `goatAt` world-height fix — Umm goats were ~17 m airborne), HIJ-021 (caravan float +1.62 m → −0.13 m, animated rigs desktop), HIJ-022–025 (Qubāʾ village/foundation/trust/birth house), HIJ-027 (kneeling gate camel), HIJ-029/030 (Madīnah mosque/household).
- **Partial/fail (recorded):** HIJ-012 mouth unreadable in the wide Shot C at the 9:40 beat (readable in Shot A); HIJ-016 pursuit dust faint at 148 m; HIJ-018 sink passes via drift swell + pitch but gallop approach/180° turn explicitly rejected (would slide planted feet) and the pair is crest-occluded; HIJ-020 Buraydah's men unreadable in all tested lance endings; HIJ-026 pair/escort weak at the beat; HIJ-028 unmeasured by the probe.
- **Limits:** mobile builder keeps baked-leg slide by design (desktop-only animated rigs; no phone measured); portrait edge crops remain on household/tent goats.

**Decision:** retain privately for owner visual review. 8.5 stays open; no public adoption.

### Badr combat + youth gait (`badr-combat-*`) — all predeclared thresholds pass privately

**Evidence:** `.taste-skill/badr-combat-evidence/badr-combat-full.json` (final, scene `ab6cbfa6…`, engine `f642a142…`, probe `8f65d892…`), dense sweeps `badr-combat-sweep-v1…v8.json`, diagnostics `badr-combat-diag*.json`, 46 plates. Thresholds were written before the first run (`.taste-skill/badr-combat-thresholds.md`); scope is pose/arm/leg choreography only — windows, pairings, counts, labels, faceless figures and the long static qamīṣ unchanged. No public file edited (public Badr `c1e84df8…` throughout).

- **Combat contact/penetration (S1–S5 sword, P1–P2 spear):** peak blade-to-defender distance 0.0086–0.0369 m (≤0.040 all beats); peak body penetration run 0 everywhere (≤1 sample shield, ≤0.05 m spear-shield allowance); sweep body run 0, shield run ≤0.035 m sword / 0.05 m spear. Recoil ≥0.167 m and withdrawal ≥0.483 m on every beat. Key fixes: overhead-chop arm/wrist split, defender shield uprighted to meet the chop (was slicing along the disc plane), sword yaw onto the shield boss, per-defender recoil, Ḥamzah sprint to ʻUtbah at sword range.
- **Youth approach gait (phase 4 run):** support sole within [0.002, 0.023] m gated (limit +0.035), whole-body minimum +0.0012/+0.0018 m (no penetration; shin-rim dip found by probe and seated from the lowest leg vertex), gated stance-slip median 0.0036 m/s, p95 ≤0.098 m/s, swing ≥0.097 m both feet, arrival soles +0.002 m hips neutral. Start/end-of-run slip outside the gated window (≤0.99 m/s at t<0.06 and t>0.26, near-zero root speed) is recorded, not hidden.
- **Own-leg regression:** sole-on-forearm 5 dense contacts at t=0.72, worst whole-figure +0.0020 m — retained pass not regressed.
- **Transport:** shuffled seeks byte-identical at 0.5×/1×/1.5×/2×, both viewports; reduced-motion page deterministic and signature-identical to normal (a probe-side dropped-field bug initially masked this; fixed in the probe). Zero console errors in all rows and 46 plates.
- **Visual verdict:** desktop close plates show blade meeting shield face/boss with weighted recoil on every beat; youths stride visibly under the robe hem at field distance in both viewports. Recorded limits: authorised portrait duel framing stays distant amid the ranks (pre-existing camera, outside this pose-only scope); the diagnostic S1 portrait close camera sits inside crowd spears (probe artifact, not the authored shot); shields read tilted like a roof parry at close range; S5 is crowded. None is a numeric-criterion failure; all are noted for the combined 8.9 review.

**Decision:** retain privately as the Badr combat/gait candidate. 8.3/8.5 stay open (Uhud bow/gallop, Khaybar combat contact, Hijrah/Khandaq remainders, cloth scope); no live adoption, owner acceptance or phone claim.
