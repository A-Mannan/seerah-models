# Hijrah station review · private livestock candidates

Recorded 2026-11-25. Tasks 2.4 and the implementation/evidence portion of 2.5. Raw records: [`summary.json`](summary.json).

## Isolation and source integrity

- The public `app/js/hijrah.js` was **read only**. Its SHA-256 for this run is `a95cef279561a53447e1fbae7279c6b1454bb464f2c593cd042a2186b4b3034c`, also recorded in `summary.json`.
- The probe serves a separate private HTML/scene response in memory. The candidate substitutions and `SCENE_CRAFT_GEOMETRY` payload are not referenced by any public route.
- The existing source animal functions are replaced only in that private response. Empty tagged transforms are converted to two `THREE.InstancedMesh` objects before the ordinary static merge.

## Station parity

| Station | Existing and candidate count | World X/Z change | Maximum absolute Y correction | Maximum sole/terrain residual |
| --- | --- | --- | --- | --- |
| Below Thawr, HIJ-011 | 7 goats | 0 | 0 | 10.81 mm |
| Noon flock, HIJ-016 | 5 sheep | 0 | 0 | 2.65 mm |
| Umm Maʿbad, HIJ-019 | 3 goats | 0 | 17.2827 m | 1.17 mm |
| **Total** | **10 goats + 5 sheep** | **0** | — | **10.81 mm** |

The Umm Maʿbad Y correction exposes a real source-placement defect: the old helper evaluated `heightAt` in the parent's local coordinates and added that result to an already world-grounded parent. The old goats could therefore sit about 17.28 m above their intended station and out of the authored view. The private candidate preserves every X/Z coordinate and seats the animals at the actual world-space terrain height instead. This is a contact correction, not a new station or moved event.

## Geometry, coats and cost

- One indexed geometry per species: **2,000 triangles / 1,002 vertices**.
- One instanced mesh and one material per species: **two additional scene draw calls and two geometries total**; no image textures.
- Goat target height 0.75 m, sheep 0.85 m. Existing yaw is retained after converting the candidate's forward axis to the source helper's +X convention.
- Natural vertex coats: tawny goat with lighter underside and darker face/legs; warm sheep fleece with darker face/legs and subtle deterministic variation. Raycast-measured eyes are near-black brown, and independent keratin masks preserve horn/curl and horn-tip colour without affecting the muzzle. This removes the uniform wooden/skeletal read without a photo texture or any additional draw call.
- Noon matched probe, desktop: **26 calls / 544,000 triangles before → 28 / 569,080 after**. The net +25,080 triangles is the new 30,000 instanced animal triangles minus the removed primitive animals. No per-instance geometry/material is allocated.
- Both instanced meshes carry `keep`; the merge also skips instanced meshes. No animated part exists, and no static merge of a dynamic object occurs.

## Preserved scene and history

- Cave API remains `empty: true`; no person, web, dove or interior is introduced.
- Caravan API remains two she-camels.
- No milking animation or new human/action is introduced. Noon and Umm Maʿbad retain their held/empty human staging.
- Existing counts, X/Z locations, phase timings, labels, Urdu/RTL, camera director and event choreography are unchanged in the private response.
- **Zero console exceptions across the before/after, close/authored, desktop/portrait matrix.**

## Three weakest results → fixes → recapture

1. **Uniform tan animals read as wood or skeletons.** Fixed with anatomical vertex coats and subtle coat/fleece variation. Recaptured in the neutral/dawn bench and all three actual station lights.
2. **Umm Maʿbad's goats were displaced vertically by the local/world height mix-up.** Fixed by measured world-ground placement and terrain pitch; the three goats now appear at the tent rather than above the shot. Recaptured close and authored at both viewports.
3. **The noon sheep read as spherical placeholders.** Replaced privately by the selected continuous fleece/body sculpt, with dark face/legs and preserved five-instance layout. Recaptured close and authored at both viewports.

Matched sheets: [`contact-stations-desk.jpg`](contact-stations-desk.jpg) and [`contact-stations-phone.jpg`](contact-stations-phone.jpg). Authored after views: `contact-authored-after-desk.jpg` and `contact-authored-after-phone.jpg`.

## Remaining limits and owner gate

- Thawr remains a deliberately faint dusk echo; the animals are small and dark in the wide shot. The post grade was not changed to make them artificially prominent. Their close silhouette and four-foot contact pass.
- The maximum 10.81 mm residual at Thawr comes from real terrain curvature between the four soles, not a hidden root offset. It is below the scale of a hoof at the authored distance and is recorded rather than claimed mathematically zero.
- Physical-phone performance, the full nine-route regression and explicit owner visual acceptance are still pending. **No live `goatAt` or noon-sheep replacement has been made.**
