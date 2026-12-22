# Verification — the eight phases and the field budget

Measured at build `am` (`?v=20261102am`) with the probe set in `.taste-skill/`; stills in
`.taste-skill/inspect/`. Zero console errors on every run below. Headless RAF runs at 2–3 fps, so
the cameras were allowed to settle before each shot; the numbers are stills-verified, not
mid-flight readings.

## Phase pass/fail

| Phase | 1440×900 | 390×844 | Note |
| --- | --- | --- | --- |
| 0 · the night | pass | pass | The lane, the Kaʿbah, the house, the watchers and the two camels; four labels in frame; the warm grade is off under the stars. |
| 1 · the cave | pass | pass | The bench-cut mouth reads as an opening and stays empty; the 9:40 line and “the cave · empty” read after the land-name ink was raised; no web, no dove (HIJ-014 UNKNOWN). |
| 2 · the road | pass | pass | The pair on the coast road, the sea behind, the noon rock with the cloak; the phone opens before its tRange labels and they arrive within 0.05 of the phase. |
| 3 · Surāqah | pass | pass | The pair past the crest and the horse down at the base; the four beat labels open in sequence. |
| 4 · the tent | pass | pass | Tent, fire, flock, the caravan camels and the turbaned lance; no collision. |
| 5 · Qubāʾ | pass | pass, weakest | Enclosure, taller qibla wall, palm-trunk columns and woven roof read; the portrait frame sits low over the court, leaving ground at the foot. Not a failure; the first candidate for a portrait retune. |
| 6 · the entry | pass | pass | Gate, kneeling camel, the house of Abū Ayyūb and the Anṣār line; the two camel labels stack without touching. |
| 7 · Madīnah | pass | pass | Court, roof on palm trunks, east rooms and the city quarters; city/mosque/rooms in the mosque shot, the household with its dusk camels; four names present across the phase, no collision. |

The cave/night pass was re-shot after the page gained the bone-ink land labels
(`app/hijrah.html`): the shared muted ink vanished on Thawr's basalt and on the mosque roof.

## Budget

| Scene | Draw calls | Triangles | benchMass |
| --- | --- | --- | --- |
| Hijrah, desk 1440×900 | 30 | 543,818 | 0.575 ms |
| Hijrah, phone 390×844 | 26 | 356,098 | 0.155 ms |
| Survey, desk 1440×900 | 40 | 550,408 | — |
| Survey, phone 390×844 | 38 | 362,690 | — |

The survey adds the brass ribbon, the eight station pips and the caravan token; it stays under
the low-hundreds budget on both profiles. The other seven pages were re-booted after the shared
changes and keep their draw-call order: Badr 191, Uhud 112, Khandaq 169, Khaybar 120, Muʿtah 92,
Makkah 116, Ḥunayn 141.

## Mapping surfaces

- Gate: eight doors, no clipped name at 1440 / 1280 / 390; one screen at 1440×900, 1280×900 and
  390×844 (the 320×640 gate still scrolls ~150 px).
- Sheet: opens on the whole road on a desk and the portrait route crop on a phone; eight fields in
  dated order; the Hijrah marked in view.
- Doors: sheet → 3D survey lands with focus on the survey control; survey → drawn sheet returns to
  the Hijrah. `probe-hijrah-nav.mjs` at both viewports, zero errors.
- Sheet at 320×640 and at 200% zoom: the head wraps its three controls, the foot and close stay in
  frame, no horizontal or vertical overflow.

## Statements and depiction

- `BATTLE.info()`: `route: 1159`, `cave.empty: true`, `cave.web: false`, `cave.dove: false`,
  `caravan.sheCamels: 2`.
- Every label and event carries a ledger id; `ledger-review.md` records the grade check, including
  the one UNKNOWN (not rendered) and the one DISPUTED (month only, no day).
- The Prophet ﷺ is absent; every traveller, watcher, searcher and Anṣār figure is faceless.

## Upgrade pass (2026-12-22, build bh)

- **Boot**: `app/hijrah.html` and `/hijrah/` both load over HTTP and from disk with
  `window.__errs` empty, no error banner, FIGURE/FIGURE_CROWD/MOUNTS present and all eight phases
  registered (`probe-hijrah-boot.mjs`). The root gate door is unlocked and its click resolves to
  `/hijrah/index.html`; `LOCKED_FIELDS` now holds the seven field keys still waiting.
- **Phases and cost** (`probe-hijrah-perf.mjs`, desktop 1440×900, 50% of each phase): first load
  92 calls / 552,880 triangles; night 93 / 585,952; cave 59 / 548,468; road 89 / 553,064;
  Surāqah 96 / 564,311; tent 105 / 563,054; Qubāʾ 101 / 556,322; entry 76 / 761,322;
  Madīnah 117 / 832,918. Phone first load (390×844): 92 calls / 385,398 triangles. The eight
  phases settle with zero console errors.
- **Labels**: `probe-hijrah.mjs --quick` reports zero console errors and no out-of-view label at
  the sampled desktop and phone phases; the Urdu sample shows the active label and the RTL
  direction. Cave and late-phase scans show the empty bench, the Qubāʾ crowd with palms and the
  Madīnah arrival labels in frame.
- **Visual check**: imported camel packs and bedrolls on the road and at the tent; imported gate
  camel seated low at the entry; imported horses and FIGURE riders on the plain; crafted FIGURE
  watchers (unarmed) at night. The old box cargo, hand-built Surāqah horse and primitive watcher
  silhouettes are gone.
- **Quality gates**: lint 0 FAIL / 7 WARN; inspect 0 FAIL / 1 WARN (font count);
  `node --check` clean on `engine.js`, `hijrah.js`, `shell.js`, `hijaz-map.js` and
  `hijrah-page.js`.
- **Shared change**: after `ENGINE.crowd.build({ unarmed: true })` and the `figBatches` gate, Badr
  boots with zero console errors (174 calls / 4,193,283 triangles at load; 281 calls in the
  picked clash frame) and still draws its armed FIGURE lines.
- **Known limits**: the gate camel is a staged low stance, not a folded-knee clip (`Take 001_3`
  remains rejected); unarmed crowds are idle-only; the remaining seven fields are still locked.
