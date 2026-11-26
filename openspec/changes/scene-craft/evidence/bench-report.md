# Private family bench report

Recorded 2026-11-25. Tasks 1.4, 2.1, 2.2 and 2.3.

## Bench and independence

- Bench: `.taste-skill/scene-craft-bench.html` + `.taste-skill/scene-craft-bench.js`.
- Runner: `.taste-skill/probe-scene-craft-bench.mjs`; evidence and raw per-asset records are in this directory.
- Only the four files in `evidence/models/` are loaded. Three.js and GLTFLoader are the existing local project files; no package, paid dependency, remote request or external reference image is used.
- A source scan of `app/*.html` and `app/js/*.js` found **zero references** to the bench or these candidate paths. No public route loads it.
- The probe uses its own ephemeral local server and isolated **headless** Chrome. It does not attach to the owner's browser.

## Coverage

| Candidate | Captures | Views and states | Console errors | External requests |
| --- | ---: | --- | ---: | ---: |
| Goat | 25 | Neutral/dawn; three-quarter, side, front, rear, head close and 20 m; flat/slope; 1440×900 and 390×844 | 0 | 0 |
| Sheep | 25 | Same coverage | 0 | 0 |
| Acacia | 10 | Neutral/dawn; three-quarter and 20 m; flat/slope; both viewports | 0 | 0 |
| Date palm | 10 | Same coverage | 0 | 0 |

Machine summary: [`summary.json`](summary.json). Per-capture camera, bounds, materials, renderer and contact records: `goat.json`, `sheep.json`, `acacia.json`, `date-palm.json`.

## Geometry and renderer cost

Renderer totals below include the two-triangle support plane and its single draw call.

| Candidate | Candidate triangles / vertices / materials | Candidate textures | Total bench calls / triangles |
| --- | --- | ---: | --- |
| Goat | 2,000 / 1,002 / 1 | 0 | 2 / 2,002 |
| Sheep | 2,000 / 1,002 / 1 | 0 | 2 / 2,002 |
| Acacia | 1,644 / 3,687 accessor vertices / 1 | 1 | 2 / 1,646 |
| Date palm | 2,049 / 2,048 accessor vertices / 4 | 12 | 5 / 2,051 |

The animals use one welded, indexed geometry and one flat-shaded, vertex-coloured material each. Their natural coat treatment is deterministic: tawny goat hide with a lighter underside and darker face/lower legs; warm ivory sheep fleece with subtle variation and darker face/legs. Raycast-measured eye regions are near-black brown (`#17130e`), with no glow or cartoon white. Horn surfaces and tips use separate desaturated keratin colours (`#3f382f` goat, `#6a5c49` sheep), independent of the face mask. No image texture or per-animal material is allocated. Their STL coordinates are converted `(x,y,z) → (x,z,−y)` once in the candidate loader. The acacia normalizes from a measured world height of 10.2037 to 8; the palm from 7.33876 to 9. Their source-node transforms are included in that measurement; no per-instance scale guess is used.

## Four-foot and terrain contact

The source soles have sub-millimetre differences after reduction. The candidate loader measures each sole and applies only its required downward correction, with a smooth falloff ending at local Y = 0.22. Maximum corrections are **0.130 mm goat** and **0.063 mm sheep**. The original STL files are unchanged.

| Candidate | Maximum absolute flat error | Maximum absolute slope error |
| --- | ---: | ---: |
| Goat | 0 | 3.47×10⁻¹⁸ |
| Sheep | 0 | 6.94×10⁻¹⁸ |
| Acacia trunk base | 0 | 0 |
| Date-palm trunk base | 0 | 0 |

The root's local up vector aligns to the measured support-plane normal; the root is not lifted to hide a residual intersection. The four contact records use the corrected sole centres and compare their deformed world Y against the support function at the same world X/Z.

## Static determinism

Every candidate produced one identical state hash at `t = 0, 0.25, 0.5, 1`. No animation, mixer, wind, idle or per-frame geometry update exists. Meaningless decorative motion was not added.

## Visual review

Reviewed matched contact sheets at 100% after the final contact correction:

- [`contact-goat-desk.jpg`](contact-goat-desk.jpg) and [`contact-goat-phone.jpg`](contact-goat-phone.jpg): the back line, horn/head carriage, muzzle/beard, body planes and four-leg stance read without a label in side, front, rear and three-quarter. The 20 m silhouette remains goat-like at both viewports.
- [`contact-sheep-desk.jpg`](contact-sheep-desk.jpg) and [`contact-sheep-phone.jpg`](contact-sheep-phone.jpg): the broader fleece mass, horn curl and short planted legs are geometrically distinct from the goat. Both materials remain separable under the same dawn key. There are no human features or image-texture faces.
- [`contact-acacia-desk.jpg`](contact-acacia-desk.jpg) and [`contact-acacia-phone.jpg`](contact-acacia-phone.jpg): close views deliberately inspect the canopy surface; the 20 m and slope views restore the complete crown/trunk and grounded base.
- [`contact-date-palm-desk.jpg`](contact-date-palm-desk.jpg) and [`contact-date-palm-phone.jpg`](contact-date-palm-phone.jpg): crown, trunk and ground read at close/20 m and in portrait. Its four-material/twelve-texture cost remains a field/phone measurement item, not a bench failure.

## Boundary

This completes private bench construction and the selected animals' close/20 m/static-contact validation. It does **not** complete actual Hijrah station staging, the three-weakest field review, live substitution, physical-phone performance or owner acceptance of a public replacement.
