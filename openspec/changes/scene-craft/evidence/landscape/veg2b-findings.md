# Acacia crown retry (veg2b) · layered pinnate sprays, no faceted mass

Recorded 2026-12-10. Private fix for the one rejected `veg2` visual. Scrub, reeds and palms are not redone. Task 5.2 stays unchecked.

## Scope and negative evidence

- Private builder: `.taste-skill/veg2b-plants.js`, SHA-256 `e3620a4ee17262491041d824d06d79d5fa320501539e9a73f78a10b0285b22fa`.
- Private probe: `.taste-skill/veg2b-probe.mjs`, SHA-256 `f965f6d1722be70108e4385745b9d3cbff6beffee0f9d7253510090b2fe432e7`.
- Private bench: `.taste-skill/veg2b-shape.mjs`, SHA-256 `366e37ca6eaf9d0d42c298ad9d68a4f928787db4fe121002abd9f91727762d2c`.
- Raw records: `veg2b-before.json`, `veg2b-after.json`, `veg2b-before-plates.json`, `veg2b-after-plates.json`, `veg2b-bench.json`.
- The rejected faceted acacia is retained unchanged as negative evidence in `veg2-*` (notably `veg2-after-hijrah-acacia-desk.jpg`, `veg2-after-hijrah-acacia-phone.jpg`, `veg2-after-hijrah-acacia-field-desk.jpg`, `veg2-after-hijrah-acacia-field-phone.jpg`, and `veg2-review.md`). This pass did not overwrite those files.
- Scrub and reeds are carried forward unchanged. The scrub+reeds source span is byte-identical between `veg2-plants.js` and `veg2b-plants.js`; their templates still report 290/370 and 192 triangles.
- Palms are untouched. The 5.6 `scene-craft-trees.js`/`variant-review.md` palm evidence remains the palm reference. No public `app/js`, ledger, route, checkbox or existing review was edited.

## What changed in the acacia

The shared icosahedron crown mass is gone. The crown is now branch structure and leaf sprays only:

- Five unequal limbs above the same rooted trunk and fork. Reach 0.95–1.73 m, crown height 2.04–2.42 m, one limb deliberately lower and one higher.
- Three unequal twigs per limb, four sprays along each limb at different sides and heights, one end spray, and four crown sprays at different heights. 44 spray sites per tree.
- Each spray carries three pinnate compound leaves (three or four leaflet pairs) and eight broad phyllode/pad quads. The pad pair tilts up, so the crown carries leaf area when seen from below at eye level.
- The irregular limb/twig/spray heights break the flat disc; no solid mass, clump or separate per-leaf mesh remains.
- The lower trunk and root flare are geometrically identical to `veg2`, so the seat drop, XZ, rotations, scales and instance matrices are unchanged.

Geometry: **4,193 triangles per variant**, two variants, 8 instances, **2 instanced draws**, **1 material**, **0 per-leaf draws**. Every position finite; zero degenerate triangles; max edge 0.821 / 0.797 m; bounds `y −0.025 → 2.727` before seating.

## Verification

| Route / viewport | Acacia count | Palms | Position hash | Contact | Below-ground | State hash | Static | Console errors |
| --- | ---: | ---: | --- | --- | ---: | --- | --- | ---: |
| Hijrah / desktop | 8 | 144 | `b0aa9bac6b69c7a3` | 0 | 0 | `c9dda9f7` | true | 0 |
| Hijrah / portrait | 8 | 98 | `b0aa9bac6b69c7a3` | 0 | 0 | `c9dda9f7` | true | 0 |

The state hash is identical to the rejected faceted `veg2` acacia: the instance matrices did not move even though the crown geometry changed. The hash is constant at build, after a phase seek and after 900 ms at 2× playback. Root support is exact (`contact min/max 0`) and `contactBelow` is 0.

## Cost

| Hijrah shot | View | Calls before → after | Triangles before → after | Delta |
| --- | --- | ---: | ---: | ---: |
| Acacia close | desktop | 29 → 31 | 556,760 → 585,024 | +28,264 |
| Acacia close | portrait | 28 → 30 | 369,068 → 397,332 | +28,264 |
| Qubāʾ grove | desktop | 24 → 26 | 547,694 → 575,958 | +28,264 |
| Qubāʾ grove | portrait | 22 → 24 | 359,976 → 388,240 | +28,264 |

The manual Hijrah camera snapshots report the same renderer counters within a viewport; the acacia delta is **+28,264 triangles** in every sampled frame, so the close and grove rows are the authoritative cost. The wider field plate is a visual check, not an independent counter sample. The acacia cost is **+5.1%** visible triangles at the desktop close shot and **+7.7%** on portrait, with **+2 draws**. Against the rejected faceted version (3,623 triangles/tree, +23,704 total), the new geometry is **+570 triangles per tree / +4,560 total**; calls are unchanged. The palm grove and palm counts are untouched.

## Visual review

- Bench, neutral ground: [`veg2b-bench-acacia-0.jpg`](veg2b-bench-acacia-0.jpg), [`veg2b-bench-acacia-1.jpg`](veg2b-bench-acacia-1.jpg), [`veg2b-bench-acacia-side.jpg`](veg2b-bench-acacia-side.jpg), [`veg2b-bench-acacia-eye.jpg`](veg2b-bench-acacia-eye.jpg), [`veg2b-bench-acacia-crown.jpg`](veg2b-bench-acacia-crown.jpg).
- Scene, matched: [`veg2b-before-hijrah-acacia-desk.jpg`](veg2b-before-hijrah-acacia-desk.jpg) → [`veg2b-after-hijrah-acacia-desk.jpg`](veg2b-after-hijrah-acacia-desk.jpg), [`veg2b-after-hijrah-acacia-phone.jpg`](veg2b-after-hijrah-acacia-phone.jpg), and the field pair [`veg2b-before-hijrah-acacia-field-desk.jpg`](veg2b-before-hijrah-acacia-field-desk.jpg) → [`veg2b-after-hijrah-acacia-field-desk.jpg`](veg2b-after-hijrah-acacia-field-desk.jpg).
- Palm controls: [`veg2b-after-hijrah-palms-desk.jpg`](veg2b-after-hijrah-palms-desk.jpg), [`veg2b-after-hijrah-quba-grove-desk.jpg`](veg2b-after-hijrah-quba-grove-desk.jpg).

The specific rejection is closed: no faceted crown mass is visible at close range; the crown is layered leaf sprays on visible branch structure with an irregular, roughly flat-topped silhouette. The acacia is still a stylized lacy tree rather than a lush blob, and it remains the least certain of the three plant families. It is not adopted.

## Does 5.2 now wait only on palm/grove performance, owner and device?

No. The acacia visual itself is fixed, but the remaining 5.2 blockers are broader than palm/grove performance + owner/device:

1. **The family is not combined or adopted.** The private acacia/reeds/scrub builder and the private 5.6 palm variant builder are separate. No single family build has been accepted, and every public scene still uses the live cones/mushroom forms.
2. **Route coverage is incomplete.** This acacia pass covers Hijrah only; the earlier `veg2` scrub/reeds pass covered Badr, Hijrah, Khaybar and Ḥunayn. Uhud, Khandaq, Muʿtah and Makkah palms/scrub/reeds have no matched close/field plates, and the full nine-field family regression is not done.
3. **Mass-grove/device performance is unproven.** The acacia adds +5.1% desktop / +7.7% portrait visible triangles; the accepted scrub adds about +9% at Badr's field camera, +6% at Khaybar and +0.7% at Ḥunayn. The 5.6 palm set still carries the unresolved Khaybar triangle/alpha cost. All figures are renderer counts, not physical-phone measurements.
4. **Full-route regression and adoption remain.** Labels/Urdu/RTL, boot/call class, rollback, owner visual acceptance and public adoption are separate gates.

So the palm/grove performance, owner and device gates are necessary, but not sufficient. 5.2 stays unchecked.
