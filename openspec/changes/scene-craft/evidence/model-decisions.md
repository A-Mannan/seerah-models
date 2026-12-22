# Model decisions · scene craft

Recorded 2026-11-25. This is private planning evidence, not a live-asset release. The four selected model files are preserved in [`models/`](models/); none is loaded by a public route.

## Owner direction

- The primary target is the scene: camera framing, spatial staging and readable actions.
- Models are static by default. No subtle leaf/wind motion or decorative fire animation.
- Real-time shadows are not an acceptance target; staged trees do not cast alpha-foliage shadows and no shadow-focused work is added.
- Every live substitution still waits for owner acceptance, phone measurement and route regression.

## Decision summary

| Family | Decision | Source → final geometry | Source → final file | Status |
| --- | --- | --- | --- | --- |
| Goat | Select Printables 1804830; reject 453996 alternative | 50,000 → **2,000 triangles** | 2,500,084 → **100,084 bytes** | Private, static, not integrated |
| Sheep | Select Printables 1804831 | 50,000 → **2,000 triangles** | 2,500,084 → **100,084 bytes** | Private, static, not integrated |
| Acacia | Keep geometry; compress atlas only | 1,644 → **1,644 triangles** | 3.554 → **0.190 MiB** | Private, not integrated |
| Date palm | Select rebuilt 2,049-triangle cut | 9,941 → **2,049 triangles** | 6.962 → **0.635 MiB** | Private, not integrated |
| Fire | Adopt no imported model | — | — | Existing procedural fire unchanged |

Full hashes and machine-readable records are in [`model-manifest.json`](model-manifest.json).

## Goat

**Source:** [Low Poly Goat · Printables 1804830](https://www.printables.com/model/1804830-low-poly-goat). The owner downloaded the STL and approved personal/non-commercial project use. The listing returned HTTP 403 during this documentation pass, so its license must be re-checked before any public distribution.

**Decision:** use the 2,000-triangle reduction. The 1,582-triangle 453996 source remained lighter, but its upright pose and body/neck relationship were weaker in the comparison bench.

**Reduction:** meshoptimizer simplification after welding, with border locking and a measured error of `0.00067144`. Triangle count fell 96%; file size fell 96%.

**Validation:** 2,000 triangles, 1,002 used vertices, one connected component, zero degenerate triangles, zero boundary edges and zero non-manifold edges. The cut preserves the back line, horns, head carriage and four-leg stance in three-quarter, side, front and rear views.

![Goat source and reduced candidate](images/goat-comparison.png)

**Next:** owner visual acceptance, then a shared/instanced static placement test at the existing Hijrah stations. No idle or walk state.

## Sheep

**Source:** [Low Poly Sheep · Printables 1804831](https://www.printables.com/model/1804831-low-poly-sheep). The owner downloaded the STL and approved personal/non-commercial project use. The listing returned HTTP 403 during this documentation pass, so its license must be re-checked before any public distribution.

**Decision:** use the 2,000-triangle reduction, not a recoloured goat.

**Reduction:** meshoptimizer simplification after welding, with border locking and a measured error of `0.00099954`. Triangle count fell 96%; file size fell 96%.

**Validation:** 2,000 triangles, 1,002 used vertices, one connected component, zero degenerate triangles, zero boundary edges and zero non-manifold edges. The fleece mass, horn curl, head and four planted legs remain distinct from the goat.

![Sheep source and reduced candidate](images/sheep-comparison.png)

**Next:** owner visual acceptance, then a shared/instanced static placement test at the existing stations. No idle or walk state.

## Acacia

**Source:** [Acacia · Poly by Google](https://poly.pizza/m/0j86RMO4kQC), Creative Commons Attribution. Credit Poly by Google.

**Decision:** do not reduce the geometry. At 1,644 triangles it was already light; the 3.554 MiB file was dominated by one embedded 2048×2048 PNG atlas.

**Optimization:** resize the atlas to 1024×1024 and convert it to WebP quality 88. Geometry, UVs, material and bounds are unchanged. The final file is 199,448 bytes (0.190 MiB), about 95% smaller.

**Validation:** zero degenerate triangles and zero non-manifold edges. Neutral/dawn, close/field and 390×844 portrait comparisons preserve the canopy, trunk and ground read. The GLB requires `EXT_texture_webp`, which the project's Three.js r128 `GLTFLoader` supports.

![Acacia original and texture-optimized candidate](images/acacia-comparison.png)

**Field staging:** eight acacias on the Hijrah now share one instanced draw with static matrices and no foliage shadow casting. **Next:** owner acceptance, physical-phone measurement and route regression before replacing any live procedural acacia.

## Date palm

**Source:** [Date Palm · evolveduk](https://sketchfab.com/3d-models/date-palm-11acf710e6c149daa8d6fb8cdc5d087f), Creative Commons Attribution 4.0. Credit evolveduk. The downloaded GLB is authoritative; public listing counts may describe another LOD.

**Decision:** use the 2,049-triangle rebuilt candidate for visible hero palms. It is visually stronger than the live procedural palm, which reads flatter and more umbrella-like up close.

**Reduction:**

- Source: 9,941 triangles, four meshes/materials, twelve textures, 6.962 MiB.
- The mature foliage contained 70 separate 5×11 frond-card grids. Each was rebuilt to 3×6 while retaining sampled positions, normals, tangents and UVs.
- Trunk and relief modules were simplified more aggressively.
- Textures were capped at 512 pixels and converted to WebP; unused accessors were pruned.
- Final: 2,049 triangles, 2,048 used vertices, 0.635 MiB. This removes 79% of triangles and 91% of the file.

**Validation:** zero degenerate triangles and zero non-manifold edges; 201 connected components; world bounds unchanged. The foliage alpha mode and cutoff `0.2151264381584376`, four-material mapping and double-sided young crown are preserved. Neutral/dawn, crown/trunk, 20 m field and 390×844 portrait comparisons keep the crown silhouette and trunk read.

A 2,484-triangle alternative retains more trunk relief for only 19,036 additional bytes. It remains a private fallback, not the recommendation.

![Date palm original, previous cut, 2,484 and 2,049 candidates](images/date-palm-comparison.png)

**Field staging:** Badr, the Hijrah and Khaybar now have matched private instanced-tree comparisons, including 220 palms in Khaybar's groves. The current candidate uses **four deterministic static trunk/crown variants** after the one-silhouette version was rejected. Roots and triangles are unchanged, but 16 palm batches replace four; see [variant review](landscape/variant-review.md). Khaybar still gains about 359k visible triangles over public, so this is not mobile-performance acceptance. **Next:** owner acceptance, physical-phone measurement and full route regression before replacing any live palm.

## Fire

**Decision:** no imported fire model is adopted.

The owner does not need fire animation, shadows or ambient motion. The live fire is already procedural; a static import would not solve flicker or mass-instancing and would add another asset path.

| Candidate | Published cost | Rights / access | Decision |
| --- | --- | --- | --- |
| [Quaternius Bonfire](https://poly.pizza/m/Azj9hJwwwG) | 602 triangles, static | CC0 | Not selected; whole static prop |
| [Kenney Campfire](https://poly.pizza/m/i6UFAevfcu) | 641 triangles, static | CC0 | Not selected; whole static prop |
| [Jakob Hippe Fire](https://poly.pizza/m/1QpMTUO7P-G) | 732 triangles, static | CC-BY 3.0 | Not selected; heavier static flame |
| [gmeyerp Low Poly Fire](https://sketchfab.com/3d-models/low-poly-fire-97814378e39c45a4b04de43ff4598e62) | 160 triangles/vertices, no textures, one animation | CC-BY 4.0; account login | Single-close-up fallback only after loop/alpha verification |
| [Graffimiao Low Poly Campfire](https://sketchfab.com/3d-models/low-poly-campfire-99e2047d0b214542b6a1237131010d02) | 1,515 triangles, 826 vertices, two materials, one texture, no animation | No stated license; `isDownloadable=false` | Rejected; visual reference only |

**Next:** only if fire still weakens scene/action readability, craft a static asymmetric carved flame in the private bench and retain the existing logs, stones, tripod and pot. Do not add flicker or animation by default.

## Adoption boundary

- **Owner addendum, 2026-11-25:** licensing and rights review are handled by the owner. Implementation proceeds with local mesh inspection, runtime packaging, visual/scene review, performance and field testing; no further licence research or external reference-image browsing is part of this pass.
- No live builder was changed for goat, sheep, acacia, date palm or fire.
- The previous procedural representations remain the fallback.
- No Prophet depiction, face, new historical claim or unsupported interior is introduced.
- Local evidence only; no push or public release is authorized.
