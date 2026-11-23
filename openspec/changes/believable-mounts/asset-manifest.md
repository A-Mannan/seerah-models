# Asset manifest and acquisition brief — believable mounts

Audit date: **2026-11-16**. Scope: existing mount/rider assets that this change may touch, candidate mount sources, material/validation sources and the proposed commission. “Free to use” is not treated as proof that every right required by this repository was checked. No new asset was acquired or added during planning.

## Status vocabulary

- **Measured locally**: byte length, SHA-256 and GLB JSON accessor counts were read directly from the present file. These counts are not a Khronos validation result.
- **Publisher-declared**: the linked publisher page states the licence or pack contents; the original download/receipt and upstream chain have not been independently authenticated in this pass.
- **unverified**: the named fact has not been proven and must not be used as acceptance evidence.
- **Not acquired**: no binary was downloaded, so no hash, geometry count, clip inventory or mesh-level no-face verdict exists.

## Existing local assets

| Asset / status | Source and author | Licence and rights | Price | Counts and validation | SHA-256 / limits |
|---|---|---|---|---|---|
| `quaternius/Horse.glb` — retained only for field/camp consideration; rejected for hero use by the existing review | [Ultimate Animated Animal Pack](https://quaternius.com/packs/ultimateanimatedanimals.html), Quaternius | Publisher-declared [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/): copy, modify and distribute, including commercially. Pack page says personal/commercial use. Upstream receipt unverified. | Listed free on publisher page; original receipt unverified | Measured locally: 682,356 B; 4,400 vertex accessor entries; 2,182 triangles; 1 mesh / 8 primitives / 8 materials; one 50-joint skin; 13 animation records. Durations read from accessor bounds: idle 3.333 s, walk 1.167 s, gallop 0.583 s. Not run through Khronos Validator. | `fbddb2c97179eca896ec69c985cd9cc74540484510776c400df64e088e9f2414`. Toy-like at maquette scale per `app/assets/models/LICENSES.md`; anatomy/gait not accepted by this manifest. |
| `quaternius/Adventurer.fbx` — existing faceless source only, not approved for exposed facial content | [Animated Men Pack](https://quaternius.com/packs/animatedmen.html), Quaternius; local acquisition mirror recorded in [LICENSES](../../../app/assets/models/LICENSES.md) | Publisher-declared [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Derivatives permitted; face-removal still mandatory. Original download receipt unverified. | Listed free; original receipt unverified | 8,259,852 B measured. Existing licence note records 24 clips; complete mesh/clip inventory and validator equivalent are **unverified**. No active loader was found in `app/js/`. | `b3a28d7a6578e2039908b11d1516c98130f7b4f1a5553141be51349c8fc63bf3`. No blanket human-rig rollout; approved procedural faceless maquette remains. |
| `Shield_Round.glb` | [Modular Weapons Pack](https://quaternius.com/packs/medievalweapons.html), Quaternius | Publisher-declared [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/) | Listed free; receipt unverified | Measured: 60,448 B; 2,052 vertices; 1,056 triangles; 4 primitives; no skin/clips; not Khronos-validated | `562d6101149ff5fe33cbb46e3ea2dd91542421da89ab9a41e9ab9a0dde5fc3ca` |
| `Spear.glb` | Same weapons source, Quaternius | Same publisher-declared CC0 | Listed free; receipt unverified | Measured: 69,892 B; 2,410 vertices; 1,202 triangles; 4 primitives; no skin/clips; not Khronos-validated | `782d0df743960a7e5151e646be151272a30d3ed3698af4b7d1b713c41cc445f0` |
| `Sword.glb` | Same weapons source, Quaternius | Same publisher-declared CC0 | Listed free; receipt unverified | Measured: 48,384 B; 1,552 vertices; 872 triangles; 5 primitives; no skin/clips; not Khronos-validated | `c70d6eb917b8a740727e238e28b8c7d1a87dd1ee47d77faf6e5b78227039f28c` |

The ten environment GLBs directly under `app/assets/models/` declare generator **Gobkit** and embedded `CC0-1.0` metadata in their GLB JSON. Their exact upstream pack URL and original acquisition receipts are **unverified** in the current licence note. They are not modified or promoted to hero use by this change; before derivatives are made from them, their source must be linked and their hashes copied from the audit output into this manifest.

## Evaluated but not acquired

| Candidate | Source / declared author | Licence and required rights | Price / counts / hash | Decision |
|---|---|---|---|---|
| Mirada horse from RO.ME | [Official Three.js r128 horse example](https://github.com/mrdoob/three.js/blob/r128/examples/webgl_morphtargets_horse.html): credit “model by mirada from rome” | **unverified**: that example supplies no explicit asset licence in its attribution block. Web, derivative and standalone redistribution permission therefore unresolved. | Not acquired; counts/hash unknown | **Reject at rights gate.** The example is useful evidence that r128 can play a morphing horse through `AnimationMixer`, not permission to copy the model. |
| Poly by Google camel `7XeLogrxLad` | [Mirror asset page](https://poly.pizza/m/7XeLogrxLad), declared “Poly by Google”, OBJ/GLTF | Mirror declares [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/), whose deed permits sharing/adaptation with attribution and change notice. Upstream authorship chain and exact attribution requirements are unverified. | Listed as a download; no receipt. Geometry/animation inventory unverified; not acquired, no hash | Do not use for the realism pilot: source page identifies low-poly content and no rigged animation evidence was established. Rights would still need manual source verification. |
| Poly by Google camel `cyuwV4fg0B1` | [Mirror asset page](https://poly.pizza/m/cyuwV4fg0B1), declared “Poly by Google” | Same mirror-declared CC BY 3.0; upstream unverified | Not acquired; counts/hash unverified | Reject for this pilot on visual/animation evidence, not as a finding that CC BY prohibits web use |
| Poly by Google camel `dDiBJRKP5ux` | [Mirror asset page](https://poly.pizza/m/dDiBJRKP5ux), declared “Poly by Google” | Same mirror-declared CC BY 3.0; upstream unverified | Not acquired; counts/hash unverified | Same rejection |
| Poly by Google camel `57i2bNkXblU` | [Mirror asset page](https://poly.pizza/m/57i2bNkXblU), declared “Poly by Google” | Same mirror-declared CC BY 3.0; upstream unverified | Not acquired; counts/hash unverified | Same rejection |
| Poly by Google camel `1IBKBalN1yt` | [Mirror asset page](https://poly.pizza/m/1IBKBalN1yt), declared “Poly by Google” | Same mirror-declared CC BY 3.0; upstream unverified | Not acquired; counts/hash unverified | Same rejection |
| Jeremy camel `9mu4MbU4QtJ` | [Mirror asset page](https://poly.pizza/m/9mu4MbU4QtJ), declared “jeremy” | Mirror-declared CC BY 3.0; upstream unverified | Not acquired; counts/hash unverified | Same rejection |
| Sketchfab catalogue | No specific candidate established | **unverified per asset**. The catalogue/platform terms and the downloadable asset's own licence and standalone redistribution rights must both be reviewed; no general permission is asserted here. | Not acquired; no price/count/hash | No download or derivative without a specific asset rights record and approval |
| Poly Haven | [Project site](https://polyhaven.com/) | CC0 was proposed by the brief, but the licence page fetch failed in this environment; licence and suitable mount availability are **unverified** | Not acquired | No claim that a usable camel or horse is available there |
| ambientCG material library | [Official licence](https://docs.ambientcg.com/license/) | Official page declares CC0 for downloadable assets and explicitly allows raw files in a project. Each selected asset still needs its own URL/hash/texture rights record. | Listed free; no material selected | Potential source for sand/stone/cloth/leather/metal response studies only, not evidence for animal anatomy. No texture downloaded |

### Owner-supplied candidates checked 2026-11-16

These links were supplied by the owner after the first asset review. Page/API metadata was read on 2026-11-16. No binary was downloaded into the repository; preview images are evidence of the listing, not of the delivered geometry.

| Candidate | Source / author | Licence and price | Geometry / motion status | Decision |
|---|---|---|---|---|
| Low Poly Camel 3D Model, CGTrader #7280209 | [listing](https://www.cgtrader.com/3d-print-models/house/decor/low-poly-camel-3d-model-geometric-desert-animal-asset), seller `sughrab755` | Royalty-free listing at **$2.50** (one-time) or subscription; page marks the model **AI GENERATED**. | Listing states **Non-Movable** and **Non-Watertight**. Formats include STL 71.5 MB, OBJ 53.9 MB, FBX 114 MB, glTF 77.9 MB, USDZ 132 MB. Preview is a faceted two-peaked silhouette. | **Reject.** Paid work is prohibited by the owner, the mesh is AI-generated and non-manifold, and it has no rig or clips. |
| Low poly camel, Printables #1417341 | [listing](https://www.printables.com/model/1417341-low-poly-camel), `LowPolyFigures` | **CC BY** via the Printables API. Free. | One printable file, 109 downloads; no animation or rig stated. Preview has two pronounced humps and a decorative, faceted surface. | **Reject for the Arabian dromedary.** A two-humped Bactrian-like silhouette would be a new historical/staging error, and the file is a static print model. |
| Low Poly Horse, Printables #1780620 | [listing](https://www.printables.com/model/1780620-low-poly-horse), Łukasz Mastylak | **CC BY-NC-SA** via the Printables API. Free. | One decorative print file; static; no rig or clips. Silhouette is stylised and faceted. | **Reject.** NonCommercial/ShareAlike adds an unresolved licence gate, and a static print mesh does not supply the gait or contact needed by the pilot. |
| Low Poly Horse, Printables #1876071 | [listing](https://www.printables.com/model/1876071-low-poly-horse), `3DPrintables` | **CC BY-NC-SA** via the Printables API. Free. | Desktop figurine, one print file; static; no rig or clips. | **Reject** for the same licence and motion reasons. |
| Low-Poly Horse, Sketchfab `d1ca14c1befe47c8a4686d2f64c82f45` | [listing](https://sketchfab.com/3d-models/low-poly-horse-d1ca14c1befe47c8a4686d2f64c82f45), `antemeossa` | **CC BY 4.0** (API: commercial use allowed with attribution). Free. | Public metadata: 2,289 vertices, 3,902 faces, 6 material groups, no textures, **8 animations**. Download requires a Sketchfab account and is not available through the unauthenticated API. | **Conditional candidate.** Only 3.9k faces is likely coarser than the current rejected language. A lawful owner download is required before any visual, topology or clip inspection. Preview alone is not acceptance evidence. |
| Low poly Horse Brown Colour, Sketchfab `9073d1dfc345495a88ef84eed4d2a9e5` | [listing](https://sketchfab.com/3d-models/low-poly-horse-brown-colour-3d-model-free-9073d1dfc345495a88ef84eed4d2a9e5), `iRahulRajput` | **CC BY 4.0** (API: commercial use allowed with attribution). Free. | Public metadata: 9,304 vertices, 18,566 faces, 1 material, 1 texture, **0 animations**. Download requires a Sketchfab account and is not available through the unauthenticated API. Preview has the strongest horse silhouette of the supplied set. | **Best horse lead, not yet accepted.** It needs a lawful download, topology/no-face inspection, an authored skeleton and skin weights, and complete clips. Its listed preview is not proof that the mesh deforms or is manifold. |

No candidate is wired into a scene. The CC BY previews above are not copied into the tree. If the owner supplies the two Sketchfab downloads, both go through the same rights, hash, validator, no-face, rig and visual gates as any other asset.

## Technical references chosen

- [Three.js r128 `AnimationMixer`](https://github.com/mrdoob/three.js/blob/r128/docs/api/en/animation/AnimationMixer.html): `setTime` is documented for jumping to an exact time; this supports deterministic seeking rather than wall-clock-only motion.
- [Three.js r128 `SkinnedMesh`](https://github.com/mrdoob/three.js/blob/r128/docs/api/en/objects/SkinnedMesh.html): bones can deform mesh vertices with a supporting skinned material.
- [Vendored r128 `GLTFLoader` source](https://github.com/mrdoob/three.js/blob/r128/examples/js/loaders/GLTFLoader.js): loads glTF 2.0, skins and animation. The initial proof should avoid a decoder requirement that is not already configured by the Atlas.
- [Khronos glTF 2.0 specification](https://www.khronos.org/registry/glTF/specs/2.0/glTF-2.0.html): skins, joints, animation channels/samplers and GLB validation requirements.
- [Khronos glTF Validator](https://github.com/KhronosGroup/glTF-Validator): official validation against glTF 2.0 with JSON diagnostics, Apache-2.0. Use the hosted interface or obtain approval for an isolated package install; record tool version and full report. No asset is considered validated until this actually runs.
- glTF-Transform, meshoptimizer and KTX2 are **not selected for the first proof**. Compression that adds a decoder changes the compatibility surface before visual quality is established. Reconsider only after a measured payload/performance need and separate approval.

# Commission acquisition brief

## Recommendation

Commission one original **dromedary + horse source set**, or the closest equivalent rights-clean artist deliverable. Presently available evidence does not establish a credible, already-rigged camel and horse pair that is both visually suitable and cleared for standalone redistribution. Price is **RFQ — unverified** until a real artist quote and owner approval exist. An acquisition brief is the honest deliverable at that gate, not permission to ship another primitive substitute.

## Required artistic outcome

1. Adult horse and one-humped dromedary at real-world relative scale, neutral stance, no rider model included. Distinct skeletal proportions and continuous deformation at shoulder, barrel, neck, hips, knees/hocks and feet. A mule is a later separately reviewed anatomy task, not “white horse with long ears”.
2. Readable as sculpted matter, not photo-real human portraiture. No scanned people, no human faces, no gore, no stylised/chibi proportions. Any eye/nose/mouth content must be delivered in removable layers and pass the Atlas's literal no-face gate before use.
3. Neutral, minimal packs/tack in separate meshes/selectable material slots. Do not introduce period-regional saddle, stirrup, armour or ornament claims without a corresponding ledger ID. The scene can retain its current generic tack language while contact is fixed.
4. In-place clips with documented contact poses and loop lengths:
   - camel: neutral idle, observed walk, transition to stationary rest and a static kneeling pose needed by the existing entry composition (**HIJ-027**); no unverified double-kneel choreography;
   - horse: neutral idle, observed walk, observed gallop and restrained/halt pose suitable for the existing Suraqah composition (**HIJ-018**);
   - no translation baked into locomotion clips. Supply cycle ground-distance metadata from the artist's measured reference/setup; if unknown, label it unverified rather than inventing a stride number.
5. Separate editable source and glTF 2.0 GLB exports in metres, documented forward/up axes. Name skeleton nodes and explicit attachment markers for saddle/seat, packs, bridle, rein endpoints and foot contact bones.
6. Hero geometry should be bounded by an artist/agency quote against **at most 35,000 evaluated triangles per animal, 60 deform joints, two 1024×1024 texture sets and three rendered material groups**. These are acquisition ceilings, not claims about a delivered asset. Also provide one lower-cost silhouette LOD and permission to generate further LODs/impostors.
7. Material groups distinguish coat/hide, hair, fabric/leather and any metal. Provide roughness/normal source maps only if their authorship is included in the contract. No baked facial features, modern brand marks or third-party textures without a rights chain.

## Rights and delivery gate

The written agreement must grant the project perpetual, worldwide commercial and non-commercial rights to display, modify, optimise and distribute **both source assets and derivatives as standalone downloadable files in this public source repository and on the web**. It must state attribution requirements, whether resale is excluded, and that the artist has rights to every mesh, rig, clip and texture. Save signed agreement/invoice, quoted price and currency, delivery date, artist name/studio, source and export hashes, source licence text and any third-party inventory.

Before acceptance:

- count vertices, evaluated triangles, joints, primitives, materials, texture dimensions, clips and bytes;
- run Khronos glTF Validator on each source export and optimised derivative; preserve full JSON reports;
- inspect all clips at normal speed and at 100% close-up, on both viewports and from the underside/rear as well as the beauty angle;
- audit every mesh and texture for prohibited facial content and every source element for unexpected third-party work;
- prove deterministic play/seek, failure fallback, stance contact and rider/pack attachment;
- record three weakest issues, resolve or explicitly reject the delivery, then repeat the review;
- obtain owner approval before changing a live field. No payment or commission is authorised by this document itself.

## Required reference study — completed 20 Nov 2026

Six linked notes were checked directly in this environment. Each note records only observable principles; no reference geometry, texture, footage, motion capture or plate was copied, downloaded into the rig or used as an asset.

### Living anatomy and locomotion (2)

1. **[Horse gait](https://en.wikipedia.org/wiki/Horse_gait)** (accessed 2026-11-20). Observable principles: the walk is a four-beat sequence with alternating two- and three-foot support; a horse's head/neck nods to balance; the gallop's suspension separates the feet but the legs flex rather than stretch flat. **Use:** informed the authored cycle readability and the choice to key footfall/support explicitly. **Limit:** tertiary source, not a substitute for the downloaded clip's own movement.
2. **[Dromedary](https://en.wikipedia.org/wiki/Dromedary)** (accessed 2026-11-20). Observable principles: one fat hump, long curved neck, narrow chest and flat leathery foot pads; the dromedary paces with the two legs on one side moving together. **Use:** checked species silhouette, pad contact and why camel phase timings must not be copied from the horse. **Limit:** tertiary source; no claim that the downloaded camel rig animates perfectly.

### Museum diorama or sculptural display (2)

3. **[Natural History Museum — Mammals Gallery](https://www.nhm.ac.uk/visit/galleries-and-museum-map/mammals.html)** (accessed 2026-11-20). Observable principles: displayed skeletons let a viewer compare horse and human scale and read weight-bearing limb structure; a coherent static mount is itself a legible anatomical argument. **Use:** informed the neutral-light 20 m comparison and avoiding toy-like joint breaks. **Limit:** display-page description, not a measured reference.
4. **[Natural History Museum — Marengo: a warhorse's makeover](https://www.nhm.ac.uk/discover/marengo-makeover.html)** (accessed 2026-11-20). Observable principles: an unnatural sagging mount reads as a mule or a collapsed animal; a credible standing horse carries an upright head, a mobile leg arrangement and reduced front-leg overload. **Use:** directly informed the acceptance criterion that a stance must read as held weight, not a collapsed prop. **Limit:** conservation article about a skeleton, not a horse-motion reference.

### Mounted-action film/VFX breakdown (1)

5. **[VFX Voice — “Massive is on the gallop again”](https://vfxvoice.com/massive-is-on-the-gallop-again/)** (accessed 2026-11-20). Observable principles: a mounted agent combines horse and rider as one behavioural unit; roughly 180 captured actions are filtered for correct foot placement, momentum and turn amount; transitions connect canter, gallop, stop and rear instead of one loop pretending to be all motion. **Use:** informed the rider-as-single-contact-pose and the refusal to label one clip as the complete motion set. **Limit:** production interview; no footage, mocap or animation was copied, and its motion-capture budget is not available here.

### Awarded real-time WebGL work (1)

6. **[Awwwards — Bruno Simon Portfolio, Site of the Day 11 Nov 2019](https://www.awwwards.com/sites/bruno-simon-portfolio)** (accessed 2026-11-20; score 8.04/10, Three.js/WebGL). Observable principles: a small, coherent low-poly world with a consistent camera and immediate physical interaction reads as a place and a body rather than a technical demo; restrained materials keep the silhouette legible. **Use:** informed the low-poly language and the requirement that the contact direction already match the visual direction; **limit:** it is a car/character portfolio, not a horse or a photoreal claim, and no asset or code was copied.

### Historical leads that remain unverified

These were **not** counted among the six: the earlier [Wētā FX — The Two Towers](https://www.wetafx.co.nz/films/filmography/the-lord-of-the-rings-the-two-towers) overview page is accessible but documents Gollum/shot counts rather than a horse method; the [Three.js r128 morph-target horse](https://github.com/mrdoob/three.js/blob/r128/examples/webgl_morphtargets_horse.html) demonstrates an animation API but supplies no verified asset licence or anatomy acceptance. Earlier Library of Congress/Muybridge, AMNH mammal-diorama and Awwwards-access attempts that failed remain **unverified**, not silently counted. The current six links above all returned content in this pass.

---

# Received downloads — inspected (17 Nov)

All four files the owner supplied were opened, hashed and rendered in the private bench
(`.taste-skill/asset-lab.html`, `.taste-skill/stl-lab.html`). Renders are in
`evidence/horse-printables-766k.png`, `evidence/horse-printables-1996k.png`,
`evidence/horse-sketchfab-animated.png`, `evidence/horse-sketchfab-with-cargo.png` and the
side-by-side `evidence/mounts-horse-comparison.png`.

| File | SHA-256 | Tris | Rig | Licence |
|---|---|---|---|---|
| `low-poly_horse.zip` (Sketchfab `d1ca14c1…`) | `8b52d4d6000ece4baaabd16ea742d9aac91c303be55e1872734db6a9f9637e0d` | 3,902 | 66 bones, 8 clips | **CC BY 4.0** — antemeossa |
| `horse.stl` (Printables 1780620 or 1876071) | `de4b255544ef77015b3e70e234990af048ecdbd446ed8f7d339361c30c075e0d` | 766,486 | none | **CC BY-NC-SA 4.0** |
| `low-poly-horse-3d-model.stl` (the other Printables) | `0563e98775dc48c66a6c6605ebba804800c89700fe5b923e63685705bb1f6a20` | 1,996,226 | none | **CC BY-NC-SA 4.0** |
| `low-poly-camel-one-hump.stl` (Printables `1417341`, Micah) | `6168b3eff55977121268d5bd8978d1e0da69cf7833846d787ba56243393a2aec` | 199,063 | none | **CC BY-NC 4.0** — no commercial use |

## Findings

1. **Sculpt quality.** The two Printables horses are the strongest silhouettes seen: fuller mane and
   tail, better barrel and shoulder, cleaner neck. The owner's judgement is confirmed. The Sketchfab
   3.9k animated horse is a clear second, well ahead of the procedural mount.
2. **The Printables horses cannot be used as-is.** They are static STL prints: no skeleton, no
   weights, no clips. Animating them means authoring a skeleton and skin weights over 766k–1.99M
   unrigged triangles. At scene scale the triangle budget alone is prohibitive (six mounts would add
   ~4.6M–12M triangles).
3. **The Printables horses are CC BY-NC-SA 4.0.** Non-commercial use only, and every derivative must
   carry the same licence (share-alike). Using them would impose those terms on the shipped scene.
   The Sketchfab horse is plain CC BY 4.0 — commercial use allowed with attribution.
4. **The Micah camel is CC BY-NC 4.0 and static.** It is correctly one-humped, which is right for the
   Hijrah, but it is licence-gated and unrigged at 199k triangles.
5. **No local decimation or rigging toolchain exists** in this environment: no Blender, no meshoptimizer,
   no trimesh. A naive in-browser vertex-cluster decimation would destroy the sculptures' defining
   detail.

## Defect found in the Sketchfab horse

`Object_21` (`Mesh.003_Saddle_0`, 1,264 verts) also carries the reins and bit. The far end of the rein
geometry is weighted to the `HandPos_046` bone, so it stretches ~2.8 m past the muzzle and ends in a
floating tangle. `Object_18` (`Mesh.001_Metal_0`) adds two thin bit bars that stick out sideways at the
shoulder. Both are hidden in the bench (`hide=Object_21,Object_18`); the saddle, girth and stirrups read
fine without them. A procedural bridle and rein can replace them when the mount is wired into a scene.

## Cargo / placement (owner-requested revision, 17 Nov)

The private bench demonstrates per-instance placement, rotation, independent walking rigs and
skeleton-attached cargo. All surface measurements use posed skinned vertices (`boneTransform`),
because three.js r128 raycasts the bind pose rather than the walking animal.

- **Horse.** Its load retains a two-axis saddle shell sampled from the back at 55% from tail to neck,
  flank panniers, two sampled straps and a bedroll seated on the measured crown. The crest is sampled
  across the clip and the cargo uses the lowest sampled crest to avoid floating.
- **Dromedary.** The first red shell and hard pannier were rejected by the owner for revision. The
  replacement load is measured at 44% from tail to neck, aft of the hump, lower on the barrel, and
  consists of two gathered cloth sacks with tied necks and short flank hangers. The visible shell,
  long over-back straps and separate bedroll are removed; these are visual construction choices,
  not new historical claims.
- **Instances.** The fixed caravan probe renders three independently positioned/rotated rigs with
  independent loads. This is a three-instance clone test, not a staged historical count.

Earlier renders (superseded): `evidence/mounts-camel-packed-side.png`,
`evidence/mounts-camel-packed-twenty.png`, `evidence/mounts-camel-packed-rear.png`,
`evidence/mounts-camel-caravan.png`, `evidence/mounts-horse-packed-side.png` and
`evidence/mounts-horse-packed-twenty.png`. Capture checks and the rejected intermediate defects are
recorded in `evidence/cargo-revision.md`. The current v19 [review record](evidence/bench-review.md), [walk/tack sheet](evidence/mounts-v19-review.webp) and
[portrait/distance sheet](evidence/mounts-v19-portrait-distance.webp) supersede these older images. Walk/idle
attachment and repeatable posing are private bench results, not integration approval; Take 001_3 is rejected
for the packed rest shot.

## Resolved decision

- **A — adopted.** The Sketchfab animated horse (CC BY 4.0, 66 bones, 8 clips, 3,902 tris) is the
  horse, and the Sketchfab **Dromedary** (`3e1ddd35d0f045ab84177f6f68678ef3`, planeta-elefante,
  CC BY 4.0, one humped, 39 bones, 5 clips) is the camel. Both are rigged and both licences permit
  commercial use with attribution; supplied licence notices and author/source URLs are retained beside
  the private assets as `license.txt`. Public-scene attribution remains an integration requirement.
- **B / C — rejected.** The Printables horses (CC BY-NC-SA 4.0, static, 766k/1.99M tris) and the
  Micah camel STL (CC BY-NC 4.0, static) cannot ship in a public build and cannot move.

## Dromedary — received and inspected (17 Nov)

| File | SHA-256 | Verts | Rig | Licence |
|---|---|---|---|---|
| `scene.gltf` | `35ee71f0448d845e21ea714218480aeba1cfd42d17c566aa780b5b94e8d39b0e` | — | — | **CC BY 4.0** — planeta-elefante |
| `scene.bin` | `9346b4bbd53b39853db164c24e9f4bcd266e3989ac5749b4d4b48ca5ac12ab33` | 2,012 | 39 bones, 5 clips | as above |
| `textures/camel1_baseColor.png` | `1f3f99f514fe83bd27058cb77acb28c7b2738bfea7fd76d6630c615d6bb2ec55` | — | — | as above |

Clip mapping used in the bench: `Take 001` idle, `Take 001_1` walk, `Take 001_2` graze,
`Take 001_3` kneel, `Take 001_4` run. Measured one hump, apex 2.44 m, head 2.78 m, body 2.45 m.
Bones are `Bip01`-prefixed, so bone matching is prefix-agnostic.

Horse asset hashes for completeness: `scene.gltf`
`5be2338f89bac0fc29a3c234868a1165105274637cc40ac7830aaaaabc59d9c2`, `ltf.bin`
`fb386f7e7a643efd504e3716168693c91eae0717d085efb3d46f73a9b6fb1910`.

## Selected delivery and private runtime derivatives — 20 Nov 2026

`node .taste-skill/pack-mount-assets.mjs` re-read the selected local glTF exports and packed their existing buffers/images into uncompressed GLB 2.0 containers. This is not a new download, optimisation, re-rig or re-export. A script assertion proves source/derivative vertex, triangle, primitive, mesh, node, joint, skin, material and texture inventories match. The complete machine-readable inventory is [asset-inventory.json](evidence/assets/asset-inventory.json); the derived files and copied notices remain private under `.taste-skill/assets/runtime/`.

| Required field | Horse delivery | Dromedary delivery |
|---|---|---|
| author / title / source | `antemeossa`, **Low-Poly Horse**, [Sketchfab `d1ca14c1befe47c8a4686d2f64c82f45`](https://sketchfab.com/3d-models/low-poly-horse-d1ca14c1befe47c8a4686d2f64c82f45) | `planeta-elefante`, **Dromedary**, [Sketchfab `3e1ddd35d0f045ab84177f6f68678ef3`](https://sketchfab.com/3d-models/dromedary-3e1ddd35d0f045ab84177f6f68678ef3) |
| selected source path and bytes/SHA-256 | `.taste-skill/assets/animated-horse/scene.gltf` — 367,740 B — `5be2338f89bac0fc29a3c234868a1165105274637cc40ac7830aaaaabc59d9c2`; `ltf.bin` — 680,180 B — `fb386f7e7a643efd504e3716168693c91eae0717d085efb3d46f73a9b6fb1910` | `.taste-skill/assets/dromedary/scene.gltf` — 310,154 B — `35ee71f0448d845e21ea714218480aeba1cfd42d17c566aa780b5b94e8d39b0e`; `scene.bin` — 428,652 B — `9346b4bbd53b39853db164c24e9f4bcd266e3989ac5749b4d4b48ca5ac12ab33`; `textures/camel1_baseColor.png` — 121,461 B — `1f3f99f514fe83bd27058cb77acb28c7b2738bfea7fd76d6630c615d6bb2ec55` |
| acquisition price / original-work or third-party licence | **0 / owner-supplied, no purchase or commission.** Third-party, not falsely labelled project-original: publisher-declared and supplied-notice **CC BY 4.0**. Attribution: source, title and `antemeossa`. | **0 / owner-supplied, no purchase or commission.** Third-party **CC BY 4.0**. Attribution: source, title and `planeta-elefante`. |
| web, derivative and standalone redistribution | CC BY 4.0 permits sharing/adaptation, including commercial use, with attribution and change indication; no NC or share-alike restriction. Source/derivative GLBs may therefore be considered for standalone web/repository distribution **only after validation and public-attribution integration**. Upstream authorship beyond the supplied publisher notice is not independently reconstructed. | Same CC BY 4.0 terms, attribution and remaining upstream-receipt limit. The coat image is included in the supplied asset under that notice; it is not represented as independently sourced project work. |
| selected runtime derivative and bytes/SHA-256 | `.taste-skill/assets/runtime/horse.glb` — **884,424 B** — `bb335c5e0a0c56808fd56934c3e73e71414bfda2d48dc29cff1a9182e0db2473`; copied licence `horse-license.txt`, 684 B, `4420401fbec847b6accb1bb8f70e15f60bd88c483e5ffd45cbc7e95732a1c8d2` | `.taste-skill/assets/runtime/camel.glb` — **720,956 B** — `3aab2b44c86a228b2d8ad7fe75170735e133fd828cb3e6615b2e0a9949d4282b`; copied licence `camel-license.txt`, 688 B, `3de244ec8a41e6f58884d2d1059318fa90dc2f9790bde9f93be2005ed7f52160` |
| vertices / triangles | **7,828 vertex-accessor entries / 3,902 triangles**. These are evaluated primitive counts, not the catalogue's unique-position count. | **2,012 vertex-accessor entries / 3,354 triangles**. |
| nodes / meshes / primitives / skins / joints | 87 nodes, 7 meshes, 7 triangle primitives, 1 skin, **66 joints** | 47 nodes, 1 mesh, 1 triangle primitive, 1 skin, **39 joints** |
| materials | 6: `Horse_Skin`, `Black`, `Saddle`, `DarkLeather`, `Metal`, `Mask` | 1: `camel1` |
| textures / images | **0 textures / 0 images** | **1 texture / 1 image**, `camel1_baseColor.png`, 512×512, embedded in the derivative GLB; no normal/roughness/metalness map |
| clips (source and derivative, measured accessor bounds) | 8, each 1.033333 s: `Armature|ArmatureAction` idle (23 channels), `Armature|Run` gallop (47), `Armature|Run_Left` (45), `Armature|Run_Right` (45), `Armature|Run_To_Stop` halt (80), `Armature|Walk` (44), `Armature|Walk_Left` (46), `Armature|Walk_Right` (44). All are imported source clips. | 5: `Take 001` 2.000000 s idle (41 channels), `Take 001_1` 1.200000 s walk (68), `Take 001_2` 1.040000 s graze (76), `Take 001_3` 2.400000 s rest candidate (77; **rejected for packed rest**), `Take 001_4` 0.520000 s run (80). All are imported source clips. |
| source attachment/contact node names | seat/pack fitting candidates `Spine.001_04`, `Spine.002_05`, `Spine.003_020`, `Spine.004_021`; bridle `Head_024`, `Neck_022`, `Neck.001_023`; contacts `Foot.B.L_010`, `Foot.B.R_019`, `Foot.F.L_032`, `Foot.F.R_037`. `HandPos_046` belongs to the rejected stretching source rein and is **not** an accepted rider-hand attachment. Runtime seat/hand/rein companion nodes are a separate implementation record, not claimed as source nodes. | pack fitting candidates `Bip01 Pelvis_04`, `Bip01 Spine_05`, `Bip01 Spine1_018`, `Bip01 Spine2_019`; bridle `Bip01 Head_027`, `Bip01 Neck_020`, `Bip01 Neck1_024`, `Bip01 Neck2_025`, `Bip01 Neck3_026`; rear contacts `Bip01 L Foot_09`, `Bip01 R Foot_015`; front contacts `Bip01 L Hand_00`, `Bip01 R Hand_032`. No rider exists in this source. |
| no-human-face / prohibited-content record | [Executed source review](evidence/assets/no-face-review.md): no human mesh/texture or named identity; animal facial anatomy only | Same executed review covers the mesh and the complete coat image: no human face, rider or hidden painted person |

The local procedural companion tack/cargo is original project work at zero price, separate from these imported licences. Its previously generated procedural anatomy module is not misreported as the selected imported delivery. Khronos validation is **not** asserted by this inventory; task 1.4 remains the gate for both each source export and each derived GLB.

