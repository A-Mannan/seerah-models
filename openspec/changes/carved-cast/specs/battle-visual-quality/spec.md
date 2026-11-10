# Spec Delta

## MODIFIED Requirements

### Requirement: Carved-maquette visual language
The scene SHALL use sculpted, tapered forms and matte materials rather than unmodified primitives; forms SHALL be authored geometry whose triangle budget is spent on silhouette rather than segment count; one warm dawn key light with long shadows; cool sky fill; atmospheric haze; and a restrained post grade. The sand, tents, wells, palms and figures SHALL share one coherent palette and silhouette language.

#### Scenario: A hero frame reads as a maquette
- **WHEN** the hero frame is rendered
- **THEN** figures, ground, well and tent read as one sculpted set
- **AND** no flat checker, untextured primitive or cone tent dominates the frame

#### Scenario: A mount at squad distance
- **WHEN** a massed squadron is framed at squad distance
- **THEN** the animal reads by neck arch, withers and haunch rather than by assembled spheres
- **AND** its triangles do not exceed the primitive it replaced

### Requirement: Figure-language acceptance gate
A change to the figure language — new geometry, new proportions or a new rig — SHALL be proven on a standalone frame test: candidate figure(s) against the field, light and props, playing a short advance → strike → hit beat, shown at hero, squad and mass distance. It SHALL NOT roll out scene-wide until the owner approves that frame.

#### Scenario: Reviewing the frame
- **WHEN** a figure-language candidate frame plays
- **THEN** the motion, figures and field can be judged together
- **AND** no scene-wide rollout starts until the owner approves

#### Scenario: Judging the candidate at every distance
- **WHEN** the candidate is shown at hero, squad and mass distance
- **THEN** the silhouette still reads at each distance
- **AND** the frame still plays the advance → strike → hit beat

### Requirement: Mobile performance budget
The visual rebuild SHALL keep the crowd instanced/LODed, heroes limited to the named cast, and the field batched. Draw calls and triangles SHALL be measured on the 390×844 profile; a replaced object SHALL NOT increase draw calls, and the mass tiers SHALL NOT increase triangles. The rebuild SHALL not regress the existing mobile interaction.

#### Scenario: Phone profile
- **WHEN** the rebuilt scene runs at 390×844
- **THEN** the hero frame and mass advance remain interactive
- **AND** draw calls stay in the low hundreds

#### Scenario: A mass tier after replacement
- **WHEN** a crowd or massed squadron is rebuilt from authored geometry
- **THEN** the field's triangle count at 390×844 is no higher than before
- **AND** no draw call has been added