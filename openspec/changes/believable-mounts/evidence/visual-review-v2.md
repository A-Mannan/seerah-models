# Horse and camel · weakest-three visual review (matched v2)

This is executed private review evidence, not owner acceptance of an animal or a field role.

## Horse (task 3.7)

Matched captures are the current rider plates, material plates and crest stills/WebM at 1440×900 and 390×844. Comparison is against the previous lookalike-rider, fixed-seat and rejected-source-bit set.

| Weakest thing | Verdict and intervention | Matched evidence |
| --- | --- | --- |
| Rider identity and detached seated pose | **Fixed.** The rider is the exact `battle-figure-craft` `FIGURE.make({kit:'none'})` body, with `poseSeated()` only. Turban and batched source geometry are untouched. The seat is re-measured from 208 visible saddle vertices every pose, correcting the previous 0.144 m gait drift. | [attachment probe](mount-horse-3-4-probe.json): pelvis gap **0.000 m**, hand spread **0.220 m**, zero deep intersections in ten cases. [side](mount-horse-rider-side-desktop.png), [offside](mount-horse-rider-offside-desktop.png), [under](mount-horse-rider-under-desktop.png). |
| No visible, credible bit and rein-to-bit attachment | **Fixed.** The rejected stretched source bit remains hidden. A measured mouth-station metal bit supplies real geometry; a cubic rein runs from the named grip to its near ring with an outboard approach. | [muzzle](mount-horse-materials-muzzle-desktop.png), [muzzle portrait](mount-horse-materials-muzzle-portrait.png). Rein **0.797–0.975 m**, no interior buried run. |
| Source-clip stance slip | **Not fixed; field candidate rejected until owner chooses a clip/gait decision.** The measured source problem is unchanged. Earlier per-leg IK made walk/gallop slip worse and did not converge, so it is off. Re-measuring the rider and materials does not retime any bone or disguise skating. | [3.3 report](mount-horse-3-3-probe.json), [slip probe](mount-horse-slip-probe.json): walk 0.248–0.361 m, gallop 1.074–1.316 m. |

**Result:** the new set is better on rider construction, seat tracking and tack contact. It is not presented as an accepted horse for a live route.

## Camel (task 4.7)

| Weakest thing | Verdict and intervention | Matched evidence |
| --- | --- | --- |
| Load looked like a floating tray | **Fixed structurally.** The station was measured as a narrow ridge. Saddle boards bear on its shoulders, bars support the bale and panniers hang from the boards; all are independent of the static-merge path. | [contact/pack probe](mount-camel-4-3-probe.json): bearing 0.012–0.052 m, bale seat 0.000 m, zero deep penetration. [crest](mount-camel-load-terrain-crest-desktop.png), [load walk](mount-camel-load-walk-desktop-2.png). |
| Primitive load forms | **Alternative rejected after capture.** Spherical bale/pannier geometry was tried and visibly changed the supported load into a ball under a slab and a floating disc. It was reverted; the supported pannier form remains. The slab-like read of the visible boxes is still a known limit, not declared a solved beauty item. | `crest` matched plate regenerated after restoring the accepted measured arrangement; no spherical substitute was retained. |
| Pad contact and a rest clip | **Rejected for release, not waivable.** Source-clip stance slip remains (max 0.471 m walking, 0.917 m running); front pads dip −0.027/−0.073 m. `Take 001_3` still rolls the camel onto its side, so no rest pose is claimed. | [slip probe](mount-camel-slip-probe.json), [4.3 contacts](mount-camel-4-3-probe.json), [4.2 probe](mount-camel-4-2-probe.json). |

**Result:** the load is now supported on the actual ridge, but stance and rest keep the camel track private and unaccepted for a field.

## Shared verification

- `node --check app/js/mounts.js app/js/engine.js`; lint 0 FAIL / 34 standing warnings.
- Original standing shared cast is untouched after the superseded seated-cast experiment was removed.
- Still and actual WebM motion captures run at both viewports; extracted frames were decoded and reviewed, not inferred from a JSON log.
- Owner acceptance 3.8/4.8, physical phone 5.2/5.3 and validator installation 1.4 remain external gates.
