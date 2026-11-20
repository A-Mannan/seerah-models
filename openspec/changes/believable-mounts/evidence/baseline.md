# Baseline — belief-breaking points and measurements

Captured 2026-11-16 from the clean working tree (HEAD `c99018b`) before any runtime change. This is a **before set**, not a before/after acceptance pass.

## Method and boundaries

- Local static HTTP server; installed Google Chrome driven through the repository's CDP helper. No packages, models or tools installed.
- Badr is `/app/index.html`; the other sources are `/app/{hijrah,uhud,khandaq,khaybar,mutah,makkah,hunayn,masjid}.html`. A first attempt at the non-existent `/app/badr.html` was correctly excluded from the results.
- One paused frame at absolute scene fraction `0.30`, followed by `snapCam`, at 1440×900 and 390×844 with touch/mobile emulation. Suraqah is additionally captured at phase 3, `t=0.38` (absolute fraction `0.41571428571428576`).
- Calls and triangles are `BATTLE.info()` after rendering. Load is the navigation entry's `loadEventEnd`, not complete shader/audio readiness. Transfer is navigation + initial resource timing entries on an uncompressed local server; sound is gesture-locked and not included. Heap is one non-peak `performance.memory.usedJSHeapSize` reading and is sensitive to garbage collection.
- RAF Δ is the median of only two intervals. The browser was launched with `--enable-unsafe-swiftshader`; the debug GPU string was unavailable. **RAF and heap readings are diagnostic, not a hardware benchmark.** No physical phone has been measured.
- All 18 route captures had zero captured uncaught exceptions, and `#errBanner` was hidden at the sampled frame. SOUND reported `booted:false`, `ctx:false`, which is expected before a user gesture; audio behaviour was not accepted by this pass.
- Every image below was reviewed at its captured dimensions. These are observations of one phase, not approval of every phase, no-face geometry, all controls or historical accuracy.

## Metrics

| Field | Viewport | Calls | Triangles | Load event (ms) | Initial transfer (MiB) | JS heap (MiB) | RAF Δ median (ms, diagnostic) | Errors |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| hijrah | 1440×900 | 27 | 544,002 | 1321.3 | 1.17 | 60.9 | 550.0 | 0 |
| hijrah | 390×844 emul. | 24 | 356,240 | 942.1 | 1.17 | 127.0 | 100.0 | 0 |
| badr | 1440×900 | 185 | 934,674 | 669.1 | 1.05 | 26.5 | 733.3 | 0 |
| badr | 390×844 emul. | 185 | 934,676 | 1020.5 | 1.05 | 52.7 | 250.0 | 0 |
| uhud | 1440×900 | 121 | 2,354,214 | 609.5 | 1.05 | 18.4 | 1183.3 | 0 |
| uhud | 390×844 emul. | 119 | 2,354,022 | 823.9 | 1.05 | 30.9 | 383.3 | 0 |
| khandaq | 1440×900 | 166 | 6,180,108 | 814.6 | 1.05 | 39.1 | 3066.5 | 0 |
| khandaq | 390×844 emul. | 136 | 6,176,954 | 633.6 | 1.05 | 74.4 | 1266.6 | 0 |
| khaybar | 1440×900 | 114 | 1,083,554 | 2479.0 | 1.05 | 23.8 | 649.9 | 0 |
| khaybar | 390×844 emul. | 112 | 1,075,394 | 1431.5 | 1.05 | 52.5 | 200.0 | 0 |
| mutah | 1440×900 | 89 | 4,306,863 | 621.7 | 1.04 | 22.1 | 2783.3 | 0 |
| mutah | 390×844 emul. | 87 | 4,299,111 | 493.9 | 1.04 | 57.1 | 983.2 | 0 |
| makkah | 1440×900 | 98 | 838,555 | 1643.3 | 1.09 | 31.5 | 683.3 | 0 |
| makkah | 390×844 emul. | 92 | 667,935 | 1312.0 | 1.09 | 56.4 | 133.3 | 0 |
| hunayn | 1440×900 | 68 | 7,584,983 | 1101.7 | 1.06 | 23.2 | 3316.5 | 0 |
| hunayn | 390×844 emul. | 67 | 7,578,671 | 571.5 | 1.06 | 27.4 | 1499.9 | 0 |
| masjid | 1440×900 | 26 | 135,332 | 2747.1 | 1.06 | 67.9 | 633.4 | 0 |
| masjid | 390×844 emul. | 29 | 137,616 | 1944.3 | 1.06 | 151.4 | 116.7 | 0 |

Raw readings: [`baseline.json`](baseline.json), [`baseline-badr.json`](baseline-badr.json), [`pilot-baseline.json`](pilot-baseline.json). Suraqah at the pilot pose measures 30 calls / 551,489 triangles on desktop and 27 / 363,603 in phone emulation.

## Visual triage — three weakest readings per field

These identify review priorities, not three new workstreams to hide inside the mount change. Non-mount issues must be fixed only in an explicitly scoped pass or named as remaining in the closing report.

| Field | Three weakest observed readings at this frame |
|---|---|
| Hijrah | (1) Tube legs, segmented joints and rigid camel/neck silhouettes read as assembled toys; the bespoke Suraqah horse has the same problem. (2) Packs, hide, sand and stone separate poorly under the yellow-brown material treatment. (3) The Suraqah portrait leaves the horse tiny behind a dune and a large event label, so anatomy and contact cannot be judged. |
| Badr | (1) Repeated block people dominate every formation. (2) Horses and camels around camp remain recognisable mainly by context rather than convincing anatomy. (3) Wells read as black circular pipes and the tent/stone/palm material families feel made of one matter. |
| Uhud | (1) Formation density becomes a field of identical pale blocks, with no weight or individual clothing read. (2) Mounted and foot figures are not materially or anatomically distinct at this distance. (3) Portrait empties most of the upper half to haze and sky while the action is compressed into two thin bands. |
| Khandaq | (1) The armies read as repeated figurines rather than people. (2) The trench is a near-black graphic strip, with weak soil depth and edge material. (3) Horses and distant props are toy silhouettes; the portrait crop spends much of its height on empty sand and haze. |
| Khaybar | (1) Forts read as repeated open boxes with little masonry depth or surface response. (2) Large faceted mountains and rocks fight the architecture's scale. (3) Portrait crops away useful fort context and leaves labels fronting small, inaccessible subjects. |
| Muʿtah | (1) Both hosts read as rectangular figurine carpets rather than bodies in a place. (2) Faceted identical trees and sparse repeated props flatten scale. (3) Sand, sky and figures share such a narrow response that depth depends mostly on haze. |
| Makkah | (1) Tent cloth reads as a sharply folded sheet with unresolved support/contact rather than weighted fabric. (2) Triangular flames and their orange spill look synthetic and overwhelm material readings nearby. (3) The dark slope swallows the composition; portrait leaves very little readable event or place. |
| Ḥunayn | (1) The white mule is the clearest toy in the baseline: stiff legs, long rigid neck and no believable animal mass. (2) Standards, reins and figure/prop contacts look assembled rather than held under tension and weight. (3) The plain and troop blocks remain tonally flat; portrait makes the mule small beneath excessive text coverage. |
| Masjid an-Nabawī | (1) Early walls/roofs read as plain extrusions rather than earthen fabric and palm construction. (2) The large empty setting provides little human or material scale. (3) Portrait clips the footprint at both sides, weakening the eleven-era building comparison. This field is a regression-control field for the mount change, not a hidden architecture rewrite. |

## Matched before captures

Each pair retains its original viewport dimensions; JPEGs use quality 92 / 4:4:4. The two Suraqah pilot plates are lossless PNG.

| Field | 1440×900 | 390×844 emulation |
|---|---|---|
| Hijrah road | [desktop](before/hijrah-desktop.jpg) | [portrait](before/hijrah-phone-emulation.jpg) |
| Suraqah pilot | [desktop](before/hijrah-suraqah-desktop.png) | [portrait](before/hijrah-suraqah-phone-emulation.png) |
| Badr | [desktop](before/badr-desktop.jpg) | [portrait](before/badr-phone-emulation.jpg) |
| Uhud | [desktop](before/uhud-desktop.jpg) | [portrait](before/uhud-phone-emulation.jpg) |
| Khandaq | [desktop](before/khandaq-desktop.jpg) | [portrait](before/khandaq-phone-emulation.jpg) |
| Khaybar | [desktop](before/khaybar-desktop.jpg) | [portrait](before/khaybar-phone-emulation.jpg) |
| Muʿtah | [desktop](before/mutah-desktop.jpg) | [portrait](before/mutah-phone-emulation.jpg) |
| Makkah | [desktop](before/makkah-desktop.jpg) | [portrait](before/makkah-phone-emulation.jpg) |
| Ḥunayn | [desktop](before/hunayn-desktop.jpg) | [portrait](before/hunayn-phone-emulation.jpg) |
| Masjid an-Nabawī | [desktop](before/masjid-desktop.jpg) | [portrait](before/masjid-phone-emulation.jpg) |

## What this baseline does and does not prove

It confirms the reported primitive/toy reading at actual frames and exposes major triangle mass in Ḥunayn, Khandaq and Muʿtah that must not receive hero-rig multiplication. It also warns that a mount-only pass cannot by itself resolve cloth, architecture, fire, formation or camera weaknesses.

It does **not** measure phone performance, full-route frame time, peak memory, all phases, all controls, real playback audio, clip contact or no-face source geometry. Those remain acceptance work, not silently passed checks.
