# Landscape review · private trees, rocks and ridge variants

Recorded 2026-11-26. Tasks 5.1 and the palm/acacia portion of 5.2. Raw matched records: `before.json`, `after.json`.

## Scope and adoption boundary

- Private builders: `.taste-skill/scene-craft-trees.js` and `.taste-skill/scene-craft-stones.js`; probe: `.taste-skill/probe-scene-craft-landscape.mjs`.
- Candidate SHA-256: trees `a32ec404ab9cb1b6913ab3eb474ef79be75024f47fbd45a7d9ae6f96adf81d9c`; stones `314044814ad18b378e8ae6b6bac8a0f841375403c8772acb3af8cf30cbb7638a`.
- Public `engine.js`, `badr.js`, `hijrah.js` and `khaybar.js` were not edited by this pass. Selected GLBs and candidates are loaded only by isolated in-memory probe responses; existing procedural forms remain the public fallback.
- No external reference browsing, new historical claim, new plant/rock placement, leaf/wind animation, foliage-shadow requirement, imported fire or new post grade. Candidate trees are completely static and do not cast alpha-foliage shadows.

## Tree construction and placement

The selected local GLBs are normalized once from measured source bounds. Their original geometry, materials, UVs, alpha cutouts and textures are shared. Every placement stamps the same primitive templates through `THREE.InstancedMesh`; there are no per-tree geometry/material/texture allocations or per-leaf draw calls.

| Route and viewport | Palms | Acacias | Palm batches | Acacia batches | Static matrix hash |
| --- | ---: | ---: | ---: | ---: | --- |
| Badr, desktop and portrait | 7 | 0 | 4 | 0 | `f9e1d26d` |
| Hijrah, desktop | 144 | 8 | 4 | 1 | `91a27c34` |
| Hijrah, portrait (existing lower grove counts) | 98 | 8 | 4 | 1 | `cd63048c` |
| Khaybar, desktop and portrait | 220 | 0 | 4 | 0 | `376559c5` |

The hash is identical at every sampled phase within each viewport configuration. Root X/Z and authored grove rows are retained; Hijrah's existing mobile grove-count reduction is unchanged. Palm resources remain four materials/twelve textures; acacia remains one material/one texture.

## Stonework

- Shared three-icosahedron rocks become one connected eight-sided ring loft with a foot, stepped ledges and a broken crown. Roots use the sampled terrain normal; Badr has 15 such contacts and the Hijrah four, all with zero residual.
- Khaybar's separate basalt builder keeps one instanced batch and the same 140 desktop / 80 portrait counts, X/Z positions and random scale/rotation sequence. Its shared dodecahedron becomes a stratified loft. A one-time lowest-world-vertex/terrain calculation seats every instance; maximum absolute contact residual is **1.94×10⁻¹⁶ m**. Tiny pebbles are unchanged.
- Ridges retain every position, scale, rotation, material and keep marker. Three deterministic base variants replace the single repeated silhouette. Detail 4 keeps **5,120 triangles per ridge versus 20,480** in the existing detail-5 base, a 75% source-geometry reduction. An earlier detail-3 trial was rejected after its field plate became too coarse.
- Thawr's separate sculpted cave shoulders/brow and empty bench are not replaced. No battle keep-out or compressed-geography coordinate changes.

## Matched renderer cost

These are renderer counts at the named camera, not phone frame-rate claims. Other scene parts can enter/leave a shot, so the raw matched rows are authoritative.

| Route / shot | Calls before → after | Triangles before → after | Geometries before → after |
| --- | ---: | ---: | ---: |
| Badr / palms | 160 → 150 | 930,452 → 926,115 | 191 → 183 |
| Badr / authored field | 190 → 180 | 935,058 → 930,721 | 197 → 189 |
| Hijrah / palms | 29 → 34 | 556,760 → 672,156 | 38 → 44 |
| Hijrah / Qubāʾ grove | 24 → 29 | 547,694 → 663,090 | 39 → 45 |
| Khaybar / grove | 115 → 104 | 1,081,058 → 1,440,078 | 118 → 108 |
| Khaybar / authored field | 110 → 99 | 1,077,104 → 1,435,464 | 125 → 115 |

Badr is cheaper in both calls and visible triangles. The Hijrah adds five shared tree batches. Khaybar reduces calls but the grove camera carries **+359,020 triangles** and the authored field **+358,360**; alpha overdraw and decoded texture memory remain separate costs. This is not mobile-performance acceptance.

Every final before/after row on all three routes has **zero console errors** and no asset-load error.

## Three weakest results → fixes → recapture

1. **Badr's close rock read as intersecting floating sheets.** Replaced the stacked primitives with a connected grounded stratified mass. Recaptured close at both viewports: [`contact-badr-desk.jpg`](contact-badr-desk.jpg), [`contact-badr-phone.jpg`](contact-badr-phone.jpg).
2. **Shared palms/acacias read as box fronds and flattened canopy blobs.** Staged the selected connected tree meshes with shared instancing and no leaf motion/foliage shadow casting. Recaptured hero trees, Qubāʾ and Khaybar's grove: [`contact-hijrah-desk.jpg`](contact-hijrah-desk.jpg), [`contact-hijrah-phone.jpg`](contact-hijrah-phone.jpg), [`contact-khaybar-desk.jpg`](contact-khaybar-desk.jpg), [`contact-khaybar-phone.jpg`](contact-khaybar-phone.jpg).
3. **The first ridge reduction was too coarse and the source silhouette repeated.** Rejected detail 3, recaptured with three detail-4 variants, and retained the original ridge transforms. The Khaybar basalt also gained its own instanced stratified form and measured grounding rather than being left as rotated dodecahedra.

Several initial review cameras were also rejected because a figure, tent, gate pier or foreground frond hid the subject. The final plates use corrected sightlines and the unchanged authored field shots as controls.

## Remaining gates

Reeds/scrub review remains open in 5.2. Other camp/tree/rock-using routes still need the full regression. Explicit owner visual acceptance, physical mid-tier phone measurement, route/label/Urdu/RTL checks and final adoption are not complete. In particular, Khaybar's added triangle/alpha cost must be accepted or reduced before any live grove replacement.
