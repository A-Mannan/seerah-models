# Private near/mass review (task 5.5)

## Canonical evidence set

All plates below are regenerated from the current source, not inherited from a rejected intermediate turban or cloth experiment. Stills remain local working evidence; the linked JSON is the reproducible record.

| Representation | Desktop | Portrait | Numerical record |
|---|---|---|---|
| near walk/contact | [front](figure-v1-front.png), [side](figure-v1-side.png), [rear](figure-v1-rear.png), [head](figure-v1-head.png) | [portrait](figure-v1-portrait.png) | [pose/contact JSON](figure-v1-probe.json) |
| near sword | [100% close](sword-v1-desktop-close.png), [cycle](sword-v1-desktop-motion.webp) | [100% close](sword-v1-portrait-close.png), [cycle](sword-v1-desktop-motion.webp) | [melee JSON](melee-v1-probe.json) |
| near spear | [100% close](spear-v1-desktop-close.png), [cycle](spear-v1-desktop-motion.webp) | [100% close](spear-v1-portrait-close.png) | [melee JSON](melee-v1-probe.json) |
| near bow / arrow | [hold](bow-v1-desktop-flat-hold.png), [quarter](bow-v1-desktop-flat-quarter.png), [flight](bow-v1-desktop-flat-flight-distance.png) | [hold](bow-v1-portrait-flat-hold.png), [quarter](bow-v1-portrait-flat-quarter.png), [flight](bow-v1-portrait-flat-flight-distance.png) | [bow JSON](bow-v1-probe.json) |
| mass six-figure study | [walk](formation-v1-desktop-stride-3.png), [bow](formation-v1-desktop-bow-hold.png), [distance](formation-v1-desktop-distance.png) | [walk](formation-v1-portrait-stride-3.png), [bow](formation-v1-portrait-bow-hold.png), [distance](formation-v1-portrait-distance.png) | [formation JSON](formation-probe.json) |
| mailed near / mass | [mailed quarter](figure-v1-mailed-quarter.png), [head/side/rear](figure-v1-mailed-head-side.png) | [mailed portrait](figure-v1-mailed-portrait.png) | [formation JSON](formation-probe.json) |
| existing public controls | [Badr melee](existing-badr-melee-desktop.png), [Uhud archers](existing-uhud-archers-desktop.png), [crowds](existing-badr-crowd-desktop.png) | [Badr melee](existing-badr-melee-portrait.png), [Uhud archers](existing-uhud-archers-portrait.png), [crowds](existing-badr-crowd-portrait.png) | [control JSON](existing-controls.json) |
| transport / isolation | — | — | [robustness](robustness-v1-probe.json), [inspection](inspection-v1-probe.json) |

The portrait six-figure action camera deliberately crops some outer figures at the frame edge; the separate portrait-distance plate is the whole-group control. That framing choice is not counted as a rig defect.

## Near versus mass agreement

`probe-formation.mjs` compares every baked instanced action against the same evaluated near rig at four phases. Across desktop and portrait walk, sword, spear and bow, maximum difference is **≤1e-5 m**, including the mailed walk. Every action has the same replay hash after shuffled seeks and at 0.5×/1×/1.5×/2×. There are **six visible batches per formation**, **zero `AnimationMixer`s**, and each visible instance's geometry is the matching clip's geometry — not an unrelated simplified human.

Near costs, excluding terrain and strike post, remain **14 draw calls / 3,038 triangles idle**, **18 / 3,372 sword**, **15 / 3,140 spear** and **17 / 3,274 bow** in both viewports. The slope stance error is `.000395 m`, flat stance error `0`; attached-contact errors stay in the earlier melee/bow records.

## Three weakest remaining results

1. **Walking cloth and trouser stride still intersect.** The static qamīṣ is not a collision-solved garment. Maximum sampled trouser front remains `+.25078 m` against its `.112 m` front surface. Short-stride and front-ease candidates were measured and rejected; the screen-space depth-mask experiment was also rejected because it broke depth ordering and could not survive the single-material instanced bake. The walking figure is therefore **not visually accepted**. [Self-review](self-review.md), [cloth comparison](cloth-variant-comparison.json).
2. **Hands, sleeve transitions and limb faceting remain visibly schematic.** Sword grip, spear support and bow/string coordinates are numerically attached, but fists are single angular lofts, not anatomically detailed hands, and some elbow/sleeve joins read as faceted breaks at 100%. No imported human model was used to disguise that limit. [Melee review](melee-review.md), [bow review](bow-review.md).
3. **Contact and visual acceptance are different gates.** The flat-ground stance/contact and replay probes are green, but the accepted turban is the only owner-approved visual element. The mailed helmet, complete walking form and the question of adopting the figure into a historical field have no owner approval. Viewport emulation is not physical-phone performance. [Form review](current-form-review.md), [device status](device.md).

## Corrected-and-recaptured items

The corrected melee shield winding/support reach, bow draw reach/release origin, and the spear/arrow action-state leaks from task 5.3 all have matched post-correction plates and machine records in the table above. The turban, by owner instruction, is retained unchanged after the last recapture; its head plate is the current canonical plate.

## Verdict

The private **near/mass engineering comparison passes**: same rig, same actions, six batches and in-budget near cost. The three visual limits above remain explicit and no public field readiness is declared. Public adoption remains on the existing crowd and engine pending the literal verdicts in 6.1 and a ledger-backed field selection.
