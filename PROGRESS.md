# Progress

## Build al — the owner's field pass: archers, the ring under assault, the ʿarish, the gate (local, not pushed)
The owner walked the fields and named five failures: the Uhud archers read as robed cones
with no legs and wrong arms; the arrows did not come from the bows and flew at a bearing
the archers do not face; the descent from the hill was a fast straight-line slide; the
station ring at the defile was never attacked and the graded rumour beat was missing; the
Badr ʿarish floated above its knoll and the Urdu label said ʿarsh (عرش, the Throne) for
ʿarīsh (عریش, the booth). And on Khaybar, the gate-carry beat was invisible.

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

## Build ak — the motion pass and the survey map (local, not pushed)
The owner asked for three things: a map that shows where each field actually sits,
figures that fight like men and not like Minecraft toys, and an unhindered eye on the
model. This build answers all three at the engine level, so every field inherits them.

### Shipped
- **The survey map.** A hand-drawn Ḥijāz sheet (`app/js/hijaz-map.js` + `app/css/hijaz-map.css`,
  shared by the gate and all seven model pages): the Red Sea coast with water-lining, the
  caravan road north with a survey break where it leaves the sheet, Makkah, Madinah, Ṭāʾif,
  the dune hatches, and the seven fields as brass markers — Muʿtah continues on its own
  Levant sheet, the way a survey carries what does not fit the frame. The Hijrah is drawn
  along the sea-shore road the guide took (HIJ-015, CERTAIN). The sheet is an instrument:
  it opens **framed on the field you stand on** (a viewBox move, so a phone gets the same
  close framing), the head carries the field's own plate ("2 AH · Badr · the wells"),
  every other mark steps back, and one control gives the whole road back. It is
  **draggable and zoomable** — one-finger pan, wheel zoom to the cursor, pinch, and a
  double-click carries it home; pan away and it hands itself to you. Every marker is a
  door to its model. English, Arabic and Urdu (labels swap on the language switch).
  Gate: the register line carries "the survey map" and opens the same sheet.
- **The fight, per man.** The crowd gains instanced weapon arms (one per man; the mega
  crowds instance only the weapon arm, the off arm stays baked) that swing against the
  legs on the march. In the fight each man is his own weapon: the spear thrust is a
  shaped pulse — drawn back, lunged through, held, withdrawn, each man on his own beat —
  and roughly one man in three draws a per-man sword (blade, guard and grip in one
  instanced piece) through a full arc: guard, windup over the shoulder, the chop through,
  follow-through, back to guard. The old one-sword-per-squad decoration is gone.
- **The gallop.** `ENGINE.cavalry` rides a transverse gallop: hind-left, hind-right,
  fore-left, fore-right inside one stride, with the bob and the pitch rock locked to the
  same cycle and the whole gait scaling with speed; at a halt the column stands.
- **The archers draw.** Uhud's fifty archers gain a draw arm: nock, draw to the ear,
  hold with a tremble, the loose snap, settle — each man on his own beat, on the battle
  clock so every seek lands the same.
- **The eye.** Orbit limits opened one more step (polar to 1.545, radius down to 4.5) and
  touch gains a two-finger **twist to turn** — the field spins like a map under the hand.
- **Perf held.** Khandaq's 13,000 men bench at 5.9–6.3 ms (was 4.6 with no arm motion),
  Ḥunayn's 17,100 at 7.4 ms, Badr 1.1 ms; the crowd's trig is shared per man (angle
  addition for the legs, per-mass constants for the spear lean) and sword slots exist
  only for the men who draw. Draw calls unchanged (per-man arms and swords replaced the
  squad sword and guard): Badr 189 / 936k tris at the wells clash.

### Verified
- Probe sweep (`probe-build-ak.mjs`): all seven model pages and the gate boot with zero
  console errors; the map opens focused on each field with the right plate and framing,
  toggles to the whole sheet and back, drag hands it to the viewer, double-click returns
  home, Urdu swaps every label; the gate keeps one screen and the markers carry the
  doors' own hrefs; phone 390×844 opens the same sheet with no overflow.
- Screenshots in `.taste-skill/inspect/build-ak/` (map sheets EN/UR, the wells clash,
  the archers' staggered draw, Khalid's ride, the storm).
- Gates: `node --check` clean on every touched script; lint **0 FAIL / 13 standing WARN**;
  inspect **0 FAIL / 0 WARN** on Khandaq and Badr, **0 FAIL / 3 standing WARN** on the gate.
- Routes regenerated at `?v=20261029ak`; descriptors at `build ak`.

### Known limits
- The horse legs stay one rigid instanced piece per squad: the gallop cycle now reads,
  but the knee still does not flex in close-up.
- The champions' duel swings remain scene-driven (Badr's authored beats); the crowd's
  per-man mêlée is procedural, not ledger-choreographed.
- The map's positions are true to bearing, not a projection; distances are compressed
  and the sheet says so. The Hijrah line follows the ledgers; the six later ledgers
  remain `awaiting_owner_review`.

## Build aj — the free camera: the envelope opened, the sand as floor, the viewer in the film (local, not pushed)
The owner's complaint was a wall around the model: "we cant go after some limit ... we have to
give immersive real experience". The director's orbit was clamped at polar 0.1–1.45 rad, radius
9–240 and a ±48 target pan; its pointer and wheel handlers returned early while the reel played;
and the paused turntable pulled the framing back to the shot every frame. This pass opens all four.

- **The envelope.** Polar 0.04–1.53 rad (a plan view to a near-horizontal eye-line), radius 6–300
  (a figure's shoulder to the fogged edge of the plain), pan ±120. A scene may pass `limits`
  through the runner. The 300-wide frame needs the 1500 far plane from the previous fixup;
  without it the sky-dome cap returned.
- **The sand is the floor.** `ENGINE.heightfield` keeps its sampler (`ctx.heightAt`), and the
  orbit camera stands on the terrain under it (`+0.8`) instead of the old absolute y=1.4.
  Dragging low follows a dune or a hill instead of clipping through it; at the grazing clamp the
  seven fields sit +2.2 (Uhud) to +36.8 (Khaybar) above their own ground.
- **The viewer may take the camera mid-film.** Pointerdown, wheel and pinch no longer return
  while playing: the first gesture hands the camera to the turntable without a jump
  (`takeCamera`), the film keeps running, and play hands the camera back with the usual
  interpolation. A tap does not stop the reel.
- **Zoom is aimed.** Wheel zoom intersects the terrain (two passes onto the heightfield), not a
  y=0 plane, and uses the canvas rect rather than the window. A grazing ray that meets the
  horizon is ignored, so the pivot never leaps a hundred units to the skyline. Pinch zooms
  toward the midpoint of the fingers.
- **Double-click / double-tap** returns the framing to the current shot. The turntable no longer
  fights a user zoom or pan: the shot goal is set only when the shot actually changes (a scrub),
  not every frame. Idle drift 0.09 → 0.05 rad/s; the grab cursor now stays during playback.

### Verified
- Badr at 1440×900: polar reaches 1.53 and 0.04; wheel zoom moves the pivot ~3.9 units over
  three notches at a grazing angle; 300-wide frames clean low and plan; deep zoom clamps with the
  floor intact; drag during playback holds the view while the clock runs; double-click sets the
  shot goal and glides home. Zero console errors.
- All seven fields at frac 0.35, dragged to the grazing clamp: polar 1.53, floor margins +2.2 to
  +36.8, zero errors.
- Phone 390×844: one-finger drag reaches the 1.53 clamp; two-finger pinch 24.7 → 9.5 and pivots
  onto the hill under the fingers; `touch-action:none` unchanged.
- `node --check` clean; lint 0 FAIL / 13 standing WARN; inspect 0 FAIL / 0 WARN on Khandaq;
  routes regenerated at `?v=20261029aj`.

### Known limits
- No prop collision: at the closest radii the camera can pass through a wall. Keep-out volumes
  are a later pass.
- At radius 6 a close orbit can enter a crowd; the figures read at maquette distance, not as
  skinned close-ups.

## Build ai fixup — the black wheel found and fixed; light, wear, and the last cuts (local, not pushed)
The owner reported "a spinning black wheel" over Uhud and Fatḥ Makkah. Root cause found
after the owner's aerial screenshot pinned it: **the camera far plane clipped the sky
dome.** The dome is a 620-unit sphere around the origin and the camera sat 300+ out, so
the dome's far side crossed the old 900 far plane — and where the dome was missing, the
renderer's clear colour (dark navy `0x232936`) showed as a hard-edged dark cap in the
sky, sliding opposite the camera as it drifted. Far plane 900 → 1500; the cap is gone
from every bearing. Two earlier partial fixes were made along the way and are kept for
their own sake: the under-floor lid is now a square exactly the terrain's footprint (a
600-unit disc poked past the silhouette at the edge midpoints — a second, smaller dark
disc), and the token was bumped (`20261029ai3`) so reloads cannot serve a stale engine.
Verified from high orbits on four bearings on Makkah and Uhud: clean horizons.

Also in this pass:
- **Light travels.** Badr's dawn climbs into the morning through the seven phases — stars
  and moon fade, the sun lifts and hardens, the field runs in full light by the rout.
  Uhud's morning hardens more quietly. The sky handles are kept (`var sky = ENGINE.sky`).
- **The ground remembers.** Worn trample baked into the vertex colours along the actual
  movement corridors: Badr's fighting line, the wells' rings and the rout track; Uhud's
  charge corridor, Khalid's wheel line and the archers' descent; Muʿtah's wādī crossing
  and the standards' ground.
- **The last re-cuts.** Badr's wells phase drops low over the closing ranks at the half;
  Ḥunayn's break ends in at Awtas (tents, camels, the cairn); Muʿtah's fall shot pulled
  back a step; Ḥunayn's thrown dust reads as a handful.
- **The shield fronts.** The crowd's kit (front shields, rims, helm racks, swords, the
  lunge and spear lean) was authored on Badr's axis — in the five fields whose enemy
  stands on +z it hung on the enemy's rear flank like orphaned wheels. `flipFront` fixes
  every mass in Uhud, Khandaq, Khaybar, Muʿtah, Ḥunayn and Makkah; every line now carries
  its shield wall facing its actual enemy.
- `BATTLE.scene` exposed for debug probes.

## Build ai — the atlas sheet: a quiet rail, and the seven fields on one screen (local, not pushed)
The owner flagged the battles sheet: the scrollbar was ugly, and the list scrolled when it did
not need to. This pass is CSS plus one focus fix in the shell; no scene, no camera, no copy.

- **A quiet rail.** Chromium gets a 14px gutter with a transparent track, no arrow buttons and a
  6px rounded thumb at 16% bone that warms to brass on hover. The standard `scrollbar-width` /
  `scrollbar-color` properties are kept behind `@supports not selector(::-webkit-scrollbar)`:
  setting them in Chromium silently drops the `::-webkit` rail and brings the OS arrows back.
  The rail is desktop/tablet only (`min-width: 701px`) — phones keep their own overlay bar, since
  a reserved gutter there would only eat the sheet's width.
- **It fits.** Title 68→56px, row padding 19→clamp(10px, 1.5vh, 16px), names 50→44px, list and
  foot gaps pulled in; phone closes further (title 36.7px, rows 84px). Measured scroll heights
  now equal the viewport at 1440×900, 1280×720 and 390×844, so the sheet only scrolls when the
  window is genuinely short (1280×600 still does, with the rail).
- **No stray brass frame.** `showModal()` picks the close button as its focus target, which drew
  a keyboard ring around it on open and, before, around the whole dialog. The sheet is now the
  focus landing (`tabindex="-1"`, already ring-suppressed) and Tab still walks close → rows.
- Verified: screenshots at 1440×900, 1280×720, 1280×600, 390×844, 390×667 with scrollbars
  rendered (`.taste-skill/inspect/atlas-*.png`); lint 0 fail / 13 pre-existing warns; inspect
  0 findings; every touched script passes `node --check`; routes regenerated at `?v=20261029ai`.

## Build ah — the motion pass: cavalry, archers, figures, the gate and the ʿarish (local, not pushed)
The owner's verdict on the seven fields: "cheap prototypes" — riders sat sideways on their
horses, Khalid's horse slid sideways around the archers' hill, the Uhud archers came off
their crest as one rigid slab, and two graded beats were missing or ungrounded. This pass
rebuilds the moving parts on the shared engine and closes the historical gaps. No ledger
claim is upgraded; the two new beats enter as REPORTED entries.

### Shipped
- **The cavalry bug.** Every squadron in Uhud, Khandaq, Khaybar and Muʿtah seated its riders
  a quarter-turn off the horse's spine (horse geometry faces +x, the fighter faces +z) — the
  sideways sit the owner flagged. The new `ENGINE.cavalry` builder seats riders along the
  spine, bakes bodies and tack into one draw per squad, and swings the legs as one instanced
  mesh pivoted at the hip: thigh, knee-bent shin, hoof. `cavalry.update(rec, x, z, heading,
  speed, phase, heightAt, dt)` takes the heading of travel (atan2(-dz, dx)) and eases the
  yaw onto it, so a riding turn lags its tangent and a phase cut never snaps the column.
  Gallop bob and stride-rock scale with speed. Khandaq's return ride, which previously faced
  backwards (rotation 0.65 against a north-west path), now faces its travel.
- **Khalid's wheel.** The old path cut across the archers' hill's skirt (the column read as
  climbing it); the wheel now keeps outside the spur ([78,6] → [70,-22] → [52,-33] → [22,-32]),
  faces along the tangent, and Muʿtah's and Khaybar's squadrons ride the same builder.
- **The Uhud archers descend man by man.** Each squad is now four instanced meshes (men,
  two legs, bows); forty men walk down the south-west slope with staggered starts, per-man
  scatter, swinging legs and a walking bob, and the nine who stay fall where they stood,
  man by man, not as one tipping slab (UHUD-022). A portrait endpoint frames the descent
  corridor at 390×844.
- **The station ring forms when the rear is struck.** The ring of seven faceless Companions
  around the standard at the defile (UHUD-025/027/039) now appears at the flank's rear beat
  (phase 4, t 0.55) and holds through the turn — the encircled defence the owner asked for
  instead of a mark that pops in a phase later.
- **The ʿarish on its rise (BADR-020A, new REPORTED entry).** A low sand knoll now carries
  the ʿarish behind Badr's line, with the guard squad of Helpers ringed around it facing the
  field (BADR-020, spine p. 135); the fourteen martyrs' graves moved east onto flat ground
  and sample the terrain. The elevation detail is graded REPORTED with the spine's ʿarish +
  guard account verified at p. 135.
- **Bilāl's (RA) pursuit re-staged (BADR-041).** ʻUmayyah's standard flees north-west along
  the rout on a curved path, Bilāl's cuts the corner on the intercept, dust lifts through
  the chase, and the fall lands with Bilāl's standing over it.
- **ʿAlī (RA) carries the gate (KHY-022, new REPORTED entry).** After al-Qamūṣ's gates swing
  (force or terms, KHY-013 reports differ), a leaf tears free, lifts off its hinge, and is
  carried down as a shield by the faceless duel champion, then planted at the wall — ʿAlī is
  named by label only, never a face. The spine's Khaybar pages (233–239) carry the assault
  but not the gate; the entry cites Ibn Hishām's account as REPORTED and renders "· reported".
- **Figures rebuilt, not reskinned.** The shared crowd man gains a neck, a shoulder yoke,
  two-segment arms, a turban tail on the Muslim side, and knee-bent legs (thigh, angled shin,
  foot) baked into the instanced geometry — the gait reads even at crowd distance. The
  makeFighter champion body gains the same knee-bent stance.
- Perf kept in budget: Uhud 110 calls / 2.10M tris (was 92 / 1.67M), Badr 259 / 0.88M after
  merging the guard squad into the static batch, Khaybar 125 / 0.98M, Muʿtah 96 / 4.72M,
  Makkah 125 / 1.61M, Ḥunayn 47 / 6.00M; benchMass 1.3–7.7 ms desktop profiles.

### Verified
- Screenshot sweep, every phase of all seven scenes at 1440×900 (`.taste-skill/inspect/build-ah/`)
  plus 390×844 spot checks on Uhud's descent/flank/charge and Badr's duel: zero console errors.
- Close probe of the station ring at the turn: seven shield-bearers ring the standard, al-Mihras
  and the defile shelf read, nothing floats.
- Route regression: all seven generated routes boot with `?v=20261028ah`, correct phase counts,
  zero 404s, zero console errors.
- `node --check` clean on every touched script; lint **0 FAIL / 13 WARN** (the standing glass,
  atlas-kicker and em-dash aggregates); inspect **0 FAIL / 0 WARN** on all seven model pages.
- Ledger JSON valid after the two insertions; `data.js` regenerated (75 entries).
- Perf probes: benchMass Uhud 2.53 ms, Badr 1.37, Khaybar 1.28, Muʿtah 7.65, Makkah 2.23,
  Ḥunayn 6.67 ms at 1× (headless RAF is not a perf signal).

### Known limits
- Horse legs are one instanced mesh per squadron pivoting at the hip: the gallop reads at
  maquette distance, not a skinned gait in close-up.
- BADR-020A and KHY-022 are REPORTED with the elevation and gate details carried from the
  wider sīrah (Ibn Hishām, online reproduction); both say so on the card, and both ledger
  files remain `awaiting_owner_review` like the six later ledgers.
- The carried gate leaf and the planted leaf are maquette props; the reports differ on the
  gate's manner and the model stages only the carry, marked "· reported".
- Build ah is committed locally only; no push until owner approval.

### Polish (ah fixup — the self-audit pass)
A dense frame sweep of every phase at three points (168 stills in
`.taste-skill/inspect/build-ah2/`) plus snapped re-shoots found and fixed what the first
pass missed. The sweep also learned that a paused seek glides the turntable onto its shot
over ~2 s, so probe stills must `snapCam()` — several early "bad camera" reads were
mid-glide frames, not authored shots.
- **Badr's Abu Jahl vignette stood on an invisible plinth** through the advance and the
  wells (figures shown from phase 2, the stage from phase 4). Both now belong to the sand
  and the rout, labels with them (ph 4-6).
- **The sand beat whited out.** The dust field sat in front of the camera at full gain —
  a wall of white cotton over the Quraysh centre. Gain 0.30 → 0.16, dot size 2.6 → 2.2,
  and the sand amount capped at 0.7; the beat now reads as a drifting haze through the
  banners.
- **Uhud's spoils shot collapsed into an empty plain.** Its second move now holds the
  Quraysh camp with the Muslim line before it and the fallen ʿAbd ad-Dār standard in frame.
- **Khaybar's opened gate leaf read as a floating beam** edge-on (1.22 rad swing, face
  away from the duel camera). The swing is 0.95, the carried leaf is angled off the fort
  bearing so its face reads, and the duel shot's end pulls back less so the duel ground
  stays in frame with the gate.
- **Khandaq's marsh** went grey-green; its perfect teal ellipses read as open water in the
  storm light. **Makkah's palest house tints** stepped down one value; two houses flooded
  out to white against their neighbours.
- **`figLite` crowds.** Khandaq, Ḥunayn and Muʿtah (9k-17k men) drop the close-up dress
  (yoke, turban tail, two-segment arms) and keep the knee-bent gait legs: Khandaq
  6.9 → 6.05M tris, Ḥunayn 6.0 → 5.15M, Muʿtah 4.7 → 4.2M, against baselines of 5.27 /
  4.43 / 3.68M. Badr, Uhud, Khaybar and Makkah keep the full figure.
- Makkah's idols were re-checked on the snapped frame: they fall outward, away from the
  House, as the comment says — no change.
- Gates re-run: lint **0 FAIL / 13 WARN** (standing), inspect **0 FAIL / 0 WARN** on the
  touched pages, all seven routes boot clean at `?v=20261028ah`, chip/deep-link state
  verified after a paused seek.

### The cinematic pass (ah, second fixup)
The owner's verdict after the first pass: still a prototype. Within the approved maquette
language the gap was cinematography and motion weight, and this pass closes it at the
engine level so every field inherits it.
- **Gait follows velocity, not the phase table.** `ENGINE.crowd.marchK()` reads the bands'
  actual movement each frame (both plan shapes) and the crowd's stride, bob, spear lean and
  run-lean scale with it. A holding line plants its feet — Khandaq's siege no longer
  marches in place — and every march settles as it arrives.
- **Moving standards carry weight.** `ENGINE.crowd.walkK()` derives each unit's
  instantaneous stride from its own plan move; every standard in all seven fields leans
  into its march and steps, and settles. Badr's six champions stride with a step-bob under
  the duel walk-out.
- **No printed grids.** Every crowd squad now sits a deterministic beat off its printed
  place (±0.45 m), so ranks and flanks read as men, not as a stamped rectangle.
- **The film cut.** The long single-move phases are re-cut: Badr's duel drops to sword
  height at the half (the champions at eye level, standards towering), Khaybar's duel goes
  low over the champions then rises to keep the gate, Muʿtah's standards beat cuts to a low
  angle behind the falling banner with the host bearing down, Ḥunayn's call closes on the
  station (the mule, the reins, the hundred answering), Makkah's camp drops into the fires
  at the meeting tent and its entry pans from the white banner to the House, Khandaq's
  storm holds the line at the cut in the rain. Camera knocks land on Marḥab's fall, the
  gate's tear, Muʿtah's three falls and Ḥunayn's ambush (Badr keeps its approved steady
  camera).
- **Dress**: Ḥunayn's thrown dust (9:18) reads as a handful, not cotton — size 2.6 → 1.6,
  opacity 0.42; the film grade (warm cast, grain, vignette) verified mounted on every page.
- Phone framing of the new low shots verified at 390×844 (duel lane, standards fall, the
  charge): zero console errors.
- Gates re-run: all seven routes boot clean, lint **0 FAIL / 13 WARN** (standing), inspect
  **0 FAIL / 0 WARN** × 7, phase-chip state verified with the exact probe flow.

## Build ag — the sound library rebuilt to a professional bar (local, not pushed)
The owner's verdict on the first library: "the sounds are pathetic… sword clashes
look like a ringtone, people talking in English." It deserved it: picks were chosen
by text-match ranking, not by character. The rebuild comes from professional
libraries and a hard curation bar. Cache-bust `?v=20261028ag`; routes regenerated.

### Shipped
- **Professional sources.** 23 files from the Sonniss GDC bundles (royalty-free
  commercial; archive.org mirror): Coll Anderson's real battle-crowd field
  recordings, SmartSoundFX/3maze medieval metal, Soundopolis Nature's Fury
  (rain, thunder), Mechanical Wave's storm, Olivier Girardot's desert-wind loop,
  Alex Lane's resonant impacts, Kinoton's whooshes. Freesound CC0 survives only
  as a rating-sorted gap-filler (campfire, body-fall, whooshes, digs).
- **The bar, enforced by tooling.** No intelligible speech anywhere — the Unrest
  Murmur bed was rejected for "people talking in the background" and the fighting
  loop is cut from its clean window after a 0.75-speech stretch was found at
  0:39. No bell/ringtone metal — the clash now reads Clang 0.48 / Ding 0.07 at a
  1705 Hz centroid (the old clang sat at 3572 Hz). No fake horns — every CC0
  "war horn" read car horn / cow moo / glass harp / synth music, so the horn cue
  is gone and the army's rally is the real battle-cry swell.
- **Mastering.** 70–120 Hz high-pass, ≈10.5 kHz hiss cap, crowd distance treatment
  at ≈3 kHz, mono-safe, peak-normalized to role targets after encode, loop seam
  fades; multi-take files sliced by measured RMS (13 whooshes → 3 arrows; the
  battle cry → an 8 s roar window; 2 thunder windows).
- **Levels by measurement.** Bed gains set from per-file LUFS to in-chain targets,
  then one ear-judged step; the wells/sand mix pattern measures −34.0 LUFS with
  −10.6 dBTP hits ~20 dB over the bed.

### Verification
- 7/7 model pages boot the full audio graph over http and sweep every phase with
  zero console errors; file:// boots through the element fallback and fires
  one-shots; the render-to-WAV probe was used earlier to verify the hosted site
  as a visitor.
- Full per-file report, the curation rejects, and the owner's five-moment listen
  list: `openspec/changes/battle-real-audio/verify.md`.
- `node --check` clean on touched scripts; lint 0 FAIL (standing WARNs).

### Known limits
- Meters cannot judge taste: the five-moment listen list is the owner's gate —
  the new clash family first, then the crowd bed, the roar, the Khandaq storm,
  and wind alone.
- Build ag is committed locally only; no push until owner approval.

## Build af — Makkah, the seventh field (local, not pushed)
The city is opened: Makkah joins the shared engine as a full model — the valley city and its
mountains, the broken truce at al-Wateer, the camp at Marr al-Ẓahrān, the entry at al-Khandamah,
the House cleared of the idols, the call at the door and the road to Ḥunayn. Its ledger is graded
and complete; like the five later battles it waits on owner review.

### Shipped
- **The scene** — `app/js/makkah.js` on the shared engine: eight phases, 112 s, the Kaʿbah with
  its belt and door, the Ḥaram square, the house rows, the two passes, the fires of the camp, the
  columns of the entry and the single clash at al-Khandamah. The Prophet ﷺ is never depicted; no
  figure has a face.
- **The ledger** — `data/ledger/makkah.json`: 32 graded entries (11 CERTAIN, 18 REPORTED,
  3 DISPUTED), MAK-001 … MAK-032, `awaiting_owner_review`; bundled into `app/assets/data.js`.
- **The page and route** — `app/makkah.html` + `app/js/makkah-page.js` (eight phases, English and
  Urdu), route `makkah/` generated by `scripts/build-routes.mjs`. The model page does not load the
  ledger payload (build ad's rule).
- **The Atlas and the gate** — a seventh Atlas row; a seventh door with its plate
  (`makkah-field-1400/800.webp`), stage layer, plan and focus state; the register reads seven
  fields, 2–8 AH.
- House-phase event labels re-hung over the courtyard so the portrait crop cannot push them past
  the margins.
- Cache-bust `?v=20261028af` on all seven pages and the gate; `models.json` and the docs at seven.

### Verified
- Seven scenes at 1440×900: draw calls and triangles identical to build ad on the six shipped
  battles (badr 191/687,572 · uhud 92/1,665,906 · khandaq 168/5,267,184 · khaybar 119/811,640 ·
  muʿtah 95/3,678,425 · ḥunayn 206/4,428,712); Makkah 74/323,504. Zero console errors.
- Makkah at 1280×900 and 390×844: all eight phases, labels inside the reserved margins at every
  phase, Urdu RTL (brand, legend, phases) correct, Atlas seven rows with Makkah marked current.
- Gate at 1440×900, 1280×900, 1024×768 and 390×844: seven doors and seven stage layers, Makkah
  focus sets the plate, year, plan and stage; no name overflow, no horizontal overflow; phone
  register shows all seven rows.
- `makkah/` route boots with no 404s; no stale `?v=` tokens; all seven descriptors at `build af`.
- `node --check` clean; lint 0 FAIL; `inspect.mjs` 0 FAIL / 0 WARN on `app/makkah.html`.

### Known limits
- Every model is still silent until the professional sound library lands (build ae).
- The Uhud, Khandaq, Khaybar, Muʿtah, Makkah and Ḥunayn ledgers remain `awaiting_owner_review`.

## Build ae — the first sound library pulled site-wide (local, then pushed on owner approval)
The owner heard build ab's library and rejected it: the sword clashes read as a ringtone,
the crowd bed carried people talking in English, and the mixes were noisy — "unprofessional."
The whole layer is muted while the library is rebuilt to a professional bar: empty
`manifest.json` / `manifest.js` (nothing plays, the sampler stays healthy), the MP3s
removed from the hosting, credits kept for the rebuild. The rebuild sources are already
identified — Sonniss GDC professional packs mirrored on archive.org (Coll Anderson's real
battle crowds, 344 Audio's Medieval Battle, SmartSoundFX's medieval steel, Alex Lane's
resonant impacts) plus a stricter curation bar: no intelligible speech anywhere, no
bell/ding character in the clashes, spectral checks on every file, and a measured mix
before anything ships. Cache-bust `?v=20261028ae`; routes regenerated. The owner approved
an immediate push.

### Known limits
- Every model is silent until the professional library lands.
- The Uhud, Khandaq, Khaybar, Muʿtah and Ḥunayn ledgers remain `awaiting_owner_review`.

## Build ad — the hosted pages start in half the time (on build ac, local, not pushed)
The owner's report: "the model pages on hosted ones feels too slow." The cost was not the model
but the wait: an unused 252 KB ledger payload in front of Three.js, a blocking first 3D frame
that held the shell back, and a paused page that kept paying for full shadows and full frame
rate. No geometry, crowd count, camera shot or label changed; draw calls and triangles are
identical on every scene.

### Shipped
- **The ledger payload is off the model pages.** `app/assets/data.js` was 252 KB raw / ~60 KB
  gzipped and nothing in the app read `window.LEDGER`; the six model pages and their routes no
  longer load it (the file stays for the ledger build). Badr route, gzipped: 442,157 → 373,761
  bytes.
- **The shell paints before the first 3D frame.** One extra `requestAnimationFrame` before the
  loop; the first render compiles shaders and used to block the UI for seconds on a cold GPU.
  At 1 Mbps / 150 ms, Badr route DCL went 7.5–8.3 s → 4.6–4.8 s on desktop and phone, FCP
  unchanged in range.
- **Paused shadows are frozen.** The sun is fixed, so a paused frame gets one shadow pass after
  a pause or a seek instead of one per frame (Badr drops from ~250 draw calls to ~190 while
  paused).
- **An idle cap while paused.** After 8 s on desktop / 3 s on phone the turntable drifts at
  30 fps; play, a drag and the first seconds keep the full rate.
- **Adaptive pixel ratio, only when measured slow.** Desktop 2 → 1.5 → 1.25 below 45 fps, phone
  1.5 → 1.25 → 1.0 below 26 fps, never raised. A warm-up window skips the shader-compile
  frames, a 1.2 s stall (tab switch, resize) restarts the window, and a hidden tab is ignored.
- **Smaller engine costs.** `powerPreference: 'high-performance'` on desktop; the crowd update
  reuses one `Object3D` and flat anchor buffers instead of allocating per frame; the instanced
  men, legs, spears, shields, rims, swords, guards and helms are marked `DynamicDrawUsage`.

### Verified
- **Identical picture.** Draw calls and triangles match build ac on all six scenes at 1440×900
  and 390×844 (badr 191/687,572 · uhud 92/1,665,906 · khandaq 168/5,267,184 · khaybar
  119/811,640 · muʿtah 95/3,678,425 · ḥunayn 206/4,428,712).
- Six scenes at 1280×800 and 390×844: play, pause, seek, phase captions, speed menu, atlas and
  Urdu RTL all work, zero console errors.
- Paused frame vs. a forced shadow refresh: pixel-identical under reduced motion, so the frozen
  map is the same map.
- `benchMass` on the heaviest crowds: khandaq 4.76 → 4.61 ms, ḥunayn 5.35 → 4.91 ms per frame.
- `node --check` clean; lint 0 FAIL; `inspect.mjs` 0 FAIL / 0 WARN on all six pages.
- Cache-bust `?v=20261028ad` on the six model pages and the gate; descriptors at `build ad`;
  routes regenerated.

### Limits
- No crowd LOD, geometry or choreography change: the win is latency and idle cost, not the
  frame cost of a full-speed play on a weak phone. There the pixel-ratio step softens the
  image rather than dropping frames.
- Still to do: the hosted site needs this build pushed (local only).

## Build ac — Ḥunayn, the sixth field (on build ab, local, not pushed)
The valley ambush in eight phases over 109 seconds: the valley before dawn, the night march in, the
ambush by first light, the call that rallies the Anṣār at the station, the break, the siege of
Ṭāʾif, the spoils at Jiʿrānah and the return. The 12,000 of the sirah are staged (REPORTED); the
Hawāzin and Thaqīf carry no count on screen, because the reports fix none.

### Shipped
- **A graded ledger** — `data/ledger/hunayn.json`, 32 entries: 13 CERTAIN / 18 REPORTED / 1
  DISPUTED, status `awaiting_owner_review`. Ṭāʾif's siege stays a 10–20 day range (DISPUTED); Awtas
  names no killer; the spoils carry no inventory; no captive figures.
- **The scene** — `app/js/hunayn.js` on the shared engine: the narrow valley walls, the enemy bands
  hidden on both flanks, the station marked by a mule and white standards with no figure for the
  Prophet ﷺ, the siege at Ṭāʾif, the depot at Jiʿrānah, faceless figures throughout.
- **The page, route and door** — `app/hunayn.html`, descriptor `app/js/hunayn-page.js`, route
  `hunayn/`, and a sixth gate door (8 AH · Ḥunayn · حنين) with a window onto the valley.
- **The Atlas** — six rows in EN and UR, “here” on Ḥunayn, masthead at six fields.

### Verified
- Eight phases at 1280×900 and 390×844: zero console errors, zero out-of-bounds labels; Urdu RTL
  with Nastaliq and Urdu numerals.
- Gate bands at 1280/1440/1024 px: 294/308/291, no cell overflow; phone band 562 + stage 282 = 844,
  no scroll.
- All 12 app pages and routes boot with no 404s; the five earlier models are unchanged (badr 7/76,
  uhud 7/74, khandaq 7/78, khaybar 6/86, mutah 7/96; Ḥunayn 8/109).
- Perf: 6.40M tris, 126 draw calls desktop / 68 phone at t = 0.30 — the heaviest of the six because
  it stages the largest crowd; `benchMass` 5.6–6.3 ms on the phone profile.
- `node --check` clean on every touched script; lint 0 FAIL; inspect passes on `app/hunayn.html`.
- Cache-bust `?v=20261028ac` on all six model pages and the gate; routes regenerated.

### Limits
- The Ḥunayn ledger stays `awaiting_owner_review`, like the four later ledgers before it.

## Build ab — real-recording sound on every model (local, not pushed)
The owner's verdict on the old layer: "pathetic, doesn't even match the scene, non-existent."
It was one 126-line synth: filtered noise for wind, a band-pass rumble, and three blips
reused for swords, arrows, the Khaybar ram and even Ḥunayn's rally call — and its loudest
cue peaked around −42 dBFS. Every model now plays real CC0 recordings, scene-matched per
battle, with sources credited. Cache-bust `?v=20261028ab` on all model pages and the gate;
routes regenerated (Ḥunayn follows on this sound layer in ac).

### Shipped
- **A real SFX library** (`app/assets/audio/`, 2.0 MB total): wind, crowd, rain, storm and
  fire beds plus clash ×3, whoosh ×2, arrow ×3, thud ×2, ram, horn, roar, dig ×2 and
  thunder ×2 — all Freesound CC0, license-verified per file, all `earshot realness`
  ≥ 0.9 "real or pro-produced" (one candidate read synthesized and was dropped).
- **A sampler engine** (`app/js/audio.js` rewritten): manifest fetch + decode pool, looped
  beds calibrated by the manifest, one-shots with variant rotation, ±5 % pitch and ±2 dB
  jitter, per-name rate limits; same public `S` API, plus `S.play(name)`. The per-battle
  cue tables now fire named cues — Khaybar's ram beats fire `ram`, Ḥunayn's "the call"
  fires `horn`, Khandaq's storm raises `rain`/`storm` and rolls `thunder`, Badr's silent
  3-v-3 duel gets its swords.
- **file:// fallback**: fetch is blocked on file:// pages, so the manifest ships a script
  twin (`manifest.js`) and every file loads through media elements routed into the same
  graph — a double-clicked `index.html` sounds the same as the served site.
- **Sound comes on with the first play**: if the visitor never chose — or their choice
  predates this rebuild — pressing play (a real gesture) enables sound; the old synth-era
  preference is cleared once (`-sound-reset-ab`), and the sound button still wins after.
  Calibrated by measurement, not by ear: a simulated wells/sand mix measures −29.7 LUFS
  (−10.1 dBTP) through the exact engine chain (master 0.5, bed gains 0.9/4.0/1.6/2.0/2.2).
- **Makkah's descriptor already targeted this API** (`S.play`, `bed` ramps) and works
  unchanged; the shell's cue/rumble semantics are preserved.

### Verification
- Headless probe (`.taste-skill/probe-audio.mjs`): all seven model pages boot the full
  graph (5 beds, 9 one-shot cues with variant counts), sweep every phase, zero console
  errors; a file:// pass on Badr and Khandaq boots through the element fallback and fires
  one-shots (`active ≥ 1`).
- Every shipped file measured after encode: peaks within ±1 dB of role targets (clash −4,
  thud −5, ram −6, whoosh −9, arrow −8, dig −10, horn −10, roar −12, thunder −14 dBFS;
  beds −14 peak, level set by manifest gains); mono-summed, antiphase guarded; loop seams
  micro-faded. Report: `openspec/changes/battle-real-audio/verify.md`.
- `node --check` clean on every touched script; lint **0 FAIL** (standing WARNs);
  inspect **0 FAIL / 0 WARN** on `app/khandaq.html` with the standing allowances.

### Known limits
- Tools cannot hear taste: the five riskiest moments are listed in `verify.md` ("check by
  ear") — Badr wells density, the sand accent, Khandaq's storm bed (crickets may read
  through), the Khaybar ram, and wind-alone while paused.
- Freesound previews (128 kbps mono MP3) are the shipped quality; a full-quality pass
  needs Freesound API credentials. Openverse and Fish Audio were unreachable from this
  machine (no key configured); heygen requires an interactive OAuth login.
- The Uhud, Khandaq, Khaybar, Muʿtah and Ḥunayn ledgers remain `awaiting_owner_review`.
- Build ab is committed locally only; no push until owner approval.

## Uhud pass — the ground, the wings and the hinge (on build z, local, not pushed)
Uhud was live but un-reviewed since the engine split: the massif read as loose boulders, both armies
as carpet-like slabs, and four of seven cameras sat inside geometry. This pass rebuilds the ground,
re-seats the formations at division scale, re-authors all seven shots and adds a portrait frame.
Badr's look and timings are untouched. Cache-bust is left to the next build cut, which is in flight;
the model pages still read `?v=20261028z`, so a hard refresh is needed to see this pass.

### Shipped
- **Mount Uḥud is a massif, not a pile.** The escarpment is a real heightfield form across the north
  — a stepped wall (rock shelves quantised in 3.4 m bands) from a talus foot near z = −47 to a
  broken crest near z = −84, with a saddle at the pass. `ENGINE.heightfield` gained an optional
  `colorAt` hook so the massif and the hill cap paint as stone while the plain keeps the sand ramp;
  Badr passes nothing and is unchanged.
- **The archers' hill is a rocky spur.** A flat-topped, shelfed lobe at (54, −10), 9.5 m high, with
  a boulder rim, two rock shoulders and a clear crest for the fifty archers (UHUD-011). The bow is
  now a full strung bow — grip, curved limbs, nock-to-nock string — on a hooded, faceless figure.
- **Formations at division scale.** About 700 Muslims in three battalions (Muhājirūn, Aws, Khazraj)
  and about 3,000 Quraysh in three wings with the ʻAbd ad-Dār standard in front of the centre
  (UHUD-002/007/014/017). `ENGINE.crowd.build` gained `divFiles`/`divPitch` so any battle can lay
  out divisions with real gaps instead of one slab; the deep Quraysh ranks keep rims, belts, shields
  and the spear hedge.
- **The hinge reads.** The hill empties: forty squads walk off the crest, nine and their leader stay
  (UHUD-022). The camera holds the bare top for the wheel, and Khalid's horse sweeps round the
  outside of the hill to the Muslim rear (UHUD-023).
- **The station.** At the defile, a band standard stands at the centre of an empty ring of seven
  faceless Companions facing outward (UHUD-025/027/039) — never a figure for the Prophet ﷺ. The
  graves of the martyrs are a small field at the mountain foot (UHUD-032/034).
- **Seven authored shots.** Establishing crane over the whole field; the hill crest; the charge from
  behind the Muslim line; the emptying hill then the spoil ground; the wheel; the rolled-back line
  and the station; the quiet field and the graves. `portrait: {cap: 1.4}` plus explicit portrait
  endpoints for the ground and reckoning shots, so 390×844 frames the field's depth instead of
  shrinking it.
- **First-frame crowd fix (shared).** `ENGINE.runner` now seeds `updateMass()` before the first
  paint; previously a paused boot showed standards without men until the first play or seek. All
  five battles inherit the fix.

### Verification
- `node --check` clean on `engine.js`, `uhud.js`, `shell.js`; Badr re-probed after the engine change
  with no console errors and unchanged phase table.
- Uhud lint **0 FAIL / 12 WARN** (the shared shell's glass, resting shadows, atlas kicker and em-dash
  aggregate — none introduced here); inspect on `app/uhud.html` **0 FAIL / 0 WARN**.
- Desktop 1440×900: every phase at 0.15/0.4/0.7/0.8 — **81–99 draw calls / 1.66–1.68 M triangles**;
  `benchMass` 2.4–4.0 ms at 1× (single headless runs spike to 6–10 ms; headless RAF is not a perf
  signal). Phone 390×844: every phase, no console errors, `benchMass` 1.2–4.0 ms.
- Historical fit: every on-screen label maps to a ledger entry; the Quraysh dead stay the DISPUTED
  range 22–37 (UHUD-033), the archers' split is 40/9 (UHUD-022), and the station is a standard in an
  empty ring, never a figure (UHUD-039).

### Known limits
- The hill is still a smooth sand form between its rock rim and shelf steps; it reads at maquette
  distance, not as a surveyed spur.
- The three Quraysh wings keep visible gaps through the charge; the gaps are the division rhythm,
  not a historical claim.
- The one emblematic beat the model cannot stage — Ḥamzah's killing and the mutilation — stays in
  the ledger and off the field, as the series' restraint rule requires.

## Atlas gate — visual doors (on build z, local, not pushed)
Every door now carries a window onto the ground it opens. The gate keeps its full-bleed field, bone
index sheet and verdigris survey light; the register below simply shows the five fields instead of
describing them. No scene, camera, choreography, ledger or model page changed. Cache-bust
`?v=20261028z7` on the landing stylesheet and script (z5 the first pass, z6 the polish, z7 the
trim and grade).

### Shipped
- **A field window on every plate.** Each of the five doors reuses the 1400w capture the stage
  already preloads — Badr's tents and wells, Uhud's archers' hill, the Khandaq trench lines,
  Khaybar's fort shelf, Muʿtah's wādī — so there are no new image files and no extra sources. The
  window is decorative (`aria-hidden`), unmounted from the type, and follows the active field.
- **Three responsive forms.** A 44–68px strip under the name on desk (228×68 at 1440, 162×53 at
  1024); a 115×48 stamp at the row's top right on tablet; a 54–59×34 stamp at the row's bottom
  right on phone; a 22px full-width strip at the foot of each column in landscape. Tablet rows
  deepened to 106px so the stamp clears the arrow.
- **Touch reads without hover.** The swipe gallery stays as an enhancement, and the row stamps now
  identify all five fields at rest: the active field's window is fully lit while the others sit
  back. Hover or focus still previews the field, the plate and the flood.
- **Ahead, one quiet line.** The three-field register is now a single sentence — “Ḥunayn and Fatḥ
  Makkah in preparation · the Hijrah under study” — with Arabic inline on desk and tablet and
  hidden on phones. No years and no links on fields that are not live.

### Polish (z6)
The register was still telling on itself: micro-caps on every enter line, hairline rules between
plates, ten type sizes, and a plate sitting on the first door's name on touch. This pass removes
those tells. No scene, camera, choreography, ledger or model page changed.

- **Enter, said once (z6).** Door labels were sentence case at 13px with normal tracking — “Enter
  Badr”, not “ENTER BADR”. The arrow trailed on desk; on touch the label held the sheet's right
  edge. z7 removes both the labels and the trailing arrow; the whole row is the link.
- **No rules in the register.** Desk column rules, tablet/phone row rules, landscape column rules
  and the Ahead top rule are gone. Space, the 0.06 verdigris wash on the active plate, the 3px
  threshold bar and the field strips do the dividing; the inspector `hairline` FAIL is cleared.
- **The plate clears the name.** On touch the field plate moves to the stage's bottom-right, clear
  of the first door's name and the “· the wells” eyebrow; the `eyebrow` FAIL is cleared.
- **Short phones hold one screen.** A compact mode at ≤700×700 tightens door padding, floors the
  stage at 150px, takes the name to 34–40px and the arrow to 22×20. 320×640, 375×667 and 320×568
  hold one screen (band 415 / 423 / 415).
- **Seven sizes, not ten.** 13 / 16 / 18 / 20 / 22 / 40 / 62. Plate name 20, masthead Arabic 18,
  Ahead Arabic 13, Ahead field 16, landscape year 13, skip link 16.
- **The field has weather.** A 44s alternate drift (scale 1.008 → 1.042) on the desk stage, off
  under reduced motion; the stage transition is opacity only, so the drift is the single clock.
- **No stranded separator.** The last Ahead register is an inline-block, and the script drops the
  dot only where the tail begins a line, so the phone reads “the Hijrah under study” clean while
  320 keeps the dot mid-line.

### Trim and grade (z7)
The register still repeated itself: an ordinal above every year, an “Enter …” line on every
plate, and five captures too dim to read at strip size. This pass cuts the repetition and lifts
the windows. No scene, camera, choreography, ledger or model page changed.

- **One line per date.** The ordinal is gone; the folio number and year share a line
  (“01 · 2 AH”). The “Enter …” labels are gone; the whole row/column is the link and a single
  arrow at the right is the CTA. `aria-label` still names the model and the year.
- **The arrow stays on the right rail.** Desk and touch already put it there; landscape was
  inheriting the touch row's reversed flex direction and stranding it at the left edge. It now
  right-aligns in landscape too.
- **The windows are legible.** Re-cropped and re-graded: base `saturate(.9) contrast(1.08)
  brightness(1.03)` at .95, active `saturate(.96) contrast(1.06) brightness(1.05)`, hover
  `saturate(1) contrast(1.05) brightness(1.08)`. Object positions 50% 72/54/52/58/70 bring
  Muʿtah's lower band and Khaybar's walls into the strip.
- **The folio is gone.** “first of five” sat directly above the Muʿtah column at 1024 and read as
  an eyebrow for the fifth door; the inspector's `eyebrow` FAIL is cleared. The plate alone
  carries the field caption.
- Cache-bust `?v=20261028z7` on the landing stylesheet and script.

### Verification
- Eleven viewports re-probed — 1440×900, 1180×820, 1024×768, 901×768, 768×1024, 390×844, 375×667,
  360×740, 320×800, 320×640 and 844×390 — one screen at every one, no page scroll, no horizontal
  overflow, no console errors. Stage / band / ahead: 1440 900/311/43; 768 458/566/36;
  390 366/478/57; 320×640 225/415/53; 844×390 390/152/36. The 320×568 class also holds one
  screen (153/415/53).
- Door windows checked for collision at every viewport: desk strips sit below the name and above
  the arrow; tablet stamps clear the arrow; phone stamps clear the arrow and the name at 390, 375,
  360 and 320; landscape strips run under the arrow. The 320 arrow box grazes the stamp box by
  1px; the visible arrow is separated and the frame reads clear.
- Hover with a real mouse move and focus switch the field, plate, flood and window; the focus ring
  is visible. On a 390 phone the gallery swipe to Khandaq and Muʿtah updates the plate and stamps
  with no errors.
- Landing inspect **0 FAIL / 4 WARN** with `off-centre` allowed: cream palette, three bilingual
  typefaces, no footage, the swipe gallery's side-scroll. The `off-centre` heuristic measures the
  ragged end of the Ahead line (20/55 at 390, 32/86 at 1024) because the 59×34 phone stamps and
  30×16 arrows fall under its 48×48 media-box floor; the rows themselves are full-bleed with
  symmetric 20px/35px padding and the right rail sits on that margin. Lint **0 FAIL / 0 WARN**;
  `node --check` clean on the landing script.

### Known limits
- The windows are still photographs of the models, not live canvases; the gate reuses the stage's
  five 1400w assets rather than adding smaller crops.
- On landscape phones the strips are 22px deep: enough to tell the fields apart, not to survey
  them. The plate carries the plan.
- On phones the stamps are 54–59×34; Muʿtah's wādī capture is mostly pale ground at that size, so
  its name carries more of the identification than its window.
- At 568px-class heights (≤620px) the compact mode hides the field plate to hold one screen; the
  register still names every field.
- The gate still lists Ḥunayn, Fatḥ Makkah and the Hijrah as ahead — no routes, no years, no links
  until those models are live.
- The Uhud, Khandaq, Khaybar and Muʿtah ledgers remain `awaiting_owner_review`; this pass is local
  only, no push.

## Build z — label gating repaired across all five fields (local, not pushed)
A label that belongs to one beat could hide once and never return: the gate branches wrote
`visibility:hidden` without resetting the label's state, so the visibility check never fired again.
They now clear the state and screen spot, and a returning label snaps to its anchor instead of
gliding in from a stale position. No scene, camera, copy or ledger changed. Cache-bust
`?v=20261028z` on all five model pages and the gate; routes regenerated.

### Shipped
- **Gate state reset.** All six gate branches — unit `hideAfterPhase`, `hideBeforePhase`, `ph` and
  `tRange`, plus landmark `ph` and `tRange` — clear `visState` and `sx` when they hide a label.
- **Snap on return.** A label coming back from hidden re-enters at its projected anchor; labels that
  stay visible keep the 0.3 smoothing. A seek can no longer leave a stale smoothed position in the
  collision pass.

### Verification
- Repro probe: Muʿtah phase 3 in Urdu at phaseT 0.55 shows the three standards and both Rawāḥah
  event labels — previously lost after an EN→UR switch and a seek.
- Visible labels per phase across all five battles — Badr [7,7,7,8,10,10,12]; Uhud [6,3,2,2,2,4,4];
  Khandaq [3,3,2,5,6,3,2]; Khaybar [8,8,4,3,5,5]; Muʿtah [6,3,5,6,3,5,4] — zero console errors.
- `node --check` clean on every touched script. Lint **0 FAIL / 12 WARN** (pre-existing overlay
  glass/shadows, the atlas kicker and the standing em-dash aggregate); inspect **0 FAIL / 0 WARN**
  on `app/mutah.html`.

### Known limits
- Labels that become visible still enter through the 0.3 smoothing; only the hide→show path snaps.
- The Uhud, Khandaq, Khaybar and Muʿtah ledgers remain `awaiting_owner_review`.
- Build z is committed locally only; no push until owner approval.

## Build y — warm shell, five-field atlas, Atlas gate third pass (local, not pushed)
The model pages return to warm ink and brass; the Atlas gate is rebuilt around one full-bleed
field and a floating bone index sheet; the shared atlas now lists five fields with Muʿtah. The
shell and gate are UI work; the fifth model itself is logged below. Cache-bust `?v=20261027i` on
all five model pages and the gate; routes regenerated.

### Shipped
- **Muʿtah, the fifth model.** A graded ledger of 24 entries (8 CERTAIN, 15 REPORTED, 1 DISPUTED)
  from Raheeq al-Makhtum; the dry wādī, the village on its tell and the olive groves, the reported
  enemy host, the three command standards and the ordered withdrawal; seven phases over 96 s with
  one continuous shot each; a page, a `/mutah/` route and the fifth Atlas door with its captured
  field plate.
- **Warm model shell.** Ink `#14120f`, brass `#c8a84b`, Cormorant at 34/29/25px, a brass play
  button and translucent bar, deck and legend. The cold green/mint palette and thin English type
  are gone.
- **Five-field atlas.** The shell lists Badr, Uhud, Khandaq, Khaybar and Muʿtah with years, places
  and a `here` marker; the sheet is a real `<nav>`, opens from `b` or the bar, and navigates to the
  five routes. Muʿtah is reachable end-to-end from the atlas.
- **Urdu copy pass.** Context-correct terms: `battles` → معرکے, brand → معرکۂ <field>, `field key`
  → میدان کی علامات, `sound on/off` → آواز چالو/بند; phases now read بھگدڑ (rout), پہلو سے حملہ
  (flank), عبور (crossing), رات کا کوچ / شمال کا کوچ (marches) and پرچم · مبارزت (standard · duel);
  the pinch hint no longer transliterates “pinch”.
- **Atlas gate v3.** Full-bleed field, masthead over the scene, a floating bone index sheet with
  numbered plates, a worded folio and register hairlines; hover/focus previews the field and touch
  taps through. One screen at 1440×900, 768×1024, 390×844 and 320×800.

### Verification
- **Muʿtah end to end.** Seven phases re-shot at 1440×900 and checked at 390×844, English and
  Urdu RTL; the `/mutah/` route boots with 7 phases, 95 draw calls and 51 labels, no console
  errors. Phase 3 carries all three standards and both Rawāḥah beats after the row was tightened
  to ±9.
- Official app inspect **0 FAIL / 0 WARN** on `/khandaq/` and `/mutah/`; landing inspect **0 FAIL /
  0 WARN** with the standing gate allowances. `node --check` clean on every touched script.
- Lint **0 FAIL / 12 WARN**, all pre-existing overlay glass/shadows, the atlas kicker and the
  standing em-dash aggregate.
- Urdu RTL at 1440×900 and 390×844: no horizontal overflow, no clipped bar/deck controls; the five
  atlas rows and the ethics line fit the phone sheet after a 3px row trim. Phase names and numerals
  verified on all five pages.
- Fifth door: atlas → `/mutah/` lands with the shell, the seven phases and no console errors.

### Known limits
- The Muʿtah ledger is still `awaiting_owner_review`; the five-field copy mirrors that status.
- The atlas sheet scrolls on very short phones when Urdu line-height expands; content is reachable,
  not clipped.

## Build x — the lean pass: no crowd in the phone depth pass, labels cached (local, not pushed)
The crowd now draws into the depth pass on desktop only, rocks fold into the static merge, and the
label pass stops forcing layout. No composition, choreography or copy changed. Cache-bust
`?v=20261027c` on all four model pages; routes regenerated.

### Shipped
- **The crowd leaves the phone depth pass.** The instanced mass (men, legs, spears, shields, swords)
  was the only caster whose cost scales with the whole army: 4.2M triangles a frame on Khandaq and
  91–98% of the depth pass on Uhud and Khandaq. It casts on desktop and not on mobile, where the
  wide portrait framing loses the contact underfoot without a read. A scene can force either way
  with `castShadow` on `ENGINE.crowd.build`. Per-frame geometry (main + depth) at 390×844:
  Badr 1.21M → 781k, Uhud 2.96M → 1.76M, Khandaq 9.57M → 5.35M, Khaybar 1.38M → 953k.
- **Rocks join the static merge.** `props.rock` built `MeshPhongMaterial` while `isMergeable`
  accepts Lambert only, so every rock stayed three unmerged casters. With `shininess: 0` and flat
  shading the look is identical; Badr's 15 rocks and Khandaq's 23 now fold into the batch. Badr's
  depth pass drops from 524k to 99k triangles.
- **Labels are measured once, not every frame.** Width and height are cached per label and
  re-measured only when the text, the viewport width or a font load changes. The pass used to read
  `offsetWidth`/`offsetHeight` between style writes, a forced layout per visible label per frame;
  now 0 reads in steady state (9 on a language switch).
- **Dead engine surface removed.** The dormant rigged-hero rig and clip driver (337 lines, no
  caller, needing a loader no page loads) is gone. `ENGINE.dawn`, `ENGINE.groundBasalt` and the
  per-scene `PRESETS` stay: the fort-trial pages and the phase-shot tooling still call them.

### Verification
- `node --check` on every `app/js` script; all four pages and the `/badr` route load with no console
  errors, and `?v=20261027c` reaches the route.
- 390×844 phase sweep, 27 stills in `.taste-skill/inspect/build-x/`: labels place, the mass reads,
  no clipped controls. Urdu re-measures and re-fits after the switch.
- Desktop keeps the crowd casters (4 meshes on Badr, 11 on Khandaq), so the dawn contact shadows
  there are unchanged.
- Lint **0 FAIL / 5 WARN** (4 pre-existing sticky-bar glass, the standing em-dash aggregate);
  inspect **0 FAIL / 0 WARN** on `app/khandaq.html`.

### Known limits
- Khandaq is still ~5.35M triangles a frame on a phone: the crowd's main pass now dominates, not
  its depth pass. The next real step there is a crowd LOD, not another depth cut.
- `BATTLE.info()` reports the main pass only; every per-frame figure above adds the depth pass.
- The in-flight Uhud archers'-hill relocation in the working tree was left untouched.
- The Uhud, Khandaq and Khaybar ledgers remain `awaiting_owner_review`.

## Atlas gate + shell — four-door UI polish (on build w, local, not pushed)
The gate and the shared model bar were re-tuned for four doors and 320px phones. Field plates, scene
geometry, ledgers and narrative copy are unchanged. Cache-bust `?v=20261027b` on all four model
pages; routes regenerated from the app pages.

### Shipped
- **The gate.** The visible masthead is now the h1 — the wordmark plus "The life of the Prophet ﷺ,
  mapped in 3D." — at 32px desktop / 26px phone. Door metadata is 13px; the four-door band is
  243px at 1440×900 (27svh); the mobile list tightens to 80px rows at 390. The whole door remains
  the CTA.
- **Small phones.** The "Enter …" label hides at ≤380px and the animated arrow becomes the CTA;
  each row keeps its descriptive `aria-label`. The gate fits exactly at 320×640 and still fits at
  320×568 without scrolling. At 390 the label stays.
- **The shell.** 40px tap targets, no wrapping at 320/360/390; "atlas" hides at ≤380px and the
  "· the battle" suffix at ≤340px; the back arrow keeps its accessible name. Verified in English
  and Urdu RTL on all four routes.
- **Semantics.** The visible wordmark + descriptor is the page h1 (the sr-only duplicate is gone);
  the four doors carry concise accessible names; hover, keyboard focus and Enter verified.

### Verification
- Landing lint **0 FAIL / 0 WARN**; inspect **0 FAIL / 4 intentional WARN** (bone cream, three
  intentional faces, still field instead of video, modest motion). Model shell lint **0 FAIL /
  4 pre-existing sticky-bar glass WARN**; the wider gate run adds the standing aggregate em-dash
  (and a transient engine shadow from a parallel edit). Model inspect **0 FAIL / 0 WARN** with the
  standing allowances.
- Chromium: landing at 1440×900, 1200×900, 1024×900, 960×900, 901×900, 900×900, 768×900,
  430×900, 390×844, 360×740, 320×640 and 320×568 — no horizontal overflow; one screen at
  320×640 and 320×568. Four routes at 320/360/390 in English and Urdu — no wrap, no overflow,
  no console errors; the back link returns to the gate.
- Keyboard: skip → masthead → four doors in order; focus moves the field preview; Enter opens the
  focused route. Hover floods the door, flips type and previews its field.
- `node --check` on every `app/js` script and the landing script; `build-routes.mjs` regenerated
  the four routes clean.

### Known limits
- At ≤380px the CTA is arrow-only; the door name and `aria-label` carry the action.
- The field stays still photography with the Badr day cycle; no video was added.
- CSS-only polish on build w; no build letter was cut. The Uhud, Khandaq and Khaybar ledgers
  remain `awaiting_owner_review`.

## Build w — Khaybar on the shared engine (local, not pushed)
Khaybar · the battle. Cache-bust `?v=20261027a` on all four model pages; routes regenerated.

### Shipped
- **Khaybar is live.** A graded ledger of 21 entries (11 CERTAIN, 8 REPORTED, 2 DISPUTED) from
  Raheeq al-Makhtum pp. 233–239, with Qur'an anchors 48:15 / 48:20 / 48:21; a scene module on the
  shared engine; a page, a route and a live fourth door on the Atlas gate.
- **The field.** The volcanic plain north-west of Madinah — the ḥarrah floor, the oasis groves,
  the fort chain on the shelf (Nāʿim, al-Qamūṣ, the lesser forts), the Muslim camp and the
  besiegers' tents, mantlets and the ram. Muslims ~1,600 against the Khaybar Jews of the forts
  and their Ghatafān auxiliaries, instanced with gait.
- **Six phases, 86 s.** ground → march → forts → qamus → duel → reckoning: the muster, the night
  march and the dawn order (reports differ), the fort-by-fort reduction, the siege of al-Qamūṣ,
  ʿAlī's (RA) march out and the duel with Marḥab, and the reckoning — the pots, the sheep, the
  remaining stores, Ṣafiyya (RA), Jaʿfar's (RA) return.
- **Depiction.** The Prophet ﷺ is never shown; no figure has a face; the duel rides the maquette
  champion/standard language with the Marḥab kill keyed to its graded entries and no invented
  dialogue. English + Urdu labels with (RA)/(PBUH)/ﷺ.
- **Sequential siege.** Deterministic: scrubbing back keeps earlier forts taken; `forts()` reports
  per-fort capture state.
- **Atlas gate.** Fourth door live with its own field plate (`khaybar-fort-800/1400.webp`, captured
  from the model), preview and focus states; four-door layout re-tuned and legible down to 320px.

### Verification
- `node --check` on every touched `app/js` script; JSON parse checks on the ledger.
- Lint **0 FAIL / 5 WARN** (four sticky-bar glass + the aggregate em-dash over the wider file set);
  inspect **0 FAIL / 0 WARN** on `app/khaybar.html` and `app/index.html` with the standing
  allowances.
- Desktop 1440×900: no console errors; **119 draw calls / 811,640 triangles**; `benchMass`
  **0.775 ms** at 1× (2.030 ms at 4× CPU). Phone 390×844: no console errors; **116 calls /
  804,008 triangles**; `benchMass` **0.605 ms**; no horizontal overflow; no clipped labels; Urdu
  RTL with deck `۶ / ۶`.
- All six phases re-shot at 390×844; per-beat label coverage verified on every phase (dawn,
  order, hunger, reward, pots, remain, sheep, Ṣafiyya, Jaʿfar, after).
- Deep link `?phase=duel&debug=1` lands at the duel with the tag `build w · Khaybar on the shared
  engine`. Shared-engine regression probe clean: Badr (7 phases / 76 s), Uhud (7 / 74), Khandaq
  (7 / 78, perf unchanged at 216 calls / 5.27M tris) and Khaybar (6 / 86) all load with zero
  console errors and Urdu RTL.
- Landing probe at 1440/1180/1024/820/390/320: four doors fit, no spill, no reachable horizontal
  scroll.

### Known limits
- The Khaybar ledger is `awaiting_owner_review`; the model renders ranges and standards, not a
  harmonised narrative. The REPORTED fort-fall beats carry no certainty marker (house style); the
  DISPUTED beats (`order`, `qamusFall`) read "reports differ" and the Marḥab/ram beats "· reported".
- The fort chain is maquette detail, not a survey; fort separation and the duel read through the
  shot framing, not a plan view.
- Build w is committed locally only; no push until owner approval.

## Build v — Khandaq on the shared engine (local, not pushed)
Khandaq · the battle. Cache-bust `?v=20261026w` on all three model pages; routes regenerated.

### Shipped
- **Khandaq is live.** A graded ledger of 38 entries (KHANDAQ-001 … 038) from Raheeq al-Makhtum
  pp. 195–203, with Qur'an/hadith anchors and CERTAIN / REPORTED / DISPUTED grading; a scene module
  on the shared engine; a page, a route and a live door on the Atlas gate.
- **The field.** The northern approach to Madinah, the trench cut from the western ḥarrah to the
  eastern marsh, the narrow crossing, the Qurayẓa forts on their spur, the three Confederate camps,
  Sīlāʿ at the Muslim rear. About 3,000 Muslims (54 columns) and 10,000 Confederates (90 columns),
  instanced with gait and thrust. The trench is a real heightfield cut with two walls; the
  Confederates force only the filled neck.
- **Seven phases, 78 s.** ground → trench → siege → crossing → covenant → storm → reckoning: the
  digging, the blockade, ʿAmr ibn ʿAbd Wudd's challenge answered by ʿAlī (RA), the broken pact of
  Banū Qurayẓa, the wind and rain, the withdrawal.
- **Depiction.** The Prophet ﷺ is never shown; his station is an empty stone ring with a white
  standard, four green pennants and eight faceless guards. No figure has a face; named acts ride
  on standards and weapon-masses; English + Urdu labels with (RA)/(PBUH)/ﷺ.
- **Shared engine.** The director accepts a scene-level portrait-pull cap and per-shot portrait
  endpoints (portrait only; Badr/Uhud keep the default). Khandaq caps at 1.4 and frames the
  crossing from over the Muslim line.
- **Shared shell.** The deck counter now switches to Urdu numerals when the language changes while
  paused (Badr and Uhud included).
- **Atlas gate.** Khandaq door live with its own field plate (`khandaq-field-800/1400.webp`),
  preview and focus states; `models.json` and `data/landing-sources.json` updated.

### Verification
- `node --check` on every `app/js` script; JSON parse checks on the ledger, `models.json`,
  `landing-sources.json`.
- Lint **0 FAIL / 5 WARN** (four sticky-bar glass + one aggregate em-dash over the wider file set); inspect **0 FAIL / 0 WARN** with the
  standing allowances.
- Desktop 1440×900: no console errors; **216 draw calls / 5,266,764 triangles / 239 geometries**;
  `benchMass` **6.99 ms** at 1× (22.17 ms at 4× CPU). Phone 390×844: no console errors; **198
  draw calls / 5,266,236 triangles / 238 geometries**; `benchMass` **4.15 ms**; no horizontal
  overflow; labels never leave the viewport; Urdu RTL with deck `۷ / ۷` and RTL timeline.
- All seven phases re-shot at 390×844 after the portrait fix; the ground, crossing and reckoning
  shots no longer carry terrain slab, enemy backs or a mountain flank.
- Deep link `?phase=storm` and `?debug=1` verified; Badr/Uhud regression probe clean.
- Landing probe at 1440×900, 768×1024, 390×844, 320×640: no overflow; three doors.

### Known limits
- The Khandaq ledger is `awaiting_owner_review`; the model renders ranges and standards, not a
  harmonised narrative.
- The 1.4 portrait cap crops the far flanks of the ground establishing shot; the labels and crane
  carry the whole field.
- The Qurayẓa fort is maquette detail, not a survey; the covenant beat reads through the gate and
  banners.
- 13,000 instanced men cost ~4–7 ms per crowd update; mobile updates half the men per frame.
- Build v is committed locally only; no push until owner approval.

## Atlas gate — first landing pass (three doors; superseded)
The root `index.html` is now the front door to three live models. This is a landing pass, not a
new build of the Badr model.

### Shipped
- **One-screen gate**: a full-bleed field over a bone index of three doors — Badr (2 AH), Uhud
  (3 AH), Khandaq (5 AH). The field previews each battle on hover or focus, and keeps its own
  six-frame day on Badr; reduced motion stops the cycle.
- **The whole door is the CTA**: ink flood from the leading edge, bone type, mint arrow and
  threshold; focus is an ink outline with a bone inset; the active door keeps a deep-verdigris
  threshold. The meta line flips with the flood, including on the active door.
- **Explicit routes**: `badr/index.html`, `uhud/index.html`, `khandaq/index.html`, generated by
  `scripts/build-routes.mjs`. Fixes the `file://` directory-index page behind the old "Enter"
  links.
- **Self-hosted type and plates**: Cormorant Garamond, Archivo, Amiri; local field images; no
  Google Fonts or CDN.
- **Model pages**: back arrow + "atlas" to `../index.html`; the bar respects safe-area insets;
  Khandaq runs on the shared engine.
- **Landing copy**: "The life of the Prophet ﷺ, mapped in 3D." No ledger, source, classroom, or
  no-depiction policy line on the gate.

### Verification
- Landing lint **0 FAIL / 0 WARN**; inspect **0 FAIL / 2 accepted WARN** (three intentional
  typefaces; the sr-only h1 is measured at 36px).
- Model lint **0 FAIL / 4 pre-existing sticky-bar glass WARN**.
- `node --check` on the landing and page modules.
- Chromium probes at 1440x900, 768x1024, 390x844 and 320x640: no horizontal overflow, the gate
  fills the viewport, all three rows in view.
- All three routes load with `window.BATTLE` and no console errors; the back link returns to the
  gate over both HTTP and `file://`.

### Known limits
- The hover preview only runs on hover-capable pointers; touch follows the link directly.
- This first pass kept the h1 screen-reader-only; the four-door polish above made the visible
  wordmark + descriptor the h1.
- Three typefaces are intentional (display serif, UI sans, Arabic).
- Uhud and Khandaq ledgers remain `awaiting_owner_review`.

## Build t — back to the maquette language (local, not pushed)
Badr · the battle. Cache-bust `?v=20261025t`. The owner's verdict on build s: the rigged GLTF
cast never loaded in their setup (async FBX fetch — standards without men) and the darker dawn
palette read as a downgrade. This build reverses both.

### Changed in build t
- **The duel cast is the proven maquette language again.** The six champions and the three
  Anṣār are the same faceless makeFighter figures as the Abu Jahl vignette — inline geometry,
  nothing to load, nothing to fail. Each champion walks out WITH his standard like the Anṣār
  trio did; the exchange swings the weapon arm at the BADR-028 beats (Shaybah first, Ḥamzah
  answers, al-Walīd/ʿAlī cross, ʿUtbah's thrust wounds ʿUbaydah, Ḥamzah finishes) and the
  fallen lie with their standards, as in build q.
- **Build q light and color restored**: linear fog, the vertex-gradient night-to-dawn sky with
  the bright cream canvas-sand ground (painted texture + bump on the heightfield), original
  light intensities, no ACES/sRGB. The dunes, tents, wells and camps keep their sculpted shapes.
- **The pushed build q camera paths remain** (one continuous move per phase). The FBX/GLTF
  loader scripts are off the page; the engine keeps the hero-rig capability for a future
  owner-approved return, dormant.

### Kept from the review rounds
Bilāl (RA) pursuing ʻUmayyah in the rout (BADR-041); the Abu Jahl vignette striking with
swords simultaneously (BADR-037); the march gait matched to travel speed; no floating motes;
the quiet 8:9 shimmer; the UI polish (frosted bar/deck, mobile phase name, scrub head).

## Build s — review fixes (superseded by build t)

### Changed after the owner's review
- **The 3v3 is now a fight.** The six champions walk out bare of their standards (the standards
  stay with the line as unit markers — the old pole-and-cloth forest at the mid-ground is gone),
  meet in pairs at sword range and exchange blows keyed to BADR-028: Shaybah swings, Ḥamzah
  answers and kills (0.74); al-Walīd and ʿAlī cross blades, al-Walīd falls (0.86); ʿUtbah's
  thrust wounds ʿUbaydah (0.9); Ḥamzah finishes ʿUtbah (0.93). Hit reactions precede each death;
  champion labels follow the walking figure, not the standard.
- **The pushed build's camera paths are restored** (origin/main, build q): one continuous move
  per phase — establishing crane, the SE duel view, the advance, the wells, the sand, the rout
  pull-back, the reckoning. The interim shot-list cuts, holds and camera knocks are gone, and
  the portrait rule is the pushed uniform backing-off.
- **Bilāl (RA) and ʻUmayyah (BADR-041)**: ʻUmayyah's standard now flees along the rout path with
  Bilāl's pursuing; it falls when the crowd reaches him and Bilāl's stands over it, labels on.
- **The Abu Jahl vignette strikes with swords simultaneously** (BADR-037: the two Helpers struck
  together and both were ruled his killers) — the old spear thrust is gone; Muʿādh takes up the
  left sword after Ikrimah's cut.
- **Champion standards cleaned**: no more bundled spears / planted sword / parked shield at the
  pole — the "3–4 sticks" the owner flagged. Band standards keep their spear stands.
- **March fixed**: gait frequency now matches actual travel speed (the advance was sliding at
  ~3× foot speed), the rout is a forward-leaning run with wider scatter, the fight plants the
  stance.
- **Floating dot particles removed** (the irrelevant motes); the 8:9 angel shimmer is tighter
  over the Muslim line and quieter; dust stays only in the sand beat.
- **UI polish**: frosted top bar and deck, larger scrub head, play-button press state, the active
  phase name under the timeline on phones, play button reads "play", kept to the taste gates.

### Shipped in build r (carried)
- **Owner gate passed.** The hero frame (`app/proto/hero.html`, Quaternius rig, carved-maquette
  field, dawn grade) was approved on 2026-10-25; section 3 of `battle-visual-quality` proceeded.
- **Rigged heroes.** The six duel champions and the three Anṣār are rigged Quaternius Adventurers
  (CC0): one merged skinned mesh per body (single draw call per figure), cloth turban or iron helm
  over the head — no face ever visible — a sword or spear on the right wrist and a shield strapped
  to the left forearm with a visible leather strap. Clips (idle/walk/attack/hit/death) are driven
  from the battle clock with structural crossfades, so every seek lands on the same pose. The
  attack beats follow ledger BADR-028: Ḥamzah kills Shaybah, ʿAlī kills al-Walīd, ʿUtbah wounds
  ʿUbaydah (hunched stagger), Ḥamzah finishes ʿUtbah. Fallen champions crumple through the Death
  clip while their standard topples separately. The Abu Jahl plinth vignette keeps its approved
  faceless action figures.
- **Living crowd.** The 1,313 instanced men now march with a real leg gait: each leg is its own
  instance pivoting at the hip, scissor-swinging in step with the battle clock; spears level and
  thrust; a stagger ripple travels back through the ranks in the mêlée. Hot-loop matrix writes
  skip euler/quaternion compose entirely.
- **Field rebuild.** The flat tiled plane is gone: a displaced heightfield with a flat battle
  corridor and sculpted dune fields beyond, framing mounds at the near corners, valley walls
  rising to the horizon, wind-ripple normal map, stratified rocks, instanced scrub, masonry wells
  (three courses + parapet + curb stones + beam and bucket), goat-hair ridge tents with guys and
  pegs for both camps, pebbles seated on the terrain. `FogExp2` haze, a shader dawn sky with the
  low sun, and the hero frame's CSS post grade (warm cast, grain, vignette) plus ACES tone
  mapping.
- **Shot list.** Phase lerps replaced by per-phase shots with motivated cuts, holds and impact
  frames: establishing crane, duel side then close lanes, advance tracking, clash at the wells,
  the sand beat in three cuts with a held aftermath, rout hold → pull-back → scatter overview,
  reckoning overview → al-Qalib push. A short camera knock lands on each kill, the first clash,
  the strike and Abu Jahl's fall.
- **Engine split (task 3.6).** `app/js/engine.js` carries everything a future battle reuses —
  renderer boot, dawn sky/lights, heightfield, prop builders, static merge, the instanced crowd
  with its gait, the rigged-hero rig and deterministic clip driver, the label pass, the camera
  director (shot list, orbit, pinch, adaptive quality) and the particle systems. `app/js/badr.js`
  keeps only Badr: layout, formations and plans, the Abu Jahl vignette, ledger-graded copy, the
  choreography (`applyFrac`) and the public `BATTLE` API (unchanged for `main.js`). Verified
  behavior-identical: same draw calls/triangles, same clips and death poses after seeks, gates
  0 FAIL. Uhud/Khandaq can now be built as data/scene modules on the same engine.

### Verification
- `node --check engine.js / badr.js / main.js`: pass.
- Gates: design-taste lint **0 FAIL / 4 WARN** (two intentional sticky-bar blurs + em-dash count);
  inspect **0 FAIL / 0 WARN** with allowances `font-not-dealt,gradient,mixed-font-headline,palette-cream`.
- Perf: desktop 1440×900 **223 draw calls / ~745k triangles**; mobile 390×844 **233 calls**,
  `benchMass` **~2.3 ms** at 1× (6.2 ms at 4× CPU throttle; adaptive pixel-ratio fallback armed).
- Probes: `.taste-skill/probe-rebuild.mjs`, `probe-fix.mjs` (duel exchange, sand strike, Bilāl
  chase), `probe-perf.mjs`; stills in `.taste-skill/inspect/s*.jpg`.
- Historical fit: the duel exchange, kills and ʿUbaydah's wound stay on BADR-028; the Abu Jahl
  simultaneous sword strike on BADR-037; the Bilāl/ʻUmayyah reckoning on BADR-041; the wells,
  banks and camps keep the build q layout audit; no new claims introduced.

### Known limits
- The hero figures still read low-poly game rather than carved maquette (modern base mesh); the
  material/palette pass is the next lever, not more attached props.
- The crowd gait is a rigid scissor swing per leg, not a skinned walk — correct at maquette
  distance, stiff in close-up.
- ʿUtbah's death completes just past the duel phase cut; the cut to the advance hides the snap.
- Uhud/Khandaq were blocked at build t. Superseded: both are live in the Atlas gate above; their
  ledgers still await owner review.

## Build q — local, committed 04e7436
Named figures, layout audit, dispersion, aftermath bodies, event layer, mobile type/play/brand.
Gates at the time: lint 0/0; inspect 0 FAIL / 2 WARN.

### Earlier
- **p** — Abu Jahl vignette; mass action figures; story cameras; chip row removed; gated events.
- **o** — aftermath counts, angel shimmer, persistent event labels.
- **n** — event layer, Anṣār trio, al-Qalib focus, camps and type.

### Next
- OpenSpec `battle-visual-quality` 3.6: split the shared engine (renderer, camera, clock, labels,
  orbit, particles, merge) from per-battle data/scene modules before Uhud/Khandaq.
- Build r is committed locally only; no push until owner approval.
