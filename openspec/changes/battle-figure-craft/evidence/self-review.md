# Adversarial self-review — 2026-11-20

**Verdict: keep the revised turban and mailed head as private candidates for review; reject the complete walking figure as visually finished. No public scene, field, asset, count or historical claim has changed.**

This review was performed because numerical probes had been allowed to outrun visual judgment. The checks prove repeatable joints, ground contact and equipment attachment; they do not prove a convincing clothed person.

## Three weakest findings at the start

1. The unarmoured headcloth was technically a winding ribbon but still read as a soft cap.
2. The mailed helmet read as a small hard hat. Its broad projecting rim was reused as the brow, and a true side view showed that the nasal did not meet it cleanly. Front captures alone had hidden both defects.
3. Matching the shalwar and qamīṣ colours did not remove trouser/cloth interpenetration. Pale geometry crossing pale geometry still reads as a torn hem.

## Changes retained for private review

### Turban

The under-cloth and winding use the same faceted rounded profile. One continuous broad ribbon makes **2.40 oblique turns**, with a rolled centre ridge rising above each selvedge and tucked ends. The loose shamlah remains the only separate hanging length, at the nape. The head is still blank by construction.

Repeated horizontal-ring strengthening and a two-turn version with a pointed crown finish were rejected. The retained version is visibly more like wound cloth in front, rear and full-body views, but remains an authored low-poly interpretation, not an exact historical tying pattern or an accepted final form.

- [Front head](figure-v1-head.png)
- [Rear head and shamlah](figure-v1-head-rear.png)
- [Full-body portrait](figure-v1-neutral-portrait.png)

### Mailed minority variant

The iron dome now has an integral brow band at local `y=.572–.583`, ending at `y=.697`; a broad detached-looking brim is no longer retained. The nasal spans `y=.565–.618` and is seated into the helmet brow rather than hanging in front of it. The rear guard reaches the back of the ears over an arc of **122.4°**; the front **237.6°** remains open. Cheeks, jaw and lower face remain skin. The hauberk has shallow two-row courses and is darker than the iron helmet; neither mail-ring textures nor a claim of reconstruction was added.

- [Head, front three-quarter](figure-v1-mailed-head.png)
- [Head, true side](figure-v1-mailed-head-side.png)
- [Head and rear guard](figure-v1-mailed-head-rear.png)
- [Mailed body, three-quarter](figure-v1-mailed-quarter.png)
- [Mailed body, portrait](figure-v1-mailed-portrait.png)

The helmet stays generic and category-level only. The face-open requirement is met by the inspected front and side views, not inferred from a successful raycast or mesh count.

## Walking failure: measured, tested, not concealed

The original static qamīṣ has local front `Z=+.112 m` and a plumb rear edge at `Z=−.112 m`. Across 65 samples of the old `0.64 m` stride cycle, trouser vertices under the garment reached **`Z=+.25078 m`**. This makes a simple colour match or a tiny hem adjustment inadequate. [Baseline measurements](cloth-penetration-before.json) preserve the samples.

Two temporary in-memory variants were measured without adopting them. [Comparison data](cloth-variant-comparison.json):

| Variant | Stride | Lower-garment depth / centre | Front extent | Maximum sampled trouser Z |
|---|---:|---:|---:|---:|
| A | .440 m | .141 / +.029 m | .170 m | .23998 m |
| B | .380 m | .133 / +.021 m | .154 m | .23623 m |

A further front-ease test tapered the added depth into the waist, retained the same rear edge, and reduced the lab's walking speed from `.87` to `.60 m/s` to avoid a quick shuffle. The full-cycle captures still showed the thigh crossing the front garment, and the side silhouette became too slab-like. [Rejected front-ease example](rejected-static-front-ease-side.png) is retained as a failure plate, not as a form proposal. All three experiments were reverted.

**Consequently task 2.4 remains open.** The retained garment is still the simple static `.112 m`-depth, zero-centre-offset form. No animated cloth, collision envelope, skin binding, split panels or shortened robe was introduced. A clean-cloth claim would require changing the garment/gait design, not concealing this incompatibility.

## Remaining three weaknesses

1. **Clothed locomotion fails the visual gate**, as documented above. Numeric foot-contact success must not obscure that result.
2. **Torso, shoulders and the head/neck transition remain regular and blocky.** The revised headwear is an improvement, not a statement that the entire maquette is now convincing.
3. **Armour is generic by necessity.** Its silhouette, darker material and facet courses distinguish the mailed minority, but the hauberk can still read as a solid faceted coat at some angles. Ring detail would not by itself establish a correct historical cut.

## Executed checks and costs

`node --check` on the figure and probe, the full `probe-figure-craft.mjs`, and `probe-formation.mjs` pass with zero browser errors. Repeated/shuffled seeks and four-rate contact checks pass; stance error is `0` on flat ground and approximately `.000395 m` on the nonhistorical slope. Formation has at most six batches and zero mixers in both viewports; mailed formation also passes.

The retained turban adds 144 triangles to the unarmoured figure. Current visible figure mesh/triangle costs, excluding ground and the nonhuman strike marker, are:

| Kit / action | Meshes | Triangles |
|---|---:|---:|
| Unarmoured idle/walk | 13 | 3,036 |
| Unarmoured sword + shield | 15 | 3,372 |
| Unarmoured spear | 14 | 3,140 |
| Unarmoured bow | 16 | 3,274 |
| Mailed idle/walk | 12 | 2,756 |
| Mailed sword + shield | 14 | 3,092 |

These remain within the declared near-figure limits. They do not constitute visual acceptance or physical-phone performance evidence. Tasks 2.4, 3.4, 4.4 and the later acceptance/integration tasks remain open unless separately satisfied; task 6.1 still requires explicit owner accept/reject decisions.
