# Spec Delta

## Purpose

Makes horses, camels and later riding animals readable as distinct, weight-bearing animals rather than primitive props, while preserving historical staging, faceless depiction, route compatibility and measurable performance.

## ADDED Requirements

### Requirement: Asset rights gate
Every mount asset and dependency SHALL have its author, source, licence, acquisition price, web use, derivative use, standalone redistribution rights and SHA-256 recorded before inclusion; missing or incompatible rights SHALL block inclusion.

#### Scenario: Candidate lacks redistribution permission
- **WHEN** a candidate does not permit the repository's standalone web and derivative distribution
- **THEN** it is rejected and neither its binary nor an unapproved derivative is shipped

#### Scenario: Candidate passes acquisition review
- **WHEN** an original or third-party mount is acquired
- **THEN** its receipt or licence text, source and optimised hashes, counted geometry and animation inventory, and validation report are saved before integration

### Requirement: Depiction and ledger preservation
Mount integration SHALL add no facial features, Prophet depiction or unapproved named-person figure, and SHALL preserve the staged rider presence and animal roles stated by the applicable graded ledger entry.

#### Scenario: Hijrah proof
- **WHEN** the Hijrah pilot renders Suraqah and the road caravan
- **THEN** only Suraqah is the faceless horse rider authorised by HIJ-018 and the she-camels remain unridden under HIJ-003, HIJ-015 and HIJ-027

#### Scenario: Imported facial content
- **WHEN** a source model or texture supplies facial features prohibited by the Atlas rules
- **THEN** the candidate is not shown publicly until the offending content is removed and the no-face review passes

### Requirement: Owner-approved proof before replacement
A new mount language SHALL pass a standalone proof against actual field light and terrain, in still and motion, before replacing any live mount; a failed or unreviewed proof SHALL leave the live scene unchanged.

#### Scenario: Pilot rejected
- **WHEN** the owner rejects the horse/rider or camel proof or its evidence remains incomplete
- **THEN** rollout stops for that animal and the report labels the failure rather than declaring completion

### Requirement: Species-readable anatomy
Horse and camel silhouettes, proportions, head and neck carriage, limb articulation and tack SHALL remain distinguishable at a measured 20 m camera distance and in close-up at both reference viewports.

#### Scenario: Two animals under one light
- **WHEN** horse and camel proof plates are reviewed at 100% at desktop and portrait sizes
- **THEN** each animal is identifiable without relying on its label and no primitive or toy-like assembly dominates its read

### Requirement: Deterministic species-specific motion
Horse and camel locomotion SHALL use separate observed poses and timings, SHALL follow path speed rather than wall-clock playback alone, and SHALL reproduce identically after play-rate changes, pause, seek and replay.

#### Scenario: Seek comparison
- **WHEN** the same absolute scene phase is reached by seeking and by playing at every supported speed
- **THEN** mount body poses, foot phases, rider contact and tack attachment match within the documented numerical probe tolerance

#### Scenario: Reduced motion
- **WHEN** reduced motion is requested
- **THEN** the mount assumes the composed still pose required by the scene without autonomous gait or camera travel

### Requirement: Ground, saddle and tack contact
During supported stance frames the animal's contact points SHALL remain planted on the actual heightfield; during motion its body and path shall not skate relative to those contacts; an authorised rider, saddle, packs and reins SHALL remain attached throughout movement and seeking.

#### Scenario: Crossing uneven ground
- **WHEN** the proof traverses the authored dune and road slope at each supported rate
- **THEN** contact-point probes show no unlabelled floating, interpenetration, path sliding or detached saddle/rider at sampled stance frames

### Requirement: Graceful asset failure
A missing, invalid or incompatible mount download SHALL produce a usable field with the last approved representation, an actionable diagnostic, and no uncaught exception or hidden broken hero.

#### Scenario: Network or validation failure
- **WHEN** a mount request fails or its asset fails validation
- **THEN** the previous representation remains visible and interactive and the failure is recorded without claiming the new mount loaded

### Requirement: Selective field rollout
Accepted mounts SHALL transfer one field at a time using that field's existing ledger and shot list; high-detail rigs SHALL NOT be multiplied across massed crowds, and Masjid an-Nabawī SHALL remain unchanged unless a mount is separately authorised there.

#### Scenario: Battle cavalry
- **WHEN** cavalry appears beyond the approved hero budget
- **THEN** distant instances use the measured lower-cost representation while preserving silhouettes and motion distinct from infantry

### Requirement: Measured device acceptance
The pilot and each rollout SHALL record comparable calls, triangles, boot, transfer, memory and frame-time evidence; acceptance SHALL include a sustained interactive run on a named physical mid-tier phone, not viewport emulation alone.

#### Scenario: Candidate misses the agreed phone budget
- **WHEN** the candidate cannot hold the measured 30 fps target during the accepted pilot path or causes unacceptable interaction stalls
- **THEN** it is optimised or rejected before replacing the live mount, and desktop headless timing is not substituted for this result

### Requirement: Nine-route non-regression
Shared mount-runtime changes SHALL leave every route bootable and preserve its existing labels, English/Urdu presentation, honorifics, camera controls, real-recording sound controls, reduced-motion behaviour and asset-error handling.

#### Scenario: Shared-engine acceptance pass
- **WHEN** all nine routes are exercised at desktop and portrait sizes after a shared change
- **THEN** no uncaught console error or visible error banner occurs and each route's existing interaction and localisation checks pass

### Requirement: Auditable visual and technical evidence
Each accepted pass SHALL publish matched before/after captures, motion and contact evidence, a metrics comparison, the three weakest remaining issues, and clear separation of verified results from unverified claims.

#### Scenario: Closing review
- **WHEN** the implementation report is presented
- **THEN** it identifies rejected candidates, unresolved weaknesses and physical-device coverage and does not call unreviewed or failing work done
