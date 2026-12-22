# props2-* · scene-craft 5.3 retry — vessels, bowls, mats, burd and camp equipment

Private served-source candidate. **No public `app/js`, ledger, route, checkbox or existing review was edited.** `app/js/hijrah.js` and `app/js/khaybar.js` were served from memory with private replacements and are unchanged on disk.

Recorded 2026-12-10. Prefix for every private file and plate: `props2-`.

## Reproducibility

| Item | SHA-256 |
|---|---|
| Public source under test, `app/js/hijrah.js` | `80cfe7f3005fa8a073a1bea855514ef92fe27ba425be94987ad705173db73817` |
| Public source under test, `app/js/khaybar.js` | `b1df7c2c1f566353fbe198ab727e910c4ed946945745fb8aa4e6ebb95ab631dd` |
| Retained 4.4 builder, `.taste-skill/scene-craft-camp.js` | `341e311db9e64f7bb920a7ce49a3ef19d6346f201606b68dc221fc3dbe72ca04` |
| Retained 4.5 builder, `.taste-skill/scene-craft-hijrah-stations.js` | `75111bf7e8bd4593cc8930a0618a33b72465c4a40435c9ee1fb47d75c2bfadd5` |
| Retained 4.5 follow-up, `.taste-skill/stations2-hijrah-station-geometry.js` | `844035d21710d39485a0bfa1c021025443dd13014bf971ad498b98c3a37485bb` |
| This pass, `.taste-skill/props2-gear.js` | `37f1805e2cc7e6868d8c2d6e9873e798e137dd876d6e38c554c1b4396a501e3e` |
| This pass, `.taste-skill/props2-probe.mjs` | `a7cd7da3c60ac6b345967a6aadf0a229266f609168559535b9e9ea25aa796628` |

Capture: [`props2-capture.json`](props2-capture.json) — **24 rows: six shots (four Hijrah, two camp) × 1440×900 / 390×844 × before/after.** Every row: **zero console errors**. The candidate is stacked on the retained 4.4/4.5 builders; the *before* column is that retained stack, not the live public route.

## What this pass changed (highest-confidence fixes only)

1. **Measured support.** A new `seat()` takes the contact ring in the prop's own frame, fits a least-squares support plane (clamped to ±0.14 rad), lowers until the ring is 4–8 mm into the surface, then re-measures from the final world matrices. Support is the rendered ground sampler `ctx.groundAt` (the heightfield's own bilinear answer), or a downward raycast against the built mat/burd. The stand-in for a pole-bottomed or rotated-solid contact is treated separately (no base plane to fit).
2. **The Umm Maʿbad mat.** Same 4.6 × 2.8 footprint and centre. Field 4.4 × 2.6 at **15 mm** (the retained mat used 25 mm), the retained fold function kept; a 100 mm rolled border with a waved, tucked foot; a resolved **weft overlay** of 18 mm lines at 122 mm centres, 1.5 mm proud. Colours separate the field (`#f0d9ac`), weft (`#d8b783`) and border (`#c4914f`) from the sand. One merged draw call.
3. **The noon burd.** Same 2.7 × 3.7 footprint, yaw 0.32, centre and five-stripe palette. The grid now follows the measured sand; two long creases plus a cross-fold capped at 70 mm; a four-row rolled hem (40 mm crest, 18 mm shoulder, tucked foot) whose foot waves inward up to 85 mm, zero at both ends of each side so the four sides share their corners. One vertex-coloured mesh.
4. **The full vessel.** Same 0.64 m height and 0.42 m maximum radius. Added a narrow foot (base r 0.24), belly, shoulder, short neck, flared lip and an open, inward-raked throat; 14-sided flat-shaded lathe.
5. **Bowls.** Parametric bowl with a foot ring, rolled lip and open mouth. The noon **milk** is now a 235 mm surface **82 mm inside** the 140 mm bowl, below the lip; the retained milk disc sat 4 mm **above** the rim (bowl top 0.15, milk y 0.154).
6. **Camp equipment.** The retained 4.4 clutter: four sacks, one jar, three leaning poles, one hearth disc and seven stones per group. Nothing added or removed — no tripod conversion, no tie ring, no pot. Each piece is seated; the hearth disc is conformed to the ground and set 18 mm in; the stones sit 15 mm into grade.
7. **The retained jar did not render.** `scene-craft-camp.js` passes two-element levels to a three-element `loft`, so every z is `NaN`. Measured in the page: **54 vertices, 54 NaN components** for `jarGeo(0.85)`. `props2` reproduces the same authored profile with `rz = rx`: **54 vertices, 0 NaN**, silhouette and topology unchanged. This is a correctness fix, not a jar redesign; it is why the *before* camp plate has an empty slot and the *before* noon set has no jar. Khaybar's non-finite merged-mesh count falls from **2 to 1**. The survivor is centred at (−3.4, 2.6, −25.7), about 57 m from the camp; the Hijrah route uses every `props2` geometry and reports **0 non-finite in all 16 rows**, so the survivor is not a `props2` mesh.
8. **The saddle.** Same 0.9 × 0.16 × 0.7 pad at the same XZ; the authored 0.12 rad lean is dropped so it lies on the mat instead of hovering on one edge.

## Measured contact (candidate, desktop; geometry is static so portrait repeats it)

| Prop | Support | Ring points | Min | Max |
|---|---|---:|---:|---:|
| noon bowl | burd (raycast) | 168 | −3.0 mm | +7.8 mm |
| noon jar | ground | 9 | −6.0 mm | −5.2 mm |
| Umm vessel | mat (raycast) | 84 | −8.0 mm | +11.1 mm |
| Umm bowl | mat (raycast) | 84 | −4.0 mm | −3.9 mm |
| Umm skin | mat (raycast) | 10 | −8.0 mm | −8.0 mm |
| Umm saddle | mat (raycast) | 12 | −6.0 mm | −5.2 mm |
| camp sacks ×4 | ground | 9 | −6.0 mm | −4.6…−6.0 mm |
| camp jar | ground | 9 | −6.0 mm | −6.0 mm |
| camp poles ×3 | ground | 17 | −8.0 mm | +10.3…+18.1 mm |
| camp stones ×7 | ground | 4–11 | −15.0 mm | −5.2…−15.0 mm |

The **Umm vessel's +11.1 mm** is the bridge over the mat edge: the retained placement puts its 0.6 m base across the mat's edge (base z 1.08–1.92, field ends at 1.20). The base touches the mat at −8 mm and the sand at the far end; the maximum gap is under the middle. The retained 4.5 record for the same prop was **+27.1 mm error / +31.9 mm max clearance**, so this is a 20.8 mm improvement and inside the 12 mm gate.

The **noon bowl's +7.8 mm** spans a burd crease; it touches at −3 mm and the far edge rides the cloth relief. The **pole maxima** are the high side of a tilted 20–30 mm end cap; the contact is a point/edge, seated 8 mm in. The stones are deliberately half-buried.

Surface readings: **burd** 1,424 sampled vertices, min **+2.0 mm**, max **+56.4 mm** (hem foot to crease); **mat** 2,080 vertices, min **+7.0 mm**, max **+33.5 mm**; **hearth** −18 mm by design. No cloth or mat vertex is below grade.

## Arrangement preserved

Base-centre drift against the public placements (world XZ): noon bowl `0.000 / 0.000`, noon jar `0.000 / 0.008`, Umm vessel `+0.005 / −0.007`, Umm bowl `0.000 / 0.000`, Umm skin `0.000 / 0.000`, Umm saddle `+0.002 / +0.001`, camp sacks/jar `≤ 0.012`. Counts and every XZ placement are the retained ones; no prop was moved to make a seat work.

## Cost

| Route | Draw calls, before → after | Triangles | Geometries |
|---|---|---|---|
| Hijrah, noon | 26 → 26 | 545,957 → 551,815 (+5,858) | 35 → 34 |
| Hijrah, Umm Maʿbad | 31 → 30 | 558,754 → 563,162 (+4,408) | 43 → 42 |
| Khaybar, camp | 112 → 112 | 1,082,746 → 1,082,800 (+54) | 118 → 118 |

**Zero added draw calls**; the Umm frame drops one and the noon frame drops one geometry. The mat's field, weft and border merge into the existing Lambert static batches.

## Verdicts

| Family | Verdict | Reason |
|---|---|---|
| Mat | **PASS on craft and support** | 4.6 × 2.8 and centre preserved; rolled border, resolved weft and a 15 mm woven field read as a mat rather than a painted patch; every seated prop is within 11.1 mm. |
| Burd | **PASS on craft and support** | Conforms to the measured sand; the retained single plane sat at a fixed local y = 0.06 and could not follow it. Rolled hem and creases give a cloth silhouette; 2–56 mm. |
| Vessels | **PASS on craft and support** | Real foot, belly, neck, flared lip and open throat; seated −8…+11.1 mm. |
| Bowls | **PASS** | Foot ring, rolled lip, open mouth; the noon milk is inside and below the lip instead of a disc above the rim. |
| Camp equipment | **PASS with the jar correction** | Counts unchanged (4 sacks / 1 jar / 3 poles / 1 hearth / 7 stones per group); every piece on the ground; no new artefact; the retained NaN jar now renders. |

## Limits, not claimed

- No owner acceptance, no live substitution, no full nine-route regression, no physical-phone measurement. This is a private candidate.
- **Shade limit on the mat:** under the retained tent it sits in deep shade and reads dark; the weft keeps it legible as fibre, but a true value fix needs a relight or post grade, which this pass does not do.
- **Noon key limit on the burd:** under the high noon sun the creases are a low-relief read; the hem and the wavy silhouette carry the cloth, not a dramatic drape.
- **The vessel is not shown filled.** The label says “a full vessel left”; adding a milk surface would be a new visual claim, so the pass stops at the vessel form.
- The hearth disc is mostly hidden behind the sacks at the captured close; the stone ring is the readable part.
- The clique of tent guy-ropes still crosses the Umm mat edge; that is retained tent work, not touched here.
- The remaining Khaybar non-finite merged mesh is pre-existing and outside 5.3.
- No historical claim, new object, label, figure, interior or period claim was introduced.

## 5.3 status

**5.3 status:** **checked privately for the stated craft/support scope.** Vessels, bowls, mats, burd and camp equipment validate at both viewports; noon and Umm Maʿbad arrangements, counts and XZ placements are retained; every base has measured support; the broken jar now renders; zero added draw calls. The shade/relief/filled-vessel observations are recorded visual limits, not unmet task requirements. Owner acceptance, live adoption, full-route regression and phone measurement remain separate gates.
