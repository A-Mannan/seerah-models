# Source mesh, texture and no-human-face review

**Executed:** 2026-11-20. **Scope:** the selected animal sources and their byte-preserving private GLB derivatives, before rider/clip integration. This is not a review of any future human rider and not an owner visual acceptance.

## Executed inspection

`node .taste-skill/probe-mount-assets.mjs` loads `.taste-skill/assets/runtime/horse.glb` and `camel.glb` through the existing r128 `GLTFLoader` in neutral light, with no rider, procedural tack or cargo. It captures front, rear, left/right side, high and low/underside views at 1440×900 and 390×844, hides no source content except the already documented defective horse `Object_21` and `Object_18`, and records every mesh/material/texture slot. All **24 derivative-load turnaround captures** completed with zero setup errors and zero console errors. Full inventory: [no-face-probe.json](no-face-probe.json).

| Animal | Front / rear | Side / offside | High / underside |
|---|---|---|---|
| horse | [front](no-face/mount-source-horse-front-desktop.png), [rear](no-face/mount-source-horse-rear-desktop.png) | [side](no-face/mount-source-horse-side-desktop.png), [offside](no-face/mount-source-horse-offside-desktop.png) | [high](no-face/mount-source-horse-high-desktop.png), [underside](no-face/mount-source-horse-underside-desktop.png) |
| dromedary | [front](no-face/mount-source-camel-front-desktop.png), [rear](no-face/mount-source-camel-rear-desktop.png) | [side](no-face/mount-source-camel-side-desktop.png), [offside](no-face/mount-source-camel-offside-desktop.png) | [high](no-face/mount-source-camel-high-desktop.png), [underside](no-face/mount-source-camel-underside-desktop.png) |

Portrait counterparts use the same filenames ending in `-portrait.png`; all are present in this directory. Compact desktop indexes: [horse](no-face/mount-source-horse-turnaround-desktop.jpg), [camel](no-face/mount-source-camel-turnaround-desktop.jpg).

## Mesh/material findings

- **Horse:** seven skinned source mesh primitives, `Object_13`, `Object_14`, `Object_16`, `Object_17`, `Object_18`, `Object_19`, `Object_21`; six materials: `Horse_Skin`, `Black`, `Saddle`, `DarkLeather`, `Metal`, `Mask`; **zero texture slots**. `Object_18` and `Object_21` stay invisible for the detached source bit/rein defects already recorded. No human, person, rider or named-figure mesh exists.
- **Dromedary:** one skinned mesh, `Object_7`, one material `camel1`, and one `map` slot using `textures/camel1_baseColor.png` at **512×512**. The map was inspected directly: it contains camel coat and camel eye/nostril/mouth markings. No human face, human feature, rider or extra object is painted into it.
- Animal eyes/nostrils/mouths are part of the animal anatomy, not a prohibited human face. No human facial feature has been added, obscured or relabelled. The later Suraqah rider remains a separate hard gate and must be generated faceless; this review does not pre-clear that rider.
- Both derivatives use the same skinned geometry and resources as their sources. No static merge, decimation, hidden internal human submesh or face-replacement texture was used.

**Result:** PASS for the delivered **animal** assets against the no-human-face rule. No prohibited human facial content was added. This does not assert Khronos validation, contact correctness, clip quality, final integration safety or owner acceptance.

## Runtime follow-up · 2026-11-27

The later mounted review measured `Object_19` (`Mask`, 16 triangles) at the saddle, where it read as a small red non-anatomical artifact. It is now hidden alongside `Object_18` and `Object_21` in the private runtime; the source GLB and this original source review remain unchanged. The subsequent scale/rider/bit evidence is in `../../../scene-craft/evidence/ensembles/review.md`. No human feature was added or removed by that visibility correction.
