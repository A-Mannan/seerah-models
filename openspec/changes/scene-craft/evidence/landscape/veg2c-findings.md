# Combined vegetation assembly (veg2c) · 5.6 palms + veg2b scrub/reeds/acacia

Recorded 2026-12-11. Private combined candidate across eight routes. Degraded harness runs were retried per route/viewport in fresh browser processes; completed before rows were not repeated. Task 5.2 stays unchecked.

## Boundary and builders

- Plants: `.taste-skill/veg2c-plants.js`, SHA-256 `62107e02ffe5016f614dd40a5fe8b6dc589e4c0cdb5a5a435688c692e606e624`. Geometry sections are byte-identical to `veg2b-plants.js`; only the export name, shared-material/reed-geometry exposure, a matrix seat helper and comments changed.
- Palms: `.taste-skill/scene-craft-trees.js`, SHA-256 `68454d3524b2a678a2d1c712b5fc71bcc897d71e6bbb4df6228e68dd693e1e0d` (the accepted-shape 5.6 builder, unchanged).
- Probe: `.taste-skill/veg2c-probe.mjs`, SHA-256 `939466f2d534be807fa9e06a7430bf59363c794b950e3e72c5cf98d57c309ca5`.
- Records: `veg2c-before.json` (52 rows), `veg2c-after.json` (52 rows), `veg2c-before-plates.json`, `veg2c-after-plates.json` (52 plates each).
- Negative evidence is preserved untouched: `veg-*`, `veg2-*` (including the rejected faceted acacia and the broadleaf first attempts), and `veg2b-*`.
- No public `app/js`, ledger, route, checkbox or existing review was edited. No new asset/licence. Palms use the already-selected local GLBs (4 shared materials, 12 shared textures, 2,049 triangles/tree). Scrub/reeds/acacia use one shared vertex-coloured material and no textures.
- Probe hardening during the run (recorded, not hidden): readiness evals retry instead of aborting on one CDP timeout; the data read retries three times; the static check was later split into seek/static and a bounded 2× play eval so a wedged playback loop cannot discard a route; Khandaq's custom reed mesh gained the same white `instanceColor` allocation the scrub batches already use, fixing a renderer crash found by bisecting with the mesh hidden (0 errors visible, error returns with it).

## Coverage

Eight vegetation routes at desktop (1440×900) and portrait (390×844), close and authored-field plates: Badr, Hijrah, Khaybar, Ḥunayn, Uhud, Khandaq, Muʿtaḥ, Makkah. Masjid an-Nabawī has no engine palms/scrub/reeds (its palm trunks are early-mosque architecture under 6.2) and is out of scope here.

| Route | Palms | Scrub | Reeds (engine) | Reeds (Khandaq marsh) | Acacia |
| --- | ---: | ---: | ---: | ---: | ---: |
| Badr | 7 | 240 | 26 | – | 0 |
| Hijrah | 144 / 98 | 0 | 0 | – | 8 |
| Khaybar | 220 | 190 / 110 | 0 | – | 0 |
| Ḥunayn | 54 grove | 110 / 70 | 0 | – | 0 |
| Uhud | 6 | 200 | 0 | – | 0 |
| Khandaq | 16 | 240 | 0 | 110 | 0 |
| Muʿtaḥ | 0 | 110 / 70 | 0 | – | 0 |
| Makkah | 91 | 100 / 60 | 0 | – | 0 |

Counts are desktop / portrait where the live scene already differs. Position hashes (palm + scrub + reeds + acacia + custom reeds, XZ only) are identical before and after on all 52 rows: Badr `c1a5d5d736019460`, Hijrah `fde199c4e637dd55`, Khaybar `d8a1a719aaa3dff5`, Ḥunayn `8e6fc7495a404061`, Uhud `3b7ee53c06c95b0f`, Khandaq `a637bffd49dc93a1`, Muʿtaḥ `9d0db0dbd5353a7d`, Makkah `1db147d457b95f67`.

## Contact, static state, structure

- Scrub/reeds/acacia: support residual ≤ **3.5×10⁻¹⁸ m** and `contactBelow = 0` on every row — every vertex is on or above the sampled terrain after seating.
- Khandaq marsh reeds: seated by the same lowest-vertex routine at build and hashed as the third static component (`49db835`); per-reed residuals were computed at build but only counts are retained in the row summaries — an evidence gap, disclosed rather than reconstructed.
- Palms: authored root contact is exact (error 0 at every root, all routes). Lowest trunk-vertex residual is not exact on leaning/sloped palms: worst per route Badr −0.014 m, Hijrah −0.164 m, Khaybar −0.012 m, Ḥunayn −0.002 m, Uhud −0.017 m, Khandaq −0.067 m, Makkah −0.051 m. This is inherited 5.6 stamp behaviour (root at centre height, lean tilt over the footprint); it is not veget2c seating.
- Static hashes are identical at build, after a phase seek and after 2× playback (700 ms) on every route/viewport: Badr `1c7b4565|86758556|`, Hijrah `4eff3195/73ecb045|c9dda9f7|`, Khaybar `1515201d|4c5562a2/3d081721|`, Ḥunayn `5e21824d|28621f6e/875c3a90|`, Uhud `2bb41095|54cde78b|`, Khandaq `8c359e5|7e983bf8|49db835`, Muʿtaḥ `811c9dc5|6bd88f32/62a45f09|`, Makkah `24f865cd|1fe52707/fb35d91d|`. No leaf/wind motion: plant matrices are written only at build; the live palm crown-sway loops find an empty `props.palms` list because candidate palms never enter it.
- Structure: palms 4 variants × 4 shared pieces, 12–16 instanced draws where present, 4 materials / 12 textures shared, 0 per-leaf draws. Scrub 290/370 triangles, 2 draws; reeds 192 triangles, 1 draw (plus Khandaq's single instanced marsh mesh reusing the same geometry/material); acacia 4,193 triangles, 2 draws. One shared material for scrub+reeds+acacia+Khandaq reeds. Zero console errors on all 52 after rows and all 52 before rows.

## Exact cost deltas (first shot per viewport; renderer counters, not phone performance)

| Route | View | Calls before → after | Triangles before → after | Δ triangles |
| --- | --- | ---: | ---: | ---: |
| Badr | desk/phone | 165 → 169 | 928,166 → 1,004,769 | +76,603 (+8.3%) |
| Hijrah | desk | 29 → 47 | 556,760 → 692,356 | +135,596 (+24.4%) |
| Hijrah | phone | 28 → 46 | 369,068 → 469,516 | +100,448 (+27.2%) |
| Khaybar | desk | 109 → 111 | 1,074,944 → 1,484,304 | +409,360 (+38.1%) |
| Khaybar | phone | 108 → 110 | 1,068,224 → 1,452,464 | +384,240 (+36.0%) |
| Ḥunayn | desk | 35 → 49 | 5,257,580 → 5,381,038 | +123,458 (+2.3%) |
| Ḥunayn | phone | 35 → 49 | 5,251,460 → 5,362,198 | +110,738 (+2.1%) |
| Uhud | desk/phone | 99 → 100 | 2,352,054 → 2,408,596 | +56,542 (+2.4%) |
| Khandaq | desk/phone | 117 → 102 | 6,172,662 → 6,250,094 | +77,432 (+1.3%) |
| Muʿtaḥ | desk | 79 → 80 | 4,305,543 → 4,340,603 | +35,060 (+0.8%) |
| Muʿtaḥ | phone | 79 → 80 | 4,297,983 → 4,320,323 | +22,340 (+0.5%) |
| Makkah | desk | 54 → 66 | 517,485 → 690,172 | +172,687 (+33.4%) |
| Makkah | phone | 53 → 65 | 442,685 → 602,572 | +159,887 (+36.1%) |

Instancing usually holds or reduces calls (Khandaq −15), but visible triangles rise everywhere, sharply on palm-heavy routes. The 5.6 palm set trades procedural palm meshes for 2,049-triangle GLB instances; scrub adds ~290–370 triangles per instance over the 8-triangle live cone.

## Visual review (matched pairs in `veg2c-before-*` / `veg2c-after-*`)

- Badr reeds/scrub/palms/field, Hijrah acacia/palms/Qubāʾ, Khaybar scrub/grove/field, Ḥunayn palms/scrub/field: as recorded in `veg2`/`veg2b`/`variant-review`, now with palms staged in the same frame.
- Uhud: [`veg2c-before-uhud-palms-desk.jpg`](veg2c-before-uhud-palms-desk.jpg) → [`veg2c-after-uhud-palms-desk.jpg`](veg2c-after-uhud-palms-desk.jpg) and `-phone` pair; scrub close [`veg2c-after-uhud-scrub-desk.jpg`](veg2c-after-uhud-scrub-desk.jpg).
- Khandaq: [`veg2c-after-khandaq-palms-desk.jpg`](veg2c-after-khandaq-palms-desk.jpg), [`veg2c-after-khandaq-reeds-desk.jpg`](veg2c-after-khandaq-reeds-desk.jpg) (rooted clumps at the marsh edge), scrub and field pairs.
- Muʿtaḥ: [`veg2c-after-mutah-scrub-desk.jpg`](veg2c-after-mutah-scrub-desk.jpg) — twiggy rooted scrub replaces cones; the custom olive groves (117 instanced blob-canopy trees in `mutah.js`, outside the palm/acacia/reeds/scrub families) are unchanged and visible at frame edges.
- Makkah: [`veg2c-after-makkah-palms-desk.jpg`](veg2c-after-makkah-palms-desk.jpg) (GLB gate palms), scrub and field pairs.

## Verdict: 5.2 does not yet pass

Passing, proven on all eight routes at both viewports: plant form (no cone trees), shared/instanced static parts, one material for the procedural families, no per-leaf calls, no leaf/wind motion, exact XZ/count preservation, exact scrub/reeds/acacia root contact, static matrices through seek and 2× playback, zero console errors.

Exact remaining failures:

1. **Mass-grove triangle cost (the 5.2 cost clause).** Visible triangles rise +24–38% on Hijrah/Khaybar/Makkah and +8.3% at Badr's close shot. Calls are controlled, triangles are not. Physical-phone performance (7.4) is separate and unmeasured; these renderer counters alone already break "retain mass-grove performance" as written.
2. **Palm footprint contact.** Authored roots are exact, but the lowest trunk vertex reaches −0.164 m (Hijrah), −0.067 m (Khandaq) and −0.051 m (Makkah) below the sampled terrain on leaning/sloped palms. Scrub/reeds/acacia are exact; palms are not vertex-exact.
3. **Muʿtaḥ olive groves are outside the candidate.** 117 custom instanced olive trees remain live blobs; swapping their species/form is a botanical decision beyond the enumerated families.
4. **Evidence gap (minor):** Khandaq marsh-reed per-instance seat residuals were computed at build but not retained in the row summaries (count + static hash only).
5. Owner visual acceptance, device measurement and public adoption remain separate gates.

**Task 5.2 stays unchecked.** The combined candidate is ready for owner/device review as a whole family; it is not adopted.
