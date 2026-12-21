# Design

## Eras

Seven eras, indexed 0–6: Ibrāhīm (reported roofless enclosure), Quraysh c. 605 CE, Ibn al-Zubayr
64 AH, al-Ḥajjāj 73–74 AH, Ottoman 1039–1040 AH, Saudi 1377 AH, present. The 8 AH cleansing is
not a separate era: the House does not change between the Quraysh build and 64 AH. One live House
eases between states; the open peristyle and minarets swap per era. No people, no town, no clock
tower, no real-time shadows.

## Handedness

The House is not mirrored: standing outside the north-east door wall, the Black Stone is on the
left and the Ḥijr on the right (KAA-007, KAA-029). The raw plan is still drafted with the Ḥijr at
local −x and the door wall at local +z; the live House group is reflected in local x
(`liveFrame.scale.x = −1`), and every companion direction is reflected with it: the floor mapping
`lp` used by labels and the maqām, the raw lens-note anchors, the `facing` normals, the camera endpoints in `eraShot`, the lighting rig
and the Ḥijr camera keep-out. The file header of `app/js/kaaba.js` lists this reflection; do not
un-reflect one part without the others. The surrounding court and minarets are not reflected. The
arrangement is fixed by the real House's left/right order, not by the app's legacy nominal compass
(+x east / +z north is a left-handed frame). No era state, dimension or historical claim changes.

## Ḥijr

A crescent bowl fitted to the OpenStreetMap survey trace (way 315911894) and the published
figures: inner face 8.46 m from the NW wall at its middle, inner tips 8.97 m apart, ~210° arc,
1.15 m thick, 1.33 m high, inner tips 2.5 m off the wall near the Shami and Iraqi corners, outer
tips at the corner line (not joined to the Kaaba). Each corner opening is closed by a short
wooden gate (2.39 m) — two leaves of vertical boards, rails and a ring latch — spanning from the
outer wall tip to the Kaaba corner, so the whole original rectangle is enclosed. Bowl ~74 m²
against the House's ~142 m². The original foundation is rendered as a rectangle extending 5.5 m
beyond the Quraysh north-western wall (full width): about 18.4 × 11.03 m, covering roughly three
quarters of the ḥijr interior; the ledger records the stricter ~3.2 m (six cubits and a span)
reading and the common whole-enclosure view, and the rectangle is labelled approximate.

## Heights and covering

Heights follow one cubit basis (~0.485 m): Ibrāhīm 4.4 m (9 cubits, reported), Quraysh 8.7 m
(18 cubits), Ibn al-Zubayr 13.1 m (27 cubits), kept by al-Ḥajjāj and the later rebuilds. The
covering is the black kiswah in every covered era; the ledger records that the colour varied
historically (white, red, green) and that black became standard under al-Nasir, but the
references do not fix a colour for each early era, so black is kept throughout. The ḥizām sits
two-thirds up the cloth; the sitara (door curtain) hangs over the door from the ḥizām to just
below the sill, with the pointed lower split that shows the gold door behind it. The cloth
carries **no simulated Qur'anic text or Arabic letterforms**: the ḥizām is abstract gold
geometry (rules, rosettes, quatrefoil cartouches, scroll borders), because even one incorrect
glyph would be disrespectful. No photographic or modelled calligraphy band is used.

## Lenses

`LENS = { kiswah: true, inside: false, reveal: false }`, eased. Kiswah lifts the covering to show
the era's masonry (disabled on Ibrāhīm). Inside ghosts the shell to 14% and shows a schematic of
the reported interior (floor, dado, three pillars in one row, beams, stair block at the Shami
corner; Quraysh's six pillars in two rows). Reveal shows the original foundation as a rectangle
extending 5.5 m beyond the Quraysh north-western wall — a gold volume covering about three
quarters of the ḥijr interior, over a dashed outline of the whole original footprint (present
house + rectangle), veiling the House lightly so the volume reads through. On Ibn al-Zubayr
(full foundation) only the dashed footprint and note are shown; on Ibrāhīm all three lenses are
disabled (no covering, interior not reported, nothing missing). The lenses sit in a printed view
bar above the transport (line icon, serif name, short hint, brass top rule on active cells; a
full-width row of three cells above the deck on a phone).
Ordinary era notes step aside while a lens is on; date plates stay.

## Cameras

One steady vantage per era (no turntable drift, paused on load), pulled back a little; portrait
framing lifts the camera and pulls x/z in. No cuts, no ghost cross-fades.

## Polish

Carved maquette direction: veined marble ḥijr and board-leaf gates, black kiswah with ḥizām
geometric cartouches and medallions, sitara over the door with its pointed lower split, gilded door with
sunk panels, studs and ring handles, Black Stone as a dark oval stone in an oval silver frame,
maqām on a stepped base with ribbed dome and crescent, 1024px masonry, arcade piers with
bases/capitals/engaged columns, dentil cornice, ridged roof and parapet, corner pavilions with
blind niches and low lead-stone domes with finials (nominal roof massing; no survey is claimed),
early court lamp posts and lean-to colonnade, maṭāf rings above the floor, warmer dawn key, sky
and environment map. Low draw calls via merged geometry.

Build `bf` refined the House itself: the founding enclosure's two ground-level openings are real
cut-outs through the wall texture with dressed stone jambs, two-course lintels and thresholds on
both faces; the wall is nominal coursed fieldstone with dressed corner quoins and a rough stone
coping, and the era sheet labels the bond nominal because KAA-003 records no masonry. The cloth
belt is now pure geometry with no script. Al-Ḥajjāj's walled-up western doorway is no longer
drawn or pinned from his rebuild onward; only Ibn al-Zubayr's era shows the open western door.
One mesh per material now covers each door and each Ḥijr gate, the maqām's gold and timber parts
are each one mesh, and the cover has grouped faces: the present view draws about 81 calls /
162.6k triangles with the shadow pass off.

Build `bg` corrected the House's handedness. The plan had been rendered left-right reversed: the
Black Stone sat on the right of the door wall and the Ḥijr on the left. The render group, the
label/maqām floor mapping, the raw lens notes, the label facing normals, the camera shots, the
lights and the Ḥijr keep-out are now reflected together, so the present view reads Black Stone
left and Ḥijr right from the door side, while the era states and the ledger are unchanged. The
landing plate was re-captured from the corrected present view; labels and lens framing were
re-audited.

## Orbit

The slow turntable runs while the reel is paused (drift enabled) and a header **orbit** tool
toggles it on or off; there is no walk in this field. Dragging takes the camera 1:1 with inertia
and pauses the drift; choosing another era glides the turntable onto that era's shot.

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
