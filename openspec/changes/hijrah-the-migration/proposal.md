# Proposal

## Why

The Hijrah is the axis the whole series turns on — every battle field in the Atlas sits before or
after it — and it is currently built but not accounted for. Eight phases, a 1,159-unit road, a
graded ledger and a 3D survey exist in the working tree, verified only by ad-hoc probes; no
OpenSpec change covers them, `AGENTS.md` does not list the field, and the public gate still says
"Seven fields live · the Hijrah is ahead". The work needs a plan of record before it can be
finished and handed to the owner.

The change also settles one design fault found while building it: the Hijrah has two mapping
surfaces but only one door. A visitor sees a "map" button and expects the drawn Ḥijāz sheet; the
3D survey had been placed where that button used to be, so the map could not be found at all.
Both surfaces now have to be honestly labelled and reachable from each other.

## What Changes

- **A field of its own.** The Hijrah becomes the eighth live model page on the shared engine:
  `app/hijrah.html`, the `hijrah/` route, and a door in the Atlas gate — no longer "ahead".
- **Graded before drawn.** `data/ledger/hijrah.json` (HIJ-001 … HIJ-032, 32 entries) becomes the
  only source for every label, event and architectural claim on the page; nothing renders that the
  ledger cannot carry, and the ledger stays `awaiting_owner_review` until the owner signs it off.
- **The road, not a point.** One continuous terrain world (Makkah bowl and granite ring, Jabal
  Thawr and its cave bench, the Ḥijāz escarpment, Tihāmah, dunes, ḥarrah, the Qubāʾ and Madīnah
  shelves, the sea shelf) with a graded road the caravan actually walks: station fractions, a
  route-walking camel and rider rig with a true pace gait, and a convoy that never slides or
  teleports.
- **Eight directed phases** — night, the cave, the road, Surāqah, the tent, Qubāʾ, the entry,
  Madīnah — each with its own continuous camera move and a portrait endpoint, and every camera
  lifted onto the relief it stands on.
- **A 3D survey as its own mode.** High survey orbit, pale document light, brass route ribbon,
  station pips with labels, a moving caravan token, and click-to-seek. The overlay fades as the
  orbit closes on a station so the real model reads; shadows return inside 700 units.
- **Two mapping surfaces, two doors.** The standard 2D map control is restored and means the drawn
  Ḥijāz sheet; the 3D survey gets its own distinct control (cube icon, "3D survey"). The sheet's
  head carries a "3D survey" call to action, the survey overlay carries a "the drawn sheet" button,
  and the Hijrah's sheet opens on the whole road rather than a point crop.
- **The Atlas knows eight fields.** The drawn sheet gains the Hijrah route field (1 AH, first in the
  order, marker skipped), a clickable route label, a route focus, and eight-field copy.
- **Finished to the owner's bar.** Remaining site legibility (Qubāʾ and the Madīnah mosque), the
  phone 3D-survey composition, a full eight-phase film re-shoot at 1440×900 and 390×844, the eighth
  gate door, and the standing quality gates.

**Out of scope:** any article, narration, captions, info cards, references or scholar's mode; any
new battle or a ninth field; edits to the other seven ledgers; any public build/version string; any
push to GitHub. This change plans only — no code is touched until the apply workflow runs.

## Capabilities

### New Capabilities

- `hijrah-route-model`: what the Hijrah field must be and must never claim — the graded ledger as
  the sole historical source, the continuous road world, the route-walking caravan, the eight
  directed phases, faceless figures with the Prophet ﷺ absent, bilingual labels, and the mobile and
  performance budget for a field that is a journey rather than a battle.
- `map-surfaces`: the two mapping surfaces and the contract between them — the drawn Ḥijāz sheet
  covering all eight fields, the in-engine 3D survey, which control opens which surface, and the
  two-way door that makes both discoverable.

### Modified Capabilities

- None. `battle-visual-quality` describes battle behaviour; the Hijrah reuses its language
  (carved maquette, faceless figures, field depth, directed cameras, mobile budget) without
  changing any of its requirements, and no other spec exists yet.

## Impact

- **New pages and modules:** `app/hijrah.html`, `app/js/hijrah.js`, `app/js/hijrah-page.js`,
  generated `hijrah/index.html`.
- **Shared shell and map:** `app/js/shell.js` (Atlas entry, 3D call to action, Hijrah sheet
  defaults, copy), `app/js/hijaz-map.js` and `app/css/hijaz-map.css` (route field, focus, phone
  crop, route-focused state).
- **Data:** `data/ledger/hijrah.json` (new, 32 entries, `awaiting_owner_review`) and its bundle in
  `app/assets/data.js`.
- **Gate and registry:** root `index.html` (eighth door, "seven" → "eight", the Hijrah removed from
  the "ahead" list), `models.json`, `README.md`, `PROGRESS.md`, `AGENTS.md`.
- **Verification:** `.taste-skill/probe-hijrah*.mjs` and their stills; `node --check` and the
  design-taste `lint.mjs` / `inspect.mjs` gates.
- **Risk:** the survey shares the engine's camera director and lighting with the battle fields, so
  regressions there would show in all eight pages; the gate is static HTML, so the eighth door is a
  hand edit that must match the generated route.
