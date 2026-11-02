# Spec Delta

## Purpose

Lets a model on the shared engine place the camera inside and around built fabric: the eye is kept
out of walls, the sun's shadow covers a building rather than a battlefield's action zone, and a
roofed interior gets a key of its own.

## ADDED Requirements

### Requirement: Declarable keep-out volumes

A scene SHALL be able to declare keep-out volumes for built fabric. The camera SHALL NOT occupy a
position inside a declared volume, whether under an authored shot, free orbit, or zoom.

#### Scenario: Driving the camera at a wall
- **WHEN** the camera is dragged toward a declared keep-out volume
- **THEN** it stops or slides at the volume's face
- **AND** it never comes to rest inside the volume

### Requirement: Continuous keep-out constraint

Resolving a keep-out constraint SHALL move the camera continuously. It SHALL NOT teleport the camera,
invert the view, or leave the framing unable to recover.

#### Scenario: Pushing into a corner
- **WHEN** the camera is driven into a corner formed by declared volumes
- **THEN** the view moves continuously without a jump
- **AND** releasing the input returns usable framing

### Requirement: Shadow coverage at architectural scale

A scene SHALL be able to declare the extent of its structure and a shadow resolution sufficient to
cover it. Shadows SHALL NOT be clipped by a shadow frustum smaller than the declared extent.

#### Scenario: A colonnade at low sun
- **WHEN** the sun is low along a colonnade spanning the declared extent
- **THEN** each column casts a shadow across the floor
- **AND** no shadow is cut off at a frustum edge

### Requirement: Interior key

A scene SHALL be able to declare a roofed interior and give it a key of its own, independent of the
outdoor sky, so that surfaces under a roof remain lit by the declared interior key while the
exterior environment is unaffected.

#### Scenario: Standing under the roof
- **WHEN** the camera is under the roof of a declared interior
- **THEN** the modelled surfaces there are lit by the interior key
- **AND** the exterior light is unchanged

### Requirement: No regression for scenes that declare nothing

A scene that declares no keep-out volume, no shadow extent and no interior SHALL render as it did
before this capability existed.

#### Scenario: Booting an existing field
- **WHEN** an existing field boots
- **THEN** its draw calls and triangle counts are unchanged
- **AND** its camera behaves as before
