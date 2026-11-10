# Spec Delta

## Purpose

The dev-time authoring contract for the series' 3D objects: what an authored geometry kit may be, how it reaches the bundle, the checks it must pass, and the cost it may spend. It owns every future object — figures, mounts, tents, forts, palms — so the same terms apply when the crowd and the fields are rebuilt.

## ADDED Requirements

### Requirement: Authored geometry ships without a runtime loader
Authored geometry SHALL reach the browser as bundled data, in the same manner as the ledgers. Scene boot SHALL stay synchronous: no kit SHALL require a network request, a loader parse or a new runtime dependency before the first frame.

#### Scenario: A field boots with kits present
- **WHEN** any field page loads
- **THEN** every authored kit is available before the scene builds
- **AND** the page issues no additional request per object and no new script dependency

#### Scenario: A kit is absent
- **WHEN** a kit key is missing or empty
- **THEN** the builder falls back to its primitive form
- **AND** the scene still boots, animates and frames correctly

### Requirement: Kits are faceless by construction
A kit SHALL be rejected at export if it can present a face. The export check SHALL require every head form to be a closed, featureless volume, and SHALL reject geometry, materials or part names that mark eyes, a nose or a mouth.

#### Scenario: A head with features is exported
- **WHEN** a kit contains a head with eye, nose or mouth geometry, a skin or face material, or a named facial part
- **THEN** the export fails and no bundle is written
- **AND** the failure names the offending part

#### Scenario: An approved head is exported
- **WHEN** the head is a closed cloth or helm volume with no facial geometry
- **THEN** the export succeeds and the part enters the kit

### Requirement: Occlusion is baked, not lit
A kit SHALL carry its ambient occlusion baked into the vertex colour it is merged with. No kit SHALL introduce an additional light, a shadow-casting helper or a per-object material to make its form read.

#### Scenario: A kit renders under the standing one-key light
- **WHEN** an authored kit renders in any field
- **THEN** its creases and undersides read darker without a new light
- **AND** it uses the same merged vertex-coloured material as the geometry around it

### Requirement: Replacing an object never costs more than it did
A replacement SHALL NOT increase draw calls for any object it replaces. The mass tiers — the crowd and the massed mounts — SHALL NOT increase triangles. Hero tiers MAY exceed the primitive they replace, within a budget stated per object and measured per field.

#### Scenario: A squadron is rebuilt with authored mounts
- **WHEN** the authored mount replaces the primitive in a massed squadron
- **THEN** the squadron's triangles do not grow
- **AND** its draw calls stay the same or fewer

#### Scenario: A named figure is rebuilt
- **WHEN** an authored champion replaces the primitive figure
- **THEN** the figure's draw calls fall
- **AND** its triangle count stays within the stated hero budget

### Requirement: A kit is proven before it is promoted
An authored kit SHALL stay in the prototype frame until the owner approves it. Only an approved kit SHALL be wired into a field's builders.

#### Scenario: A new kit is ready for review
- **WHEN** a kit is exported for the first time
- **THEN** it appears only in the standalone frame test
- **AND** no field module references it until an approval is recorded