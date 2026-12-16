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

### Requirement: Seven eras, one House
The timeline SHALL have seven eras (Ibrāhīm, Quraysh, Ibn al-Zubayr, al-Ḥajjāj, Ottoman, Saudi, present), with the 8 AH cleansing kept as history rather than a separate era. One live House SHALL ease between states; the peristyle and minarets SHALL swap per era.

#### Scenario: Scrubbing between eras
- **WHEN** the user selects any era
- **THEN** the House, covering, door, maqām, court and minarets settle on that era's state
- **AND** the camera holds one steady vantage with no drift

### Requirement: Crescent ḥijr
The ḥijr SHALL be a crescent bowl, not joined to the Kaaba: inner face 8.46 m from the NW wall at its middle, gate tips 8.77 m apart, ends ~2.2 m short of the wall inside the Shami and Iraqi corners, each opening closed by a short wooden gate.

#### Scenario: Viewing the ḥijr
- **WHEN** the ḥijr is in view
- **THEN** the bowl reads as a crescent with two gates, separate from the Kaaba wall
- **AND** no blue glass volume or wire tube is drawn

### Requirement: Three lenses
The lenses SHALL be kiswah (show bare masonry), inside (ghosted cutaway with the reported interior) and reveal (highlight only the missing ~3.2 m strip of the full foundation as a gold volume over a dashed outline; on full-foundation eras only the dashed outline).

#### Scenario: Reveal on a shortened House
- **WHEN** reveal is on in the Quraysh era
- **THEN** only the missing strip is highlighted
- **AND** the rest of the House and bowl are not highlighted

### Requirement: Depiction and labels
The Prophet ﷺ SHALL never be depicted and no figure SHALL have facial features. Labels SHALL carry honorifics and render in full English and Urdu (Nastaliq, RTL, Urdu numerals), with no clipped or overlapping labels at desktop or 390×844.

#### Scenario: Phone labels
- **WHEN** the page is viewed at 390×844
- **THEN** every visible label stays inside the viewport and clear of its neighbours
