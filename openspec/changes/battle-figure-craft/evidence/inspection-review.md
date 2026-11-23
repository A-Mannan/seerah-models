# Final inspection (task 5.4)

## Method and coverage

`node .taste-skill/probe-inspection.mjs`. The lab served over loopback only, all assertions made against the live rig, not a text excerpt.

Coverage is **244 pose/angle checks**:

- kits `none` and `mailed`;
- viewports **1440×900** and **390×844**;
- actions idle, walk, sword, spear, bow;
- cameras front, side, rear, head, head-rear, head-side, close, action, melee, bow, bow-quarter and distance;
- four instanced formation actions, separately.

Full machine record: [inspection-v1-probe.json](inspection-v1-probe.json).

## Executed results

| Inspection | Method | Result |
|---|---|---|
| face geometry / facial names | every mesh name plus every source name, both kits, every camera | PASS — none of the word-boundary face terms (`face`, `eye`, `nose`, `mouth`, `lip`, `beard`, `moustache`, `hair`, `ear`, etc.) occurs |
| no Prophet or named Companion | same enumeration for identity terms; root name | PASS — root remains `Anonymous study`, no identity term in any of the 33 mesh/source names |
| blank head by construction | `sources` present | PASS — `Blank head` in every checked case |
| no texture / material map | material types and all map slots, including normal, bump, roughness, alpha and environment | PASS — no texture in any slot |
| no skinned / transparent geometry | `isSkinnedMesh`, `transparent`, `opacity` | PASS — no skinned mesh, no transparent material, all opacity `1` |
| material types | material enumeration | **MeshStandardMaterial** for the rig/equipment; **MeshBasicMaterial** for the two mutable bow-string spans only |
| public build/version string | actual lab body text | PASS — empty, no text label shown |
| dynamic-root marking | `userData.dynamicRoot` and `userData.keep` | PASS — both true, so the existing static merge may not silently consume the rig |
| route isolation | executable-line scan of all `app/` HTML/JS/MJS/CSS | PASS — zero runtime reference to `.taste-skill`, `figure-lab`, `figure-craft`, `FIGURE.make`, `FIGURE.makeFormation` or the lab probe files |
| public lab path | explicit reads | PASS — neither `app/js/figure-craft.js` nor `app/figure-lab.html` exists |
| syntax | `node --check` | PASS for `figure-craft.js`, `probe-figure-craft.mjs`, `probe-formation.mjs`, `probe-robustness.mjs` and `probe-inspection.mjs` |
| console errors | all pages and formation runs | PASS — none recorded |

A naming scan initially reported `app/js/masjid.js`. It is a pre-existing comment mentioning `.taste-skill/probe-masjid.mjs`, not an import, script source or fetch. The probe therefore skips executable-code comments rather than treating prose as a public import. No `app/` edit was made.

## Rights and attribution

The current rig and its weapons are original procedural geometry from this change; no mesh, texture, paid asset, downloaded human, named identity, motion-capture clip or automatic retargeting has entered them.

The optional local Quaternius `Sword.glb`, `Spear.glb` and `Shield_Round.glb` and the face-bearing `Adventurer.fbx` remain **not adopted**. Their recorded hashes, licence limits and lack of independently reconstructed acquisition receipts stay unchanged in [baseline-and-rights](baseline-and-rights.md). No new dependency was introduced; the lab only reads the existing MIT `app/assets/three.min.js`. No audio was changed.

## Limit

This inspection is a construction/material/rights/route check. It does not measure physical-phone performance and does not replace the visual acceptance gates for the walking figure, weapons, mailed helmet or field adoption.
