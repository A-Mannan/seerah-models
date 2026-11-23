# Walking inputs and safety inventory

Measured on 2026-11-22 from the live routes with the new local occupancy scan. Values are diagnostic before field-by-field walking acceptance, not a claim that every field is safe.

## Available inputs

| Input | What it gives the walker | Limit |
| --- | --- | --- |
| `ctx.heightAt(x, z)` / `BATTLE.groundAt` | the scene's represented ground height | elevation only; no holes, trenches or well shafts |
| `ENGINE.built.resolve` / director keep-outs | the existing camera safety volumes | battle fields register **0** volumes; only Masjid an-Nabawī registers 5 |
| local occupancy scan | one-time triangles crossing body height become 0.4 m cells | coarse; skips meshes marked `keep`/`dynamicRoot`, huge terrain triangles and instances |
| phase camera target | provisional safe spawn: the shot's look-at point projected to ground | not an authored historical entrance; must be reviewed per phase |
| phase index/era | relocation trigger when the field's geometry changes | scene transitions still own the geometry timing |
| label/UI rectangles | reserved screen areas | labels remain world-space |

## Route results at 1440×900, first phase

| Route | Keep-out volumes | Occupancy cells | Spawn x,z | Eye clearance | Walking status |
| --- | ---:| ---:| --- | ---:| --- |
| Hijrah | 0 | 9,640 | 216.6, 320.6 | 1.62 m | **pilot enabled**; spawn shifted 0.57 m out of a wall cell; forward move blocked after 0.58 m by the lane wall |
| Badr | 0 | 2,963 | 0, 0 | 1.62 m | disabled pending field review |
| Uhud | 0 | 3,145 | 0, −4 | 1.62 m | disabled pending field review |
| Khandaq | 0 | 15 | −4, 52 | 1.62 m | disabled; trench/open-pit safety not represented by 15 cells |
| Khaybar | 0 | 5,558 | 0, 44 | 1.62 m | disabled pending fort/gate review |
| Muʿtah | 0 | 6,298 | 0, 18 | 1.62 m | disabled pending wādī review |
| Makkah | 0 | 450 | 0, 16 | 1.62 m | disabled; Kaʿbah/mataf perimeter not yet reviewed |
| Ḥunayn | 0 | 14 | 0, −60 | 1.62 m | disabled; valley/station safety not represented |
| Masjid an-Nabawī | 5 | 5,050 | 0, 0 | 1.62 m | disabled; burial chamber and eleven era footprints need explicit review |

## Missing or insufficient inputs — must be supplied before further enablement

1. **Per-field safe spawns.** The look-at point is a camera target, not a doorway. It can be inside a courtyard, on a roof line or in a wall cell. Hijrah's first phase already needed a 0.57 m push-out.
2. **Hole and edge policy.** `heightAt` is a surface function, so a trench, well, roof edge or house threshold is not represented as a fall/block by elevation alone. Khandaq's 15 cells are not enough evidence.
3. **Closed-volume registry.** The Masjid burial chamber and unknown house/fort interiors are not a walking permission just because they exist in the mesh. They need explicit closed volumes and a ray/entry test.
4. **Exact phase/era spawns.** Every phase and all eleven mosque eras need a reviewed safe point; relocating to the shot target is a provisional mechanism only.
5. **Field keep-outs.** The battle fields register no director keep-outs. The local scan helps but does not replace authored boundaries for tents, animals, wells, standards, the ʿarīsh, the trench or the Ḥijāz backdrop.
6. **Dynamic geometry.** The scan skips `keep`/`dynamicRoot` and instanced forms. Moving standards, crowds, animals and teardown parts must not be entered; their footprints need separate rules.
7. **Physical input.** Desktop pointer lock refusal and touch-pad behaviour are implemented but physical-phone acceptance is still blocked.

## Decisions

- Only the **Hijrah** is enabled as a walking pilot (`walk: { enabled:true }` in its page descriptor). The other eight fields keep their existing orbit/phase cameras and do not show the walk control.
- Scan-on-entry cost is recorded per entry; if it is noticeable on a phone, cache per phase and reduce sample scope before enabling more fields.
- The occupant radius is 0.24 m; movement steps are capped at 0.05 s; bounds are a 22 m square around the reviewed spawn (a pilot bound, not a scene-wide freedom).
- Phase change rebuilds colliders and relocates to the new safe spawn; no accumulated step survives a hidden-tab resume.