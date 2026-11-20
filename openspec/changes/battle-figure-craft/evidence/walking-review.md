# Walking and body review

## Executed proof

`node .taste-skill/probe-figure-craft.mjs` builds the original anonymous figure in the private lab and tests idle and distance-keyed walking on a flat plane and a nonhistorical `y=.12z` slope. The rendered slope is independently raycast-checked against the sampler; all three samples agree within `1e-6 m`.

The [probe record](figure-v1-probe.json) contains articulated node matrices, stable hashes, geometry inventories, four-rate replay differences, plane errors and two-cycle heel/toe samples for front, side, rear, dawn portrait and distance views. Main captures use **1440×900** and **390×844**. The current unarmoured body renders at **3,036 evaluated figure triangles / 13 figure calls** (3,038 triangles / 14 renderer calls including the ground plane), before active equipment. The broader oblique turban accounts for 144 additional triangles over the previous headwrap.

- Repeated/shuffled seeks and playback at 0.5×, 1×, 1.5× and 2× reproduce the matrices within `1e-5`.
- Maximum planted heel/toe error: **0** on flat ground and **0.000395 m** on the slope.
- Maximum continued planted-target drift: **0 m**.
- No unreachable leg or arm target was found in the tested cycles.
- Distance, not mixer delta, drives walking phase. Reduced motion evaluates a composed still rather than advancing gait or autonomous secondary movement.
- Inventory retains the authored `Blank head` source and contains no texture-backed material or separate eye/nose/mouth/face layer. All views, including rear and headcloth drape, were inspected.

## Three-weakest review and corrections

1. **Headcloth/collar:** initial cloth crown intersections and a perched-cap silhouette were corrected with a lower crown, folded edge and connected back drape. The blank panel remains featureless by construction. The drape is still fairly regular and remains a later refinement candidate.
2. **Joint transitions and arms:** disconnected-looking knee and sleeve ends were given overlapping transition rings; direct two-link arm targets replaced isolated rigid arm swings. This changes pose geometry while preserving explicit grips.
3. **Step and pelvis:** the first stride looked oversized and its lift too high, while a fixed pelvis left the knees flexed even when standing. Stride is `0.64 m`; flight lift is `0.075 m`. Support now derives from approximately `0.825 m` of articulated leg reach, giving about `170°` standing knee extension. [Posture and clothing revision](posture-clothing-review.md) records the feedback, failed uphill first correction and final measurements.

Crown clipping, knee seams, stride length and failed reach calculations were not accepted merely because the browser produced no errors. The original slope probe also caught an inverted render plane; that test defect was corrected and an independent raycast was added rather than accepting the misleading contact number.

## Current visual verdict

This is a **repeatable private articulated study whose complete clothed-walk form is rejected**, not a field-approved final figure. The 2026-11-20 [adversarial self-review](self-review.md) measured trouser geometry up to local `Z=.25078 m` against a static kameez front of `.112 m`. Rejected wider-front/short-stride experiments did not resolve the full cycle and were reverted. The retained turban is improved in the new front/rear plates, but the torso, shoulders and gait still require visual correction. Ground and attachment probes remain green without being substituted for that failed visual gate. No public figure has been replaced, and no original control is deprecated.
