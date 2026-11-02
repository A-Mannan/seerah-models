# Progress

## Build am — the Hijrah joins the Atlas: the eighth door and the finished road field (local, not pushed)
The Hijrah was built but unaccounted for: an eighth model page outside the gate, with a phone
survey that cropped the Makkah end and a Madīnah phase whose city name fell out of frame on the
desk. This build makes the field public, closes the OpenSpec change's remaining site, sheet and
legibility tasks, and cuts the build.

### Shipped
- **The eighth door.** The Atlas gate carries the Hijrah first (01 · 1 AH) with its own plate,
  plan, Arabic name and link to `hijrah/`. The register is eight columns on the desk and eight
  rows on the phone; the gate copy moves from “seven fields · 2–8 AH · the Hijrah ahead” to
  “eight fields · 1–8 AH”, and the ahead rail becomes “the whole road · the survey map”.
- **The plate.** `assets/landing/img/hijrah-field-1400.webp` and `-800` are a real capture of the
  coast road (the pair, the noon rock, the sea), not a drawing.
- **Phone survey recomposed.** The portrait home is target 40/70 at r 1650, polar 0.58: the road
  fills the tall frame, and the probe reports all eight station labels visible at 390×844,
  including Makkah and Jabal Thawr at the south end. Label conflict offsets extend to ±72 so the
  tent and the crest can both stand.
- **Madīnah labels.** The city name moved off the sky to the quarters west of the mosque; the
  rooms name sits on the east rooms with the dark plate; the page's land names carry the bone ink
  so Thawr's basalt and the mosque roof no longer swallow them.
- **The sheet at 320 and 200%.** The head wraps its three controls instead of clipping the survey
  button; the road crop still reads Makkah–Thawr–Madīnah, the foot and close stay in frame.
- **Build and docs.** All eight pages at `?v=20261102am`, descriptors at `build am`, routes
  regenerated; AGENTS.md, README.md and models.json list eight live fields; the change folder
  carries `ledger-review.md` — the label-by-label grade check and the owner gate.

### Verified
- Hijrah at 1440×900 and 390×844: eight phases, zero console errors; 30 draw calls / 543,818 tris
  on the desk, 26 / 356,098 on the phone; benchMass 0.575 / 0.155 ms.
- Survey: eight stops, all labels visible on the phone; Qubāʾ close-up hides the ribbon and pips;
  40 calls / 550,408 tris desk, 38 / 362,690 phone.
- Madīnah at phase t 0.58: city, mosque and rooms in frame at both viewports, no collision; the
  household name rides its dusk beat later in the phase.
- Gate: eight doors, no clipped name at 1440 / 1280 / 390; one screen at 1440×900, 1280×900 and
  390×844.
- Sheet at 320×640 and 200% zoom: no horizontal or vertical overflow, foot and close in frame.
- All eight routes boot with the error banner hidden: Badr 191 calls, Uhud 112, Khandaq 169,
  Khaybar 120, Muʿtah 92, Makkah 116, Ḥunayn 141.
- Gates: `node --check` clean; lint **0 FAIL / 32 WARN**; inspect **0 FAIL / 0 WARN** on
  `app/hijrah.html` with the standing allowances.

### Known limits
- The Hijrah, Uhud, Khandaq, Khaybar, Muʿtah, Makkah and Ḥunayn ledgers remain
  `awaiting_owner_review`; the field ships for review, not as approved history.
- The gate fits one screen at 390×844; at 320×640 it still scrolls about 150 px.
- The caravan stays two she-camels (HIJ-003); the survey carries the convoy as its moving token,
  not as a camel train.
- Phone pinch-zoom is the engine's shared touch gesture; this pass verified orbit, station tap
  and the film toggle at 390×844.

## Build al — the owner's field pass: archers, the ring under assault, the ʿarish, the gate (local, not pushed)
The owner walked the fields and named five failures: the Uhud archers read as robed cones
with no legs and wrong arms; the arrows did not come from the bows and flew at a bearing
the archers do not face; the descent from the hill was a fast straight-line slide; the
station ring at the defile was never attacked and the graded rumour beat was missing; the
Badr ʿarish floated above its knoll and the Urdu label said ʿarsh (عرش, the Throne) for
ʿarīsh (عريش, the booth). And on Khaybar, the gate-carry beat was invisible.

### Shipped
- **The archers rebuilt.** The skirt is shorter and narrower so the thighs, shins and feet
  read below it; the stance widened, the legs thickened; the baked bow arm raised to eye
  height; and the draw arm's forearm now bends **forward**, so when the arm rises the hand
  comes to the cheek — an elbow that bent backward read as broken at the crest.
- **Arrows leave the bows.** The volley spawns at a real archer's position and flies along
  his squad's facing toward the Quraysh (yaw of the squad, jittered) — never a cloud that
  happens to sit above the hill. The engine's flight pose was fixed too: the default XYZ
  Euler order pitched the arrow around the world axis after the yaw, so an arrow mid-arc
  read sideways — a quarter turn; arrows now fly yaw-then-pitch. The Uhud volley is massed
  for legibility: pool 54 → 96, rate ×1.9, arrows ×1.35. Verified in flight: 26 arrows
  airborne on the archers' own bearing.
- **The descent walks.** The forty leave the hill over ~17 s on the battle clock (was a
  ~5 s slide), each man on his own beat, down a per-squad curve — crest, the skirt of the
  hill, the plain, the line — terrain-following, with the gait tied to the walk.
- **The station is attacked (UHUD-023/027/028).** A Quraysh file presses the defile during
  the turn and recoils when the line recovers; the ring of seven fights (procedural arm
  swings while engaged) and two fall in succession and stay fallen; the standard wavers.
  Musʻab's (RA) standard falls at the turn, the graded rumour appears as an event label —
  'the rumour: "the Messenger of Allah (PBUH) is slain" · it is false' (UHUD-028, CERTAIN;
  the false words are quoted as the rumour, never narrated) — and ʻAlī's (RA) standard
  rises at the station as the line recovers. All three new labels carry English and Urdu.
- **The ʿarish sits.** Each post seats on the ground it actually stands on and runs up to
  the roof plane — a booth on a rise has posts of different exposure, not four legs of one
  length floating at a corner. The Urdu label reads عریش · مقامِ نبوی ﷺ.
- **The gate-carry reads (KHY-022, reported).** The beat held only the last 14% of the
  duel — about 2.5 s at 1×, a blink. It now starts at t 0.66 (after Marḥab falls): lift,
  and the leaf comes to the champion's hands early in a longer walk, so the beat reads as
  a man carrying a gate, not a beam chasing him. The label window opens with the lift.
- **Arrow pools are flight props now.** `makeArrowPool` marks its groups keep, so a
  scene's static merge can never adopt them.

### Verified
- Uhud crest close-up (1440 and 390): legs and feet read, draw arms at the cheek on
  staggered beats, bows strung and held out. The descent frame: men walking their own
  curves down the slope, spread along it, terrain-following. The turn: the rumour label
  live, the ring fighting, the falling order, the raised standard at the rally.
- Khaybar duel at t 0.78: the leaf on the champion, Marḥab fallen, the wall and open gate
  behind; label live from the lift.
- Flight check: 26 arrows airborne mid-volley, positions on the crest's x-band, mid-arc,
  flying +z along the facing; zero console errors on Uhud, Khaybar, Badr, and the four
  remaining fields plus the badr route and the gate.
- Gates: `node --check` clean; lint **0 FAIL / 13 standing WARN**; inspect **0 FAIL / 0
  WARN** on Uhud, Khaybar and Badr. Routes regenerated at `?v=20261030al`; descriptors at
  `build al`.

### Known limits
- The rumour's visual is the standard's fall and the label's words; the reports of the
  wounding and the defence are staged at the station, never on a figure.
- The two fallen ring figures stay fallen through the reckoning — the ring reads as
  diminished, not destroyed (UHUD-036 carries the station's continuity).
- The gate-carry remains a REPORTED beat and says so on its label.
