# Veg2c2 repairs · palm seating, Muʿtaḥ olives, grove cost

Recorded 2026-12-11. Private iteration on `veg2c`; completed `veg2`/`veg2b`/`veg2c` rows were reused as the before baseline and not recaptured. Task 5.2 stays unchecked.

## Builders

- Plants: `.taste-skill/veg2c2-plants.js`, SHA-256 `73db27c2a3722f2ae2a61644737082b68f5ae9f30abeeae48027baf822ee60af`. Scrub/reeds/acacia geometry unchanged from veg2c; adds a lite olive canopy on the same rooted acacia-style builder.
- Palms: `.taste-skill/veg2c2-trees.js`, SHA-256 `b6134e46e26d1edeb4970f7e3f2c6f7808547bef50f0bfcd30e7c820d1856def`. Copy of the 5.6 builder plus per-instance seating and a decimated grove set.
- Probe: `.taste-skill/veg2c2-probe.mjs`, SHA-256 `b2e5262fb95ff0aba98be30ecb8f53a18ec1f6cefa3b2622511d3e23fec30998`.
- Records: before baseline `veg2c-before.json` (52 rows, reused); after `veg2c2-after.json` (52 rows) and `veg2c2-after-plates.json` (52 plates, hash-verified). Negative evidence preserved: `veg2c-*` (unseated palms, full-cost groves, Khandaq crash plates from the first veg2c2 desk attempt are superseded in place by the instanceColor fix; the rejected full-acacia olive attempt is retained only in run logs and its field plate was overwritten by the lite rerun).

## Blocker 1 — palm footprint dip: PASS

`stamp()` now seats every palm/grove instance by the transformed lowest trunk/root vertex (base-ring vertices, y ≤ 0.04 normalised): the instance is translated by −(minimum residual) so no sampled base vertex is below the terrain. XZ, yaw, lean and scale are unchanged; position hashes still match the before run on every non-Muʿtaḥ row.

Trunk-vertex audit after seating (all routes, both viewports): worst residual Hijrah −0.000008 m, Makkah −0.000003 m, all others 0; `belowMinus5mm = 0` everywhere. Authored root contacts remain exact. (Before: Hijrah −0.164 m, Khandaq −0.067 m, Makkah −0.051 m.)

## Blocker 2 — Muʿtaḥ olives: PASS

The 117 live olive trees (6 groves of 34/21/24/18/12/8) are replaced in the candidate by `oliveGrove` in veg2c2-plants: identical deterministic position/scale/yaw formulas, rooted acacia-style trunk/fork with a lite pinnate canopy (1,039 triangles/tree, 2 instanced draws, 1 shared material, seated exact, `contactBelow = 0`). No species claim is made beyond visual form. A first full-acacia version (4,193 tris/tree, +12% scene triangles) was rejected on cost and rebuilt lite before the recorded runs. Field plates: [`veg2c2-after-mutah-field-desk.jpg`](veg2c2-after-mutah-field-desk.jpg), [`veg2c2-after-mutah-field-phone.jpg`](veg2c2-after-mutah-field-phone.jpg), scrub close [`veg2c2-after-mutah-scrub-desk.jpg`](veg2c2-after-mutah-scrub-desk.jpg).

Evidence gap (unchanged from veg2c): olive XZ equality rests on the identical position formulas in the builder plus count/static/hash checks; per-instance olive positions are not retained in the row summaries.

## Blocker 3 — grove triangle cost: REDUCED, NOT CLOSED

Grove instances (`palmGrove`, Hijrah `datePalm(lod=1)`) now use a vertex-cluster-decimated copy of the GLB palm deformed into the same four variants: **845 triangles/tree** (hero palms keep 2,049). Decimation is indexed-native (an earlier `toNonIndexed()` version corrupted bounds and was rejected by diag — see `veg2c2-diag.mjs`).

First-shot renderer counters, live → veg2c → veg2c2 (desktop / portrait):

| Route | Live tris | veg2c tris | veg2c2 tris | veg2c2 Δ vs live |
| --- | ---: | ---: | ---: | ---: |
| Badr | 928,166 | 1,004,769 | 1,004,769 | +8.3% (no groves; hero+scrub+reeds) |
| Hijrah | 556,760 / 369,068 | 692,356 / 469,516 | 534,632 / 367,176 | **−4.0% / −0.5%** |
| Khaybar | 1,074,944 / 1,068,224 | 1,484,304 / 1,452,464 | 1,224,240 / 1,192,400 | +13.9% / +11.6% |
| Ḥunayn | 5,257,580 / 5,251,460 | 5,381,038 / 5,362,198 | 5,316,022 / 5,297,182 | +1.1% / +0.9% |
| Uhud | 2,352,054 | 2,408,596 | 2,408,596 | +2.4% (hero only) |
| Khandaq | 6,172,662 | 6,250,094 | 6,250,094 | +1.3% (hero only) |
| Muʿtaḥ | 4,305,543 / 4,297,983 | 4,340,603 / 4,320,323 | 4,452,338 / 4,432,058 | +3.4% / +3.1% (olives+scrub) |
| Makkah | 517,485 / 442,685 | 690,172 / 602,572 | 584,220 / 496,620 | +12.9% / +12.2% |

Calls move the other way where hero and grove batches coexist: Hijrah 29 → 63 (16 hero + 16 grove + 2 acacia draws vs the merged procedural baseline), Khaybar 109 → 123, Makkah 54 → 78; Khandaq falls 117 → 102. No instance was moved or removed; no per-leaf calls or motion were added. Grove plates: [`veg2c2-after-khaybar-grove-desk.jpg`](veg2c2-after-khaybar-grove-desk.jpg), [`veg2c2-after-makkah-palms-desk.jpg`](veg2c2-after-makkah-palms-desk.jpg), [`veg2c2-after-hijrah-quba-grove-desk.jpg`](veg2c2-after-hijrah-quba-grove-desk.jpg).

## Static/contact/error gates

All 52 after rows: position hash = before (except Muʿtaḥ, where the new olive kind joins the hash; scrub counts unchanged), zero console errors, scrub/reeds/acacia/olive `contactBelow = 0`, palm audit `belowMinus5mm = 0`, and combined palm+plant hash identical at build / after seek / after 2× playback. One harness gap: Khandaq desktop `field` screenshot timed out at the 45 s CDP capture limit three times in full runs and succeeded on an isolated field-only retry; its counters/contact/static are recorded from that retry.

## Verdict per blocker

1. Palm footprint dip — **PASS**.
2. Muʿtaḥ olives — **PASS** (visual form only, lite cost).
3. Grove cost — **PARTIAL**: growth cut by roughly two-thirds on the worst routes and eliminated on Hijrah, but Khaybar (+12–14%), Makkah (+12–13%) and Badr (+8.3%) still grow, and call counts rise where hero+grove batches coexist. "Retain mass-grove performance" is not fully met on renderer counters; physical-phone performance (7.4) remains separate and unmeasured.

**5.2 cannot be checked yet** on the cost clause alone, even though form, contact, static behaviour and the olive replacement now pass. Owner acceptance of the remaining triangle growth (or a further grove reduction) is the exact remaining decision, alongside the separate device/adoption gates.
