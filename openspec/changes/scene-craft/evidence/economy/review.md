# Badr render-economy and ambient-motion candidate

Recorded 2026-11-27 · scene-craft **8.6 / 8.7**. Private served-source comparison only; `app/js/badr.js` and `app/js/engine.js` were not edited.

## Method

- Probe: `.taste-skill/probe-scene-craft-economy.mjs`, SHA-256 `8389a9641110f89e7c00e67630aa68f7cbd061926ef99ca657e6864e50de844b`.
- Public Badr source: SHA-256 `c371fd97189204106af29c322d154a22d1be62b5c4fa36d9fb6be59da921b152`; shared engine: `df65a8d2d7ac332f0ecd67cd354ac3da79a978cb0bcb2f79bd4be8efe870cc2a`.
- Four authored phase/view combinations—ground, duel, advance and rout—at 1440×900 and 390×844. [`before.json`](before.json) and [`after.json`](after.json) contain the raw counters, state hashes, unit transforms and console records.
- The candidate disables real-time shadow mapping for its captured frame and removes per-frame cloth, palm-crown and non-story campfire-smoke updates. It adds no replacement shadow effect, post grade or contact-hiding lift. Cloth receives one deterministic build-time deformation; foliage and smoke retain static geometry.

## 8.6 · Measured shadow work

The probe isolates renderer work by resetting `renderer.info` around a shadow-enabled render and a main-only render. These are draw/triangle counts, **not frame-time or physical-phone fps**.

| Viewport | Shadow-pass draw calls | Shadow-pass submitted triangles |
| --- | ---: | ---: |
| Desktop | **164–236** | **781,252–815,786** |
| 390×844 emulation | **150–222** | **112,452–146,986** |

The scene contains 391 shadow-casting and 260 receiving objects on desktop, and 377 / 260 in the mobile layout. Disabling the pass does not change the authored army/event transforms, counts, labels, routes or phase actions.

Matched visual review: [`compare-desk.jpg`](compare-desk.jpg) and [`compare-phone.jpg`](compare-phone.jpg). At both sizes the army feet, spear bases, tents, wells, mounts and fallen equipment remain spatially legible without the long cast shadows. Material/value separation and the duel/advance/rout focal subjects survive. The loss of long shadows is visible and the result is flatter; that is recorded as an aesthetic tradeoff, not concealed.

**Private decision:** retain the no-shadow Badr candidate for the later combined whole-frame review. This does not approve it for the live route or any other field.

## 8.7 · Decorative motion removal

For every after row, a hash of all banner-cloth vertices, every palm-crown world matrix and every campfire-smoke point was taken twice 1.4 seconds apart. **8/8 after captures are identical across time.** Before playback shows the expected ambient changes where those updates are active.

The removed update block performs no per-frame cloth, crown or smoke work. Meaningful advance/rout/champion/event-standard transforms are byte-identical between baseline and candidate records. Combat choreography, falls, arrows, phase changes and deterministic clock/seek behaviour were not replaced with ambient loops.

**Private decision:** this closes the staged Badr ambient-motion task. Trees remain static; no leaf/wind substitute was introduced.

## Limits

No live substitution, full nine-route regression, owner visual acceptance or named physical-phone measurement has occurred. Other routes must be judged on their own frames; Badr's result is not blanket permission to disable every shadow or story-bearing motion.
