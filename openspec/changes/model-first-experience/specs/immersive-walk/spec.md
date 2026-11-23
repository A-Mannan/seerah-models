# Spec Delta

## Purpose

Immersive walk is an opt-in ground-level viewing mode that lets a visitor stand on a field's represented ground and move safely without changing the historical scene, inventing an identity or exposing unsupported interiors.

## ADDED Requirements

### Requirement: Opt-in walking mode

The experience SHALL offer walking as an explicit, reversible mode alongside the existing orbit and phase-camera experience.

#### Scenario: Enter and leave
- **WHEN** the visitor selects the walk control in a field where walking is enabled
- **THEN** the camera enters a ground-level view at a safe spawn and a clearly labelled return-to-orbit control is available

#### Scenario: Walk disabled
- **WHEN** a field has not been approved or supplied with safe walking bounds
- **THEN** the walk control is absent or disabled and the existing orbit and phase cameras behave as before

### Requirement: Anonymous visitor

Walking SHALL represent an anonymous viewpoint and MUST NOT add an avatar, named identity, weapon, combat action, quest, score or role-playing character.

#### Scenario: Visual inspection
- **WHEN** walking in any enabled field
- **THEN** no visitor body, face, weapon or game interaction prompt appears in the view

### Requirement: Ground contact and eye height

The walker SHALL follow the scene's represented ground at a human eye height and MUST NOT float, fall through terrain or change height unrelated to the ground.

#### Scenario: Uneven ground
- **WHEN** the visitor walks across a slope, dune or step that the field represents as walkable
- **THEN** eye height is maintained above the local ground and measured clearance remains within the walking tolerance

#### Scenario: Unsupported drop
- **WHEN** the visitor approaches an opening, trench or well without a supported walkable surface
- **THEN** movement is blocked or bounded rather than allowing a fall through or across it

### Requirement: Collision-safe movement

Walking SHALL resolve movement against the scene's declared walking bounds, built volumes and closed interiors before applying the resulting ground height.

#### Scenario: Wall contact
- **WHEN** the visitor walks into a wall, fort face, tent, large rock or other registered obstacle
- **THEN** the visitor is stopped or slid along it without passing through it, including at high frame-time steps

#### Scenario: Closed interior
- **WHEN** the visitor reaches the burial chamber, an unsupported house or fort interior, the cave bench or another closed volume
- **THEN** entry is prevented and no interior geometry is exposed

### Requirement: Desktop controls

Walking SHALL be operable by keyboard and mouse, with an always-available exit and no mandatory pointer capture.

#### Scenario: Keyboard movement
- **WHEN** the visitor presses the documented movement keys while walking
- **THEN** movement follows the current view direction and the documented exit control returns to the prior orbit or shot framing

#### Scenario: Pointer lock refused
- **WHEN** the browser refuses pointer lock or the visitor presses Escape
- **THEN** walking remains usable by drag-look and the visitor is not trapped in the mode

### Requirement: Touch controls

Walking SHALL provide thumb-reachable movement and look controls on a touch screen without interfering with page or interface gestures.

#### Scenario: Two-thumb movement
- **WHEN** the visitor uses the left touch pad to move and the right pad to look
- **THEN** movement and look operate simultaneously without triggering pinch zoom, scene drag, transport or dialog controls

#### Scenario: Touch layout change
- **WHEN** the device rotates or the viewport changes while walking
- **THEN** touch zones and camera framing update without losing the walk state or firing an unintended control

### Requirement: Mode, time and phase changes

Entering walking SHALL pause the cinematic camera director, and phase or era changes SHALL relocate the walker safely before geometry changes.

#### Scenario: Phase change during walk
- **WHEN** a scrub, replay or era transition moves the field to a new phase while walking
- **THEN** the walker is placed at that phase's safe spawn or the walk exits before the geometry changes, and no mid-geometry teleport or camera capture occurs

#### Scenario: Return from a hidden tab
- **WHEN** the page resumes after a period in a hidden or frozen state
- **THEN** accumulated time is not applied as one movement step and the visitor remains on supported ground

### Requirement: Motion and sensitivity

Walking SHALL respect reduced-motion preferences and provide restrained, consistent look and movement sensitivity.

#### Scenario: Reduced motion
- **WHEN** the operating system requests reduced motion
- **THEN** head bob, impact shake and automatic camera sway are removed while walking and exit remain usable

### Requirement: Honest ground-level presentation

Walking SHALL preserve existing labels, honorifics, Urdu and right-to-left presentation, and MUST NOT add historical captions, narration, information cards or scenes that the field does not already represent.

#### Scenario: Eye-level labels
- **WHEN** the visitor walks past a labelled place
- **THEN** the existing label remains readable or yields through the existing label placement, without new explanatory text or a face or Prophet depiction appearing