# Melee form and contact review

## Evidence and scope

`node .taste-skill/probe-figure-craft.mjs` evaluates **65 frames per 1.6 s action cycle** at **1440×900** and **390×844**, including shuffled seeks and all four supported playback rates. [Melee contact record](melee-v1-probe.json) retains every sample, renderer counts, per-frame errors and pass flags. [Sword motion](sword-v1-desktop-motion.webp), [spear motion](spear-v1-desktop-motion.webp), and the [front/rear set](melee-v1-front-rear.webp) are the visible comparison plates. Corresponding portrait sheets are also captured. Public controls are in [baseline-and-rights.md](baseline-and-rights.md).

## Three weakest findings and corrections

1. **Shield visibility and construction.** The first convex bowl had inverted front faces. Ring winding was corrected rather than masking it with a global double-sided material. The current shield has a convex faceted face, metal boss and an explicit interior hand mount. Front/rear frames and sampled world distances are now recorded.
2. **Spear support reach.** The original thrust forced the support hand **0.1233 m** beyond its achievable shaft contact. The accepted test candidate instead slides the shaft through the primary grip during the thrust. Both hands retain reachable authored positions while the spear visibly advances. Tip and butt are reconstructed from the same shaft phase, so the slide cannot silently reverse or detach the equipment.
3. **Action readability.** The first spear camera foreshortened the shaft and clipped its farthest tip. A wider side/action framing retains the pole and contacts. The sword uses a fixed **nonhuman wooden strike post**, not an invented enemy or historical choreography. The sword's upper key poses and tip have room in the frame.

## Measured attachment results

- Sword primary grip and shield mount: **0 m** maximum sampled error.
- Sword-tip target at phase `0.55`: within `1e-5 m`; all samples whose tip is within `0.01 m` of the target occur in the declared `0.48–0.62` contact window.
- Spear primary/support grips: maximum support error below `6e-16 m`.
- Spear tip, butt and intended shaft-axis errors: below `2.7e-15 m` / `3.4e-16` respectively.
- All sampled melee arm overreach values are **0**. Flat-ground planted heel/toe error is **0**. This is not a claim that every conceivable uneven-ground fighting pose has already passed.
- Repeated/shuffled seeks, four-rate replay and composed reduced-motion poses pass the declared precision gate.

The active meshes remain within the near-figure private budget of **3,500 triangles and 16 added renderer calls**. Original rights/provenance are recorded separately; the optional imported weapons were not used.

## Visual limit

The captures are more legible than the rigid public control arms, with visible elbow articulation, a supported spear and an attached convex shield. The regularity of the cloth surfaces and the simplified hands remain recognizable low-poly simplifications. This bench proof does **not** assert anatomical equivalence to the best selected mount assets or permission to replace a named/public field figure. No route has changed.
