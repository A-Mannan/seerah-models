# Spec Delta

## Purpose

The two mapping surfaces of the Atlas — the drawn Ḥijāz sheet and the in-engine 3D survey — what
each one shows, which control opens which, and how a visitor gets from one to the other.

## ADDED Requirements

### Requirement: The map control opens the drawn sheet
The control labelled as the map SHALL open the drawn Ḥijāz sheet. A visitor who presses "map" SHALL
NOT be given a 3D view, on any field.

#### Scenario: The visitor presses map
- **WHEN** the visitor activates the map control on a model page
- **THEN** the drawn sheet opens
- **AND** the sheet is titled and labelled as a drawing of the Ḥijāz

### Requirement: The 3D survey has its own control
The 3D survey SHALL be entered through a separate control with its own label and icon, distinct from
the map control in position, wording and shape, so that neither surface is mistaken for the other.

#### Scenario: The two controls sit side by side
- **WHEN** the top bar is inspected on desktop or phone
- **THEN** the map control and the survey control are both present and both labelled
- **AND** neither overlaps the brand or the other controls

### Requirement: The doors run both ways
The drawn sheet SHALL offer a way into the 3D survey of the same field, and the 3D survey SHALL
offer a way back to the drawn sheet. Taking a door SHALL land the visitor in the other surface for
the same field, not on a different field and not on a dead end.

#### Scenario: Sheet to survey
- **WHEN** the visitor activates the sheet's survey call to action
- **THEN** the sheet closes and the survey opens on the same field
- **AND** focus moves to the survey control

#### Scenario: Survey to sheet
- **WHEN** the visitor activates the survey's sheet control
- **THEN** the survey closes and the drawn sheet opens
- **AND** the sheet is focused on the same field

### Requirement: The sheet covers every live field
The drawn sheet SHALL show every field that is live, in dated order, and SHALL mark the field the
visitor is currently in. A field SHALL NOT appear in the sheet before it has a live page, and a live
field SHALL NOT be missing.

#### Scenario: The eighth field goes live
- **WHEN** the Hijrah page ships
- **THEN** the sheet lists eight fields
- **AND** the Hijrah is marked as the field in view

### Requirement: A road field opens on the whole road
A field that is a journey rather than a single site SHALL open its sheet on the whole route, while a
single-site field SHALL open on a close crop of its site. On a narrow viewport a road field MAY open
on a portrait crop that still reads as a road.

#### Scenario: The Hijrah sheet opens on a desk
- **WHEN** the visitor opens the sheet on the Hijrah
- **THEN** the sheet frames the whole route from Makkah to Madīnah
- **AND** the other fields do not crowd the road

#### Scenario: The Hijrah sheet opens on a phone
- **WHEN** the visitor opens the sheet on the Hijrah at 390×844
- **THEN** the route fills the portrait frame
- **AND** the start and end of the road are both legible

### Requirement: Each surface says which surface it is
The sheet and the survey SHALL each name themselves in their own copy, so a visitor always knows
whether they are looking at a drawing or at the model.

#### Scenario: The survey is open
- **WHEN** the survey overlay is shown
- **THEN** it reads as the 3D survey of the road
- **AND** it offers the sheet by name
