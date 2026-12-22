# Mounted ensemble, animal scale and mouth-bit review

Recorded 2026-11-27. Scene-craft tasks **8.1, 8.2 and 8.10**. This is private staging evidence, not live-route or locomotion acceptance.

## Scope and reproducibility

- Private scale bench: `.taste-skill/scene-craft-scale-lab.html` (`23febb2bd2a8e0639e63070d5a8d432a65e39a31e55ae7f2b02f26b3c34af16b`), probe `.taste-skill/probe-scene-craft-scale.mjs` (`5eea75f4e86c957958c9b32d0014f75428e927e82fa95c23c7da7d74f92586ed`). Raw records: `scale-ladder.json` and `mouth-map.json`.
- Existing faceless body: `.taste-skill/figure-craft.js` (`12a6788ba188a317961785da3da5d8581ccff95c8811b3d89947c6ffef1f1198`). The accepted turban and standing body were not redesigned.
- Private imported-mount runtime: `app/js/mounts.js` (`3bf2edd9101c26d15ba56e5623eeb079922f83a6f7d81b843a60438b05f9ab46`). No public route imports this module.
- Rider probe and bench: `.taste-skill/probe-mount-rider.mjs` (`ce7eb5fc734dbf1a79cf8c311ff372c160d33dc738036da0483fc30153bf7795`) and `.taste-skill/mount-runtime-lab.html` (`a6d92d9d1360dda46e3e174cc671f2913d307672b4677f8a13baaa1792ca1b42`). Raw result: `../../../believable-mounts/evidence/mount-horse-3-4-probe.json`.
- Existing pre-refinement rider plates/report are retained under `before/`.

## 8.1 · Independent animal scale ladder

The same standing faceless body, goat, sheep, horse/rider and unridden camel were measured and rendered together under the dawn key, with no real-time shadow pass. Bounds come from evaluated geometry; withers/hump/shoulder stations exclude horns, ears and raised heads rather than comparing total height indiscriminately.

| Model | Body length | Total evaluated height | Anatomical station |
| --- | ---: | ---: | --- |
| Goat | 0.843 m | 0.750 m including horns/head | shoulder **0.553 m** |
| Sheep | 1.130 m | 0.850 m including head | shoulder **0.751 m** |
| Standing figure | 0.592 m maximum horizontal extent | **1.569 m** | — |
| Horse/rider | 2.450 m | 2.344 m including rider | withers **1.582 m**, saddle **1.649 m** |
| Camel | 2.719 m | 2.395 m including raised head | hump **2.202 m** |

The horse and camel are not normalized into goat/sheep scale. The line-up and exact-20 m comparison confirm the measured separation visually. **No mount normalization change is justified by these results.** The rider's former chair-like leg pose, not a caprine horse scale, was a real defect and is corrected below.

Evidence: [`scale-line-desktop.png`](scale-line-desktop.png), [`scale-small-desktop.png`](scale-small-desktop.png), [`scale-horse-desktop.png`](scale-horse-desktop.png), [`scale-camel-desktop.png`](scale-camel-desktop.png), [`scale-line20-desktop.png`](scale-line20-desktop.png), with portrait twins in `scale-ladder.json`. Both viewports have zero console errors.

## 8.2 · Rider and supported ensemble refinement

The private ensemble uses the exact `battle-figure-craft` anonymous body for the rider, the selected horse and camel, and the standing figure. The only mounted role is the already supported private Surāqah/horse study. The Hijrah camel remains **unridden**; no camel rider, Prophet depiction, new identity or historical count was introduced.

The old seated solve put the thigh only **19° below horizontal**. The retained solve places the feet at local `(±0.39, −0.66, 0.08)` and solves the knees outside the barrel, giving a measured thigh angle of about **39°**. The knee/foot silhouette now reads as riding rather than sitting on a chair.

Across idle, walk, gallop, turn and gallop-turn at desktop and portrait:

- pelvis-to-live-saddle gap: **0.000 m** in every case;
- deep rider vertices inside the hide: **0**;
- repeated seek and paused rider records: byte-identical;
- two reins present, one from each named hand grip;
- accepted turban/body geometry and faceless construction unchanged.

The source `Object_19` / `Mask` primitive was also identified at the saddle, measuring only 16 triangles and reading as a red artifact rather than hide or tack. It is now excluded with the previously rejected source bit/rein primitives. The source GLB is unchanged; this is a runtime visibility decision, and `scale-ladder.json` records `Object_19.visible === false`.

## 8.10 · Bit inside the measured mouth

A deformed-vertex map of both `Horse_Skin` and `Black` muzzle geometry replaced visual guessing. The lip/mouth band occupies approximately **y 1.51–1.64 m, z 1.10–1.20 m** in the idle root frame. The bit bar centre is now **y 1.552 m, z 1.105 m**, inside that band and behind the muzzle tip.

- The 0.19 m bar crosses the mouth in root X; its centre is occluded by the head as it should be.
- Ring centres are nominally ±0.09 m, immediately outside the measured ±0.079 m head surface at the mouth station. Their actual posed root-X positions are ±0.08478 m after head-bone transformation.
- Rings are 30 mm radius with 4.5 mm section, not the former bright 41 mm / 7 mm hardware.
- The group is explicitly aligned from root axes into the current head-bone frame, so the bar stays across the mouth and the rings stay at its corners through animation.
- Darker, slightly sagging leather curves join each hand to its corresponding ring. Curve lengths over the five poses are **R 0.84148–0.99594 m** and **L 0.84115–0.99583 m**.

The free-span rein test excludes only the two hand/mouth-contact samples at each end. Across every state and viewport it reports **zero head-surface crossings** on either rein. One endpoint-adjacent gallop sample was correctly classified as mouth contact rather than a buried free-span run.

Matched evidence: [idle offside](../../../believable-mounts/evidence/mount-horse-rider-offside-desktop.png), [mouth/head](../../../believable-mounts/evidence/mount-horse-rider-head-desktop.png), [walk](../../../believable-mounts/evidence/mount-horse-motion-walk-riderOffside-desktop.png), [gallop](../../../believable-mounts/evidence/mount-horse-motion-gallop-riderOffside-desktop.png), [gallop head](../../../believable-mounts/evidence/mount-horse-motion-gallop-riderHead-desktop.png), [turn](../../../believable-mounts/evidence/mount-horse-motion-turn-riderOffside-desktop.png), plus portrait twins.

## Remaining limits and adoption gate

This review does **not** close mount locomotion task 8.4: the source horse/camel stance-slip and pad-contact failures remain separately recorded in `believable-mounts` 3.3/4.3. The camel rest clip remains rejected. Human walking cloth/gait and the wider action reviews remain open. No physical-phone measurement, owner live-adoption approval or full-route regression has been claimed, and no live Hijrah/battle mesh was replaced.
