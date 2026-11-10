# Spec Delta

## ADDED Requirements

### Requirement: Blows land in pairs
When a strike is staged against a defender, the clash SHALL occur at the point where the blade
meets the defence, and both figures SHALL react on the same frame — the attacker through recoil,
the defender through a block, a stagger or a fall already planned by the scene.

#### Scenario: A ring fight exchanges blows
- **WHEN** two fighters in a ring exchange a strike
- **THEN** the clash happens where the blades meet, not behind or beside the defender
- **AND** the defender reacts on the same frame as the attacker's recoil

#### Scenario: A blow is not staged
- **WHEN** a fighter swings with no defender paired to him
- **THEN** the swing plays as an air stroke with no clash, no spark and no clash sound

### Requirement: A landed missile leaves a mark
A projectile that ends its flight SHALL end it at a place — ground, shield, palisade or post — and
SHALL remain visible there for a readable beat before it fades. A projectile SHALL NOT disappear in
mid-air.

#### Scenario: An arrow lands in the sand
- **WHEN** an arrow's flight ends on open ground
- **THEN** it sticks where it landed, with a dust puff on arrival
- **AND** it fades only after remaining legible in the frame

#### Scenario: The pool is exhausted
- **WHEN** every pooled projectile is in flight or still standing
- **THEN** the spawn is skipped rather than any standing projectile being removed early

### Requirement: Sound belongs to the contact
Every clash, thud and impact sound SHALL be triggered by the contact that produced it, not by a
phase timer. A muted, blocked or unbooted audio layer SHALL NOT suppress the visual; a reduced or
hidden visual SHALL NOT suppress the sound.

#### Scenario: Audio is off
- **WHEN** the page is muted or the audio layer never booted
- **THEN** the contact still produces its spark and dust
- **AND** no error is raised

#### Scenario: Scrubbing the timeline
- **WHEN** the clock is dragged backwards across a contact
- **THEN** the sound does not retrigger for a contact already heard in that pass
- **AND** dragging forwards across it plays it once

### Requirement: Ranks press without interpenetrating
Horsemen in adjacent ranks of a charge SHALL NOT pass through one another. A rank SHALL carry a
lateral offset and a small speed variation so the line reads as a mass under pressure.

#### Scenario: A charge closes
- **WHEN** a massed cavalry charge is framed from the side
- **THEN** no horse geometry occupies another horse's space
- **AND** the line still reads as one pressing body rather than ranks of independent riders

### Requirement: Contact never decides the ledger
Contact SHALL NOT change who falls, how many fall or when. The scene's plan and the battle's graded
ledger SHALL remain the sole authority for casualties; contact changes only what a blow looks like.

#### Scenario: A staged exchange
- **WHEN** contact choreography is added to a phase
- **THEN** the number and identity of the fallen are unchanged from the phase's existing plan
- **AND** no new historical claim is implied by the staged blows