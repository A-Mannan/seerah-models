# Proposal

## Why

The Kaaba is the tenth field on the shared engine and the first non-battle model since the Hijrah:
one building that changes across seven eras, from the reported founding enclosure to today's
precinct. It needs its own ledger, its own scene module, and three lenses (kiswah, inside, reveal)
that answer the questions the building raises — what is under the cloth, what is inside, and what
part of the full foundation the Quraysh left outside the walls — without copying the owner's
reference HTML or turning the model into a video.

## What Changes

- **A graded Kaaba ledger**: `data/ledger/kaaba.json` — 32 entries KAA-001…KAA-032 covering the
  founding enclosure, the Quraysh rebuild, Ibn al-Zubayr, al-Ḥajjāj, the Ottoman rebuild, the Saudi
  restorations, the Ḥijr, the door, the Black Stone, the maqām, the covering and the interior.
  Every claim graded and sourced; the 8 AH cleansing kept as history, not as a separate era.
- **A Kaaba scene module**: `app/js/kaaba.js` on the shared engine — seven eras, one live House
  easing between states, the open peristyle and minarets swapping per era, the crescent ḥijr bowl
  with its wooden gates, the maṭāf, the maqām, and the carved-maquette polish across every era.
- **Three lenses**: `kiswah` (lifts the covering to show the era's masonry), `inside` (ghosts the
  shell to a schematic of the reported interior), `reveal` (shows the original foundation as a
  gold rectangle extending 5.5 m beyond the Quraysh north-western wall, over a dashed outline of
  the whole original footprint).
- **Eras sheet**: a two-pane plate (years left, held era right) with a phone swipe strip, English
  and Urdu.
- **Gate and routes**: the Atlas gate card, `kaaba/` route, plate images, build stamps.

**Out of scope:** people, town, clock tower, shadows, narration, captions, info cards, scholar's
mode; depicting the Prophet ﷺ; pushing to GitHub.

## Capabilities

### New Capabilities

- `kaaba-house`: the Kaaba model — its graded ledger, the seven eras, the crescent ḥijr, the three
  lenses, labels, cameras, the eras sheet and the mobile budget.

### Modified Capabilities

None. The Kaaba model uses the shared engine and shell as they stand.
