# Mount locomotion review — corrected measurement and fallback decision

Recorded 2026-11-28 · scene-craft **8.4**, coordinating `believable-mounts` 3.3 / 4.3. Everything remains private; no public route loads `app/js/mounts.js` or the harness.

## 1. Measurement correction

The earlier slip probe subtracted root distance from **world-space** sole positions. World space is already the ground frame, so this double-counted root travel and made a correctly planted procedural hoof appear to slide by an entire stance excursion. The corrected probe measures X/Z directly in world space and never subtracts root distance.

- Corrected probe: `.taste-skill/probe-mount-slip.mjs`, SHA-256 `67dc606a452480abe6fd5d545afadba072b481e5361feb9337e393cd8ff8bf9e`.
- Fallback probes: `.taste-skill/probe-mount-fallback-gait.mjs` (`cded12909a6dd7b064f80c2ac8236f86bebc7e0d3327a92f6f4535d5eb34743a`), `probe-mount-fallback-motion.mjs` (`0df94750b0db26db8656a5d46e1f44f558764502c191cf03013eeb2de980b349`) and `probe-mount-fallback-strip.mjs` (`69d99e27d60351fc7ba6ac408ead036ef5c1dc96c02f8b3793907cf25da88f45`).
- Runtime: `app/js/mounts.js`, SHA-256 `04edf262dca98529cc577f7cd45de7221c3310a37cda015b67d8c341528f98e1`; harness `mount-runtime-lab.html`, `ba8c3643a927804b579aea703ff5d45dbe5fb20c21c7da4ae7e5342b7ed3de85`.
- Earlier current-sole-IK, measured-touchdown and imported procedural-retarget experiments are retained under `experiments/` as rejected work, not cited as passes. The retarget code was removed from the runtime.

The older 0.248–0.361 m / 1.074–1.316 m figures are therefore not valid world-space slip evidence. They are superseded by the measurements below.

## 2. Imported clips — rejected for locomotion

Corrected source and original-IK results:

| Animal / gait | Uncorrected maximum stance travel | Original current-sole IK | Decision |
| --- | ---: | ---: | --- |
| Horse walk | **0.2706 m** | **0.2853 m** | Reject; solver failures remain |
| Horse gallop | **0.7686 m** | **0.9558 m** | Reject; solver failures remain |
| Camel walk | **0.3394 m** | **0.4230 m** | Reject; solver failures/pad penetration remain |
| Camel run | **0.7238 m** | **0.6772 m** | Reject despite reduced maximum; still far outside tolerance |

Raw records: [`mount-horse-slip-probe.json`](mount-horse-slip-probe.json), [`mount-camel-slip-probe.json`](mount-camel-slip-probe.json). Walk uses 15 samples/leg; gallop/run uses 9 because the CCD comparison is expensive. The imported horse/rider static attachment work and camel load-support work remain valid, but they do not make these clips safe for travel. `Take 001_3` remains rejected as a packed rest pose.

## 3. Procedural fallback — measured motion retained

The fallback required real repairs, not a presumption that it was correct:

1. Terrain pitch is measured from the heightfield 1.05 m ahead/behind, and hoof targets are transformed through the pitched root. This eliminated downhill hind-leg reach failure without a root lift.
2. Gallop body height carries a uniform additional **6 cm crouch**. This removed the remaining uphill hind-leg clamps without lengthening bones.
3. Camel run uses a distinct **40% stance duty**, not the walk's 64%.
4. Stride, offsets, duty and lift follow the **active clip**, so explicit walk/gallop replay is identical at 0.5×/1×/1.5×/2×.
5. Reduced motion uses a fixed idle pose instead of continuing the gait.

Full-cycle results over two cycles/gait on the bench heightfield:

| Fallback case | Maximum world-space stance travel | Maximum stance vertical error | Unreached samples |
| --- | ---: | ---: | ---: |
| Horse walk | **0.02575 m** | **0.0031 m** | **0** |
| Horse gallop | **0.03051 m** | **0.0033 m** | **0** |
| Camel walk | **0.03068 m** | **0.0032 m** | **0** |
| Camel run | **0.02802 m** | **0.0031 m** | **0** |

Raw records: [`mount-horse-fallback-gait.json`](mount-horse-fallback-gait.json), [`mount-camel-fallback-gait.json`](mount-camel-fallback-gait.json). Repeated seek is byte-identical. The roughly 0.06 m walk / 0.14 m gallop values in `maxContactErr` are intended **swing clearance**, not stance error or a hidden root lift.

## 4. Replay, rider/tack and visual inspection

- Explicit walk and gallop reproduce identical bone/contact records at all four playback rates for both species. Reduced motion stays `idle` and is identical at different times.
- The procedural horse's faceless rider remains parented to `horseSeat`: measured seat gap **0 m** in idle/walk/gallop/turn/gallop-turn/reduced motion. Both rein bit/hand endpoint distances are below **0.0000001 m**.
- Turn cases are **turned-heading poses**, not a claim of validated curved-path footprint steering.
- Thirty-two consecutive cycle frames per species (walk/gallop × eight phases × two viewports) have zero console errors. Review sheets: [horse desktop](mount-horse-fallback-cycles-desktop.jpg), [horse portrait](mount-horse-fallback-cycles-portrait.jpg), [camel desktop](mount-camel-fallback-cycles-desktop.jpg), [camel portrait](mount-camel-fallback-cycles-portrait.jpg).
- Visual review finds readable leg flexion, no obvious knee reversal and no detached hoof, rider, pack or rein in these frames. The wide portrait rig keeps the whole animals in view; earlier cropped private captures were not accepted.

## Decision and remaining gates

**Scene-craft 8.4 is satisfied by rejecting the imported locomotion and retaining the now-measured procedural fallback.** This does not accept the imported horse/camel for live travel, does not approve the fallback's simpler anatomy as an elite replacement, and does not mark `believable-mounts` owner-adoption tasks 3.8 / 4.8 complete. Curved-path steering, owner visual acceptance, physical-phone measurement, full-route regression and every live-substitution gate remain open.
