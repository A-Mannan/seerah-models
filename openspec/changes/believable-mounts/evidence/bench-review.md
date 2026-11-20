# Private mount bench review — v19

**Date:** 18 Nov 2026. **Scope:** private, neutral-light bench only. No live route has changed.

## Verdict

The walk/idle candidate is a **reviewed private prototype, not an accepted live mount**. The camel now carries broad cloth-form panniers on a low padded cloth with continuous crown lashings. The horse has measured nose/ear bridle geometry and dynamic bit-to-saddle reins. Deterministic repeated posing is demonstrated in the harness. Ground contact, a seated rider and hand-ended reins, a safe loaded rest pose, validator execution, live light/terrain tests and a physical-device run remain unaccepted.

## Current review plates

- [Walk, rear, horse tack and Run close-ups](mounts-v19-review.webp).
- [Portrait idle and 20 m plates](mounts-v19-portrait-distance.webp).
- `bench-motion.json` contains the active clip names, four-rate numerical comparisons, source-foot inventory, estimated local sole heights, and bench renderer counts.
- [Rejected side-lying Take 001_3 packed pose](camel-kneel-clip-rejected.png).

All current capture runs reported zero console errors and zero bench setup errors. The three-clone test also retained three independently transformed rigs. These are visual/browser observations, not physical-device or motion-quality acceptance.

## What was actually fixed

1. **Rejected support families removed.** Floating yokes, open girth hoops, the upright board-like pad, and disconnected lashings are not part of the current candidate. The current cloth uses upper intersections through the posed triangles. Its fitting vertices are resampled in **cargo-local** coordinates while the load retains its exact spine-bone home transform. This avoids both borrowed hump/leg samples and world-up errors during bone rotation.
2. **Bag silhouette.** The pots and uniform rounded boxes were replaced with low-poly rounded-rectangular ring lofts. The middle is fuller and the seams are pinched with small deterministic folds. The loads stay upright in the walking support frame and the lashings continue over their crowns.
3. **Horse attachment.** `Object_21` and `Object_18` remain hidden. The measured bridle passes behind the eye in the reviewed Walk frames and fits the muzzle. Near and far reins terminate at the measured saddle tie-offs; the long far rein visible during `Run` is procedural, not an unhidden source fragment.
4. **Evidence correctness.** Clip selection now resolves `Armature|Walk`, `Armature|Run`, and `Armature|ArmatureAction` explicitly. Earlier horse shots made with the non-existent short `Idle` name were initial-pose captures and are not cited as walk/idle acceptance evidence. The runner pauses on seek instead of allowing RAF to continue past the requested pose.

## Numerical pose checks

Five actions were tested: horse Walk, Run, ArmatureAction idle; camel Take 001_1 walk and Take 001_3 lowering/rest clip. Absolute seek was compared with 80 explicit playback increments at 0.5×, 1×, 1.5× and 2× to the same absolute pose. Bone matrices and dynamic fitting geometry differed by at most **1.93×10⁻¹⁴**. The mixer-time residue was below **1.1×10⁻¹⁵ s**.

This proves reproducibility of the sampled bench state, not distance-keyed path motion, planted feet, perceived gait quality, or the live director clock.

## The three weakest remaining results

### 1. Ground contact fails the acceptance gate

At the common sampled pose, estimated local sole vertices around the four camel foot/hand joints measured **0.099–0.171 m above the flat bench plane during walk**. Horse idle estimates included **−0.032 m** of penetration. Walk/run naturally include lifted feet and are not classified here as stance/flight by eyeball alone. There is no completed stance-phase solve or heightfield traversal proof. A camera that looks grounded in one still is therefore not acceptance evidence.

**Decision:** keep the terrain/contact task open and keep all public mounts unchanged.

### 2. The horse still has no integrated faceless rider

Saddle-ended reins are a bench proof only. Rider-hand endpoints, hip/seat contact, boot/stirrup contact and turn/gallop balance are not demonstrated. `Run` also makes the two saddle-ended rein paths visually busy at close range.

**Decision:** retain the saddle proxies for measurement, but do not call rider/tack contact complete. The integrated proof must replace them with actual hand nodes.

### 3. The source lowering clip is not a safe packed rest action

During Take 001_3 the camel rolls onto its side. Cargo follows its spine home and the cloth remains attached, but the lower pannier passes beneath the body and the pose is not an acceptable loaded Hijrah rest composition.

**Decision:** **reject this clip for the packed rest shot.** Do not reverse it or describe it as a conventional kneel without a newly observed pose/clip. Current review therefore supports only the stated walk/idle bench direction, not the complete motion set.

## Bench cost and remaining gates

The captured private scenes reported **30 calls / 4,742 triangles** for horse with packs/tack and **11 calls / 4,682 triangles** for the packed camel. These counts include the bench scene and dynamic fittings, not live Hijrah totals, transfer cost, time-to-ready, shader warm-up or phone frame times. Portrait frames retain the whole animal; the 20 m captures remain species-readable, but neither is a live field composition.

Open: Khronos validation, the six reference studies, robust loading/fallback matrix, live dawn/terrain/rider work, path-distance motion, physical mid-tier phone performance, attribution on any public integration, and owner approval before route changes. The original `app/js/mounts.js` procedural authoring experiment is not promoted or presented as the selected imported-asset runtime.
