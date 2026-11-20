# Design — battle figure craft

## Context

See `proposal.md` and `specs/articulated-figure-craft/spec.md` for the contract. `ENGINE.cast.makeFighter` supplies human-scale proportions and palette, but its ordinary legs and one-piece arms are rigid. The crowd already uses shared instanced batches and movement-derived gait, while other combat effects read `performance.now`. Uhud supplies useful bow proportions and action stages, but its string stays straight, the arrow launch is not read from the selected archer's moving bow, and pooled effects retain accumulated state. Those are defects to avoid, not behaviors to reproduce.

`ENGINE.merge.mergeParts`, `bakeToMesh`, and the existing instance-matrix conventions provide a low-cost path. The local Quaternius sword/spear/shield files are optional comparators only: their CC0 publisher declarations, measured costs and unresolved receipt/validator limits are already recorded. No face-bearing FBX or rejected hero rig is needed. This change introduces a private implementation and evidence, not a public replacement API.

## Goals / Non-Goals

**Goals:**

- One readable original low-poly fighter, whose featureless anatomy, joints, actions and equipment are authored together.
- Exact reconstruction from action state on shuffled seeks, replay, pause, all four rates, and reduced motion; measured contacts instead of camera-only credibility.
- One shared action definition serving a detailed near figure and an instanced/baked formation representation that cannot accidentally multiply runtime mixers.
- A laboratory that exposes every mesh, matrix, contact, source and cost used to make an acceptance claim.

**Non-Goals:**

- No general-purpose rig importer, inverse-retargeting system, physics engine, combat simulator, cloth simulation or automatic weapon collision system.
- No imported human animation, procedural face generated and then covered, or hidden facial layer awaiting removal.
- No nine-field conversion, historical action/count authoring, physical-phone claim, global post treatment, or framework/dependency change.

## Decisions

### 1. Private lab first; public engine untouched

Use `.taste-skill/figure-craft.js` for construction/posing and `.taste-skill/figure-lab.html` for neutral-light, dawn-light and ground-plane rendering. A loopback probe captures fixed cameras and writes evidence only under the change folder. The lab is git-ignored and never linked from a public page. Public `ENGINE.cast`, crowds and scene modules remain controls.

Alternatives rejected: changing the shared fighter builder before form acceptance would affect multiple stories at once; using `app/proto/hero.js` would revive a rejected face/rig direction and is not private. No third-party service, package installation or asset download is required.

### 2. Explicit human hierarchy, not an imported skeleton

Construct a small `THREE.Group` hierarchy:

```
root → hips → torso/chest → neck/head
       ├─ thigh.L/R → shin.L/R → foot.L/R
       └─ shoulder.L/R → upperArm.L/R → forearm.L/R → hand/grip.L/R
```

Expose grip, shield mount, bow grip, upper/lower nock, string draw point, arrow tail and foot sole anchors. Near meshes follow these nodes directly; `userData.keep`/`dynamicRoot` protects every animated root if a field test later shares the engine's merge traversal.

Use authored pose interpolation and two-bone human leg solves directly on node TRS, not `AnimationMixer` or retargeted clips. Alternatives rejected: a general skinning/GLTF importer is unnecessary for one original figure, and direct joint hierarchy is easier to inspect and bake than a general animation stack. A mixer would not itself guarantee deterministic human contact.

### 3. Sculpted low-poly surfaces, featureless by construction

Use small custom lofts/rings for the tapered torso, long qamīṣ skirt, sleeves and shaped feet, with deliberate shoulder transitions, a visible cloth waist sash, single faceted closed-fist forms and a continuous wound turban over a low rounded crown, plus a shallow winding fold and layered nape cloth. The lower kameez is a **static, nearly constant-width garment**, with matching-colour shalwar and an explicitly plumb rear edge: every lower ring shares the same width, depth and zero depth offset, without lower-garment pleats. This is an owner-directed visual simplification, not an all-angle collision-prevention claim. All leg surfaces remain rendered, with mirrored dimensions through the knees and uniform lower-leg/ankle joins. There is no cloth simulation, corrective collision bulge, skin stretching or detached cloth panel. A blank, smoothly faceted head surface contains no eye/nose/mouth vertices, cutouts, UV-painted marks, or separate face object. Cloth wraps and silhouette supply identity only for this anonymous lab person; no historical or named identity is inferred.

Materials share the existing matte carved palette, with very restrained variation between cloth, leather, wood and metal. No texture is required. All procedural colours are explicitly converted to the renderer's working colour space. Box/cylinder primitives may seed an authored surface only after reshaping; unmodified boxes, balls and cone limbs may not dominate the accepted frame.

### 4. Absolute state and transport are the only clock

`FIGURE.pose(fighter, state)` accepts `{action, time, distance, reducedMotion, heightAt}` plus fixed construction options. It writes all node transforms, attachment geometry and visible projectile state without reading wall time or previous pose state. The browser RAF transport may advance an absolute clock; `LAB.seek(t)` pauses and recomputes from zero inputs. `LAB.state()` returns a rounded, stable snapshot/hash of joint matrices, contacts and projectile state.

Walking phase is derived from travelled distance, not mixer playback alone:

```
walkPhase = distance / authoredCycleDistance + phaseOffset
```

Combat uses normalized absolute action segments: prepare, drive, contact, recover. Direction/hit effects come from the same action phase. Reduced motion evaluates the authored composed frame and never autonomous gait, secondary sway or projectile travel. Random variation, where needed for a formation probe, is a pure hash of instance ID/action cycle, never a changing random draw.

The comparison uses a pre-declared matrix/replay tolerance of `1e-5` in the stored numeric values and poses, with any larger interpolation residue reported separately. No previous-pose LOD alternation, accumulating arrow pool or `performance.now()` participates in the lab.

### 5. Foot contact is solved from measured soles and stance targets

Author neutral leg lengths and foot-sole offsets before evaluating beauty frames. During a stance interval each foot has an absolute stance target derived from the path. Sample `heightAt(target.x,target.z)`, then solve hip/knee/ankle from the foot target with a constrained two-link solve and forward knee pole. Reposition/pitch the pelvis only within authored limits to sustain fore/hind support; airborne intervals retain clearance and do not receive fake contact.

On the bench, stop reviewing at frames whose **heel and toe error versus ground exceeds 0.015 m in an authored stance interval**, or whose planted target drifts by more than 0.010 m after accounting for path distance. Begin at the existing flat plane first, then test the same implementation on an authored nonhistorical slope with no new choreography. Unsupported reaches fail visibly in the contact report instead of hiding through joint reversal.

Alternative rejected: lowering the whole figure to its lowest foot every frame produces knee pumping and masks bad walking composition. No root-only correction is accepted as gait proof.

### 6. Procedural equipment is the baseline, imports only a comparison

Sword: flattened tapered blade, small guard, hilt and pommel, with the hilt centre exactly on the grip anchor. Spear: faceted wooden shaft and socketed metal head with a defined grip and forward axis. Shield: slightly convex faceted bowl, rim, boss and inner hand mount, never a disc floating near the forearm. Guard and recovery poses use these same anchors.

The optional local sword/spear/shield comparison records transforms, evaluated triangles and calls before choosing. Any unresolved validator or receipt remains labelled; a local file's presence is not validation or approval. No rigid model is downloaded during this work, and project-original equipment is the fallback.

### 7. String, drawing hand, nock and release form one contact graph

Build the bow limbs as a faceted curved stave with upper/lower nock anchors. Two mutable string ribbons join the nocks to one draw point. Until release, use **the same computed vector** for string draw point, drawing-hand anchor and arrow tail; numerical contact should consequently remain below `1e-5 m`, not be judged by approximate proximity. The other hand stays on the bow grip.

At loose, capture origin and forward basis from the arrow/contact frame and return the string draw point to its nock span. A unique cycle/release ID derives from absolute action state. Later arrow position is a closed-form function of elapsed time since that release:

```
arrow(t) = origin + velocity * dt + 0.5 * gravity * dt²
```

Flight orientation is evaluated from that same trajectory with yaw then pitch (`YXZ`). Ground termination is computed, not accumulated. Before release the arrow stays on the string; afterward there is no persistent independently spawned duplicate to reset incorrectly on seek.

Alternative rejected: changing bow-arm transforms while leaving a fixed string and separately timed arrow pool preserves the exact contact and replay defect this change is intended to solve.

### 8. Shared definitions feed near and instanced representations

Bake static subparts by material/limb where possible. The near figure may retain joint meshes for inspection, with a private target of **≤3,500 evaluated body/equipment triangles and ≤16 added calls** before beauty review. A representative formation proof uses shared part geometry and absolute action evaluation, with a target of **≤12 instance batches per squad**, not one mixer per man. Targets are review budgets, not fabricated measurements; miss them and reduce parts before considering a field.

The lab reports CPU pose/update time separately from GPU/render counts. A headless RAF rate is not an fps result. Physical-device performance remains unverified until a named real phone is available; 390×844 is only layout/cost profiling. Never label a representative formation as a historical count.

### 9. Evidence and remaining weaknesses are acceptance inputs

Capture front/side/rear, action/contact, close and distance plates at 1440×900 and 390×844, plus motion strips for walk, sword/spear and the entire bow cycle. Inspect at 100%, identify the three weakest results, correct them and repeat. Record authored/procedural provenance, optional imported hashes, no-face inventory, material/texture count, matrices, contact errors, trajectory repeatability and renderer metrics.

A visual pass cannot close rights, determinism, ground, ledger, device or integration gates by implication. If near and mass forms diverge, retain the near candidate only as a private failure to revise; do not force the unready formation into a route. The final report keeps all unrun physical-device and live-scene checks open.

### 10. Conditional migration is one field at a time

The first migration produces no public diff. Only after the private direction is accepted, select one existing anonymous action figure with a ledger-backed role in one field. Reconcile any Badr/Khaybar named-figure approval conflict before altering named forms; anonymity in this lab grants no wider permission. Preserve the old field objects and scene/clip/count data, run matched before/after and deterministic checks at both viewports, and require the field's owner approval before presentation.

Keep the previous representation as the boot and failure fallback; do not swap late in a playing shot. A second field requires a new review using the first field's measured cost. Local commits require explicit owner confirmation; never push without separate approval.

## Risks / Trade-offs

- **Authored gait still looks mechanical** → Review distance-keyed contact and short video, not stills alone; reject knee pops and visible skating instead of hiding them in the active pose.
- **Joint lofts look like assembled primitive parts again** → Measure silhouette at 100%, reshape transitions and compare under neutral then dawn light; material grading cannot rescue weak anatomy.
- **Two-link foot solves distort limbs** → Constrain reach and knee direction, scale stance targets to anatomical limits, and report unreachable poses rather than introducing bone stretching.
- **Equipment numerically attached but historically over-specific** → Keep forms generic and do not print a historical equipment assertion in the lab; no decoration or count becomes a field claim without ledger review.
- **Dynamic bow/string geometry raises per-frame cost** → Share fixed-topology buffers, update only visible/action-relevant figures, and use baked/instanced lower-cost formations.
- **Inspected prototype good but mass version fails** → Release neither wholesale. Capture their matched silhouettes and costs separately and retain the existing crowd.
- **Production integration impossible without a physical phone** → Lab work may continue; public acceptance remains explicitly blocked or unverified, never inferred from desktop emulation.
- **More evidence generated than can be reviewed** → Keep a small canonical set, maintain rejected intermediates separately, and make every report point to the current reviewed version.

## Migration Plan

1. Record controls and rights, then construct the private featureless figure and deterministic transport.
2. Pass all-angle form review before adding gait, then ground/contact tests before weapon actions.
3. Pass melee and unified bow/projectile reviews, followed by the representative instanced/baked cost comparison.
4. Produce the current proof set, three-weakest review and honest limitations; stop with public fields unchanged if any gate fails.
5. If accepted, attempt one field as a separately reviewed integration with previous objects retained and every affected route checked before local-only completion. Rollback is removal of the isolated lab/optional field diff; no public migration is assumed.

## Open Questions

- **Physical device:** no named physical mid-tier phone is available in the current record. This limits acceptance evidence but does not change the private architecture.
- **First eligible field/figure:** select only after private acceptance and reconciliation of that field's ledger and depiction approvals; delaying this selection does not affect the anonymous lab design.
