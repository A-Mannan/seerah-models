# Visual reset after owner review

**Historical status: rejected visual candidate. See [current-form-review.md](current-form-review.md) for the later qamīṣ/closed-fist rebuild; the implementation details below describe the rejected attempt. No public route changed.**

The owner rejected the smoothed figure direction: the low-poly language had been lost, the hands became swollen/block-like, the shamlah read as a necktie, and the clothing did not convincingly read as the intended period. Those are accepted as visual failures, not technical preferences to argue around.

## What was wrong

1. **Faceting was removed.** Turning off flat shading made the custom low-poly surfaces look inflated and plastic. Flat shading and faceted silhouettes have been restored. The formation material is also faceted again.
2. **The hand broke at the wrist.** Hand geometry was temporarily parented to the weapon-grip transform. That made the hand rotate with the bow rather than with the forearm. It is now parented to the forearm, with a narrow wrist, one palm, four short finger forms, and a separate thumb.
3. **The hand is still not accepted.** Close inspection shows simplified finger forms and exposed wrist transitions. This remains an open visual defect, not a solved item.
4. **The shamlah attempt failed.** A long centre strip and a shortened panel both read as neckwear. The current candidate has no shamlah rather than keeping a visibly bad one. A future attempt must be modelled as folded, layered cloth tucked under the wrap and must end clearly between the shoulder blades.
5. **The clothing was modern-looking.** A short belted tunic with fitted trousers and a dark belt cannot be presented as historically accurate seventh-century Arabian dress. The black belt has been replaced by a narrow cloth waist wrap; the weave is off-white, and the figure is for scale/animation study only.

## Historical status of the outfit

The current outfit is **an anonymous low-poly prototype garment**, not a documented historical costume. Off-white/undyed wool or linen is a plausible general choice, but it is not a uniform colour for Arabia. The basic early-period Hijazi male dress is better represented by a loose lower wrapper and an upper drape or tunic, with varied colours and qualities; fitted trousers and a modern short kameez should not be asserted as the norm. Any final public figure needs a separate, sourced clothing study, including variation between named groups and social roles.

## Current retained work

- Faceted low-poly rendering restored.
- Knees no longer locked in the old fixed-height crouch.
- Sleeves and lower garment are continuous cloth.
- Off-white palette replaces the previous high-contrast tunic and dark trousers.
- Narrow cloth waist wrap replaces the black belt.
- Hand parented to the forearm; draw hand stays at the cheek until release.
- No shamlah in the current candidate until it can be modelled properly.
- No facial features, no Prophet depiction, no public assets or routes changed.

Visual tasks 2.4, 3.4 and 4.4 are reopened in `tasks.md`. The current captures are diagnostic only and are not approval evidence.

## Follow-up: the hand language was over-detailed

Separate fingers and a thumb were rejected at close range: they read as swollen sausages, and finger geometry attached to the grip transform bent away from the forearm. That implementation was removed.

The retained hand is **one faceted closed fist/wedge**: narrow wrist, fuller knuckles, tapered end. It deliberately has no articulated fingers or thumb detail. This matches the carved low-poly budget and reads as a grip at scene scale. Current close and front views:

- [Closed-fist draw view](hand-wedge-close.png)
- [Front body scale](hand-wedge-front.png)

This is a better hand language, not an anatomical-hand claim. Contact anchors remain separate from the visible fist, and the bow cycle still needs a final regression run after the simplification.

The hanging shamlah was also removed from the current candidate: both implementations read as neckwear. The turban back is left clean until it can be modelled as layered folded cloth. The garment is now off-white with a cloth waist wrap; it remains a generic prototype rather than verified seventh-century dress. Those historical and visual limits remain open.