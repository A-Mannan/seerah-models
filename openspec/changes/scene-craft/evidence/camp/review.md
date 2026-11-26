# Shared camp review · private ridge tents, wells and clutter

Recorded 2026-11-26. Task 4.4. Raw records: `before.json`, `after.json`.

## Scope and preservation

- Private builder: `.taste-skill/scene-craft-camp.js`; the public shared builders in `app/js/engine.js` are unchanged.
- Private in-memory substitutions were measured on Badr, the Hijrah and Khaybar at 1440×900 and 390×844. Existing counts and placements are retained: Badr 19 tents / 4 wells / 8 clutter groups; Hijrah 2 tested tents; Khaybar 15 tents / 2 wells / 5 clutter groups.
- Tent width, depth, height, dark/light variation, root position and deterministic rotation are unchanged. Well and clutter positions and big/small variants are unchanged. No new equipment, action, material texture, label, interior or period-specific claim was added.
- The existing procedural fire and palms are untouched; the Khaybar palm plate is a regression control, not a vegetation candidate.

## Construction result

- Ridge cloth keeps the existing low-resolution supported surface and ridge dip, adds conforming seam/hem strips, and replaces estimated pole/rope heights with endpoints sampled at each pole and peg's own rotated terrain position.
- Wells retain the existing masonry courses and rim. The lining now has an inner face, with the dark mouth and water below the rim rather than two coincident disks at the top; the bucket uses a short shaped loft.
- Sacks and jars use economical irregular radial lofts with narrow bases/necks rather than scaled spheres and plain cylinders.

## Three weakest results → fixes → recapture

1. **Cloth seams were initially accompanied by a checkerboard roof artifact.** The first private version made every new mesh receive shadows, unlike the original cloth. Restored the original cloth flags and recaptured both viewports; the artifact is gone. This was a candidate defect fix, not new shadow work.
2. **The first Badr equipment camera looked through a tent.** Rejected that crop and moved the matched camera to the tent's back-side equipment view; the equipment and its relationship to the tent are now visible without moving any prop.
3. **The well mouth read as a flat black cap.** Added the inner lining and lowered the mouth/water planes, retaining the same rim and shaft radius. Recaptured Badr and Khaybar close views.

Matched sheets: [`contact-badr-desk.jpg`](contact-badr-desk.jpg), [`contact-badr-phone.jpg`](contact-badr-phone.jpg), [`contact-hijrah-desk.jpg`](contact-hijrah-desk.jpg), [`contact-hijrah-phone.jpg`](contact-hijrah-phone.jpg), [`contact-khaybar-desk.jpg`](contact-khaybar-desk.jpg), [`contact-khaybar-phone.jpg`](contact-khaybar-phone.jpg).

## Contact, batching and cost

Every recorded tent post/peg and well/clutter base remains on the scene height function; maximum absolute residual is **4.885×10⁻¹⁵ m** (floating-point tolerance). All before/after rows have **zero console errors**.

The candidate remains eligible for the existing Lambert static merge. Seam strips are indexed mesh geometry, not separate line objects. Repeated tents, wells and clutter do not become one draw call per object. Compared with the matched first Badr/Hijrah/Khaybar shot, the whole candidate set adds **one draw call and one evaluated geometry per route**, from the added lining/batch signature:

| Route | Draw-call delta | Triangle delta | Geometry delta |
| --- | ---: | ---: | ---: |
| Badr | +1 | +4,968 | +1 |
| Hijrah (two substituted tents) | +1 | +272 | +1 |
| Khaybar | +1 | +2,072 | +1 |

No textures or animation loops were introduced. Exact counts vary with the authored camera because the existing renderer culls other scene parts; raw matched rows are authoritative.

## Remaining gates

This is a private candidate, not live adoption. Other camp-using routes, accepted-building footprints/keep-outs (4.6), explicit owner visual acceptance, physical-phone performance and the full nine-route regression remain pending. No public scene builder was changed.
