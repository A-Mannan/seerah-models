# Design

## Context

The shared engine (`app/js/engine.js`) already carries the renderer boot, dawn sky, heightfield and
ground, prop kit, merge pass, instanced crowd, HTML label layer, camera director with clock/orbit/
shots, particles and the runner. Seven fields ride it as scene modules that supply layout, plans,
choreography, shots and copy.

Those seven are battles: a bounded field, two lines, a clash. The Hijrah is not — it is 1,159 units
of road from Makkah to Madīnah, eight stops, and a journey. Two consequences drive this design:
the field must be *continuous* (a battle can cut between camera setups; a journey cannot), and the
same world must be legible at two very different scales — a camel at three metres and a road at
1,700.

See `proposal.md` — Why for the motivation, and the two delta specs for the behavioural contract.

## Goals / Non-Goals

**Goals:**

- A scene module that the existing engine supports without forking it.
- One world that serves both the film and the survey, so the survey can never drift from the scene.
- Motion that survives close inspection: a real gait, a real pace, no skating.
- Two mapping surfaces that are each honest about what they are and reachable from each other.
- The same mobile and draw-call discipline the battle fields already hold.

**Non-Goals:**

- A second renderer, a separate map scene, or a diagram drawn twice.
- A general-purpose GIS or route editor.
- Changing `battle-visual-quality` behaviour for the battles.
- Any narration, article, info card or reference layer.

## Decisions

### The survey is a mode of the same world, not a second model

`BATTLE.setMap(true)` flips `MAP.on` and rebinds the camera director's home, fog, sky and light
parameters; the route ribbon, station hardware and caravan token are built once, in scene space,
and simply become visible. The alternative — a separate low-poly map scene — was rejected because
it duplicates the terrain, invites drift between map and film, and doubles the download. The cost is
that survey dressing must be carefully reverted on exit, which the design handles explicitly (see
the lighting and shadow decisions).

### One continuous heightfield with site shelves

`landHeight(x, z)` composes the Makkah bowl, the granite ring, the Thawr massif and its cut cave
bench, the escarpment, the coastal plain, dunes and ḥarrah, then `heightAt` blends the graded road
and cuts the cave bench *after* the road so the ledge survives. Qubāʾ and Madīnah sit on raised
shelves rather than at datum zero.

This is why cameras are authored against a flat datum and then lifted: `liftShots` adds
`heightAt()` per camera point, and for the three built sites it lifts to a single shelf datum
instead, so a camera standing on the slope below Qubāʾ still frames the mosque rather than sinking
into the hillside. The first pass lifted every point independently and buried the architecture; the
single-datum rule is the fix.

### Route parameterisation, and a gait driven by it

The road is a polyline with arc-length parameterisation (`routeAt`, `RTOTAL = 1159`) and station
fractions (`STATION`). Anything that travels the road asks `routeAt(s)` for position and tangent, so
the caravan token, the camel pair and the survey token all agree on where the road is. A camel's
stride is matched to its ground speed rather than to wall-clock time, which is what stops the feet
sliding when the film is at 0.5× or 2×.

Alternative considered: keyframed camel motion along the road. Rejected — it cannot hold at four
speeds or survive a seek.

### Survey camera home is authored per aspect, not scaled

The survey needs two different compositions: a desk landscape that reads the whole road with the sea
to the left, and a portrait frame at 390×844 that cannot use the same orbit without wasting the top
half of the screen. `surveyHome()` returns a target, radius, azimuth and polar angle per aspect
rather than one home with a multiplier. The numbers were solved against the eight station anchors
with a projection helper and then checked in stills, because a phone survey that leaves a blank
upper third is a composition failure no amount of label clamping fixes.

### Two surfaces, two controls, two doors

The "map" control is restored to its old meaning — the drawn Ḥijāz sheet — and the 3D survey gets
its own control: a cube icon, the words "3D survey" (short form "3D" on phone), and a distinct
position. The sheet's head gains a "3D survey" call to action; the survey overlay gains a "the drawn
sheet" button. The sheet opens the Hijrah on the whole road on a desk (a route is not a point) and
on a portrait crop on a phone (where the road runs north and the frame is tall). `FOCUS_PHONE` was
added because the existing `FOCUS` model assumed a landscape sheet.

Rejected alternative: one button that toggles between the two surfaces. It hides one surface behind
the other and repeats the original fault — a visitor cannot see that both exist.

### Labels: projected HTML, phase-gated, clamped

Labels are HTML in a HUD layer projected from world anchors each frame, with per-label phase gates,
`tRange` windows, priority and collision rejection. On a phone the projected x is clamped inside the
frame before layout, because a label whose anchor is just off-screen otherwise drags its text out of
the viewport. Land-name labels (`is-land-name`) carry the place names; event labels carry the claim
and its ledger id.

### Survey dressing: pale document light, and shadows only when close

Entering the survey swaps the dawn rig for a pale, high, low-contrast "document" light: sky
`0x7e94a5`/`0xe6d8bf`, hemisphere raised, sun softened and rotated, fog pulled in, stars and moon
off. The sea is muted so it does not out-shout the brass route.

Shadows are the expensive part. Enabling them across a 2,400-unit orbit is wasteful and produces
mush, so `wantShadow = orbit.r < 700`; `MAP.shadowWarm` keeps `shadowMap.needsUpdate` alive through
the flight and 0.7 s after it, so the close-up is not half-shadowed on arrival. `MAP.shadowOn` is
reset in `setMap` so a survey session cannot leak the setting into the film.

### The route ribbon is a layered drape, not a line

Three stacked ribbons — a wide additive halo, a bed, and a bright core — are draped onto
`heightAt` rather than drawn as a `Line`, because a line has no width at survey distance and reads
as a scratch. The halo gives the brass a bloom against pale ground; the core does the reading. The
layers are merged into one geometry and kept in `MAP.ribbons` so the close-up fade can lower their
opacity as a group.

`closeK = 1 - smoothN(orbit.r, 420, 900)` fades ribbon, hardware, token, trail and halo as the
camera descends, so a station close-up shows the model and not a map drawn over it.

### Merging and instancing stay the budget

Houses, palms, rocks, tents and the mosque merge through `merge.collectMergeable`; the crowd stays
instanced; the survey hardware merges into a single group. Anything carrying vertex colour (the
perimeter skirt) sets `userData.keep = true`, because `merge.isMergeable` bakes per-vertex colour
from `material.color` and would flatten it otherwise.

### Ledger-first authoring

`data/ledger/hijrah.json` is written and graded before the scene cites it: 32 entries, `CERTAIN` only
where a canonical anchor and the spine agree, `REPORTED` for the spine alone, `DISPUTED` and
`UNKNOWN` where the reports conflict or say nothing. Labels cite ids. The ledger stays
`awaiting_owner_review`; the page ships for review, not as approved history.

## Risks / Trade-offs

- **The survey shares the director and lighting with seven live fields** → every survey change runs
  the other pages' probes; `setMap` resets sky, fog, shadow and camera limits on exit.
- **The gate is static HTML while the route is generated** → the eighth door is a hand edit in
  `index.html` that must be checked against `models.json` and `hijrah/index.html`, and the "seven
  fields" copy updated in the same pass.
- **Two mapping surfaces can still be confused** → the controls differ in icon, wording and
  position, each surface names itself, and the doors are verified by probe in both directions at
  both viewports.
- **Labels collide at eight stations on a 390 px frame** → priority, phase gates and in-frame
  clamping; verified with a probe that reports labels outside the viewport rather than eyeballing.
- **Architecture on a shelf can be buried or read as a shed** → the single shelf datum for cameras,
  plus explicit legibility passes on Qubāʾ (enclosure, taller qibla wall, visible front columns,
  woven roof) and the Madīnah mosque.
- **Headless rendering runs at 2–3 fps** → probes wait for settle and trust stills over mid-flight
  numbers; `mapInfo().stops.vis` can read low while the still is correct.
- **The phone survey leaves an empty upper third** → portrait home solved against the station
  anchors, with the map plate sized to the composition rather than the other way round.

## Migration Plan

1. Land the scene, ledger, sheet and shell changes; generate `hijrah/index.html`.
2. Wire the eighth door into the gate and update `models.json`, `README.md`, `PROGRESS.md`,
   `AGENTS.md`.
3. Run the gates: `node --check` on every touched script, design-taste `lint.mjs` and `inspect.mjs`
   for `app/hijrah.html`, and the `.taste-skill/probe-hijrah*.mjs` set at 1440×900 and 390×844.
4. Bump the build letter in every `app/js/*-page.js`, bump the `?v=` queries on all eight model
   pages and the gate, re-run `scripts/build-routes.mjs`, add one `PROGRESS.md` entry.
5. Commit locally. Do not push; ask the owner.

Rollback is the previous commit: the field is additive, and the only shared-file behaviour change is
the Hijrah branch inside `shell.js` and the route field inside `hijaz-map.js`.

## Open Questions

- Whether the pair of camels reads as a caravan at survey distance, or needs a longer train (3–5
  laden camels). Resolve from the re-shot survey stills; it does not change the specs.
