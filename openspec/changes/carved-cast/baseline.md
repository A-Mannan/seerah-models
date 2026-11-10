# Baseline — measured 2026-11-03

Everything below is measured, not estimated, except where a line says otherwise. Two probes:

- `.taste-skill/probe-carved-baseline.mjs` — `BATTLE.info()` at three clock fractions, desktop and phone.
- `.taste-skill/probe-carved-objects.mjs` — every mesh and instanced mesh in the scene, by triangle count.

## Method

Each page loads at `?debug=1`, `BATTLE.play()` starts the clock, `BATTLE.snapCam()` restores the
phase camera (the poster state leaves the camera in the idle turntable), then `BATTLE.seek(f)` for
`f = 0.05, 0.45, 0.8` with a 1.6 s settle for a frame to render.

`BATTLE.info().tris` is `renderer.info.render.triangles`, so it **includes the shadow depth pass**
and only what the camera actually drew — it is a frame cost, not a scene inventory. The inventory
from the second probe is given separately and is the number to use for per-object budgets.

Viewports: desk `1440×900 @1`, phone `390×844 @3`. Zero console errors on all sixteen runs.

## Field cost

| Field | View | Calls (range) | Triangles (range) | benchMass 20 |
|---|---|---|---|---|
| Badr | desk | 189–265 | 935,106–973,096 | 1.650 |
| Badr | phone | 191–268 | 935,106–972,596 | 0.725 |
| Hijrah | desk | 30–34 | 549,074–577,864 | 3.925 |
| Hijrah | phone | 27–31 | 361,338–378,722 | 0.485 |
| Uhud | desk | 103–112 | 2,353,590–2,362,002 | 4.690 |
| Uhud | phone | 103–110 | 2,353,014–2,361,618 | 1.970 |
| Khandaq | desk | 110–165 | 6,162,454–6,177,854 | 9.005 |
| Khandaq | phone | 105–132 | 6,162,166–6,175,746 | 4.730 |
| Khaybar | desk | 103–130 | 1,066,712–1,084,130 | 2.280 |
| Khaybar | phone | 108–131 | 1,066,498–1,076,490 | 0.540 |
| Muʿtah | desk | 91–103 | 4,306,671–4,308,334 | 8.175 |
| Muʿtah | phone | 84–99 | 4,298,535–4,300,390 | 3.850 |
| Makkah | desk | 116–181 | 523,131–1,824,366 | 2.370 |
| Makkah | phone | 115–162 | 447,875–1,191,034 | 0.840 |
| Ḥunayn | desk | 55–151 | 5,265,626–7,640,623 | 11.595 |
| Ḥunayn | phone | 36–89 | 5,251,650–7,633,789 | 5.955 |

The call counts reconcile with the build-am record (Badr 191, Uhud 112, Khandaq 169, Khaybar 120,
Muʿtah 92, Makkah 116); the triangle figures are higher than any previously recorded because the
earlier numbers were taken without the shadow pass settled.

## What the triangles belong to

Crowd counts per field, from `ENGINE.crowd.all()`: Badr `313 + 1000`, Uhud `700 + 3000`,
Khandaq `3000 + 10000`, Khaybar `1400`, Muʿtah `3000 + 6000`, Ḥunayn `12000 + 5000 + 100`,
Makkah nine masses totalling 3,740, Hijrah five masses totalling 198.

Badr's scene inventory is 982,258 triangles across 365 meshes. Its largest entries:

| Geometry | Tris/unit | × instances | Total | What it is |
|---|---|---|---|---|
| merged BufferGeometry | 194 | 1,000 | 194,000 | crowd man, full dress |
| merged BufferGeometry | 70 | 2,000 | 140,000 | crowd leg, one per side |
| merged BufferGeometry | 188 | 313 | 58,844 | crowd man, residual mass |
| TorusGeometry | 140 | 375 | 52,500 | shield rim |
| merged BufferGeometry | 52 | 1,000 | 52,000 | crowd arm ×2 |
| merged BufferGeometry | 44 | 1,000 | 44,000 | spear |
| CylinderGeometry | 48 | 375 | 18,000 | shield disc |
| PlaneGeometry | 56,448 | 1 | 56,448 | ground heightfield |

Uhud is the same shape at larger count: `194 × 3000 = 582,000` body, `70 × 6000 = 420,000` legs,
`52 × 3000 × 2 = 312,000` arms, `44 × 3000 = 132,000` spears.

**The crowd is the budget.** A single full-dress man costs **194 + 70 + 70 + 52 + 52 + 44 = 482
triangles** before a shield is counted. Nothing else on the field comes close until the count is in
the thousands.

## The objects this change touches

Counted from the builder source against the r128 primitives it calls (sphere `w·h·2 − 2w`,
cylinder `4·r`, cone `2·r`, torus `radial·tubular·2`, box `12`):

| Object | Triangles | Meshes | Notes |
|---|---|---|---|
| Horse, body + tack, `noLegs` (what cavalry and squads use) | 824 | 14 | three spheres, two cylinders, seven boxes, two cones |
| Horse, standalone with legs | 1,144 | 26 | plus 4 × (28 + 28 + 24) |
| Cavalry leg instance geometry | 72 | 1 | three 6-segment cylinders, ×4 per mount |
| Camel | 880 | 22 | two spheres, two cylinders, six boxes, torus rope, 4 × 72 legs |
| Champion body, helmeted | ~624 | 17 | cylinders at 5–7 segments, head 8×6 sphere |
| Champion spear / sword / shield | 36 / 44 / 236 | | shield is a 12-segment disc + 5×14 torus + sphere boss |

The champion's 19 meshes and ~620 triangles are real, but **they are not most of Badr's draw
calls** — the earlier proposal overstated that. At the sampled beats Badr draws 365 meshes in 191
calls, and the visible cast is a small share of them. Merging a champion from nineteen meshes to six
saves roughly a dozen calls per figure on screen, not ninety.

## Budgets, fixed against these numbers

| Object | Today | Budget | Headroom |
|---|---|---|---|
| Champion, all meshes | ~624 tri, 19 meshes | ≤ 1,500 tri, ≤ 6 meshes | generous; few figures |
| Hero horse | 1,144 tri | ≤ 2,400 tri | 2.1× |
| Squad horse | 1,112 tri (824 + 4 × 72) | ≤ 1,112 tri | none — shape must be re-earned |
| Hero camel | 880 tri | ≤ 2,400 tri | 2.7× |
| Caravan camel | 880 tri | ≤ 880 tri | none |
| Field draw calls | 84–268 | equal or fewer | — |

The crowd's 482 triangles per man are untouched by this change and are the real prize in the next
one; the carved crowd kit will be judged against 482, not against a guess.