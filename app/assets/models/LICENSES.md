# Asset licences

The Quaternius character and weapon assets are **CC0 1.0 (public domain)**. The imported
mounts and trees carry the attribution licences recorded below, and the goat/sheep source
status is recorded before those forms are distributed publicly.

## Chosen — Quaternius (CC0)

**Ultimate Modular Men / Animated Men** — hero figures.
- Source: https://quaternius.com/packs/ultimatemodularcharacters.html
- Mirror used for the download: https://poly.pizza/bundle/Animated-Men-Pack-DAC9SDgMQT
- Licence: CC0 1.0 — https://creativecommons.org/publicdomain/zero/1.0/
- Author: Quaternius.
- Local file: `app/assets/models/quaternius/Adventurer.fbx` (rigged, 24 clips). The unused static
  alternates and the rejected packs were removed after review to keep the repo lean.
- Clips used: `CharacterArmature|Idle_Sword`, `|Walk`, `|Sword_Slash`, `|HitRecieve`,
  `|HitRecieve_2`, `|Death`. Full set also has run, punch, kick, roll, wave, interact, gun idles.

**Medieval Weapons Pack** — sword, spear, round shield.
- Source: same pack page / Quaternius showcase mirror.
- Licence: CC0 1.0.
- Local files: `Sword.glb`, `Spear.glb`, `Shield_Round.glb`.

**Ultimate Animated Animals** — horse.
- Licence: CC0 1.0.
- Local file: `Horse.glb` (13 clips: idle, walk, run, eat, death …). Not used in the hero frame —
  it reads as a toy at the maquette scale; held for the field/camp layer.

## Selected for the craft upgrade (attribution required)

**Low-Poly Horse** — Surāqah and the search cavalry.
- Author: `antemeossa`; source: [Sketchfab `d1ca14c1befe47c8a4686d2f64c82f45`](https://sketchfab.com/3d-models/low-poly-horse-d1ca14c1befe47c8a4686d2f64c82f45).
- Licence: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
- Local runtime file: `app/assets/models/horse.glb`.
- Credit: *Low-Poly Horse* by antemeossa, licensed CC BY 4.0; scaled and clipped for this project.

**Dromedary** — the road and station camels.
- Author: `planeta-elefante`; source: [Sketchfab `3e1ddd35d0f045ab84177f6f68678ef3`](https://sketchfab.com/3d-models/dromedary-3e1ddd35d0f045ab84177f6f68678ef3).
- Licence: CC BY 4.0 — https://creativecommons.org/licenses/by/4.0/
- Local runtime file: `app/assets/models/camel.glb`.
- Credit: *Dromedary* by planeta-elefante, licensed CC BY 4.0; normalised, flat-shaded and clipped for this project.

**Date Palm** — the palm stands and groves.
- Author: `evolveduk`; source: [Sketchfab `11acf710e6c149daa8d6fb8cdc5d087f`](https://sketchfab.com/3d-models/date-palm-11acf710e6c149daa8d6fb8cdc5d087f).
- Licence: Creative Commons Attribution 4.0; credit evolveduk.
- Local runtime file: `app/assets/models/date-palm-2049.glb` (2,049-triangle cut).
- Credit: *Date Palm* by evolveduk, licensed CC BY 4.0; reduced and normalised for this project.

**Acacia** — the acacia stands and groves.
- Creator: Poly by Google; source: [poly.pizza `0j86RMO4kQC`](https://poly.pizza/m/0j86RMO4kQC).
- Licence: Creative Commons Attribution; credit Poly by Google.
- Local runtime file: `app/assets/models/acacia-optimized.glb`.
- Credit: *Acacia* by Poly by Google, licensed Creative Commons Attribution; texture atlas compressed for this project.

**Low Poly Goat / Low Poly Sheep** — the farm livestock at the tent and stations.
- Sources: [Printables 1804830](https://www.printables.com/model/1804830-low-poly-goat) and [Printables 1804831](https://www.printables.com/model/1804831-low-poly-sheep).
- Rights: the owner downloaded the STLs and approved personal/non-commercial project use. The listings returned HTTP 403 during the scene-craft pass, so the licence must be re-checked before any public distribution.
- Local runtime file: `app/js/livestock-geometry.js` (generated from the reduced STLs; fixed coat and seated contact).
- No public release or push until this livestock licence is re-confirmed.

## Rejected — kept as comparison only

**Gobkit Free Character Pack Vol.3** (`Footman`, `Scout`, `Archer`, `HeavyWarrior`,
`KnightCaptain`, `PeasantMilitia`) — CC0 1.0, https://gobkit.com/freebies/human003/.
Rejected: chibi / Clash-of-Clans proportions with exposed faces. Files removed from the repo.

**KayKit Adventurers** (`Knight`, `Rogue`, `Rogue_Hooded`, `Mage`, `Barbarian`) — CC0,
https://github.com/KayKit-Game-Assets/KayKit-Character-Pack-Adventures-1.0.
Rejected: Fortnite-style big heads and exposed faces. Files removed after review.

## Code

- `three.min.js` r128 — MIT.
- `GLTFLoader.js`, `SkeletonUtils.js`, `FBXLoader.js` — Three.js examples, MIT.
- `fflate.js` — MIT (required by `FBXLoader` for binary FBX).

## Rules that outrank the assets

- The Prophet ﷺ is never depicted, in any form.
- No facial features on any figure. Quaternius heads are recoloured to cloth and covered by a
  procedural headwrap (cloth skull + wound turban) or a helm; the `Head` mesh colour is cloth so a
  gap can never reveal a face.
- These are carved-maquette stand-ins, not portraits of named Companions.
