# Date-palm variant review · private static grove candidate

Recorded 2026-11-27. Scene-craft task 5.6; vegetation task 5.2 remains open for whole-family/performance acceptance. Raw records: `variants-badr.json`, `variants-hijrah.json`, `variants-khaybar.json`.

## Decision and boundary

Retain **four static shared palm variants for private visual/device review**, superseding the one-silhouette palm candidate. No public scene loads this builder. The procedural live trees remain the fallback, and no tree has wind/leaf animation or alpha-foliage shadow casting.

- Builder: `.taste-skill/scene-craft-trees.js`, SHA-256 `68454d3524b2a678a2d1c712b5fc71bcc897d71e6bbb4df6228e68dd693e1e0d`.
- Stones builder: `.taste-skill/scene-craft-stones.js`, SHA-256 `68522b2a0be0acad05e233c63047e41217c5c4a7549d2867401f6074d7aff491`.
- Probe: `.taste-skill/probe-scene-craft-landscape.mjs`, SHA-256 `b2639bb6334d00c70362bcee614aaa6b3c1f6d4456cb26ee4d7c8fea49e2c005`.
- Source asset remains the selected `date-palm-2049.glb`: **2,049 triangles, four shared materials and twelve shared textures per tree representation**. No new source asset or external reference was added.

## Why the uniform candidate was rejected

The first field candidate varied only root yaw, tilt and scale. Every tree therefore retained the same trunk/crown silhouette; at grove distance the repetition was plainly visible. More instancing efficiency did not solve that form defect.

The final builder creates four shared geometry variants once at load. Each has a different curved trunk, crown breadth/height, crown tilt and deterministic asymmetry. A position hash chooses the variant; the source materials, UVs and textures are shared and no per-tree geometry or material is allocated.

| Variant | Trunk-top offset X/Z, normalized | Crown width X/Z, normalized | Crown height, normalized |
| --- | ---: | ---: | ---: |
| 0 | 0 / 0 | 0.744 / 0.710 | 0.664 |
| 1 | −0.055 / +0.022 | 0.815 / 0.746 | 0.626 |
| 2 | +0.072 / −0.025 | 0.709 / 0.679 | 0.741 |
| 3 | −0.032 / −0.063 | 0.832 / 0.639 | 0.594 |

All four variant meshes have finite positions/normals/tangents and valid bounds. Actual render triangles are unchanged from the uniform candidate.

## Rejected intermediate constructions

Three implementation failures were captured and rejected rather than hidden by the fallback:

1. Incorrect mesh-role classification treated foliage as trunk and produced unusable stretched planes.
2. A fresh-attribute experiment then failed tangent reconstruction on the reduced mesh. Source tangents are now retained through the modest static deformation.
3. r128 `BufferGeometry.setIndex()` was given a typed array directly; it requires a plain array or `BufferAttribute`. Cloning the source index attribute fixed the invalid upload. The final report confirms **2,049 triangles/tree**, valid index counts and `onUploadCallback` functions on every vertex attribute.

The source position accessors are float32; an earlier broad “quantized positions” diagnosis was not retained as the final explanation. Fresh float working attributes are used for deformation, with cloned index attributes and no claim that the source position accessor itself was integer-quantized.

The probe now aborts on candidate-load errors, and its fallback calls the saved public procedural function rather than recursing through the replacement wrapper. Thus a failed candidate cannot silently produce an acceptance plate.

## Placement and static-state proof

The variant roots exactly match the uniform candidate's recorded roots; maximum X/Z delta is **0 on every route/viewport**. Contact error is zero at the authored roots. Static matrix hashes are unchanged across every sampled phase within each viewport configuration.

| Route / viewport | Palm count | Variant counts 0/1/2/3 | Acacias | Static hash |
| --- | ---: | ---: | ---: | --- |
| Badr / desktop + portrait | 7 | 3/1/2/1 | 0 | `1c7b4565` |
| Hijrah / desktop | 144 | 32/34/38/40 | 8 | `a791e694` |
| Hijrah / portrait, existing reduced grove | 98 | 24/25/23/26 | 8 | `293b2824` |
| Khaybar / desktop + portrait | 220 | 65/57/54/44 | 0 | `1515201d` |

Every final row on all three routes has **zero console errors** and a null candidate-load error.

## Cost tradeoff

Four variants require four instanced batches per shared palm material: **16 palm draws**, up from four in the uniform candidate. This is a deliberate visual-for-batch tradeoff, not a claim of improved performance. Geometry memory rises by the three additional shared variants; textures/materials are not duplicated and visible triangles stay the same.

| Route / shot | Public calls | Uniform calls | Variant calls | Variant triangles |
| --- | ---: | ---: | ---: | ---: |
| Badr / palms | 160 | 151 | 163 | 926,063 |
| Badr / authored field | 190 | 181 | 193 | 930,669 |
| Hijrah / palms | 29 | 34 | 46 | 672,156 |
| Hijrah / Qubāʾ grove | 24 | 29 | 41 | 663,090 |
| Khaybar / grove | 115 | 104 | 116 | 1,440,078 |
| Khaybar / authored field | 110 | 99 | 111 | 1,435,464 |

Badr therefore costs three more calls than public in the close-palm shot and Khaybar one more in the grove shot; Hijrah adds seventeen over its very low merged baseline. Khaybar's previously recorded **+359,020 visible triangles** against public remains unresolved. Alpha overdraw, texture memory and physical-phone performance are not established by these renderer counters.

## Matched visual review

- Badr: [`compare-variants-badr-desk.jpg`](compare-variants-badr-desk.jpg), [`compare-variants-badr-phone.jpg`](compare-variants-badr-phone.jpg). Different crown profiles are visible without moving any tree or changing the field composition.
- Hijrah: [`compare-variants-hijrah-desk.jpg`](compare-variants-hijrah-desk.jpg), [`compare-variants-hijrah-phone.jpg`](compare-variants-hijrah-phone.jpg). The hero palm and Qubāʾ grove no longer repeat one identical crown/root form; the acacia and Thawr controls remain unchanged.
- Khaybar: [`compare-variants-khaybar-desk.jpg`](compare-variants-khaybar-desk.jpg), [`compare-variants-khaybar-phone.jpg`](compare-variants-khaybar-phone.jpg). Adjacent cultivated rows now carry different bends and crown profiles rather than the same stick at another yaw.

**Verdict:** the four-variant set improves the specific repetition defect and is worth retaining for owner/device review. It is not approved for live substitution. Task 5.2 stays open for the remaining whole-vegetation and mass-grove performance gate; 7.x adoption, full-route regression and physical-phone evidence are still required.

## Vegetation follow-up · `veg2-*` · 2026-12-10

See `veg2-review.md`, `veg2-before.json`, `veg2-after.json` and 24 matched plates. Private builder `.taste-skill/veg2-plants.js` adds shared instanced scrub, reeds and acacia; palms are unchanged.

- Counts/XZ and static matrices are preserved; root support error is ≤3.47×10⁻¹⁸ m; no leaf/wind motion or per-leaf call; zero console errors.
- Scrub and reeds read as rooted plants. The acacia is improved but its crown mass remains visibly faceted at close range, so it is retained as a comparison, not adopted.
- Cost rises **+1–4 draw calls** and **+0.7–9% triangles** depending on route; the palm/grove phone and full-route costs remain unresolved. **5.2 stays unchecked.**

## Combined assembly · `veg2c-*` · 2026-12-11

- 52 matched rows across 8 routes (desktop+portrait): palm variants plus scrub/reeds/acacia in one private candidate; counts/XZ hashes identical, scrub/reeds/acacia contact ≤3.5e-18 m, static matrices unchanged build/seek/2x, zero console errors.
- **Not a 5.2 pass:** visible triangles rise Hijrah +24–27%, Khaybar +36–38%, Makkah +33–36% (calls controlled); leaning palm trunks dip up to −0.164 m (Hijrah) below terrain; Muʿtaḥ's 117 olive blob trees are outside the candidate. A narrow repair pass for palm seating, Muʿtaḥ olives and grove cost is running. **5.2 stays unchecked.**
