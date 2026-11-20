# Proposal

## Why

The Atlas currently asks shading to compensate for anatomy: shared horses and camels are procedural primitives, active scripts contain no `AnimationMixer` or skinned loader, and the only licensed horse in the tree is already documented as toy-like. The road and mount close-ups therefore cannot support the intended feeling of inhabited memory; another global grade would repeat the rejected pass without fixing silhouette, gait, weight or contact.

## What Changes

- Establish a **two-part Hijrah proof** before any rollout: Suraqah’s approved faceless horse/rider at the crest (**HIJ-018**) and the two explicitly unridden, laden she-camels on the road (**HIJ-003**, **HIJ-015**, **HIJ-027**). This departs from the suggested generic camel rider because that rider would add an unauthorised human presence to a journey whose ledger deliberately uses unridden camels.
- Use the owner-selected, licence-reviewed **Sketchfab CC BY 4.0 horse and one-humped dromedary** as the private anatomical/clipping basis, with project-authored procedural tack and cargo in separate companion geometry. Preserve source notices and hashes, block Khronos-unvalidated assets from public integration, and acquire no paid or rights-gated alternative. A later mule requires its own anatomy, rights and motion review; no automatic cross-species retargeting is allowed.
- Add an opt-in skinned-mount runtime using the already vendored r128 `GLTFLoader` and `SkeletonUtils`. Drive mixers from the deterministic scene clock; distinguish camel and horse locomotion; solve stance, hoof/foot contact, saddle attachment, rider balance and rein/tack attachment. Preserve instancing or a cheaper impostor/LOD path for mass cavalry.
- Make mount materials physically coherent under the existing dawn rig through scoped Standard/PBR material conversion and texture rights review. Do not add another global post-processing treatment and do not replace every field material indiscriminately.
- Review each candidate at close range and at a commanded 20 m equivalent, in motion and at rest, at 1440×900 and 390×844. Replace a live mount only after the owner accepts its before/after evidence; otherwise retain the current field and deliver the acquisition/runtime findings without claiming visual success.
- Roll accepted assets out field-by-field against the existing ledger and per-scene counts, never by multiplying hero rigs across crowds. Every field pass records its three weakest remaining visual issues, addresses them or labels them honestly, and looks again.
- Re-run all nine routes after shared-engine changes, including labels, Urdu/RTL and honorifics, controls, real-recording audio, reduced motion, clean boot and camera keep-outs. Produce before/after evidence, measured metrics and a closing report before any release build.
- Measure acceptance on a named physical mid-tier phone. Headless desktop timing and 390×844 emulation are diagnostic only and shall not be presented as phone proof.

### Out of scope

No article, narration, info cards, references UI, scholar’s mode, new battle or tenth field. No depiction of the Prophet ﷺ; no facial features on any figure; no new named-Companion figure beyond existing approval. No portrait scanning, gore, invented architecture, historical regrading, harmonisation or new choreography claim. No synthesized audio and no blanket replacement of the approved faceless human maquette. No dependency/tool installation, asset purchase, commission or public push without the approval required by the project. Fields that do not improve remain unchanged.

## Capabilities

### New Capabilities

- `mount-presence`: provenance-clean animal assets; distinctive anatomical silhouettes and deterministic quadruped locomotion; terrain, tack and rider contact; selective acceptance and rollout; measurable mobile cost without sacrificing field interaction or depiction rules.

### Modified Capabilities

None. The existing `battle-visual-quality` contract remains binding, including faceless figures, standalone frame approval and instanced crowds; this change adds the mount-specific contract rather than weakening those requirements.

## Impact

- Runtime: `app/js/engine.js`, the opt-in mount/animation loader and any scene modules whose mounts are accepted, beginning with `app/js/hijrah.js`; diagnostics under `.taste-skill/`.
- Assets and records: selected CC BY source rigs and notices, private procedural companion tack/cargo, any accepted optimised derivatives, `asset-manifest.md`, `app/assets/models/LICENSES.md`, procedural provenance and validation reports.
- Evidence: `openspec/changes/believable-mounts/evidence/` for baseline and accepted-pass captures, metrics, validation and review reports.
- Documentation: `PROGRESS.md` only for work actually shipped; closing evidence must distinguish measured facts, unverified claims and rejected candidates.
- Dependencies: no runtime framework change and no package installation assumed. Existing r128 loader utilities are sufficient for uncompressed/skinning GLB proofs; optional optimisation tools require separate approval and an r128 compatibility check.
- Shared-risk surfaces: camera framing and portrait endpoints, scene clock/seek/pause/reduced-motion behaviour, static merge exclusions for skinned meshes, renderer statistics, audio/label regressions and load failure fallback.
