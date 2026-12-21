# Spec Delta

## Purpose

The Kaaba model: the House and its Ḥaram across seven eras as the tenth field on the shared engine, with a graded ledger, a crescent ḥijr bowl, three lenses and an eras sheet.

## ADDED Requirements

### Requirement: Graded Kaaba ledger
Every claim the model renders SHALL trace to a graded entry in `data/ledger/kaaba.json`. Reported figures SHALL be labelled reported or approximate; no claim SHALL be invented, harmonized or silently upgraded.

#### Scenario: Reported founding enclosure
- **WHEN** the Ibrāhīm era is shown
- **THEN** it is labelled as reported through al-Azraqī
- **AND** no covering, mizāb or roof is drawn
- **AND** its fieldstone bond is labelled nominal, not recorded

### Requirement: Seven eras, one House
The timeline SHALL have seven eras (Ibrāhīm, Quraysh, Ibn al-Zubayr, al-Ḥajjāj, Ottoman, Saudi, present), with the 8 AH cleansing kept as history rather than a separate era. One live House SHALL ease between states; the peristyle and minarets SHALL swap per era.

#### Scenario: Scrubbing between eras
- **WHEN** the user selects any era
- **THEN** the House, covering, door, maqām, court and minarets settle on that era's state
- **AND** the camera holds one steady vantage with no drift

### Requirement: Crescent ḥijr
The ḥijr SHALL be a crescent bowl, not joined to the Kaaba: inner face 8.46 m from the NW wall at its middle, inner tips 8.97 m apart and ~2.5 m off the wall near the corners, outer tips at the corner line, each corner opening closed by a short wooden gate (2.39 m) spanning from the outer wall tip to the Kaaba corner so the whole original foundation rectangle is enclosed.

#### Scenario: Viewing the ḥijr
- **WHEN** the ḥijr is in view
- **THEN** the bowl reads as a crescent with two short wooden gates, separate from the Kaaba wall
- **AND** no blue glass volume or wire tube is drawn

### Requirement: Heights and covering
Heights SHALL follow one cubit basis (~0.485 m): Ibrāhīm 4.4 m (9 cubits, reported), Quraysh 8.7 m (18 cubits), Ibn al-Zubayr onward 13.1 m (27 cubits). The black kiswah SHALL cover every covered era, with the ḥizām two-thirds up and the sitara hanging over the door with its pointed lower split; the ledger SHALL note that the colour varied historically.

#### Scenario: Present house
- **WHEN** the present era is shown
- **THEN** the sitara hangs over the door with a triangular cut-out showing the gold door behind it
- **AND** the ḥizām sits two-thirds up the wall

### Requirement: No simulated sacred text
The Kaaba's cloth SHALL NOT carry simulated Qur'anic text, Arabic letterforms, or a calligraphic approximation. The gold ḥizām and the sitara SHALL use abstract geometric ornament only, and no texture derived from a photographed, modelled or calligraphic source SHALL be applied to the cloth.

#### Scenario: Any cloth view
- **WHEN** the cloth is shown in any era or lens
- **THEN** the ḥizām and sitara contain no letterforms
- **AND** no image-derived calligraphy is loaded or drawn

### Requirement: Correct handedness
The House SHALL be rendered with the handedness of the real building: standing outside the north-east door wall, the Black Stone SHALL be on the left and the Ḥijr on the right. Every House-attached label, hotspot, camera shot, lighting position and keep-out SHALL follow the same reflection. The correction SHALL NOT alter the era states or the ledger's historical claims.

#### Scenario: Present view from the door side
- **WHEN** the present House is viewed from outside its north-east door wall
- **THEN** the Black Stone is on the left and the Ḥijr on the right
- **AND** the feature labels and camera framing sit on the same sides as the reflected House

### Requirement: Hotspot labels
Feature labels SHALL be short hotspot pins in the site's own visual language (a brass pin and a paper plate), pinned to the Black Stone, main door, ḥijr, mīzāb, the western doorway while it stood open (Ibn al-Zubayr's era only) and maqām, opening a paper note card on click; the era date plate stays, far-side labels hide when facing away, and no label is clipped or overlaps at desktop or 390×844.

#### Scenario: Clicking a hotspot
- **WHEN** the Black Stone hotspot is clicked
- **THEN** a paper note card opens with the Arabic name, the label and a graded note
- **AND** closing it returns to the model with the legend restored

### Requirement: Three lenses
The lenses SHALL be kiswah (show bare masonry), inside (ghosted cutaway with the reported interior) and reveal (show the original foundation as a gold rectangle extending 5.5 m beyond the Quraysh north-western wall, covering about three quarters of the ḥijr interior, over a dashed outline of the whole original footprint; the ledger records the stricter ~3.2 m reading). On Ibn al-Zubayr (full foundation) reveal shows only the dashed footprint and note; on Ibrāhīm all three lenses are disabled (no covering, interior not reported, nothing missing). The lenses SHALL sit in a printed view bar above the transport with an icon, a serif name and a short hint per lens, a brass rule on each active cell, and a full-width row of three cells above the deck on a phone.

#### Scenario: Reveal on a shortened House
- **WHEN** reveal is on in the Quraysh era
- **THEN** the original foundation is highlighted as a gold rectangle extending into the ḥijr
- **AND** the standing House is veiled lightly so the volume reads through, and the far crescent of the ḥijr is not highlighted

### Requirement: Orbit
The slow turntable SHALL run while the reel is paused, and a header orbit tool SHALL toggle it on or off; there SHALL be no walk control on this field.

#### Scenario: Static orbit
- **WHEN** the page is paused
- **THEN** the camera drifts slowly around the House
- **AND** the orbit tool toggles the drift off and on

#### Scenario: No lenses on the founding enclosure
- **WHEN** the Ibrāhīm era is selected
- **THEN** all three lens cells are disabled and read "no covering", "not reported" and "nothing missing"
- **AND** any active inside or reveal lens is turned off

### Requirement: Depiction and labels
The Prophet ﷺ SHALL never be depicted and no figure SHALL have facial features. Labels SHALL carry honorifics and render in full English and Urdu (Nastaliq, RTL, Urdu numerals), with no clipped or overlapping labels at desktop or 390×844.

#### Scenario: Phone labels
- **WHEN** the page is viewed at 390×844
- **THEN** every visible label stays inside the viewport and clear of its neighbours
