# Design

## Context

Build ao finished the anatomy: the mosque changes by parts, opens to its plan, and names its
chambers. What it does not do is look like the building it documents. The present era renders as
an un articulated box; the ledger carries the piazza but records it out of frame; the umbrellas —
the most photographed modern element of the mosque — are not in the ledger at all. The engine's
lighting is filmic (ACES + sRGB) and its material system is vertex-coloured Standard with flat
shading; the flatness comes from geometry and from materials with no environment response.

## Goals / Non-Goals

**Goals.** Era 11 must be identifiable as the present Masjid an-Nabawī from the hero angle:
umbrella courtyard, crescent minarets, crowned gates, green dome, marble plaza. The field must
feel inhabited and alive: people walking, birds, a morning that advances. Materials must respond
to light like materials.

**Non-Goals.** No textures loaded from files, no new dependencies, no skinned animation, no
interior (MAS-036 stays UNKNOWN), no change to earlier eras' architecture, no counted claims
about umbrella numbers. No figure with a face; no leader; the Prophet ﷺ never depicted.

## Decisions

### 1. Ledger first: MAS-045 carries the umbrellas

The folding umbrellas are a modern, well-attested feature (the SL Rasch convertibles of the
second Saudi expansion). A REPORTED entry (MAS-045) with sources is added, an `EL-umbrellas`
element record (era 11, render from-era), and the scene register mirrors them — the anatomy
probe's register-parity check keeps working. The EL-piazza note ("out of frame by design
Decision 11") is amended to record the new decision: the apron renders.

*Why.* AGENTS.md: every new visual claim is graded and sourced before it renders.

### 2. The umbrellas are one instanced canopy, driven by the phase

Eight umbrellas stand in the courtyard on baked poles (a new part, `umbrellas`, which the diff
transition raises in and teardown leaves grounded). The canopies are a single InstancedMesh —
one draw call — whose instances fold and spread from one scalar, `open01`, driven from the
phase: folded at dawn, open by mid-morning. The mechanism is documented (they open by day and
fold at night); the model demonstrates it without asserting a count or a schedule.

*Why.* Eight live meshes would cost eight draw calls and move identically; one instanced mesh
costs one and reads the same. The driver is the phase clock, so a scrub plays the morning.

### 3. A generated environment, opted in per part

The scene paints a small equirectangular dawn sky on a canvas, runs it through PMREMGenerator
once, and sets `scene.environment`. Reflectance is then a per-material scalar: `merge.bakeToMesh`
gains one optional `envInt` argument (default 0 = every existing call in every other field is
untouched). The mosque passes: modern marble 0.4, lead domes 0.3, mid eras 0.12, mud brick 0.05,
gold 0.9 with metalness. Ground and palms are dimmed explicitly.

*Why.* Reflection is what separates "white paint" from "polished stone" under a single key. A
canvas costs nothing, ships no assets, and PMREM runs once at boot.

### 4. The modern fabric gets grain, not wallpaper

A 256 px procedural canvas (blotches, faint veins) multiplies the vertex colours of era ≥ 10
walls, arcades and floors, with a matching faint bump. Contrast stays a few percent: at facade
scale a strong pattern would tile visibly and drag the model back to toy.

### 5. Crowds walk; they never slide

Era 10–11 gain an instanced crowd — robed, faceless, mixed white and dark dress — walking closed
loops on the plaza and through the courtyard: position along a path, a stride bob, a slight yaw
waddle. Two instanced meshes (bodies, heads), updated from the render frame. Birds are one
instanced mesh on lazy arcs. All of it runs while paused, like the turntable: the field breathes.

*Why.* The engine's own rule for battles — a crowd must have a gait, not slide — applies to
pilgrims. Instancing keeps it two draw calls.

### 6. The morning is staged

In the present era the sun climbs and warms through the phase while the umbrellas open; the
authored hero shot comes closer and lower so the crown line fills the frame. The atlas plate is
re-captured from the new build.

## Risks / Trade-offs

- **Draw calls at era 11** rise to about 24 main (16 baked parts + ground, palms, paving, sky,
  canopies, two crowd meshes, birds) plus a shadow pass. Against battles at 30–190 calls this is
  cheap; the anatomy budget was a measurement of the static split, and this change documents the
  new standing number.
- **Env map on everything** could wash the matte maquette. Per-part `envInt` and a deliberately
  dim painted sky keep mud brick matte and only let stone and gold respond.
- **Umbrella/crowd keep-outs** are not added: the poles are thin, the canopies sit at 17 m, and
  being under the umbrellas is a view worth keeping. Orbit may clip a canopy edge; accepted.
- **The piazza note amendment** touches a ledger rendered decision; it is recorded in the entry,
  not silently, for the owner's review gate.
