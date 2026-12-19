# Tasks

## 1. Ledger

- [x] 1.1 Draft and grade `data/ledger/kaaba.json` (KAA-001…KAA-032) with sources; keep the 8 AH cleansing as history, not an era.
- [x] 1.2 Rewrite KAA-003/006/009/010/016/018/030 for the crescent ḥijr, gates, two openings, missing-strip reveal and inside lens; bundle into `app/assets/data.js`.

## 2. Scene module

- [x] 2.1 `app/js/kaaba.js` on the shared engine: seven eras, one live House easing between states, per-era peristyle and minarets.
- [x] 2.2 Ḥijr rebuilt as the crescent bowl with corner gates; original foundation = present footprint + 5.5 m rectangle (about 18.4 × 11.03 m, covering ~three quarters of the ḥijr).
- [x] 2.3 Three lenses (kiswah, inside, reveal) with eased transitions and label gating; reveal highlights only the missing strip.
- [x] 2.4 Eras sheet two-pane plate with phone swipe strip, English + Urdu.
- [x] 2.5 Polish every era: marble, kiswah, sitara over the door with its pointed lower split, door, Black Stone, ḥijr gates, maqām, masonry, arcade, pavilions, early court, maṭāf, lighting.
- [x] 2.6 Hotspot labels (brass pin + paper plate) with click card; heights aligned to one cubit basis (4.4 / 8.7 / 13.1 m); black covering in every covered era.

## 3. Cameras and labels

- [x] 3.1 One steady pulled-back vantage per era; portrait framing; paused on load, no drift.
- [x] 3.2 Labels EN + Urdu (Nastaliq, RTL, Urdu numerals) with honorifics; no clipped or overlapping labels at desktop and 390×844.

## 4. Gates, build, docs

- [x] 4.1 `node --check`; design-taste lint 0 FAIL; inspect 0 FAIL; desktop/phone/Urdu probes zero console errors; labels 35/35 clean.
- [x] 4.2 Re-capture gate plate; bump build letter `bd` and stamps `20261217d`; rebuild routes and `data.js`.
- [x] 4.3 PROGRESS.md entry; README/AGENTS ten-field status; commit locally (never push).

## 5. House finish and speed pass (build `bf`)

- [x] 5.1 Ibrāhīm enclosure: real cut-out ground-level openings with dressed stone surrounds on both faces; nominal fieldstone courses, dressed corner quoins and stone coping; masonry marked nominal in the era facts (KAA-003 records no bond).
- [x] 5.2 Cloth: geometric-only gold ḥizām; no Qur'anic text, Arabic letterforms or imported calligraphy band; the belt is the model's own abstract ornament.
- [x] 5.3 Al-Ḥajjāj: walled-up western doorway no longer drawn, sealed panel removed and hotspot only shown in Ibn al-Zubayr's open-door era (KAA-015).
- [x] 5.4 Performance: merged maqām gold/timber, Black Stone studs, doors and Ḥijr gates by material, and grouped cover faces; present view ~81 draw calls / 162.6k tris, shadow pass off.
- [x] 5.5 Cameras and labels: present portrait re-framed to keep the Ḥijr and full House in view; Ibrāhīm date plate shortened; label probes clean at desktop/phone and EN/Urdu.
- [x] 5.6 Verification: node check, lint, inspect, three lens probes, settled desktop and phone era probes, direct-file and HTTP boot checks; build `bf` / stamp `20261219f`; routes regenerated.
- [x] 5.7 Commit locally; never push.
