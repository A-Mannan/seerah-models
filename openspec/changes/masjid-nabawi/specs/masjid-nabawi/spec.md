# Spec Delta

## Purpose

The Prophet's Mosque as a model that changes across fourteen centuries: each era renders only what
stood in its year, the household's chambers and their removal are shown, and the burial chamber is
marked but never entered.

## ADDED Requirements

### Requirement: Era phases from a graded spine

The model SHALL present the building's history as one phase per documented era, in chronological
order. Each era SHALL carry a graded ledger entry naming its patron, its physical change and its
source, and the era's date SHALL come from that entry.

#### Scenario: Opening an era
- **WHEN** an era phase is opened
- **THEN** the timeline names that era in English and in Urdu
- **AND** the era's date and patron come from its graded ledger entry

### Requirement: Feature-introduction register

Every architectural element the model renders SHALL be registered with the earliest date at which
it is attested at the mosque, carrying a source and a certainty grade. An element whose earliest
attestation cannot be established SHALL be registered as unknown rather than assigned a date.

#### Scenario: Registering an element
- **WHEN** an element is added to the model
- **THEN** it appears in the register with a source and a grade
- **AND** an element with no attestable date is marked unknown

### Requirement: Anachronism filter

A phase SHALL render only those elements whose registered introduction date is at or before that
phase's year. No element SHALL be rendered in an era that precedes its introduction, and no era
SHALL be dated from an element it did not contain.

#### Scenario: The first build
- **WHEN** the earliest era is rendered
- **THEN** no element introduced in a later era is present
- **AND** no niche miḥrāb, minaret or dome appears at that date

### Requirement: Burial chamber is a closed volume

The burial chamber SHALL be represented as a closed volume. It SHALL have no modelled interior, no
opening through which an interior is visible, and no camera position inside it.

#### Scenario: Inspecting the chamber
- **WHEN** any phase, authored shot or free camera position is inspected
- **THEN** no frame places the camera inside the chamber
- **AND** no interior geometry is visible through any opening

### Requirement: The camera approaches and withdraws

Where the model's shot reaches the burial chamber, the camera SHALL approach, hold and withdraw. It
SHALL NOT revolve around the chamber, and the chamber SHALL NOT be the subject of a circling move.
Free orbit SHALL remain unconstrained by the chamber beyond the declared keep-out volume.

#### Scenario: The chamber beat
- **WHEN** the shot that reaches the chamber plays
- **THEN** the camera approaches the chamber and holds
- **AND** it withdraws without completing a revolution around the chamber

#### Scenario: The idle turntable
- **WHEN** the model rests paused and the turntable drifts
- **THEN** the chamber is not the centre the drift turns on
- **AND** the drift does not carry the camera around the chamber

### Requirement: The Rawdah is a walkable floor

The Rawḍah SHALL be represented as a marked floor area which the camera may occupy, and its extent
SHALL come from a graded ledger entry rather than from an assumption.

#### Scenario: Standing in the Rawdah
- **WHEN** the camera is placed within the Rawḍah
- **THEN** it stands inside the marked area
- **AND** the marked extent matches its ledger entry

### Requirement: Chambers are exteriors and their absorption is a beat

The chambers of the Prophet's household SHALL appear as exterior volumes with no modelled interior
in every era in which they stood. Their absorption into the mosque SHALL be staged as a beat inside
the era the evidence places it in, and they SHALL be absent from every era after it.

#### Scenario: The chambers across the timeline
- **WHEN** the eras are played in order
- **THEN** the chambers stand as exterior volumes until the era of their absorption
- **AND** they are absent from every era after it
- **AND** the era of absorption is dated from a graded ledger entry

### Requirement: Qiblah axis

The model SHALL place the qibla wall on the north side in the earliest era, facing Bayt al-Maqdis.
It SHALL stage the turning to the Kaʿbah without rotating the building: in the turning era the south
wall becomes the qibla, the south door closes and a north door opens.

#### Scenario: The turning
- **WHEN** the earliest era is rendered
- **THEN** the roofed bays and the qibla wall are on the north side
- **AND** when the turning era plays, the qibla moves to the south wall while the building's
  rectangle is unchanged

#### Scenario: Inspecting any later era
- **WHEN** any era after the turning is rendered
- **THEN** the qibla wall is the south wall
- **AND** no era presents the building rotated to achieve it

### Requirement: No imam, faceless rows

Figures SHALL appear only as instanced faceless rows, and only in eras where they carry scale. No
imām, leader or named figure SHALL be shown in any era, and the Prophet ﷺ SHALL never be depicted in
any form.

#### Scenario: Inspecting the congregation
- **WHEN** a close frame of any congregation is inspected
- **THEN** no figure shows eyes, nose or mouth
- **AND** no figure stands in a leading position before the rows

### Requirement: Nothing beyond the record

Where the record is silent on an element's form, the model SHALL omit the element rather than supply
a plausible reconstruction, and any disputed dimension or date SHALL be shown as a range rather than
as a single value.

#### Scenario: An element with no attestable form
- **WHEN** an element's form cannot be sourced
- **THEN** it is absent from the model
- **AND** no plausible form is substituted for it

### Requirement: Bilingual labels

Every era, the burial chamber, the Rawḍah and the chambers of the household SHALL carry labels in
English and in Urdu, with Nastaliq, right-to-left direction and Urdu numerals.

#### Scenario: Switching language
- **WHEN** the visitor switches to Urdu
- **THEN** every label, era name and legend switches together
- **AND** the timeline runs right-to-left with Urdu numerals

### Requirement: Mobile performance budget

The model SHALL keep the built fabric instanced and merged, and SHALL be measured at 390×844. Draw
calls and triangles SHALL stay within the series' budget and the interaction SHALL remain responsive.

#### Scenario: Phone profile
- **WHEN** the model runs at 390×844
- **THEN** every era remains interactive
- **AND** draw calls stay in the low hundreds
