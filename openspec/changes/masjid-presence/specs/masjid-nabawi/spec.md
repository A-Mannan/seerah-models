# Spec Delta

## Purpose

Make the present era of the mosque present: the building must be identifiable as Masjid an-Nabawī
as it stands, the field must feel inhabited, and its materials must answer light.

## ADDED Requirements

### Requirement: The present era carries the mosque's modern signatures

The final era SHALL render the folding courtyard umbrellas, crescent-topped minarets, crowned
gate portals, the green dome's profile with its crescent, and the marble apron, so the building
is identifiable as the present Masjid an-Nabawī. Every added element SHALL be ledger-gated.

#### Scenario: Recognising the mosque
- **WHEN** the present era is viewed from the authored hero angle
- **THEN** the umbrella courtyard, the crescent minarets, the crowned gates, the green dome and
  the marble apron are all in frame
- **AND** every one of them traces to a graded ledger entry

### Requirement: The umbrellas fold and open with the morning

The umbrella canopies SHALL fold and spread as one movement driven from the phase clock: folded
at the era's start, open by mid-phase, so a scrub plays the morning. The model SHALL NOT assert
an umbrella count or an opening schedule.

#### Scenario: Scrubbing the morning
- **WHEN** the viewer scrubs across the present era
- **THEN** the canopies move from folded to open and back with the scrub position

### Requirement: The field is inhabited without narration

Era 10–11 SHALL carry a walking crowd of faceless figures in mixed dress with a gait, and the
sky SHALL carry birds. No figure SHALL be named, faced, or given a leader. The crowd SHALL move
while the model is paused.

#### Scenario: Watching from the plaza
- **WHEN** the model is paused at the present era
- **THEN** figures keep walking with a stride, and birds keep crossing

### Requirement: Materials answer light without washing the maquette

The scene MAY set a generated environment; reflectance SHALL be opt-in per part through an
additive engine parameter whose default leaves every other field unchanged. Mud brick SHALL stay
matte; modern marble and gold SHALL respond.

#### Scenario: Other fields are untouched
- **WHEN** any battle field boots
- **THEN** its materials carry the default reflectance and render exactly as before
