# Design

## Context

`app/js/masjid.js` builds each of the eleven eras in `buildEra(E)` and bakes the whole era into a
single vertex-coloured mesh, then `enterEra(i)` hides every era but the current one. The model
therefore changes by substitution: at the phase boundary the previous building is hidden and the
next one shown in the same frame. Draw calls are 6–7 per era and triangles 127k–271k.

The engine's label placer accepts a landmark list with a phase index and a time window
(`ph`, `tRange`), but has no way for a scene to show a label set conditionally on a mode.

## Goals / Non-Goals

**Goals.** Show what changed on every era change; let the viewer take the building apart to the
plan; make the ḥujurāt findable in every era in which they stand and explain their removal; keep
the burial chamber closed; keep the frame budget close to where it is.

**Non-Goals.** No interior furniture, no reconstructed rooms, no new historical claims. No change to
the shot language or the era spine. No forked UI: the control joins the existing deck.

## Decisions

### 1. Parts are the unit of change, and they are baked one mesh each

`buildEra` writes into named part groups instead of one group: `floor`, `trace`, `wall-s`,
`wall-n`, `wall-w`, `wall-e`, `roof`, `court`, `arcade`, `minarets`, `dome`, `domefield`, `slide`,
`chamber`, `hujurat`, `suffah`, `maqsura`, `minbar`, `palmtrunk`, `figures`, `misc`. Each part is
baked with `merge.bakeToMesh` and added to the era group.

*Why.* A block can only be animated independently if it is a separate draw call. Baking per part
costs about a dozen extra draw calls per era (measured target: under 24) and no extra triangles.
That is the price of the feature, and it is small against the engine's low-hundreds budget.

*Alternative rejected.* Keep one mesh per era and bake transition meshes per era pair. Ten pairs ×
three meshes is 30 extra full-building bakes — far more memory than a dozen live part meshes, and
it cannot animate a part that changes without replacing the whole era anyway.

### 2. "Unchanged" is measured, not declared

On an era change, a part is treated as steady only when its baked geometry signature matches the
previous era's same-named part. The signature is the vertex count plus a strided sum of positions;
identical builds produce identical sums because the builders are deterministic.

*Why.* A hand-maintained "steady parts" list would be a claim that can drift from the geometry, and
the whole point of the model is that claims are checked. The chamber, the palm trunk and the minbar
are steady because they are built from fixed coordinates; the ṣuffah is not, because it sits at
`N − 7.5` and moves with every northward expansion. The measurement gets that right without a list.

### 3. The transition is a rise and a sink, on the scene clock

Parts that appear lift from below the ground plane (`y = −bbox.max.y − 2`) to their place over
0.9 s, staggered 35 ms by part index; parts that go sink the same distance and are hidden. Parts
that stay are not touched. The transition is driven from the render frame, not the phase fraction,
so it plays while paused and survives a scrub; a new era change retargets it immediately.

*Why.* The engine's phases are a scrubbable clock; an assembly that only plays in real time would
break the moment the viewer drags the timeline. Driving it from `frame(f)` keeps it continuous and
makes a scrub read as a quick assembly rather than a cut.

### 4. Teardown is an exploded assembly, and it is transient

`T` (or the deck chip) raises the roof, dome field and sliding domes by 34 m, the four walls by
16 m, and the arcades by 8 m. Everything else stays: floors, courtyard, chamber enclosure, Rawḍah,
ṣuffah, maqṣūra, minbar, palm trunk, figures. Releasing the control returns every offset to zero over
1.1 s; changing era closes it first.

*Why.* Two references set the pattern: the teardown control opens the part that does the work and
lets the parts lift apart; the anatomy plate lifts an assembly and names it without a paragraph.
Transient is the important part — the model is a story about time, and a permanent cutaway would be
a different product.

**The chamber is never opened.** Its lift is the roof's, not its own; its box, grille and green band
stay closed, and no interior geometry is added (MAS-036 stays UNKNOWN, no interior).

### 5. Plan labels appear only while the building is open

`ENGINE.labels.place` gains one line: if an item carries `when` and the predicate returns false, the
label is hidden. `masjid.js` passes a predicate reading the teardown amount, and adds a plan set
(courtyard, ḥujurāt, ʿĀ'ishah's ḥūjra, chamber, Rawḍah, ṣuffah, maqṣūra) with no phase filter — the
set is true of the plan in every era where the element exists, and elements absent in an era are not
in that era's build.

### 6. Discovery: name the chambers where they stand, and say where they went

The ḥujurāt label keeps `ph: [0..5]`. A second label names ʿĀ'ishah's (RA) ḥūjra on the row for the
same eras, and the existing absorption beat in era 6 is joined by a short "they stood on the east
side until 88–91 AH" note so a viewer who arrives at the present era and scrubs back can find them.

### 7. Mobile gets the same control, as a chip

The deck already carries speed and restart; `T` is not a phone affordance. A small chip labelled
"take apart" / "اردو: کھولیں" sits with the tools, is 40 px tall on the phone, and is the only new
control. It is not a camera-preset row and does not change the model's header.

## Risks / Trade-offs

- **More draw calls.** A dozen parts per era, two eras live during a transition. Measured in the
  gates; if the frame cost regresses, the floor and trace parts merge first.
- **Parts too coarse to be honest.** If a wall part changes only in one bay, the whole wall lifts.
  Accepted for now: it is still a true statement ("the wall was rebuilt"), and the alternative —
  per-bay parts — is dozens of draw calls.
- **The signature can collide.** Two different builds with the same vertex count and sampled sum are
  possible in principle. The consequence is a block that does not animate; it cannot show a wrong
  building, because the era's own mesh is the one displayed.
- **Teardown and shots can disagree.** The authored shots were composed against a closed building.
  Teardown is only reachable while paused, and entering play closes it.

## Migration Plan

Additive and local to the mosque. `engine.js` gains the `when` predicate; no other scene passes it,
so every other field is untouched. The page keeps its route, build tag and plate.
