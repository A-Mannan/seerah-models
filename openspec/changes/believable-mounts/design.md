# Design — believable mounts

## Context

See `proposal.md` for motivation and `specs/mount-presence/spec.md` for the contract. This design is grounded in the present tree:

- `app/js/engine.js` builds generic `horse()` and `camel()` props from spheres, boxes and cylinders. `app/js/hijrah.js` separately builds a more detailed procedural Suraqah horse and a two-link-gait camel pair. Despite those additions, their silhouettes are still assembled from blobs/tubes, and the bespoke horse is not reusable.
- There is no active `AnimationMixer`, `GLTFLoader`, `SkeletonUtils` or `SkinnedMesh` reference under `app/js/`, although r128 loaders/utilities are vendored under `app/assets/`. The dormant hero-rig hook was removed in HEAD `c99018b`.
- The current camel gait is an in-module two-link solve driven by absolute scene time and speed. Its feet are aimed from the body root rather than independently planted on the terrain. Crucially, `heroCamel` passes `animated: ... && !MOBILE`, so phone emulation receives a static camel.
- The renderer uses ACES filmic tone mapping and sRGB output. The shared prop path is mostly Lambert/Phong; `collectMergeable` only absorbs Lambert meshes. A skinned Standard mount must therefore be explicitly dynamic and must not enter static merge.
- The baseline (`evidence/baseline.md`) has 0 captured uncaught errors at one frame per route, but no physical-phone, full-phase, audio, no-face or contact proof. Ḥunayn is 7.58 M triangles, Khandaq 6.18 M and Muʿtah 4.31 M: hero-rig multiplication is not an option.
- The available local horse is CC0 but explicitly rejected as toy-like in `app/assets/models/LICENSES.md`. No reviewed candidate supplies a credible rigged camel with a complete rights chain and the owner requires all work to remain paid-free. `asset-manifest.md` therefore treats project-original generation as the working path.

## Goals / Non-Goals

**Goals:**

- Prove a horse/rider and camel with authorship-grade silhouette, motion and contact under the real Hijrah dawn and terrain before rollout.
- Make authored motion deterministic under seek, replay, pause, all four speeds and reduced motion.
- Keep the fallback usable and preserve all nine routes while adding only what the field actually needs.
- Produce evidence that another person can audit: licences, hashes, validation, matched frames, motion strips, contact probes and a named phone run.

**Non-Goals:**

- No runtime framework migration, post-processing composer, bloom, raytracing or physics engine.
- No paid assets, commissions or services. Any optional local tools must remain inside the project and require no global mutation.
- No facial “fix” by texture painting, no scanned portrait, no general human rig rollout.
- No hero animation copied into massed formations; no visual rewrite of the mosque.
- No new historical claim, rider or choreography. No article, narration, captions, info cards or scholar’s mode.
- No attempt to solve the wider cloth/fire/architecture/formation weaknesses inside this change. They stay named in the baseline and a later scoped pass.

## Decisions

### 1. Original, paid-free asset generation

The available horse is visually rejected; the evaluated camel alternatives are static low-poly mirror listings with unverified upstream rights and no rig evidence; the RO.ME horse example carries no clear asset licence; the owner rejects all paid assets and commissions. The primary path is **project-original continuous anatomical surfaces, skin weights and clips generated locally**, with no third-party model or paid service. If those surfaces cannot pass the visual gate, the change ends without a live replacement rather than substituting another assembly of primitives.

This is chosen over commissioning or unverified downloads because it is fully auditable, reproducible and free of licence ambiguity. The anatomical model must be authored through continuous lofted surfaces and intentional joint topology, not a union of visible primitive segments. No claim of external artist authorship or observed motion capture is permitted.

### 2. The proof is two Hijrah shots, not an invented camel rider

- **Horse/rider:** the existing crest composition for Suraqah (**HIJ-018**) at phase 3, composition held around the horse and rider.
- **Camel:** the coast road pair (**HIJ-003**, **HIJ-015**, **HIJ-027**) at an authored close pass and the existing 20 m field distance; both remain unridden and laden.

A generic camel rider would prove saddle contact faster, but it would add a person the Hijrah ledger deliberately withholds. It is rejected on depiction evidence. The private movement bench may use an anonymous faceless load proxy to tune tack, but no public proof frame shows a rider on the she-camel.

Alternatives: a separate lab-only demo proves technology but not field lighting/terrain; a battlefield close-up has more crowd noise and fewer clean camera endpoints. The Hijrah is the clearest legitimate, ledger-sourced frame.

### 3. Mounts module stays opt-in and outside static merge

Add `app/js/mounts.js` loaded only by pages that use it, before the relevant scene module. It exposes:

- `MOUNTS.preload(manifest)` — fetch/parse/validate required GLBs before the runner starts, with a bounded fallback;
- `MOUNTS.make(species, options)` — clone the approved rig with `SkeletonUtils`, bind fallback/render root, attachments and clip actions;
- `MOUNTS.pose(instance, state)` — deterministic path, clip and contact update;
- `MOUNTS.ready()` / `MOUNTS.diagnostics()` — boot gating and evidence.

Each skinned/glTF root gets `userData.keep = true` and `userData.dynamicRoot = true` so the existing merge path cannot flatten it. No generic scene walks over and replaces `props.horse` / `props.camel`; existing battle scenes retain their instanced representations until separately accepted. The Hijrah scene calls mounts only for the approved pair and Suraqah once the proof passes. This isolates the new renderer path and makes rollback a scene/flag change or commit revert.

Alternative rejected: patching the shared `props.horse`/`props.camel` builders. It would alter nine scenes at once before acceptance, multiply defects and make a permission-clean rollback harder.

### 4. Locomotion is distance-keyed, then posed by exact scene time

Every moving mount carries:

- a path evaluator returning position, unit tangent and travelled distance from the scene module's existing route/plan parameterisation;
- a generator-documented clip cycle ground distance and neutral contact frame;
- separate clip pose sets for horse and camel, with idle/rest/halt clips rather than cross-species retiming.

For a moving mount:

```
clipTime = clipOffset + (travelledDistance / cycleGroundDistance) * clipDuration
mixer.setTime(mod(clipTime, clipDuration))
```

The mixer time is derived from the scene's absolute path state, never accumulated from render-frame deltas. Physics-like secondary bob/roll comes from the clip or a closed-form function of path/clip phase, not an integrating spring. Scrub to any `BATTLE.seek` value therefore reconstructs exactly the same body, foot and tack state as playback at 0.5×, 1×, 1.5× or 2×. Turns ease with the existing heading smoothing; clip phase may not lag it.

Stationary roles use an authored idle/sink/kneel pose. Reduced motion uses the composed still at the shot's reference phase and suppresses autonomous gait/shiver while leaving orbit available. This preserves the existing reduced-motion contract instead of running a hidden mixer.

Alternative rejected: scaling wall-clock clip time by speed. It looks acceptable at 1× but drifts at other rates and on seeks.

### 5. Contact is a measured solve after the clip, not a root-height tweak

For each foot with a known contact bone and stance phase:

1. Compute the stance target from the path position at the start of the current step, plus its lateral offset, and sample the actual `heightAt(target.x, target.z)`.
2. Run the authored clip through the mixer.
3. Solve the leg chain to that target after the clip, preserving the authored knee/hock direction and finite joint limits.
4. Sample terrain under all planted hooves/pads; adjust body pitch/height only as far as needed to keep both fore and hind stance contacts credible, then re-solve.
5. For airborne phases, do not force contact. Record clearance over time rather than hiding it in the root.

The camel uses separate front/hind leg structures and separate clips/timings from the horse. No stride constant is asserted beyond the generator's measured cycle metadata; the old `1.78` camel stride remains only in the fallback. Probe tolerances will be anchored to actual ground/contact geometry from the original asset and recorded before judging, not tuned after seeing a pass.

If a clip plus contact correction shows visible knee pops or non-anatomical reversal, the candidate fails. Procedural corrections cannot be used as an excuse for a poor clip.

### 6. Rider, packs and reins attach to explicit nodes

The generated rig requires named saddle/seat/pack/bridle/rein attachment nodes. The existing faceless Suraqah rider hierarchy is attached at the seat with hips, thighs and hands integrated into one contact pose. His seated pose follows saddle translation/rotation; his head remains covered; no face geometry or face texture is introduced. Packs attach symmetrically to the barrel/pack nodes and cannot intersect legs through their authored swing envelope. Rein endpoints follow bit and hand nodes and are rebuilt as a taut two-point/spline visual, never stretched from fixed coordinates.

The rider is not “kept seated” by parenting alone: acceptance measures the hand/seat/pack offsets through sampled clips and seeks. If the current rider silhouette cannot sit believably with the generated horse, adjust the saddle pose or create a cover-wrapped faceless rider from the same continuous approach; the horse proof is not accepted until it reads seated. No new historical rider is staged.

### 7. Materials: a miniature matter study, not another global grade

The pilot converts only approved mount/rider/tack materials to `MeshStandardMaterial` and compares it under the existing single dawn key. The material study covers hide/coat, hoof/horn, hair, woven cloth, leather and low-response metal. At minimum:

- colour values remain consistent with the scene's palette and ACES output;
- roughness separates matte hide from tack and worn metal without painting a “wet plastic” highlight;
- normal/roughness maps are used only with recorded rights and verified UVs;
- full metalness is not used where the scene provides no environment response; a tiny generated environment probe may be evaluated for the mount only if it clearly improves the frame without changing other scene materials;
- no added bloom, grain, vignette, depth-of-field or another grade is considered evidence of quality.

The current rough body colour/forms must be authored in geometry and skin deformation first. Post effects cannot enter the acceptance argument.

### 8. Load, fallback and ready state are explicit

The page continues to instantiate its approved current representation immediately. `MOUNTS.preload` starts required assets in parallel. The scene starts its runner through the existing `battle:ready` event only after the essential set resolves or a bounded timeout expires:

- success: currently authored representation remains in place until the initial set is ready; the approved GLB replaces it **before the first presented 3D frame**, never mid-shot;
- failure/timeout: start with the existing representation for that run, record a `console.warn` plus diagnostics, and do not attempt a late visible swap; no uncaught error, no empty hero, no false “loaded” claim;
- a later replay may retry only after a fresh boot/load success, not by popping into an active shot.

Boot instrumentation records navigation, asset fetch/parse, first render, `battle:ready`, shader compile and visible fallback. Baseline load-event timing is not relabelled as ready time. A public model must not gain a public build/version string; debug diagnostics remain behind the existing `?debug=1` gate.

### 9. LOD and budgets are measured, not assumed

Pilot initial budgets relative to the same field/frame and browser:

- hero animal evaluated triangles: at most 35,000 each generated locally; pilot adds no more than 70,000 triangles for the pair;
- rendered material groups per hero mount: at most 3, target 2;
- initial transfer increases by no more than 3 MiB for the pilot asset set (compressed web payload measured, not source-file size);
- draw calls increase by no more than 6 at the pilot shot and must remain under the documented scene budget;
- on a named physical mid-tier phone, a sustained interactive pilot path targets **30 fps**, with frame-time and interaction-latency readings reported rather than hidden;
- no regression in time-to-`battle:ready` beyond the agreed pilot budget; asset load is measured separately from navigation load.

The geometry-authoring ceiling and pilot budgets are targets, not benchmark claims. If the candidate misses them, first reduce mesh/material texture cost and clip update count; then evaluate a lower LOD or baked joint animation for distant horses. Do not add a decoder/compression dependency, KTX2, or a custom GPU skinning shader without measured need and approval. Dense battles never receive one `SkinnedMesh` per soldier.

### 10. Field rollout order follows narrative visibility, not an asset sweep

After the Hijrah owner gate, re-review a field only where an accepted animal explains a staged moment:

1. **Makkah** — the unridden she-camel emblem (**MAK-012**, **MAK-019**), preserving no rider/Prophet depiction.
2. **Badr** — the lightly equipped Muslim force and two horses (**BADR-011**), plus existing approved vignette constraints; no hero multiplication.
3. **Uhud** — Quraysh cavalry and Talḥah’s camel (**UHUD-002**, **UHUD-013**, **UHUD-016**, **UHUD-020**, **UHUD-023**), with far cavalry on a measured silhouette LOD.
4. **Khandaq** — the horsemen at the marshy ground (**KHANDAQ-011**, **KHANDAQ-038**), only if the crossing vignette needs them.
5. **Khaybar** — mounted roles only where currently staged and covered by **KHY-002**; do not fabricate 200 visible riders.
6. **Muʿtah** — preserve the recorded mounted standard-bearer beat (**MUT-014**) only if the scene already stages it; do not add a horse just because an asset exists.
7. **Ḥunayn** — requires a separately reviewed mule for **HUN-013**, not a stretched/retextured horse. The held white mule remains faceless and the Prophet ﷺ remains undepicted.
8. **Masjid an-Nabawī** — no mount change; regression control.

Each field must pass its own owner proof. Order can change for asset readiness, but skipping a field is allowed if it does not improve. The accepted mount art cannot introduce a counted formation or historical action not in that ledger.

### 11. Evidence and sound

Every trial produces:

- matched before/after plates at 1440×900 and 390×844, with UI and one clean anatomy plate per viewport;
- a short motion record (ffmpeg exists locally; no package install) and a frame-contact strip, not a stills-only claim about gait;
- a machine-readable `mountInfo()` report from seeks at each supported speed and phase, plus terrain/contact/saddle offsets;
- rights, validator output, source and derivative hashes;
- the three weakest readings after each pass and the fix/label/reject decision.

Sound remains the current real-recording pipeline; no synthesized hoof/animal audio. After the visual proof, audit the existing CC0 hoof recordings and scene mix. If the horse/camel footsteps cannot be sourced and licensed truthfully, the phase has no new literal footstep bed; do not fake it. Any distance/reverb work belongs to a separate scoped audio change once the visuals settle, unless a simple verified recording replacement is needed to keep the existing real-audio contract truthful.

## Risks / Trade-offs

- **No suitable free external asset approved** → generate the mounts locally; if their frames fail, ship no live change. Never relabel a primitive assembly as fixed or pay to bypass the gate.
- **Generated anatomy remains too stylised** → fail the 20 m/close-up gate; no rollout, even if runtime works.
- **GLB imports but authoring/rig is poor** → judge first on neutral light and turning/rear views. Do not repair anatomy with bloom/materials.
- **Phone is unavailable** → physical-device gate remains unverified; viewport emulation cannot substitute. No accepted release claim.
- **Mass cavalry cost** → keep camp/background instanced procedural or a prepared LOD; do not attach hero rigs in loops. Measure draw calls after each addition.
- **Static merge consumes glTF parts** → mark all skinned/dynamic roots `keep`, verify material type, and assert mesh counts before/after scene merge.
- **Clip time and seek diverge** → path-distance clock + mixer `setTime`, numerical seek comparison at all speeds. Never use accumulated mixer time for world placement.
- **Foot IK introduces pops** → limit correction and reject bad clips. Record contact rather than tuning invisible pass thresholds.
- **Async swap visibly pops** → swap only before the first presented frame; otherwise use fallback for that run.
- **Rider disconnect** → explicit seat/bit/pack nodes and sampled offset probes. Preserve the no-face rule through geometry and texture review.
- **Scope drift into nine-field redesign** → named non-mount weaknesses remain in the report; each field has its own accepted frame, and no shared generic replacement is made.

## Migration Plan

1. Record the paid-free authoring budget and the physical-device availability; acquire no third-party model and make no purchase.
2. Preserve baseline evidence; add the private/non-routed mount harness and rights/validator gate.
3. Build and review the horse/rider proof, then the camel proof. Keep each species independently rejectable.
4. Run the physical-phone pilot and complete the robustness/contact matrix. Fix the three weakest readings and re-look.
5. Only after owner approval, wire the accepted asset(s) into Hijrah behind the existing fallback, run all eight phases and all nine routes, then produce matched before/after and update `PROGRESS.md` as one build entry.
6. Roll accepted mounts field-by-field with per-field evidence. Do not force all fields or add audio dependencies to call this complete.
7. Local commit only. Never push. Rollback is the mount files plus scene-inclusion diff; existing procedural/instanced fallback remains available during the rollout window.

## Open Questions

- **Physical device make/model:** must be named and available before the device acceptance gate. This does not block source work or the desktop proof, but no live replacement may be called accepted without it.
- **Mule anatomy:** generated separately only once the horse language works; if it is not anatomically distinct, that field keeps its existing held mule and reports the limitation. Any future external commission is explicitly out of scope under the paid-free rule.
---

## Resolved decisions — 17 Nov

These supersede the earlier "acquire or commission a source set" framing. No purchase, commission or AI-generated paid asset is involved.

1. **Horse: Sketchfab "Low-Poly Horse" by `antemeossa`** (`d1ca14c1…`), CC BY 4.0, 3,902 faces, 66-bone rig, 8 clips. Chosen over the two Printables sculpts because those are unrigged STLs and CC BY-NC-SA. Recorded in `asset-manifest.md` with hash and licence text.
2. **Camel: Sketchfab "Dromedary" by `planeta-elefante`** (`3e1ddd35…`), CC BY 4.0, 3,354 triangles, 2,012 vertices, 39 bones, 5 clips, one humped — downloaded, hashed, rendered and reviewed. Clip mapping is `Take 001` idle, `Take 001_1` walk, `Take 001_2` graze, `Take 001_3` kneel/sit and `Take 001_4` run. The Micah one-humped STL is rejected: CC BY-NC and static.
3. **Tack: procedural.** Source meshes `Object_21` and `Object_18` remain hidden. The replacement measures the muzzle and poll from the posed horse. The bridle follows the head bone; dynamic reins run from the bit to the measured saddle's front tie-off on the riderless bench. Hand contact is still required for the rider proof.
4. **Cargo: procedural and species-specific.** The horse retains the sampled saddle shell, flank panniers, straps and bedroll. The current camel bench uses rounded-rectangular cloth lofts, a low aft pad sampled against posed skin triangles, and flat crown lashings. The pack keeps one exact spine-bone home transform through body translation; local fitting vertices are resampled in **cargo-local** space, never mixed with world-up or an abandoned fixed loading station. Take 001_3 rolls onto the camel's side with one bag beneath it and is **rejected for the packed Hijrah rest shot**. See `evidence/bench-review.md` for the current v19 review and unresolved ground/rider gates. No live-route approval is claimed.
5. **Colour space:** glTF materials are linearised by `GLTFLoader`; every procedural material must call `color.convertSRGBToLinear()` or dark leather renders as pale cream. This was a real defect, not a tuning preference.
6. **Cloning:** never store a `THREE.AnimationMixer` on `Object3D.userData`. `Object3D.copy` JSON-clones `userData`, so the circular reference throws on every `SkeletonUtils.clone` and only the first mount appears.
7. **Measurement:** three.js r128 raycasts the bind pose, not the skinned pose. All saddle and flank measurements therefore use `SkinnedMesh.boneTransform` vertex sampling. Bone matching is case-insensitive and prefix-agnostic because the camel uses `Bip01_…` names.
8. **Surface language and review status:** both mounts use flat shading in the bench. Clean captures and repeatable seeks do not establish production visual or motion acceptance. Written owner approval is still required before live-route work.
