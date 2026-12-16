# Design

## Eras

Seven eras, indexed 0–6: Ibrāhīm (reported roofless enclosure), Quraysh c. 605 CE, Ibn al-Zubayr
64 AH, al-Ḥajjāj 73–74 AH, Ottoman 1039–1040 AH, Saudi 1377 AH, present. The 8 AH cleansing is
not a separate era: the House does not change between the Quraysh build and 64 AH. One live House
eases between states; the open peristyle and minarets swap per era. No people, no town, no clock
tower, no real-time shadows.

## Ḥijr

A crescent bowl fitted to the OpenStreetMap survey trace (way 315911894) and the published
figures: inner face 8.46 m from the NW wall at its middle, gate tips 8.77 m apart, ~220° arc,
1.15 m thick, 1.33 m high, ends 2.2 m short of the wall inside the Shami and Iraqi corners (not
joined to the Kaaba), each opening closed by a short wooden gate. Bowl ~64 m² against the House's
~142 m². The full foundation is the present footprint plus the ~3.2 m strip: about 16.1 × 11.03 m.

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

Carved maquette direction: veined marble ḥijr, damask kiswah with ḥizām cartouches and medallions,
sitara above the door, gilded door with sunk panels, studs and ring handles, maqām on a stepped
base with ribbed dome and crescent, 1024px masonry, arcade piers with bases/capitals/engaged
columns, dentil cornice, ridged roof and parapet, corner pavilions with blind niches and merlons,
early court lamp posts and lean-to colonnade, maṭāf rings above the floor, warmer dawn key, sky
and environment map. Low draw calls via merged geometry.

## Ledger

`data/ledger/kaaba.json` — 32 entries KAA-001…KAA-032, graded and sourced; bundled into
`app/assets/data.js`. The 8 AH cleansing (KAA-009) and the pre-wall court (KAA-010) stay as graded
history. Ledger remains `awaiting_owner_review`.
