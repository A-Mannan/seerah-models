# Proposal

## Why

The battle cast still relies on rigid primitive bodies, incomplete elbow/knee articulation, approximate weapon grips, fixed bowstrings, and wall-clock combat effects. The imported animal work established a useful private-proof discipline, but human figures require their own body geometry, actions, attachment mathematics, and low-cost crowd path; neither an animal clip nor a face-bearing human rig can be retargeted into that role.

## What Changes

- Build **one original, anonymous, low-poly fighter** in a private `.taste-skill/` lab, with sculpted body forms, featureless head geometry by construction, and articulated hips, knees, shoulders and elbows.
- Give the fighter deterministic idle, distance-keyed walking, sword, spear, shield, and bow actions on an articulated joint/attachment hierarchy. Measure foot contact and every grip, hand/string/nock/arrow-tail relationship instead of accepting proximity in a still.
- Author properly proportioned low-poly equipment or normalise existing rights-recorded rigid sword/spear/shield assets only after measuring their cost and contact. Construct a bow whose two string segments, draw hand and arrow tail share one changing contact point, then derive release and subsequent arrow flight from absolute action state.
- Compare one articulated near figure with a baked/instanced representation using shared geometry and actions. Mass soldiers must never receive one `AnimationMixer` each, and no automatic human or animal rig retargeting is allowed.
- Produce repeatable-seek, all-speed, reduced-motion, all-angle, desktop/portrait and cost evidence, including the three weakest remaining visual results. A clean render alone does not pass.
- Keep every public scene unchanged by default. Any later field replacement requires its own visual, ledger, named-figure approval, deterministic-seek and performance gate, and retains the current implementation as fallback.

### Out of scope

No public rollout merely from opening this change; no new human identity, named Companion, rider or choreography; no Prophet depiction; no eyes, noses, mouths or face textures; no scanned or face-bearing Adventurer import; no paid asset, service, commission or automatic rig retargeting. No article, narration, captions, scholar mode, audio rewrite, new battle, tenth field or blanket shared-crowd replacement before separate acceptance. The rejected rigged-GLTF hero direction is not revived.

## Capabilities

### New Capabilities

- `articulated-figure-craft`: original faceless figure geometry, deterministic human action and ground contact, explicit equipment/hand/string/projectile attachment, auditable private proof, and a baked or instanced path suitable for later low-cost adoption.

### Modified Capabilities

None. `battle-visual-quality` remains binding: the carved faceless maquette, standalone frame approval, living instanced crowd and measured mobile budget are not weakened or redefined by this change.

## Impact

- Private implementation: `.taste-skill/figure-craft.js`, `.taste-skill/figure-lab.html`, and a local probe under `.taste-skill/`; no public HTML, engine or scene module is changed for the first proof.
- Evidence: `openspec/changes/battle-figure-craft/evidence/` for contact matrices, repeated-seek results, action stills/motion records, evaluated geometry/draw cost, no-face inspection and the remaining weaknesses.
- Read-only references: `ENGINE.cast` proportions/material vocabulary and rigid weapon builders, `ENGINE.merge`/`bakeToMesh`, crowd matrix layout, and Uhud’s existing bow/draw sequencing. Their wall-clock and approximate-contact patterns are findings to replace only in the lab, not APIs to copy uncritically.
- Assets: existing local rigid weapon records may inform an optional comparison; no download is required. Any asset used must retain its source, price, licence, hash and no-face/geometry inventory.
- Public integration is a later, conditional per-field action. Existing routes and crowd implementations remain the rollback/control path. Local commits only; never push without explicit owner approval.
