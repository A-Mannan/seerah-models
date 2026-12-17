# Design

## Eras

Seven eras, indexed 0–6: Ibrāhīm (reported roofless enclosure), Quraysh c. 605 CE, Ibn al-Zubayr
64 AH, al-Ḥajjāj 73–74 AH, Ottoman 1039–1040 AH, Saudi 1377 AH, present. The 8 AH cleansing is
not a separate era: the House does not change between the Quraysh build and 64 AH. One live House
eases between states; the open peristyle and minarets swap per era. No people, no town, no clock
tower, no real-time shadows.

## Ḥijr

A crescent bowl fitted to the OpenStreetMap survey trace (way 315911894) and the published
figures: inner face 8.46 m from the NW wall at its middle, inner tips 8.97 m apart, ~210° arc,
1.15 m thick, 1.33 m high, inner tips 2.5 m off the wall near the Shami and Iraqi corners, outer
tips at the corner line (not joined to the Kaaba). Each corner opening is closed by a short
wooden gate (2.39 m) — two leaves of vertical boards, rails and a ring latch — spanning from the
outer wall tip to the Kaaba corner, so the whole strip is enclosed. Bowl ~74 m² against the
House's ~142 m², of which the strip within ~3.2 m of the wall is ~34 m² and the rest (~40 m²) is
not the House. (The non-Kaaba ground is legitimately the larger part because the published ḥijr
depth, 8.46 m, is about 2.6 times the ~3.2 m strip the hadith names.) The full foundation is the present footprint plus
the ~3.2 m strip: about 16.1 × 11.03 m.

## Heights and covering

Heights follow one cubit basis (~0.485 m): Ibrāhīm 4.4 m (9 cubits, reported), Quraysh 8.7 m
(18 cubits), Ibn al-Zubayr 13.1 m (27 cubits), kept by al-Ḥajjāj and the later rebuilds. The
covering is the black kiswah in every covered era; the ledger records that the colour varied
historically (white, red, green) and that black became standard under al-Nasir, but the
references do not fix a colour for each early era, so black is kept throughout. The ḥizām sits
two-thirds up the cloth; the sitara (door curtain) hangs over the door from the ḥizām to just
below the sill, with the pointed lower split that shows the gold door behind it.

## Lenses

`LENS = { kiswah: true, inside: false, reveal: false }`, eased. Kiswah lifts the covering to show
the era's masonry (disabled on Ibrāhīm). Inside ghosts the shell to 14% and shows a schematic of
the reported interior (floor, dado, three pillars in one row, beams, stair block at the Shami
corner; Quraysh's six pillars in two rows). Reveal highlights only the missing ~3.2 m strip as a
gold volume over a dashed full-foundation outline, veiling the House lightly so the strip reads
through; on the full-foundation eras (Ibrāhīm, Ibn al-Zubayr) only the dashed outline is drawn.
Ordinary era notes step aside while a lens is on; date plates stay.

## Cameras

One steady vantage per era (no turntable drift, paused on load), pulled back a little; portrait
framing lifts the camera and pulls x/z in. No cuts, no ghost cross-fades.

## Polish

Carved maquette direction: veined marble ḥijr and board-leaf gates, black kiswah with ḥizām
cartouches and medallions, sitara over the door with its pointed lower split, gilded door with
sunk panels, studs and ring handles, Black Stone as a dark oval stone in an oval silver frame,
maqām on a stepped base with ribbed dome and crescent, 1024px masonry, arcade piers with
bases/capitals/engaged columns, dentil cornice, ridged roof and parapet, corner pavilions with
blind niches and merlons, early court lamp posts and lean-to colonnade, maṭāf rings above the
floor, warmer dawn key, sky and environment map. Low draw calls via merged geometry.

## Labels

Short hotspot labels pinned to the features (Black Stone, main door, ḥijr, mīzāb, western doorway,
maqām): a brass pin and a paper plate in the site's own visual language (not the reference's dark
pill), click for a paper note card with Arabic name and graded note. The era date plate stays; the
reveal and inside lenses add their own notes. Labels on far wall faces hide when the camera is on
the other side.

## Ledger

`data/ledger/kaaba.json` — 32 entries KAA-001…KAA-032, graded and sourced; bundled into
`app/assets/data.js`. The 8 AH cleansing (KAA-009) and the pre-wall court (KAA-010) stay as graded
history. Ledger remains `awaiting_owner_review`.
