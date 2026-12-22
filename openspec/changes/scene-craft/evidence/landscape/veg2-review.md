# Vegetation retry (veg2) · scrub, reeds and acacia as shared static plants

Recorded 2026-12-10. Private candidate for the acacia/reeds/scrub portion of scene-craft task 5.2. This is a partial pass, not an adoption. Task 5.2 stays unchecked.

## Boundary

- Private builder: `.taste-skill/veg2-plants.js`, SHA-256 `5b50e2bd3f84c52529f70723cf8a04e410e7acccf0b1abaa5cc2f1905f717b4e`.
- Private probe: `.taste-skill/veg2-probe.mjs`, SHA-256 `45080f9d55522702a5c0f42d95b7cecc6b0e65d6f29a61d9caab7ac9584140a2`.
- Private bench: `.taste-skill/veg2-shape.mjs`; plates `veg2-bench-*.jpg`.
- Raw matched records: `veg2-before.json`, `veg2-after.json`, `veg2-before-plates.json` and `veg2-after-plates.json`.
- Public `app/js/*`, ledgers, routes and `openspec/changes/scene-craft/tasks.md` were not edited by this pass. The live cone/palm/mushroom builders remain the public fallback.
- No new asset, texture, licence or external reference. All three forms are procedural vertex-coloured geometry; the single material is `MeshLambertMaterial` with `vertexColors`, `DoubleSide` and `flatShading`.
- Palms are deliberately untouched. The 5.6 private palm/acacia evidence (`.taste-skill/scene-craft-trees.js`, `variant-review.md`) remains the palm reference and was inspected only. The live palm counts below are unchanged.

## What changed

1. **Scrub** — the live 0.46 m four-sided cone becomes a low rooted shrub: a woody crown, five or six outward stems, two forks per stem, small dry leaves at each tip and fork, and a few seed stalks on the second variant. Same 240/190/110/70 counts, same XZ, yaw and scale sequence as the live builders.
2. **Reeds** — the live one-cone-per-reed ring becomes one rooted clump geometry: eight fine stems, three narrow upright blades per stem, basal blades and a small seed head on three stems. Same 26 ring positions and the same three random draws per reed, so the following scene placements do not move.
3. **Acacia** — the live smooth parasol blobs become a flared rooted trunk, a visible fork, three limbs with twigs, layered pinnate sprays and a small shared foliage mass inside the crown. Two static silhouettes; the seed selects one without consuming a random draw. Same eight positions and scales on the Hijrah.

Every leaf, blade and twig is merged into one non-indexed `BufferGeometry` per kind/variant and stamped with `THREE.InstancedMesh`. There is no per-leaf mesh, no per-plant material, no texture and no draw call per leaf.

## Root contact and static proof

The candidate seats every instance from the lowest transformed vertex against the sampled terrain, then checks every vertex again. `contactBelow` is **0** on every route and viewport. The residual at the support point is **≤ 3.47×10⁻¹⁸ m** (floating-point zero).

The live forms were measured first. They are not actually seated:

| Family | Live residual, min → max (m) | Candidate residual |
| --- | ---: | ---: |
| Badr / Khaybar / Ḥunayn scrub | −0.467 → +0.024 | 0, no vertex below ground |
| Badr reeds | −0.193 → +0.059 | 0 |
| Hijrah acacia | −0.397 → −0.302 | 0 |

Static state was sampled at build, after seeking to another phase, and after 900 ms at 2× playback. The candidate matrix hash is identical in all three samples on every viewport:

| Route | Palm counts (unchanged) | Plant counts | Position hash before = after | Static hash desk / phone |
| --- | --- | --- | --- | --- |
| Badr | 7 | 240 scrub, 26 reeds | `244d45c92922d0fc` | `86758556` / `86758556` |
| Hijrah | 144 desk / 98 portrait | 8 acacia | `b0aa9bac6b69c7a3` | `c9dda9f7` / `c9dda9f7` |
| Khaybar | 220 (4 individual + 216 grove) | 190 desk / 110 portrait scrub | `79b27b6454a2efa3` / `66dd45e5e6cb1892` | `4c5562a2` / `3d081721` |
| Ḥunayn | 54 grove | 110 desk / 70 portrait scrub | `9d0db0dbd5353a7d` / `0fedc8792069b375` | `28621f6e` / `875c3a90` |

The per-viewport hashes differ where the existing mobile scrub/palm counts differ; within each viewport the hash is constant across every sampled phase. No leaf or wind motion is present. All 24 final rows (12 shots × two viewports) have **zero console errors**.

## Geometry

| Family | Triangles per instance | Draws per route | Material | Per-leaf draws |
| --- | ---: | ---: | ---: | ---: |
| Scrub | 290 / 370 (two variants) | 2 | 1 | 0 |
| Reeds | 192 | 1 | 1 | 0 |
| Acacia | 3,623 (two silhouettes) | 2 | 1 | 0 |

Every added position is finite; zero degenerate triangles, zero missing bounds. The bench plates are `veg2-bench-scrub-0.jpg`, `veg2-bench-scrub-1.jpg`, `veg2-bench-reeds.jpg`, `veg2-bench-acacia-0.jpg`, `veg2-bench-acacia-1.jpg`, `veg2-bench-acacia-crown.jpg`; geometry records are `veg2-bench.json`.

## Matched renderer cost

These are renderer counts at the named camera, not phone frame-rate claims. Palm geometry and draw behaviour are unchanged; the added calls are the private plant batches.

| Route / shot | View | Calls before → after | Triangles before → after | Delta |
| --- | --- | ---: | ---: | ---: |
| Badr / reeds | desk + phone | 165 → 167 | 928,166 → 1,009,166 | +81,000 |
| Badr / authored field | desk | 201 → 203 | 934,982 → 1,015,982 | +81,000 |
| Badr / authored field | phone | 178 → 182 | 930,934 → 1,012,062 | +81,128 |
| Hijrah / acacia | desk + phone | 29 → 31 / 28 → 30 | 556,760 → 580,464 / 369,068 → 392,772 | +23,704 |
| Hijrah / Qubāʾ grove | desk + phone | 24 → 26 / 22 → 24 | 547,694 → 571,398 / 359,976 → 383,680 | +23,704 |
| Khaybar / scrub | desk | 109 → 110 | 1,074,944 → 1,135,364 | +60,420 |
| Khaybar / grove | desk | 115 → 116 | 1,081,058 → 1,141,478 | +60,420 |
| Khaybar / scrub | phone | 108 → 109 | 1,068,224 → 1,103,524 | +35,300 |
| Khaybar / grove | phone | 113 → 114 | 1,074,146 → 1,109,446 | +35,300 |
| Ḥunayn / field | desk | 148 → 149 | 5,265,574 → 5,300,634 | +35,060 |
| Ḥunayn / field | phone | 36 → 37 | 5,251,650 → 5,273,990 | +22,340 |

The scrub family is the cost: roughly 290–370 triangles per instance and 1–4 extra calls. Badr's authored field pays about **+9%** visible triangles; Khaybar **+6%**; Ḥunayn **+0.7%**; Hijrah's eight acacias **+4.3%**. The mass-grove path itself is untouched: Khaybar still stamps its 216 grove palms through the existing grove instance and keeps its 4 individual palms, and Hijrah's 144/98 date palms are unchanged.

## Visual review

- **Reeds:** [`veg2-before-badr-reeds-desk.jpg`](veg2-before-badr-reeds-desk.jpg) → [`veg2-after-badr-reeds-desk.jpg`](veg2-after-badr-reeds-desk.jpg), and the `-phone` pair. The ring now reads as a rooted grass/reed clump with narrow upright blades and seed heads instead of floating thin cones. The authored ring placement is unchanged.
- **Scrub:** [`veg2-before-badr-scrub-desk.jpg`](veg2-before-badr-scrub-desk.jpg) → [`veg2-after-badr-scrub-desk.jpg`](veg2-after-badr-scrub-desk.jpg), and the `-phone` pair. The tent-side cluster now has a woody base, forks and visible leaves; the Khaybar close pair shows the same form against the sand. The field reads are controlled by [`veg2-after-badr-field-desk.jpg`](veg2-after-badr-field-desk.jpg), [`veg2-after-khaybar-field-desk.jpg`](veg2-after-khaybar-field-desk.jpg) and [`veg2-after-hunayn-field-desk.jpg`](veg2-after-hunayn-field-desk.jpg).
- **Acacia:** [`veg2-before-hijrah-acacia-desk.jpg`](veg2-before-hijrah-acacia-desk.jpg) → [`veg2-after-hijrah-acacia-desk.jpg`](veg2-after-hijrah-acacia-desk.jpg), [`veg2-after-hijrah-acacia-phone.jpg`](veg2-after-hijrah-acacia-phone.jpg). The trunk, fork, root flare and layered flat top are visible, and the field pair [`veg2-before-hijrah-acacia-field-desk.jpg`](veg2-before-hijrah-acacia-field-desk.jpg) → [`veg2-after-hijrah-acacia-field-desk.jpg`](veg2-after-hijrah-acacia-field-desk.jpg) keeps a recognisable small flat-topped tree at distance.
- **Controls:** [`veg2-after-hijrah-palms-desk.jpg`](veg2-after-hijrah-palms-desk.jpg), [`veg2-after-hijrah-quba-grove-desk.jpg`](veg2-after-hijrah-quba-grove-desk.jpg) and [`veg2-after-khaybar-grove-desk.jpg`](veg2-after-khaybar-grove-desk.jpg) show the live palms unchanged.

## Defects found and rejected

- The earlier private attempt's reeds read as broad agave/banana leaves and dominated the Badr close frame; this retry uses 1.4–1.7 cm blades and a 1.17 m clump.
- The same attempt's scrub read as a broadleaf sapling; this retry lowers the crown, shortens the stems and puts smaller leaves on the forks and tips.
- A radial leaf-star acacia read as a flat palmate rosette at close range; the final uses paired pinnate leaflets and a small shared foliage mass to keep the flat-topped crown at field distance.
- A leaf-only acacia was rejected for disappearing at eye level; a fully clumped parasol was rejected for returning the mushroom read. The retained middle version is still the weakest of the three families: the crown mass is visibly faceted at close range, and it is not adopted.

## Partial-pass boundary

Validated privately on Badr, Hijrah, Khaybar and Ḥunayn at desktop and portrait:

- shared/instanced static parts, one material and no per-leaf draw call;
- exact live XZ counts and palm/grove counts;
- root support at the sampled ground with no vertex below it;
- identical matrices across phase seeks and 2× playback;
- zero console errors at every sampled row.

Not validated and not claimed:

- palm attachment or adoption: the completed 5.6 palm variant evidence is untouched and no live palm was changed;
- Uhud, Khandaq, Muʿtah or Makkah vegetation, or any route outside the four sampled;
- physical-phone frame rate, alpha/overdraw or texture memory (the candidate has no textures, but the scrub triangle rise is real);
- owner visual acceptance, full-route regression or public adoption.

**Verdict:** the acacia/reeds/scrub portion is a usable private comparison and passes the mechanical gates above, but it is a partial pass. The whole palm/acacia/reeds/scrub family is not finished, so scene-craft **5.2 stays unchecked**.
