# Proposal

## Why

The eleventh era reads as a white slab with sticks: a box, ten needles, some hemispheres, in sand.
Nothing on screen says *this is Masjid an-Nabawī as it stands today*. Every photograph of the
present mosque is recognisable through five signatures the model does not render: the folding
umbrella courtyards, the crescent-topped minarets, the gate pavilions that crown the facade line,
the green dome's profile against the sky, and the white marble plaza the building sits in. The
field is also dead — nothing moves, nothing breathes, and the era's own story (morning arrives,
the courtyard opens, the city comes to pray) is never told.

The owner's direction after review: the model must feel present and immersive, and the present era
must resemble the real mosque.

## What Changes

- **The umbrellas.** The King Fahd courtyard umbrellas — the mosque's most recognisable modern
  element — join era 11 as a ledger-gated element (new entry MAS-045, REPORTED): white canopies
  with gold rims on tall white poles, folded at dawn, opening as the phase's morning advances.
  The opening is a demonstration of a documented mechanism, not a counted claim.
- **The modern facade.** The King Fahd gates gain their crown line: framed portals surmounted by
  square pavilions with pyramidal caps and gold crescents, the north gate larger than the rest.
  The modern minarets are rebuilt: square base, tapered shaft, green glass balcony bands, lantern
  crown and gold crescent.
- **The green dome.** A proper profile — drum with a gilded band, the slightly pointed green
  dome, gold crescent finial — instead of a bare hemisphere with a pin.
- **The plaza.** The marble apron of the first Saudi and present eras renders (EL-piazza's
  rendering note is amended — it was recorded out of frame in the anatomy pass; the owner has now
  asked for resemblance): a light marble ground with a paving grid and inlay bands, reaching to
  the oasis edge.
- **Materials.** A small generated environment map (one PMREM from a painted sky) and per-part
  reflectance: modern marble reads as polished stone, gold glints, mud brick stays matte. A
  subtle procedural marble grain on the modern fabric. Additive; scenes that never set an
  environment render exactly as before.
- **Life.** Faceless worshippers and visitors walk the plaza and courtyard in era 10–11 (a
  custom instanced crowd with a walking gait — no leader, no faces), and birds cross the sky.
  The present era's sun climbs through its phase; the umbrellas answer it.
- **The plate and the hero shots.** The present-era camera comes closer and lower so the
  building fills the frame with its crown line; the atlas plate is re-captured from the new
  build.

## Impact

- Affected spec: `masjid-nabawi` (added requirements only). No change to any battle field.
- Affected code: `app/js/masjid.js` (the bulk), `app/js/engine.js` (one additive parameter on
  `merge.bakeToMesh`), `data/ledger/masjid.json` (MAS-045 + one amended note).
- The anatomy change's 24-call budget measured the static split; this change adds era-11 live
  elements (umbrella canopies, crowd, birds) and sets the standing era-11 budget at 30 calls.
- Umbrellas, crowd and birds are additive at era 10–11; earlier eras gain only the material lift.
