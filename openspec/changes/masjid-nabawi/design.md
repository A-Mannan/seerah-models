# Design

## Context

See `proposal.md` — Why. What shapes the approach:

**The engine today.** `app/js/engine.js` is shared by eight scenes. It exposes `ENGINE.boot(opts)`
(renderer, camera `fov 36 / far 1500`, `Fog(color, 130, 460)` or exp2), `ENGINE.dawn` and
`ENGINE.sky` (two parameterized environment builders), `ENGINE.heightfield(ctx, heightAt, opts)`,
`ENGINE.merge`, `ENGINE.crowd`, `ENGINE.labels`, `ENGINE.director` / `ENGINE.runner`, particles and
cavalry. Scenes supply layout, plans, shots and copy; they do not fork the boot, sky, ground, crowd,
clock, labels or orbit — the `battle-series` contract.

**Four constraints this subject collides with.** All four were read out of the engine, not assumed:

1. **There is no collision or keep-out code anywhere.** A grep across every script returns nothing.
   Build aj recorded it as a known limit ("No prop collision: at the closest radii the camera can
   pass through a wall. Keep-out volumes are a later pass."). A mosque model is that later pass.
2. **The sun's shadow camera is a fixed box** — `shadowBounds` defaults to 72 (a 144-unit box),
   `shadowFar` 240, map 2048 desktop / 1024 mobile. That is tuned for a battlefield, where only the
   action zone needs shadows. In architecture the colonnade shadows *are* the building.
3. **Fog is tuned for a battlefield** (`near 130 / far 460`) — the haze that gives the fights depth,
   at a scale where nothing architectural is legible.
4. **The only shared visual spec is `battle-visual-quality`**, and it is scoped to battles (crowd
   gait, armies, dust, advance, rout). This is the series' first non-battle subject.

**The seed already exists, and it is the weakest-sourced thing in the repo.** The Hijrah's closing
phase builds the mosque at 1 AH (`app/js/hijrah.js`, `masjid()`), governed by `HIJ-029` — whose own
variant note concedes the building fabric "was not read in a canonical text this session; graded
REPORTED."

**A verification pass has run, and it corrected the plan.** It returned a dated spine, a feature
table, and an explicit list of what it could *not* establish. Two of its findings changed this
design rather than filling it in:

- **The chambers of the household were not removed in the 20th century.** They were bought and
  absorbed into the mosque in the Umayyad rebuilding, 88–91 AH, when the burial chamber was walled.
  An earlier draft of this change, and the question put to the owner about the removal beat,
  repeated the popular account that they survived until the 1950s. The sources reached do not
  support it. The beat survives; its date moves back roughly 1,250 years.
- **The 1 AH mosque faced north**, toward Bayt al-Maqdis, and the 2 AH change did not rotate the
  building — it changed which wall was the qibla. A model that quietly builds the mosque facing the
  Kaʿbah from the start would be wrong in its axis and would erase one of the seerah's clearest
  moments.

It also could not settle the minbar's first year (7 vs 8 AH), the minaret count in several eras, two
mutually incompatible sets of pre-modern footprint areas, the ṣuffah's construction date, or the
Rawḍah's canonical extent — the hadith gives none, so today's boundaries are administrative, not
canonical. All of these enter the ledger as unknowns, ranges, or conventional figures.

**A parallel agent holds the Hijrah.** `app/js/hijrah.js` and every shared landing file
(`models.json`, `index.html`, `app/assets/data.js`, `AGENTS.md`, `README.md`, `PROGRESS.md`) are in
flight. **`app/js/engine.js` is also modified in the working tree by that work** — so the
`built-space` additions must be coordinated, not merged blind.

## Goals / Non-Goals

**Goals**

- One place, growing, read as one continuous world — not eight disconnected dioramas.
- The growth is *legible across a phase cut*: each era's establishing shot holds part of the
  previous extent in frame, so the visitor sees the building spread rather than being told it did.
- Anachronism is structurally impossible, not editorially avoided.
- The burial chamber is treated with restraint that is enforced by geometry and by camera
  behaviour, not by intention.

**Non-Goals**

- No interior of the burial chamber, the ḥujurāt, or Fāṭimah's (RA) house (see proposal).
- No reconstruction where the record is silent — the register omits rather than guesses.
- No generalisation of the feature register into a shared capability yet (see Open Questions).
- Not a devotional experience: no ziyārah framing, no ritual sequence.
- No change to the UX contract's orbit/zoom/pan behaviour beyond what keep-out requires.

## Decisions

### 1. A feature-introduction register is what the scene renders from

Every architectural element is authored **once**, tagged with the earliest date it is attested at
the mosque plus a source and a grade. Era phases compose from the register, including an element
only when `introduction <= era.year`.

*Alternatives.* **(a)** Hand-author each era's geometry separately — a later correction must be
applied N times, and nothing prevents an element leaking forward into an earlier era. **(b)** A
build step that generates one scene per era — this repo has no build step by design. **(c)** A
runtime query function per element — the same leak risk as (a), with more code. The register wins
because it makes the filter a single check in one place, and because "when did this appear" is
exactly the question the ledger already answers for reports.

### 2. The scene owns its own 1 AH stage; the Hijrah is not touched

`masjid.js` builds its own first-build fabric. The Hijrah's Madinah phase is an *arrival* view at
dusk — a different object from a study of the building.

*Alternatives.* Importing or reflecting the Hijrah's mosque — couples the two and the Hijrah is
held by another agent. *Trade-off and mitigation:* two representations of the same building now
exist. The **masjid register is the source of truth for the building**; the `HIJ-029` fabric note is
carried into `data/ledger/masjid.json` so the correction lands in one place; a reconciliation task
runs after the Hijrah lands.

### 3. The era spine is a selection of architectural states, not every repair

Fourteen centuries include fires, repairs and minor works. A phase per event would be dozens and
would read as noise.

*Alternatives.* Every documented event as a phase (unusable, 20+). Only the dynastic rebuilds — loses
both the qiblah turning and the absorption of the chambers, which are the two beats that explain the
building rather than merely describe it.

**The spine, from the verification pass. Dates are its findings, not the design's assumptions:**

| # | Era | Date | Subject |
|---|-----|------|---------|
| 1 | the first build | 1 AH / 622 | the enclosure on the *mirbad*; stone footings, mud-brick, palm-trunk columns, frond roof; partially roofed on the **north** side; three doors; ~30 × 35 m |
| 2 | the turning | 2 AH / 624 | the qiblah to the Kaʿbah (Q 2:144). **The building did not rotate** — the qibla wall *became* the south wall, the south door was closed, a north door opened |
| 3 | the enlargement | Muḥarram 7 AH / 628 | the first growth, after Khaybar — the same year as the Khaybar model |
| 4 | ʿUmar's expansion | 17 AH / 638 | south/north/west growth, six doors, the pebble floor; the chambers left standing |
| 5 | ʿUthmān's rebuilding | 29–30 AH / 649–650 | dressed stone and gypsum, iron-reinforced columns, a teak roof, the first *maqṣūra* |
| 6 | the Umayyad rebuilding | 88–91 AH / 707–710 | courtyard → monument: the **first concave miḥrāb**, the **first minarets** (four corner towers), marble and gold — **and the chambers bought and absorbed, the burial chamber walled** |
| 7 | the ʿAbbāsid enlargement | 161–165 AH / 779–782 | al-Mahdī adds the northern bay that takes the mosque past the old north wall; the first mosque on the site to grow northward after the chambers' absorption |
| 8 | the dome | fires 654 & 886 AH; first dome 678 AH / 1279; Qalāwūn's works 683 AH; read at Qaitbay 887–888 AH / 1483 | the dome over the chamber appears at last. **Read at 888 AH**, the last year of the span, so every element on the field is attested by that date |
| 9 | the Ottoman mosque | dome rebuilt 1230–33 AH / 1817–18; painted green 1253 AH / 1837–38; Majīdī expansion 1265–1277 AH / 1849–60 | the state the world pictures — **a 19th-century dome and its colour** |
| 10 | the first Saudi expansion | 1372–1375 AH / 1952–1955; Fayṣal's first piazza 1393 AH / 1973–74 | the modern era begins; the old quarters around the mosque cleared |
| 11 | the present complex | second expansion 1406–1414 AH / 1985–1994; third from 2012 | the modern scale — and only the mosque's own fabric (Decision 11) |

Three corrections this pass forced, each of which the naive timeline gets wrong:

- **al-Walīd's work is 88–91 AH**, not the commonly cited "88–96" — 96 AH is only the end of his
  reign.
- **No Ottoman-era fire of the mosque could be verified.** Only two fires are attested, 654 AH /
  1256 and 886 AH / 1481, both pre-Ottoman. The Majīdī rebuild is attributed to structural decay and
  an 1846 petition. A timeline showing an Ottoman fire would be showing something that may not exist.
- **The dome's three dates are three different things**: the first dome over the chamber is Mamluk,
  1279, and wooden; the structure standing today was built 1817–18; the **green** is 1837–38. The
  single most recognisable feature of the mosque is a 19th-century paint job.

If eleven eras exceeds the budget, the natural merges are 4 → 5, 7 → 8 and 9 → 10. **The qiblah
turning is the one that must not be cut**: nothing else in the model explains why the building faces
the way it does, and it is the era the Qurʾān anchors. Each phase names the span it represents, so
no phase implies a single year.

### 4. One world at true relative scale; per-era framing, not one envelope

The first build is on the order of 30 m across (the reports disagree — the ledger fixes it); the
present complex is several hundred. No single orbit range serves both.

*Alternatives.* (a) One fixed envelope — either the early mosque is a speck or the modern one
overflows. (b) Scale the model per era — breaks the continuity that is the whole point: the visitor
must feel one place growing. Chosen: true relative scale, each era declaring its own `limits`
(`polMin/polMax/rMin/rMax/pan/yClear` — already supported and per-scene overridable) and its own
shot set with portrait endpoints, exactly as the battles do. Growth is carried by holding the
previous extent in frame across a cut.

### 5. The burial chamber: a closed volume, and a camera that refuses

The chamber is registered as a volume with no interior. It has no modelled inside, no opening that
reveals one, and it sits inside a keep-out volume so the eye cannot enter it. **It was walled in the
Umayyad rebuilding, 88–91 AH** — a deliberately non-rectangular enclosure — and has been sealed since
Qaitbay's reconstruction. Three are buried within it: the Prophet ﷺ (11 AH), Abū Bakr (13 AH) and
ʿUmar (23 AH; one source gives 24). The sealing is not a convention this model chooses to adopt; it
is the reason no interior can be shown at all. Where a shot reaches
it, the camera **approaches, holds and withdraws** — no revolution, and the chamber is never the
subject of a circling move. Reverence is expressed as camera behaviour, which is a thing only this
medium can do, and it is the same move the series already makes for the Prophet ﷺ: mark the
presence, never depict the thing.

*Alternatives.* (a) Model the interior from the early textual descriptions — it would be the only
invented element in the series, and no verified visual record of that interior exists. (b) Treat the
chamber as an ordinary volume with a label — says the least but also means the least.

**Settled with the owner: the restraint stops at the authored camera.** A keep-out volume keeps the
eye out of the chamber; the authored shot approaches, holds and withdraws; and the idle turntable is
never centred on the chamber. Manual drag stays **fully free** — the visitor can still circle the
building. This is deliberate: build aj opened the camera envelope on the owner's instruction
("we have to give immersive real experience"), so holding free orbit off the chamber would carve
into a rule the owner fought to establish. Only the *automated* camera is restrained.

### 6. Keep-out volumes, not per-mesh collision

A small set of declared analytic volumes (boxes/cylinders) that the orbit resolves against.

*Alternatives.* (a) Raycast against geometry — a per-frame cost and the drag response becomes
unpredictable. (b) A curated camera corridor only — simple, but forbids the interior views and the
walkable Rawḍah floor the model wants. (c) Cascaded/physics collision — far beyond the need.
*Trade-off:* the volumes are approximate, so at grazing angles the camera may clip a thin element
such as a railing. Acceptable at maquette scale; recorded as a known limit.

### 7. Shadow coverage by declared extent, keeping one key and the frozen-shadow behaviour

A scene declares the extent of its structure and a map size from it, plus per-era `shadowFar`.

*Alternatives.* (a) Just raise `shadowBounds` and the map globally — the modern phase would pay for
every era. (b) Track the shadow frustum to the camera focus — best texel density, but a moving
frustum shimmers and it breaks build ad's frozen-shadow-when-paused optimisation. (c) Cascaded
shadow maps — correct, but a large engine change beyond this need. Chosen: (a) applied *per era* via
the existing options, so the early phases stay cheap. Revisit cascades only if a measured frame
demands it.

### 8. Interior key as a declared state, reusing the existing handles

`ENGINE.sky` already returns live `{sun, hemi, fill, rim, dome, stars, moonGlow, moonDisk}` handles,
and build ai already animates them across a timeline ("light travels").

*Alternatives.* (a) A separate interior renderer — duplicates the world. (b) Real-time GI — out of
budget. (c) Static baked interior lighting — a new pipeline for one model. Chosen: a declared
interior state that retunes the existing handles and reduces fog when the camera is under a declared
roof, so the interior reads as a change of key rather than a different world.

### 9. Figures: instanced faceless rows, and no imām

Reuses `ENGINE.crowd` instancing. Rows only, and **no leader figure in any era**, so nothing can
read as depicting the Prophet ﷺ. Present only where a phase needs scale, and in the modern eras.
*Trade-off:* the early eras read as empty architecture — arguably correct for a 1 AH courtyard
study, and the register can say so.

### 10. Flat pavement, reused heightfield

The subject is built fabric on the Madinah plain; the heightfield's sand palette, ripple normal and
dune fbm are wrong. The heightfield already accepts a flat `heightAt`, a `material` override and a
`colorAt` hook, and keeps the under-floor lid and the `ctx.heightAt` sampler the orbit camera stands
on. Use it rather than adding a second ground system.

### 11. The subject is the building, not the precinct

The final era covers the mosque's own fabric — the prayer halls, the domes, the minarets, the roof —
at its true modern scale. The piazzas, gates and surrounding complex are out of frame.

*Alternatives.* Showing the full modern complex conveys the site's true extent and sharpens the
contrast with 1 AH, but multiplies the geometry and puts the mobile budget under real pressure for
scenery that is not the subject. A treated ground plane conveying the precinct's footprint without
detailing it was also considered; it can be added later without disturbing anything structural.
Settled with the owner: **the building only.**

## Risks / Trade-offs

- **[The register can be bypassed]** → the scene composes eras only from registered element
  builders; a probe asserts no element appears in a phase earlier than its introduction.
- **[Two representations of the 1 AH mosque]** (`masjid.js`, `hijrah.js`) → the masjid register is
  the source of truth and carries the `HIJ-029` note; reconcile after the Hijrah lands.
- **[Raised shadow extent costs mobile]** → declared per era, so only the modern phases pay; measure
  at 390×844.
- **[Collapsing eras could imply a single date]** → every phase names its span, in the ledger and on
  the plate.
- **[Engine edits collide with the in-flight Hijrah work]** → `built-space` is additive and default-
  off, but `app/js/engine.js` is currently modified in the working tree by the parallel work.
  Coordinate the landing before editing it; until then the work is confined to new files.
- **[The model contradicts a widely repeated account]** — the chambers' removal is commonly placed
  in the 1950s, and this model stages it in 88–91 AH. → The ledger carries the correction with its
  sources; the proposal records the discrepancy; a reviewer meets it deliberately rather than being
  surprised by it. This is precisely the case the project's "never silently upgrade a report" rule
  exists for, and getting it right is part of what the model is for.
- **[Sources for architecture are weaker than for events, and the numbers are converted]** → the
  register's grades are explicit, an unknown date is stored as unknown, and the model omits rather
  than guesses. Pre-modern areas come in two incompatible sets and are rendered as ranges. Metre
  figures whose cubit basis is unstated are marked "reported, approximate" — the 1 AH mosque's
  ~30 × 35 m reconciles with the cubit reports only if the cubit is ≈0.51 m, and that reconciliation
  is arithmetic, not a sourced claim.

## Migration Plan

Additive; no data migration. Landing order:

1. **Ledger + feature register** (`data/ledger/masjid.json`) — new file, safe while the Hijrah is in
   flight.
2. **`built-space` engine additions** — additive and default-off, but edit `app/js/engine.js` only
   after the Hijrah lands or in coordination with it.
3. **Scene, page, route** — `app/js/masjid.js`, `app/js/masjid-page.js`, `app/masjid.html` are new;
   `models.json`, `scripts/build-routes.mjs` and the gate door are deferred to the same moment.
4. **Docs and the build cut** — `AGENTS.md`, `README.md`, `PROGRESS.md`, cache tokens — after the
   Hijrah lands and the series count moves to nine.

**Rollback:** the model is a new route; removing the door and the route file reverts the visible
surface. The `built-space` additions are opt-in and default-off, so they may remain even if the
model is pulled.

## Open Questions

- **Should the feature register become a shared capability?** Defer until a second building model
  exists; generalising from one user would guess at the abstraction.
- **The per-era element inventory** — fixed by the ledger verification pass, not a design unknown.
