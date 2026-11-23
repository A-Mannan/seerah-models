# Current private form review — aligned static qamīṣ

**Status: numerical review passes; visual acceptance remains with the owner. No public route, asset, field ledger or UI has changed.**

The owner rejected successive moving-cloth experiments as too wide, frock-like, separated or insufficiently masculine. The current candidate deliberately returns to a simpler authored model: a long static qamīṣ, matching shalwar and consistent leg widths. The continuous back fall in the earlier reference remains the selected silhouette, not the former animated collision system.

## Current shape and decisions

- **Male-cast silhouette:** the torso has a restrained shoulder-to-waist taper and slightly wider shoulder joints. The lower kameez is nearly constant-width rather than flaring below the sash. It is not intended to read as a frock or a gathered skirt.
- **Long garment:** the qamīṣ remains long below the knees. Its front and back share the same non-tapered width. Every lower ring has width `.174 m`, depth `.112 m`, zero centre-depth offset and no pleats, so the rear extent is **Z = −0.112 m at every ring**. This replaces both the earlier diagonal back profile and the rejected thicker `.155 m` side profile with a literally plumb, slimmer rear edge.
- **Static lower cloth:** no cloth simulator, leg-envelope calculation, skin stretching, detached panels or positional corrective deformation remains in the active implementation. The mesh follows its ordinary parent transform like the other rigid garment surfaces.
- **Matching materials:** shalwar and qamīṣ use the same cloth material. This makes the silhouette coherent at scene scale, but **does not prove absence of geometric intersections at every pose/camera**. That limitation is explicit and is not replaced by claims such as “no clipping possible.”
- **Legs and footwear:** all thigh, knee, shin and foot meshes remain rendered on both sides. The knee-to-ankle shin is one continuous loft rather than overlapping knee/lower-leg meshes. Footwear is now one **simple closed leather shoe** per foot: an adult-length low foot form with no separate sole layer, strap, exposed toe, boot cuff or ankle cover. It is a generic low-poly footwear study, not a claim about one exact historical shoe. Sole/toe anchors match the revised foot and the flat/slope contact checks pass.
- **Waist:** visible warm-taupe cloth sash, outside the actual garment depth, as a plain continuous open-ended band with no intersecting cap surface. No buckle, black belt or rigid dangling strap.
- **Hands:** small single angular closed fists, no separate fingers or thumb details. Equipment contact anchors remain independent and exact.
- **Headwrap:** low rounded ʿimāmah with 2.40 broad oblique turns, raised cloth selvedges and a restrained crown fold; both winding ends tuck into the profile and the broad shamlah hangs at the nape. This survived front/rear/portrait self-review after cap-like and pointed-tail candidates were rejected. It remains an authored low-poly form, not owner acceptance. No facial geometry, named identity or Prophet depiction is introduced.

## Mailed minority variant — added 2026-11-20

The owner noted the figure had no gear or armour at all, and that many men in the field had none. The ledger supports both halves: **UHUD-008** gives ~1,000 fighters of whom **100 were armoured**, and **HUN-008** records **100 armours borrowed** because the Muslims were short of them. The lab therefore carries two kits on **one unchanged rig**:

- `none` — the existing unarmoured majority: qamīṣ, shalwar, sash, turban, leather shoe.
- `mailed` — a faceted mail hauberk over the tunic, short mail sleeves, an iron dome helmet whose integral brow band holds a short seated nasal, and a rear/back-of-ear neck guard. The turban, crown, shamlah, collar and sash are omitted on this kit; the blank head and its contact anchors are unchanged.

Both kits share the same joints, contact targets, equipment and actions. Excluding ground and the optional nonhuman strike marker, the mailed kit costs **12 figure meshes / 2,756 triangles idle** and **14 / 3,092** with the sword and shield — below the unarmoured figure, because the wound turban is not present.

Known limits of this variant, stated plainly:

- **The face is never enclosed.** The first mailed attempts got that wrong: the dome reached to `y = .520` against a chin at `.466`, and the coif wrapped the full ring, so the head read as a metal mask. The integral brow band now runs from `.572` to `.583`, the dome tops out at `.697`, and the guard spans only 122.4° behind the ears; the front 237.6° is open. The seated nasal ends at `.565` and does not enclose the face. Corrected front, true-side and rear plates are in [self-review](self-review.md). Owner acceptance is still pending.
- The mail has **no ring detail**; it reads through silhouette, facet and a darker iron material, not through a mail texture.
- The helmet is a **generic dome with a rim, a short nasal and a rear neck guard**, not a reconstruction. The only helmet in the ledger is the Prophet's ﷺ ringed helmet, which is never depicted.
- **No carried kit yet** — no shield on the body, water skin, cloak or belt. Only the handed weapons exist.

- [Mailed front, dawn](figure-v1-mailed-front.png)
- [Mailed side](figure-v1-mailed-side.png)
- [Mailed portrait](figure-v1-mailed-portrait.png)
- [Mailed with sword](figure-v1-mailed-sword.png)
- [Mailed three-quarter](figure-v1-mailed-quarter.png)
- [Mailed head, face open](figure-v1-mailed-head.png)
- [Mailed head, true side](figure-v1-mailed-head-side.png)
- [Mailed head and rear guard](figure-v1-mailed-head-rear.png)
- [Mailed six-figure formation](mailed-formation-desktop.png)

## Current canonical visual plates

- [Front aligned silhouette and continuous sash](figure-v1-front.png)
- [Slim side with plumb rear edge](figure-v1-side.png)
- [Rear and continuous sash](figure-v1-rear.png)
- [Leather shoe, close front](simple-shoe-front-feet-crop.png)
- [Leather shoe, close side](simple-shoe-side-feet-crop.png)
- [Walking side](figure-v1-stride-1.png)
- [Measured slim rear profile: zero Z-depth variation](slim-side-profile.json)
- [Dawn portrait-scale view](figure-v1-dawn-desktop.png)
- [Sword action](sword-v1-desktop-close.png)
- [Nonhistorical formation](formation-v1-desktop-distance.png)
- [Turban close-up](figure-v1-head.png)
- [Turban and shamlah rear](figure-v1-head-rear.png)

The v4–v25 iteration screenshots are development history, not the current model. They were moved out of the evidence folder during the owner-requested cleanup; the current canonical set above and the machine-readable probe records remain. The stretched skin bind, bulging collision envelopes, horizontal stepping, detached front/back panels, sandal experiments and mismatched trouser colours are rejected experiments. `probe-cloth-visibility.mjs` and its earlier JSON belong to the former dynamic-envelope investigation; they are not used as a false all-angle collision guarantee for the matching-colour static design.

## Executed checks on the current source

`node --check`, `probe-figure-craft.mjs`, `probe-formation.mjs` and `openspec validate battle-figure-craft --strict` pass. [Body/contact data](figure-v1-probe.json), [melee data](melee-v1-probe.json), [bow data](bow-v1-probe.json) and [formation/cost data](formation-probe.json) are freshly regenerated after removal of all abandoned cloth implementations.

- Full body, walking, flat/slope contact, repeated/shuffled seek, reduced motion and all four rates pass at 1440×900 and 390×844 emulation.
- Maximum stance-sole error remains ≤0.015 m; slope result is approximately 0.000395 m. No sampled arm/leg overreach occurs.
- Melee contacts pass 64 samples/action/viewport; spear support residual is below `8.4e-16` m. Sword/shield grips are coincident within the numerical record.
- Bow hand/string/arrow-tail contact, nocks, launch repeatability and closed-form trajectory pass flat/slope viewport runs. Largest string residual is approximately `5.57e-8` m against the `1e-5` m tolerance; one evaluated arrow exists.
- **Visible figure meshes / evaluated triangles:** unarmoured idle **13 / 3,036**; sword+shield **15 / 3,372**; spear **14 / 3,140**; bow **16 / 3,274**. Mailed idle is **12 / 2,756**, mailed sword+shield **14 / 3,092**. They meet the ≤16-added-call/≤3,500-triangle near-figure budget. Ground and the optional strike-post draws are excluded here.
- The representative nonhistorical formation uses at most **six clip-specific instance batches**, zero mixers and exact zero error against matching source frames in both viewports. No formation count is presented as historical.
- [Physical-device status](device.md) remains unexecuted; 390×844 is emulation, not an fps or device acceptance claim.

## Remaining judgment

This candidate is simpler than the rejected moving garments, but the 2026-11-20 adversarial self-review **rejects the complete walking figure as visually finished**: the static cloth still intersects the advancing trouser geometry. The revised turban and mailed head are retained only as improved private candidates. Sleeve transitions, the blank faceted head/neck and the armoured torso remain visibly authored low-poly studies. See [self-review](self-review.md), including the rejected short-stride/front-ease alternatives and measured penetration envelope. There is no universal historical uniform claim, perfect all-angle cloth guarantee or readiness for public adoption.

On 2026-11-20 the owner reviewed the head and **accepted the wound turban as it stands**. Turban and crown geometry are therefore closed: later attempts to re-dress that head were reverted unmerged. The mailed helmet has not had an equivalent verdict, and the walking-figure rejection above stands independently of the turban.

Visual tasks 2.4, 3.4 and 4.4 remain open. Tasks 5.1/5.2 close only the shared implementation and measured-cost gates. Public-field integration remains blocked on explicit acceptance and field-specific evidence.
