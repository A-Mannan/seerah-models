# Spec Delta

## Purpose

The Hijrah field: the Migration from Makkah to Madīnah rendered as one continuous, graded, walkable
road in the shared 3D engine — its historical claims, its motion, its eight phases and its cost.

## ADDED Requirements

### Requirement: Graded ledger is the only historical source
Every label, event and architectural claim in the field SHALL trace to an entry in
`data/ledger/hijrah.json`, and an entry SHALL NOT be upgraded, harmonised or invented to suit a
shot. A claim the ledger marks `UNKNOWN` or `DISPUTED` SHALL be rendered as such or not at all.

#### Scenario: A label is added
- **WHEN** a label or event is placed in the scene
- **THEN** it cites a ledger entry id
- **AND** its wording does not assert more than that entry's grade supports

#### Scenario: A disputed point is reached
- **WHEN** the scene reaches a point the ledger records as `DISPUTED`
- **THEN** the variant is shown as disputed
- **AND** the familiar account is not silently adopted

#### Scenario: The ledger is not yet approved
- **WHEN** the ledger status is `awaiting_owner_review`
- **THEN** the field may ship for review
- **AND** it SHALL NOT be treated as approved history

### Requirement: The Prophet ﷺ is never depicted, and no figure has a face
The Prophet ﷺ SHALL NOT appear in any form. Every figure SHALL be faceless — no eyes, nose or
mouth — and named Companions SHALL be marked by standards, weapons, labels or approved faceless
figures only.

#### Scenario: The caravan is framed close
- **WHEN** the camera comes within a few metres of the caravan
- **THEN** riders read as faceless forms
- **AND** no figure represents the Prophet ﷺ

### Requirement: One continuous road world
The field SHALL be a single terrain — Makkah and its granite ring, Jabal Thawr and its cave bench,
the escarpment, the coastal plain, dunes, ḥarrah, the Qubāʾ and Madīnah shelves and the sea — joined
by one graded road. Phases SHALL move along that road; the field SHALL NOT cut between unrelated
sets or reset the world between phases.

#### Scenario: Moving from the cave to the road
- **WHEN** the phase advances from the cave
- **THEN** the camera travels over continuous ground
- **AND** the terrain, road and landmarks persist across the cut

#### Scenario: The field is seen from above
- **WHEN** the survey orbit is high
- **THEN** the terrain reads as one relief block with a cut edge
- **AND** it does not read as a floating sheet

### Requirement: Motion is gait-driven, never sliding
Camels, riders and the convoy SHALL move by a stride matched to their travel speed, with a real
pace gait and two-bone leg motion. A travelling body SHALL NOT slide, skate or teleport, and a
stationary body SHALL NOT drift.

#### Scenario: The caravan walks the road
- **WHEN** the caravan advances along the route
- **THEN** each camel's stride matches its ground speed
- **AND** no camel slides with planted feet

#### Scenario: The film is paused
- **WHEN** playback is paused
- **THEN** travelling bodies hold their position
- **AND** no residual drift accumulates

### Requirement: Eight directed phases
The film SHALL run eight phases — night, the cave, the road, Surāqah, the tent, Qubāʾ, the entry,
Madīnah — each with one continuous directed camera move that carries that phase's story, and each
with a portrait framing authored for 390×844. Cameras SHALL stand on the relief they belong to, and
a phase's subject SHALL NOT be buried in the ground or hidden behind its own architecture.

#### Scenario: A phase plays on a phone
- **WHEN** a phase plays at 390×844
- **THEN** its subject is framed inside the safe area
- **AND** no label or control is clipped

#### Scenario: A phase reaches a built site
- **WHEN** the phase frames Qubāʾ, the entry gate or the Madīnah mosque
- **THEN** the building sits on its shelf at full height
- **AND** the camera reads the front of it, not its roof alone

### Requirement: Bilingual labels with honorifics
Every label SHALL be available in English and Urdu, the Urdu in Nastaliq, right-to-left, with Urdu
numerals, and SHALL carry the honorific the subject requires — ﷺ, (PBUH) or (RA). Labels SHALL NOT
collide, clip the viewport, or cover the subject they name.

#### Scenario: The interface is switched to Urdu
- **WHEN** the visitor selects Urdu
- **THEN** labels re-render in Nastaliq, right-to-left
- **AND** numerals and honorifics are correct
- **AND** the timeline runs right-to-left

### Requirement: Mobile interaction parity
The field SHALL be first-class at 390×844: portrait framing, safe areas, drag orbit with inertia,
pinch zoom, zoom-to-cursor, the same speed set, and no clipped labels or controls. A desktop
composition SHALL NOT be assumed to work in portrait.

#### Scenario: The phone is rotated to portrait
- **WHEN** the page loads at 390×844
- **THEN** every phase has a portrait endpoint
- **AND** the controls and labels fit without clipping

### Requirement: Draw-call budget on the phone profile
The field SHALL keep its crowd and props instanced or merged and SHALL measure draw calls and
triangles at 390×844. A change SHALL NOT regress the phone profile beyond the low hundreds of draw
calls.

#### Scenario: The phone profile is measured
- **WHEN** the scene runs at 390×844
- **THEN** draw calls stay in the low hundreds
- **AND** interaction remains responsive
