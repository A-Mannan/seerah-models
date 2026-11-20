# Spec Delta

## Purpose

Provides an auditable low-poly human figure and equipment system in which anatomy, movement, ground contact and weapon contact are authored together, without weakening faceless depiction or instanced-crowd constraints.

## ADDED Requirements

### Requirement: Intrinsically faceless original figure
Every candidate human figure SHALL be original or rights-cleared for its exact use, anatomically low-poly rather than dominated by unmodified primitives, and free of facial features and face textures by geometry and material inspection.

#### Scenario: All-angle identity and face review
- **WHEN** the anonymous fighter is inspected from front, sides, rear and action close-ups
- **THEN** it reads as a carved human figure with no eyes, nose or mouth
- **AND** no named person, Prophet depiction, imported face layer or concealed facial submesh is present

### Requirement: Articulated human action
Walking and fighting SHALL articulate human hips, knees, shoulders and elbows with readable foot placement, balance and weapon movement; an animal clip or unrelated human animation SHALL NOT be retargeted automatically.

#### Scenario: Advance and strike
- **WHEN** the fighter advances and performs a sword or spear action
- **THEN** the legs alternate through a human gait and the arms visibly drive the staged action
- **AND** the silhouette remains coherent at the specified close and distance views

### Requirement: Pure action state and seeking
Body, equipment and projectile state SHALL be reconstructible from absolute action time and distance without accumulated wall-clock combat state. Identical states reached by seek, replay, pause or any supported rate SHALL match within a documented numerical tolerance; reduced motion SHALL produce a composed still.

#### Scenario: Shuffled seeks and supported rates
- **WHEN** one absolute pose is reached through shuffled seeks or playback at 0.5×, 1×, 1.5× and 2×
- **THEN** the joint, attachment, string and projectile states agree numerically
- **AND** reducing motion produces a composed static frame without autonomous gait or projectile progression

### Requirement: Ground and equipment contact
Planted feet SHALL meet the supplied ground sampler without unlabelled skating or interpenetration. Weapon grips, shield mounts and other held equipment SHALL stay at their explicit hand or body anchors throughout action and seeking.

#### Scenario: Walk and melee contact probe
- **WHEN** supported stance and melee frames are sampled on flat and uneven ground
- **THEN** foot-to-ground and hand-to-anchor errors remain within documented contact tolerances
- **AND** a failed sample is reported rather than concealed by camera placement

### Requirement: Unified bow and arrow contact
During a bow draw, the drawing hand, string draw point and arrow tail SHALL share one changing contact point connected to both bow nocks. Release SHALL inherit that frame's transform and direction, with subsequent flight derived solely from absolute action state.

#### Scenario: Draw, hold, loose and replay
- **WHEN** the bow cycle reaches draw, hold, loose and later flight
- **THEN** pre-release contact remains coincident and the string returns to its nocks at loose
- **AND** the released arrow follows the same transform and trajectory after seek and replay, without an independently timed spawn

### Requirement: Equipment form and rights
Equipment SHALL have readable low-poly proportions and credible hand contact. Any reused asset SHALL have its author, source, price, licence, rights limits and hash recorded before use; missing rights or an unsuitable form SHALL block that asset rather than force a substitution.

#### Scenario: Equipment candidate rejected
- **WHEN** a weapon or shield is too expensive, malformed, unattached or lacking required rights evidence
- **THEN** it is excluded from the candidate and the result is recorded without purchasing or silently substituting another model

### Requirement: Near and mass representation cost
Near and mass representations SHALL use shared authored geometry and action definitions, while mass figures remain instanced or baked with no mixer per soldier. Both representations SHALL report evaluated triangles, calls and update behavior at desktop and portrait sizes.

#### Scenario: Formation cost comparison
- **WHEN** the near fighter and its formation representation are compared at the same action state
- **THEN** their silhouettes and gait remain compatible and mass motion follows absolute scene time
- **AND** the measured cost identifies whether the representation is suitable for any later field budget

### Requirement: Standalone visual and historical gate
A figure-language candidate SHALL pass a standalone still-and-motion review before replacing a live figure. Any later field adoption SHALL preserve ledger-backed counts, roles and existing approvals, and SHALL retain the previous representation as fallback.

#### Scenario: Candidate or field gate not approved
- **WHEN** visual, contact, rights, deterministic, ledger or performance evidence is incomplete or rejected
- **THEN** the corresponding public scene remains unchanged and the report names the failed gate

### Requirement: Auditable residual weaknesses
Each completed proof SHALL record all-angle and portrait captures, motion and contact results, active assets, costs, and the three weakest remaining visual issues. A clean render, repeated seek or emulated viewport alone SHALL NOT be presented as full acceptance.

#### Scenario: Closing proof review
- **WHEN** the prototype is presented as complete
- **THEN** every acceptance statement links to executed evidence and physical-device or unperformed checks are explicitly unverified
- **AND** the weakest results are fixed or remain clearly labelled rather than being hidden
