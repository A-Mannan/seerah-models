# Spec Delta

## Purpose

Make the mosque legible as a building that changes, not as eleven finished maquettes: an era change
assembles and disassembles the parts that actually changed, a teardown control opens the built form
to its plan, and the chambers of the Prophet's household stay findable in every era in which they
stand.

## ADDED Requirements

### Requirement: Era change assembles by part

On an era change, the scene SHALL keep the parts whose built geometry is identical in both eras in
place, raise the parts that appear, and sink the parts that disappear. It SHALL NOT hide a whole era
and show the next in the same frame when parts are shared.

#### Scenario: Watching the ʿAbbāsid enlargement
- **WHEN** the clock crosses from the Umayyad era to the ʿAbbāsid era
- **THEN** the north wall, the north roof bay and the north arcade rise into place
- **AND** the south wall, the courtyard, the chamber and the ḥujurāt row do not move

#### Scenario: The qiblah turning
- **WHEN** the clock crosses from the first build to the turning
- **THEN** the south and north walls change while the east and west walls, the chamber and the floor
  stay where they are
- **AND** no part of the building rotates

### Requirement: Steadiness is measured from the geometry

The scene SHALL decide whether a part is unchanged by comparing the part's own built geometry
between the two eras. A hand-written list of "steady" parts SHALL NOT be the authority.

#### Scenario: A part that only looks fixed
- **WHEN** a part is built from era-dependent coordinates, such as the ṣuffah at the rear wall
- **THEN** it is animated with the era it moves in
- **AND** a part built from fixed coordinates, such as the burial chamber, is not

### Requirement: Teardown opens the built form to its plan

The scene SHALL provide a control that lifts the roof and its domes, lifts the walls, and lifts the
arcades, leaving the plan readable: the courtyard, the chamber enclosure, the Rawḍah floor, the
ṣuffah and — in the eras in which they stand — the row of ḥujurāt. The control SHALL be reachable by
keyboard and by touch, and SHALL be transient: releasing it restores the era, and changing era closes
it.

#### Scenario: Taking the present mosque apart
- **WHEN** the viewer activates the teardown control at the present era
- **THEN** the roof and domes rise clear of the walls
- **AND** the walls and arcades rise above the floor
- **AND** the courtyard, chamber enclosure and Rawḍah remain on the floor, labelled

#### Scenario: Leaving teardown
- **WHEN** the viewer releases the control, or presses play, or changes era
- **THEN** every raised part returns to its built position
- **AND** the labels that belong to the plan are hidden

#### Scenario: Touch
- **WHEN** the page is used at 390×844
- **THEN** the teardown control is present, at least 40 px tall, and does not overlap the timeline
- **AND** activating it raises the same parts as the keyboard control

### Requirement: The burial chamber is never opened

Teardown SHALL NOT open the burial chamber, add interior geometry to it, or move its enclosure
independently of the roof. The chamber SHALL remain a closed volume under the lifted roof.

#### Scenario: Opening the building over the chamber
- **WHEN** teardown is active in any era
- **THEN** the chamber's walls, grille and lid remain closed and in place
- **AND** no interior surface is visible through them

### Requirement: The ḥujurāt stay findable and their removal is explained

The chambers SHALL carry a label in every era in which they stand. ʿĀ'ishah's (RA) ḥūjra SHALL be
named within the row. At the era in which they are absorbed, the scene SHALL state that they were
bought and absorbed in 88–91 AH, and that no standing chambers were removed in the twentieth
century.

#### Scenario: Arriving at the present era and scrubbing back
- **WHEN** the viewer scrubs from the present era back to any era from 1 to 6 AH
- **THEN** the chambers are labelled and visible as exterior volumes
- **AND** at 88–91 AH the absorption beat names the date and the objection

### Requirement: A scene may gate labels on a condition

The shared label placer SHALL accept an optional predicate on a label item and hide the item when the
predicate returns false. Scenes that pass no predicate SHALL render exactly as before.

#### Scenario: Plan labels outside teardown
- **WHEN** a label carries a predicate and the predicate is false
- **THEN** the label is hidden and its screen area is released to the other labels
- **AND** a label with no predicate is unaffected
