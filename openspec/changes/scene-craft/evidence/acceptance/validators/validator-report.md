# Validator reports — horse / camel / palm / acacia GLB (+ goat/sheep STL)

Generated: `2026-12-11T19:06:38.314458+05:00` by `validator-validate.py` v1.0.0 (custom offline structural validator, Python stdlib only).

> **Not Khronos output.** No Khronos glTF Validator binary/package was found locally (search found: nothing); per brief nothing was downloaded. Verdicts below are this script's structural PASS/FAIL only and do **not** satisfy believable-mounts task 1.4, scene-craft 7.1 ownership gates, or owner acceptance. Full per-file JSON: `validator-<id>.json`; combined: `validator-report.json`.

## Per-file verdicts

| Unit | File | Bytes | SHA-256 (actual = manifest?) | Verdict (structural) | Err | Warn | Tris | Vertices/accessor entries | Materials/Textures/Images |
|---|---|---|---|---|---|---|---|---|---|
| horse-runtime-glb | `.taste-skill/assets/runtime/horse.glb` | 884424 | `bb335c5e0a0c56808fd56934c3e73e71414bfda2d48dc29cff1a9182e0db2473` (yes) | **PASS** | 0 | 0 | 3902 | 7828 | 6 / 0 / 0 |
| camel-runtime-glb | `.taste-skill/assets/runtime/camel.glb` | 720956 | `3aab2b44c86a228b2d8ad7fe75170735e133fd828cb3e6615b2e0a9949d4282b` (yes) | **PASS** | 0 | 0 | 3354 | 2012 | 1 / 1 / 1 |
| horse-source-gltf | `.taste-skill/assets/animated-horse/scene.gltf` | 367740 | `5be2338f89bac0fc29a3c234868a1165105274637cc40ac7830aaaaabc59d9c2` (yes) | **PASS** | 0 | 0 | 3902 | 7828 | 6 / 0 / 0 |
| camel-source-gltf | `.taste-skill/assets/dromedary/scene.gltf` | 310154 | `35ee71f0448d845e21ea714218480aeba1cfd42d17c566aa780b5b94e8d39b0e` (yes) | **PASS** | 0 | 1 | 3354 | 2012 | 1 / 1 / 1 |
| date-palm-2049-glb | `openspec/changes/scene-craft/evidence/models/date-palm-2049.glb` | 665832 | `2a3c8590dde1a17c55ab578e17fbffc62cc3935413bc1f830af35a934a70c158` (yes) | **PASS** | 0 | 1 | 2049 | 2048 | 4 / 12 / 12 |
| acacia-optimized-glb | `openspec/changes/scene-craft/evidence/models/acacia-optimized.glb` | 199448 | `38d3610deeb14c4a1e2652b55150d833e9b8cde8efd1ba9c67e66cc0cf8eb3ef` (yes) | **PASS** | 0 | 1 | 1644 | 3687 | 1 / 1 / 1 |
| goat-1804830-2000-stl | `openspec/changes/scene-craft/evidence/models/goat-1804830-2000.stl` | 100084 | `c7cdce9a8ef39167bf64548a84c2cb39de028833731bf283540fa555d782b457` (yes) | **PASS** | 0 | 0 | 2000 | 1002 | — (STL) / — / — |
| sheep-1804831-2000-stl | `openspec/changes/scene-craft/evidence/models/sheep-1804831-2000.stl` | 100084 | `ed8ecb2d84f733c77cf2b52098dd01041cf42f61c1e79c770a3bfd3ea6fc77e9` (yes) | **PASS** | 0 | 0 | 2000 | 1002 | — (STL) / — / — |

Companion files (source glTF sets) were hashed too — see each `validator-<id>.json` under `manifest.companionFiles`; all present companions matched manifest bytes+SHA-256 unless listed as an error below.

## Errors (all units)

- none

## Warnings (all units)

- `camel-source-gltf` [IMAGE_MIMETYPE_MISSING_URI] ×1 $.images[0]: uri image without mimeType (inferred from extension)
  - examples: $.images[0]
- `date-palm-2049-glb` [EXTENSION_REQUIRED_LOADER_SUPPORT] ×1 $.extensionsRequired: extensionsRequired present: conforming loaders without support must reject; project-loader support for required extensions was not proven by this structural validator
  - examples: EXT_texture_webp
- `acacia-optimized-glb` [EXTENSION_REQUIRED_LOADER_SUPPORT] ×1 $.extensionsRequired: extensionsRequired present: conforming loaders without support must reject; project-loader support for required extensions was not proven by this structural validator
  - examples: EXT_texture_webp

## Missing source originals (manifest-listed, absent from tree — NOT validated)

- date palm: `date_palm.glb` — 7300460 B, sha256 `0e7b711aa530489a3ae580f2bcd43843ca95abf11668041874708a6dedc9b8d6` (scene-craft model-manifest.json date-palm-2049.source) — NOT VALIDATED (file absent; no download performed). Searched the tree by filename/extension; only the final derivatives above are present. No download was performed.
- acacia: `Acacia by Poly by Google - 0j86RMO4kQC.glb` — 3726676 B, sha256 `735aa1b5cd9911359f4f85241c80d99134bed72d4f66603afe737526f2084b83` (scene-craft model-manifest.json acacia-optimized.source) — NOT VALIDATED (file absent; no download performed). Searched the tree by filename/extension; only the final derivatives above are present. No download was performed.
- goat: `1e5ffcc5b6e5e17347422bd35bdcf5d3.stl` — 2500084 B, sha256 `0c19fd2b99da60c1f277634b2a42cefeaf953c543337362b94658a0a8912cd48` (scene-craft model-manifest.json goat-1804830-2000.source) — NOT VALIDATED (file absent; no download performed). Searched the tree by filename/extension; only the final derivatives above are present. No download was performed.
- sheep: `6d7133879670a742214360d3048d74b8.stl` — 2500084 B, sha256 `4912a4831e62d7d0e23a69336ad901a9a24425f17efc85ec40a88a09b1da9934` (scene-craft model-manifest.json sheep-1804831-2000.source) — NOT VALIDATED (file absent; no download performed). Searched the tree by filename/extension; only the final derivatives above are present. No download was performed.

## Rights preserved (unchanged from manifests; validator clears nothing)

- `horse-runtime-glb`: CC BY 4.0 (publisher/supplied notice), antemeossa, Sketchfab Low-Poly Horse d1ca14c1befe47c8a4686d2f64c82f45. Upstream authorship beyond supplied notice not independently reconstructed.
- `camel-runtime-glb`: CC BY 4.0 (publisher/supplied notice), planeta-elefante, Sketchfab Dromedary 3e1ddd35d0f045ab84177f6f68678ef3. Upstream authorship beyond supplied notice not independently reconstructed.
- `horse-source-gltf`: CC BY 4.0 (publisher/supplied notice), antemeossa, Sketchfab Low-Poly Horse d1ca14c1befe47c8a4686d2f64c82f45.
- `camel-source-gltf`: CC BY 4.0 (publisher/supplied notice), planeta-elefante, Sketchfab Dromedary 3e1ddd35d0f045ab84177f6f68678ef3.
- `date-palm-2049-glb`: Creative Commons Attribution 4.0 per manifest; credit evolveduk (Sketchfab Date Palm 11acf710e6c149daa8d6fb8cdc5d087f).
- `acacia-optimized-glb`: Creative Commons Attribution per manifest (version not stated there); credit Poly by Google (poly.pizza/m/0j86RMO4kQC).
- `goat-1804830-2000-stl`: Owner approved personal/non-commercial project use per manifest. Listing https://www.printables.com/model/1804830-low-poly-goat could not be re-fetched in that pass (HTTP 403); re-check licence before any public distribution. NOT cleared by this validator.
- `sheep-1804831-2000-stl`: Owner approved personal/non-commercial project use per manifest. Listing https://www.printables.com/model/1804831-low-poly-sheep could not be re-fetched in that pass (HTTP 403); re-check licence before any public distribution. NOT cleared by this validator.

## Method & limits

- GLB: container magic/version/length/chunks; `asset.version`; extension required⊆used; all index references; buffer/bufferView/accessor byte bounds incl. stride+sparse; component/type enums; POSITION min/max vs computed data; non-finite float census over every float accessor; primitive modes, index<vertex integrity, degenerate triangles, NORMAL/TANGENT lengths, WEIGHTS sums, JOINTS vs linked skin size, inverseBindMatrices count/type, animation sampler counts + time monotonicity + rotation unit checks, node cycles, matrix+TRS exclusion, quaternion norms, material factor ranges, texture/sampler/image references, embedded image magic vs mimeType + parsed PNG/JPEG/WebP dimensions, EXT_texture_webp source resolution, triangle/vertex counts.
- glTF source sets: same core checks with external `.bin`/image buffers resolved relative to the `.gltf` (offline; remote URIs would be errors).
- STL: Khronos glTF Validator is not applicable. Binary header count vs file size, finite coordinates/normals, stored-normal agreement, exact degenerate count, exact welded vertices, boundary/non-manifold/directed-inconsistent edges, shared-edge components, bounds, signed volume.
- Not covered: full official glTF JSON Schema, Khronos registry severities, visual/no-face review, rig deformation quality, loader/device performance, licence re-verification (goat/sheep listing was HTTP 403 in the manifest pass).
- Script: `validator-validate.py`; combined report: `validator-report.json`. No public `app/js`, ledger, route, checkbox or existing review file was edited.

## Gate conclusion

NOT SATISFIED for task 1.4: the official Khronos glTF Validator was not run (not available locally, no download per brief), and the palm/acacia/goat/sheep source originals listed in the scene-craft manifest are absent from the tree, so neither they nor a Khronos source-leg pass can be claimed. Structural PASS below must not be transcribed as 'Khronos validated' or owner acceptance.
