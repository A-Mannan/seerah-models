# Progress

## Badr scene-craft pass; Hijrah relocked (2026-12-22, local, not pushed)

- **Hijrah relocked**: `shell.js` and `hijaz-map.js` include Hijrah in their lock registries again; `scripts/lock-pages.mjs` regenerates all eight lock pages (each linking both live fields) and `scripts/build-routes.mjs` rebuilds the routes. The gate door is `is-locked` again, and the gate meta copy now says Badr and the Kaaba are open with the other eight being rebuilt instead of claiming ten live models. The build `bh` Hijrah scene upgrade stays in the repo behind the lock page. Only Badr and the Kaaba are open.
- **Badr upgrade**: the live Badr scene now carries crafted faceless FIGURE puppets for the champions, the two Anṣār youths and Bilāl/ʿUmayyah; FIGURE crowds for the ranks; distance-driven leg IK for the combat runs and a rigged own-leg march for the sand vignette; the 24 Quraysh leaders in al-Qalib and the 70 Quraysh dead on the field; the spoils spread; the three white Muslim standards and command spear; scene-craft palms/acacias; imported horse line and livestock; and shared readiness gating for trees, plants and mounts. Boot draws 175 calls / 4,194,671 triangles on desktop.
- **Pending scene-craft in the locked modules**: the other seven battle/mosque scene modules carry the shared scene-craft integration (tree/plant/mount readiness, deterministic RNG, palm helpers, colour and camera tune); `scripts/build-routes.mjs` adds the Kaaba route and the lock-page generator now lives in `scripts/lock-pages.mjs`.
- **Landing preview**: all six Badr frames were recaptured from the current model at 1400×875 and 800×500 WebP in phase order: ground, duel-lane, advance (frame 2, the default hero, `og:image` and door thumb), clash, turn, rout. Phone focal rules and the gate meta/og copy were updated; the gate's image URLs are stamped `20261222i`.
- **Verified**: `node --check` clean on engine, shell, map, page descriptors, all scene modules and route/lock scripts; lint 0 FAIL / 8 WARN; inspect 0 FAIL (gate 2 WARN, Badr 0 WARN, Hijrah lock 4 WARN); CDP gate at 1400×875 and 390×844: six Badr frames load, ten doors, Hijrah and the seven locked, Badr and Kaaba open, zero console errors, no horizontal overflow; all eight lock routes show the notice with zero scripts and both open-field links; `/badr/` and `/kaaba/` boot clean with zero console errors. Build `bi`, stamp `20261222i`; routes regenerated.
- **Known limits**: Hijrah's upgraded field remains behind its lock page for now; the goat/sheep licences still need the re-check recorded in build `bh`; the eight locked fields all await their upgrade passes. All ledgers await owner review.

## Hijrah upgraded and reopened (2026-12-22, local, not pushed)

- **Reopened**: the lock page is gone. `app/hijrah.html` and `hijrah/` carry the full eight-phase field again with the current runtime (crafted figures, imported mounts, scene-craft trees/plants, livestock); sound stays removed. Hijrah is out of the gate, Atlas-dialog, drawn-sheet and shell lock registries; the root door is open and the landing plate was recaptured from the new road view. Build `bh`, stamp `20261222h`; routes regenerated.
- **Mounts and pack**: the walking she-camels and every caravan camel are the decided imported camel with the approved soft packs and bedrolls via `MOUNTS.pack`; the gate camel is the imported animal seated low with its load (`Take 001_3` still rolls on its side and stays rejected). The search troop uses imported horses with crafted FIGURE riders through `ENGINE.cavalry`; the watchers, Qubāʾ villagers, Madīnah welcome and Anṣār/Abū Buraydah masses use the FIGURE crowd path. Imported date palms and acacias and the farm-livestock set replace the old stands.
- **Crafted crowds**: `ENGINE.crowd.build` now accepts `unarmed: true` and bakes a faceless idle FIGURE frame with no equipment for peaceful crowds; armed masses keep the full weapon set. Hijrah's `setMassVisible` now gates both the legacy meshes and the FIGURE `figBatches`, so masses appear only in their story beats. This also removes the always-on crowd cost: first load draws 92 calls / 552,880 triangles on desktop (phone 92 / 385,398); the heaviest phase (Madīnah) is 117 calls / 832,918 triangles, down from the ungated crowd load. Badr boots clean after the shared change (174 calls / 4.19M triangles at load).
- **Surāqah**: the old merged maquette horse and hand-built rider are gone. He is now the imported horse with the `FIGURE.poseSeated` rider and reins through `MOUNTS.rider()`. The drift vertices follow the real terrain, the rig lowers through the sink beat, and the two-shot distant framing became one north three-quarter push at rider height. Label heights were re-anchored to the sinking horse, and the pair label is removed from his phase.
- **Cameras and labels**: the cave-mouth close-up, the empty bench, the Qubāʾ palms and Madīnah's arrival were re-checked against the new dressing; sampled labels sit in view at desktop and phone (English + Urdu sample). The road plate now leads with the new packs.
- **Verified**: `node --check` clean on engine, shell, map, page descriptor and Hijrah scripts; lint 0 FAIL / 7 WARN; inspect 0 FAIL / 1 WARN (font count); `/hijrah/` and `/app/hijrah.html` boot clean over HTTP and from disk with zero console errors, no banner; the gate door opens the route; all eight phases seek and render; `probe-hijrah.mjs --quick` zero console errors at 1280×900 and 390×844.
- **Known limits**: the imported rest clip still rolls the camel, so the gate seat is a staged low stance rather than a true folded-knee clip; the unarmed crowds are an idle set only (no walking frame). The goat and sheep STLs are owner-approved for personal/non-commercial use, but their Printable listings returned 403 during the scene-craft pass; the licence must be re-checked before any public distribution (attribution and source records are in `app/assets/models/LICENSES.md`). The remaining seven fields stay locked.

## Kaaba handedness correction (2026-12-21, local, not pushed)

- **The mirror**: the House's plan had been rendered left-right reversed. Standing outside the north-east door wall, the Black Stone sat on the right and the Ḥijr on the left. The raw plan keeps its local axes; the live House is now reflected in local x (`liveFrame.scale.x = −1`), and the same reflection is applied to the label and maqām floor mapping, the raw label and lens-note anchors, the facing normals, the camera shot endpoints, the light rig and the Ḥijr camera keep-out. The view now reads Black Stone left and Ḥijr right, with the door, mīzāb and maqām on their real sides. Era states, dimensions and the ledger are unchanged.
- **Landing plate**: recaptured from the corrected present view; both `kaaba-field` plates were replaced and the gate's image URLs cache-busted.
- **Verified**: `node --check`; lint 0 FAIL 8 WARN; inspect 0 FAIL 1 WARN; labels clean on 35 samples × desktop/phone × English/Urdu (140 sample views, 0 clipped, 0 overlapping); all seven eras settle at 1400×875 and 390×844 with zero console errors; three lenses render; the present view draws 81 calls / 162,558 triangles; both `/app/kaaba.html` and `/kaaba/` boot clean over HTTP and from disk; the gate loads the replacement plate both ways. Build `bg`, stamp `20261221g`; routes regenerated.
- **Known limits**: the surrounding peristyle and minarets are not reflected; the reveal lens's long caption still collides with the date plate and is hidden (pre-existing), while the gold strip, the dashed footprint and the inside note render. The field still uses the app's legacy +x east / +z north nominally left-handed compass frame, so the visual left/right order (KAA-007, KAA-029) is the authoritative check. No Qur'anic text was added or approximated.

## Kaaba finish and speed pass (2026-12-19, local, not pushed)

- **Founding enclosure (reported)**: the long-brick wall was replaced with nominal coursed fieldstone, dressed corner quoins and a rough stone coping. Both reported ground-level openings are now real cut-outs with dressed jambs, two-course lintels and thresholds on both faces. The era facts mark the masonry nominal (KAA-003 records no bond), and the shorter date plate now fits a phone.
- **Kiswah, no sacred text**: the ḥizām is abstract gold geometry only — rules, rosettes, quatrefoil cartouches and scroll borders — with no Qur'anic text, Arabic letterforms or imported calligraphy band. A photographed reference band trialled during the pass was removed before the build; this also removes the canvas-taint error and black belt seen when the page was opened directly from disk. No āyah is simulated.
- **Western door**: al-Ḥajjāj's walled-up western doorway is no longer drawn, outlined, sealed or labelled from his rebuild onward. Only Ibn al-Zubayr's era shows the open western door (KAA-015).
- **Speed**: the maqām went from 104 mesh nodes to 13 (gold and timber merged per phase); Black Stone studs were merged; each door and each Ḥijr gate is one mesh per material; the cloth cover is grouped to two material faces and the gold skin to one. The present view draws 81 calls / ~162.6k triangles (from ~254 calls in this pass), with the shadow pass off.
- **Cameras and labels**: the present portrait now lifts to keep the whole House, the Ḥijr and its label, the maqām and the date plate in frame; the Ibrāhīm date plate was shortened. Labels are clean on 35/35 samples at desktop and phone, in English and Urdu (0 clipped, 0 overlapping).
- **Verified**: `node --check` on touched scripts; lint 0 FAIL 8 WARN; inspect 0 FAIL 1 WARN (font-count); the three lenses settle and render with zero console errors; all seven eras settle at 1400×875 and 390×844 with zero console errors; both `/app/kaaba.html` and `/kaaba/` boot clean over HTTP and from disk (no banner, no console error; golden belt visible). Build `bf`, stamp `20261219f`.
- **Known limits**: the fieldstone bond, quoin pattern and corner-pavilion roof massing are nominal, not surveyed; the interior and minaret counts are reported approximations; and no Qur'anic calligraphy is simulated on the cloth by design.

## Kaaba field refined (2026-12-17, local, not pushed)

- **Tenth field, live at `/app/kaaba.html` and `/kaaba/`.** Seven eras now (the 8 AH cleansing beat was removed from the timeline: the House does not change between the Quraysh build and 64 AH): reported founding enclosure, Quraysh c. 605 CE, Ibn al-Zubayr 64 AH, al-Ḥajjāj 73–74 AH, Ottoman 1039–1040 AH, Saudi 1377 AH, present. One live House eases between states; the open peristyle and minarets swap per era. No people, no town, no clock tower, no shadows; one steady vantage per era (no turntable drift, paused on load).
- **Ḥijr rebuilt to the real plan**: a crescent bowl fitted to the OpenStreetMap survey trace (way 315911894) and the published figures — inner face 8.46 m from the NW wall at its middle, inner tips 8.97 m apart, ~210° arc, 1.15 m thick, 1.33 m high, inner tips 2.5 m off the wall near the Shami and Iraqi corners, outer tips at the corner line (not joined to the Kaaba), each corner opening closed by a short wooden gate (2.39 m) from the outer wall tip to the Kaaba corner so the whole strip is enclosed; bowl ~74 m² against the House's ~142 m², the original foundation is a rectangle extending 5.5 m beyond the Quraysh wall, covering about three quarters of the interior (the stricter ~3 m reading is recorded in the ledger). The original foundation is a rectangle extending 5.5 m beyond the Quraysh north-western wall: about 18.4 × 11.03 m.
- **Three lenses** (`kiswah` · `inside` · `reveal`) in a view instrument plate centred above the transport (line icon, serif name and a short hint per lens; a brass rule marks each active cell; on a phone a full-width row of three 52 px cells above the deck): kiswah lifts the covering to show the era's masonry; inside ghosts the shell to a schematic of the reported interior (three pillars, dado, floor, stair block; Quraysh's six pillars in two rows); reveal shows the original foundation as a rectangle extending 5.5 m beyond the Quraysh north-western wall (full width, full height) — a gold volume covering roughly three quarters of the ḥijr interior over a dashed outline of the whole original footprint (about 18.4 × 11.03 m), with the House veiled lightly so the volume reads through; on the full-foundation era Ibn al-Zubayr the House stays solid and only the dashed footprint and note are shown. On Ibrāhīm all three lenses are disabled and their hints read "no covering", "not reported" and "nothing missing" (the reported roofless enclosure has no covering, no reported interior and the full foundation). All ease; labels step aside while a lens is on.
- **Eras sheet** rebuilt as a two-pane plate (years left, held era with summary, facts, changes and ledger chips right; on a phone a swipe strip of year chips over the sheet), English + Urdu.
- **Ledger**: `data/ledger/kaaba.json` now 32 entries (KAA-032 adds the pillars; KAA-018/006/003/009/010/016/030 rewritten for the crescent plan, gates, two openings, no cleansing phase, and the inside lens); bundled into `app/assets/data.js`.
- **Model polish, every era**: veined marble ḥijr bowl with the two short wooden gates rebuilt as board-leaf barriers at the corner openings (outer wall tip to Kaaba corner, 2.39 m each), closing the full strip inside the enclosure; black kiswah in every covered era (the ledger notes that the colour varied historically; no per-era colour is asserted) with the ḥizām at two-thirds height, cartouches and medallions, 512px roof cloth, and the sitara hung over the door with its pointed lower split (gold door seen through the cut); gilded door with architrave, sunk panels, studs and ring handles; Black Stone rebuilt as a low-poly dark faceted stone (20-face) in a 10-sided oval silver bezel on the eastern corner; maqām on a stepped base with ribbed dome and crescent (early octagon, rock and cage); 1024px masonry (alternating timber/stone courses, dressed ashlar, basalt with taklīl course); arcade piers with bases, capitals and engaged columns, dentil cornice, ridged roof and parapet; corner pavilions with blind niches and merlons; early court lamp posts and lean-to colonnade; maṭāf rings lifted above the court floor; warmer dawn key, sky and environment map.
- **Labels, heights, orbit**: short hotspot labels pinned to the features (Black Stone, main door, ḥijr, mīzāb, western doorway, maqām) — a paper plate with a brass tick in the site's own label style, click for a paper note card — with the era date plate kept; facing checks hide labels on the far side. Heights: Ibrāhīm 4.4 m (9 cubits, reported), Quraysh 8.7 m (18 cubits), Ibn al-Zubayr onward 13.1 m (27 cubits). The slow turntable runs while paused, with an **orbit** tool in the header to turn it on or off (no walk in this field).
- **Verified**: `node --check` on touched scripts; desktop 1400×900 + phone 390×844 probes with zero console errors; label probes clean on desktop, phone and Urdu (35/35 each); lint 0 FAIL 5 WARN; inspect 0 FAIL 1 WARN (font-count); plate re-captured from the present vantage; build `bd`, stamp `20261217d`.
- **Known limits**: massing, bowl and interior are approximate and labelled so; minaret counts follow reported figures, not surveys; nothing inside is measured.

## Reset reversed: previous Badr restored as the working scene (2026-12-15, local, not pushed)

The from-scratch rebuild was abandoned at the owner's direction. The previous integrated Badr is
back in `app/js/badr.js` and `app/js/engine.js`, byte-exact, and verified on `/badr/` (BATTLE true,
zero exceptions, 273 calls / 3.73M tris, duel + advance frames checked). The eight other fields
remain locked. `badr-next.js` is archived under `openspec/changes/scene-integration/rebuild-lane/`.

## Reset — only Badr is live; it is being rebuilt from scratch (2026-12-14, local, not pushed)

The owner rejected the integrated build. The eight other fields are **locked** and Badr is the
only model that runs. The old Badr scene still serves the live page while the new one is built in a
private lane; it has not been replaced.

### Shipped
- **Eight fields locked, not deleted.** `scripts/lock-pages.mjs` writes a quiet notice page for
  the Hijrah, Uhud, Khandaq, Khaybar, Muʿtah, Makkah, Ḥunayn and Masjid an-Nabawī: no scene
  scripts, no console risk, instant open. Originals kept in
  `openspec/changes/scene-integration/locked-pages/` and in git; scene modules untouched.
- **The lock is visible everywhere.** The BATTLES register on Badr shows a “rebuilding” chip and
  the note “Badr is live · the other eight fields are being rebuilt”; the Atlas survey draws a
  hollow dashed marker for a locked field; the gate doors are inert and marked “locked”. Urdu
  parallels in the register.
- **Routes rebuilt** from the lock pages; `/badr/` loads the live scene, `/uhud/` shows the notice.
- **The plan is rewritten** in `openspec/changes/scene-integration/tasks.md`: eight stages from a
  private world build to a verified swap, with hard budgets (≤900k tris, ≤120 calls, ≤6 s) and the
  diagnosis of why the old build read cheap.
- **Stage 1 scaffold exists** in `app/js/badr-next.js` + `app/dev-badr-next.html` (noindex, not
  linked): a new valley (corridor + dune walls + pass + well bowl + ʿarīsh knoll + dry wadis),
  zoned ground colour, three masonry wells with windlass and trough, two camps of framed tents,
  imported horses/camels, palms/acacia/reeds, baked statics. 159k tris, 88 calls.

### Verified
- CDP against the live server: `/badr/` → `BATTLE`, 8 locked chips, zero exceptions; `/uhud/` →
  lock notice at 1440 and 390, zero exceptions; gate → 8 locked doors.
- Private lane boots at 159k tris / 88 calls (from 329 before the static bake).

### Known, not accepted yet
- The Stage 1 world is **not art-approved**: tents still read as folded cards, the field is bare
  until the armies land, distant palms go black against haze, and the hero camera needs the battle
  to compose. Photographed and recorded; Stage 2–3 rewrite the camps and armies next.

## Build aw — the pennants stay, the camera goes low (local, not pushed)
Build av hid the six champion standards on the 0.5 cut so the exchange would be clean. The owner
kept the cloth instead: the standards belong to the 3v3 and should stay in the shot. The fix is the
camera, not the flags.

### Shipped
- **The six pennants stay for the whole duel.** The hide, the cut-gating and the head-height label
  drop are gone; each champion keeps his standard and the label sits just above the cloth (3.4).
- **A low exchange camera, under the pennants.** Desktop: a low south-east three-quarter at 10 m,
  the three pairs staggered so none hides behind another and the cloth riding above the heads.
  Portrait: a low east long-lens at 13–14 m, the pairs receding across the tall frame with the
  standards above them.
- **The walk-out is low too.** A low south-east three-quarter that clears the wells and the near
  band banner, so the champions and their pennants read against the Quraysh line from the first step.
- **The cut lands on contact.** The duel walk now fills the first half of the 3v3 and the exchange
  the second, so no blow is thrown from mid-stride. `ENGINE.crowd.walkK` takes an end parameter;
  other phases keep 0.86.
- **Two stray standards fixed.** Bilāl's and ʿUmayyah's rout standards were baked into the static
  world batch, so their poles and cloths stood on the field from the ground beat. Each is now merged
  inside its own group and hidden with it until the rout.
- Build aw; `?v=20261130aw` everywhere; routes regenerated.

### Verified
- Matched 1440×900 and 390×844 frames at 0.12 / 0.2 / 0.34 / 0.46 (walk-out) and 0.55 / 0.75 / 0.9
  (exchange): all six standards visible, cloth above the heads, fallen Quraysh still read, no clipping
  at the frame edges.
- `node --check` clean on `badr.js` and `engine.js`; lint 0 FAIL / 8 WARN; inspect 0 FAIL / 0 WARN;
  route sweep 27/27 at 1440×900, 768×1024 and 390×844.

## Build av — the 3v3 standards walk out, then leave on the cut (local, not pushed)
Build au hid the six champion standards for the whole duel. The intent was a clean sword-range
frame, but the hide only removed the cloth: the static merge had flattened each standard's pole,
bar and finial out of its wrapper and into the champion block, so the bare poles stayed in the
shot and the flags never actually left.

### Shipped
- **The standard is one object again.** Each champion standard is merged inside its own wrapper
  before the block merge, and the wrapper is kept out of it. `std.visible` now hides the pole, bar,
  finial and cloth together.
- **The flags have a beat.** The standards are visible through the walk-out (0–0.5 of the 3v3),
  where they carry the champions out. They leave at the 0.5 cut, so the side-on exchange is clean,
  and return for the advance and the rest of the film.
- **Names follow the men at sword range.** While the standards are away the champion labels drop
  from the pennant height (3.4) to just above the head (2.25), instead of floating over a pole
  that is no longer there.
- Build av; `?v=20261130av` everywhere; routes regenerated.

### Verified
- Matched 1440×900 and 390×844 frames of the walk-out and the contact: cloth and poles read at the
  walk, the whole standard is gone at the exchange, and the labels sit on the fighters.
- `node --check` clean on `badr.js`; lint and inspect on Badr pass with 0 FAIL.

## Build au — the six beats come close, and the Badr sand becomes a fight (local, not pushed)
The audit's six broken action shots were still survey views: the Badr vignette was 37 m away or inside
the Muslim rank, the 3v3 stood behind six cloth walls, the Masjid present camera was three metres into
the north wall, and the Khaybar, Ḥunayn and Uhud beats were too wide to read. The Badr two Helpers
were also adult-sized and their severed arm was the same limb offset at the shoulder.

### Shipped
- **Badr · the sand.** The `turn` camera now stands on the Quraysh side of the plinth, side-on at
  6–9 m, with a portrait pulled back for the tall frame. The two Helpers start at the plinth edge,
  run in with a gait, and fight at close range. The nearest Muslim and Quraysh blocks step back in
  the sand phases so the plinth has a working ring. The plinth is raised, darker at the skirt, and
  receives the figures' shadows.
- **The two Helpers are visibly younger.** Muʿādh and Muʿawwidh are 1.01 and 0.95 against the
  1.15 adult body, with lower labels — shorter and slighter than Abū Jahl and ʿAbdur-Raḥmān, and
  different from each other. No age is asserted: `BADR-037` says "two young Helpers", not fourteen.
- **The cut is real.** The struck right arm leaves the body; a separate arm lies on the sand, the
  step leg plants on it, the stump is exposed, and the left sword comes up. The shield counter-rotates
  to stay face-forward. Muʿawwidh and Abū Jahl fold and drop instead of falling as one plank.
- **Badr · 3 v 3.** The six standards are now small pennants and step out of the duel, leaving the
  fighters and the labels; the pairs are staggered in z; the second shot is side-on from the
  Quraysh side at 9–12 m. The exchange adds a torso turn, a planted step, a recoil and a shield lift
  on the defender, and a folded fall for the champions.
- **Masjid · the present.** The camera no longer sits inside the north wall: the whole mosque leads,
  then a green-dome close from outside and above the wall, with the courtyard umbrellas and the
  minarets in frame.
- **Khaybar · the duel.** The approach keeps al-Qamūṣ in the story; the duel is close and side-on;
  the gate carry gets its own shot at 0.68–1.0 so the leaf, the champion and the wall read together.
- **Ḥunayn · the ambush.** The camera stands in the valley on the Muslim side, facing the enemy
  line across the narrows, with the spring and arrow labels in frame at both viewports, instead of
  behind the Muslim rank.
- **Uhud · the archers and the spoils.** The archers are shot from the enemy side, bows and crest in
  frame; the spoils phase opens on the men leaving the hill, then drops to the shield, spears and
  helm on the ground.
- **The ledger note is reconciled.** `BADR-037`'s note now reads "approved faceless vignette; faces
  are never shown", not "figures not shown".

### Verified
- Matched frames at 1440×900 and 390×844 for every changed beat: Badr turn (start, cut/step, fall),
  Badr 3v3 (mid-exchange), Masjid present (aerial and dome), Khaybar duel and gate, Ḥunayn ambush,
  Uhud archers and spoils, plus the unchanged phases.
- **27/27 route sweep clean** at 1440×900, 768×1024 and 390×844: every model boots, no error banner,
  no horizontal overflow.
- `inspect`: Badr **0 FAIL / 0 WARN**; Masjid, Khaybar, Ḥunayn, Uhud and Khandaq **0 FAIL / 1 WARN**
  (the intentional three-typeface count); the gate **0 FAIL / 2 WARN** (year overline and typeface count).
- `lint`: **0 FAIL / 8 standing WARN**; `node --check` clean on every touched script.
- Stamped every `?v=` to `20261130au`; descriptors at `build au`; routes regenerated.

### Known limits
- The focal-size/line-of-sight check is still a manual shot review; the engine does not reject a
  hero shot by itself.
- True coverage gaps remain: Badr's rain-night (BADR-018), first blood (BADR-027), ʿUmair's dates
  (BADR-030), the Uhud Ḥamzah marker (UHUD-019) and the Masjid 2012 era (MAS-033).
- The figure, armour, mount, palm and architecture vocabulary is unchanged; the close cameras expose
  it, but the owner gates on the figure lab and mounts still stand.

## Build at — the survey sheet holds still, the index fits, and the Urdu tape turns (local, not pushed)
The 2D sheet painted a text selection across every name on the first drag; the atlas could sit
under the deck in Urdu; the Masjid was missing from the map's nine fields; the Urdu timeline still
ran left-to-right; the smallest chrome sat under the 11 px floor.

### Shipped
- **A drag is a drag, not a selection.** The sheet now carries `user-select: none`, guards
  `selectstart`/`dragstart`, marks its links `draggable="false"` and clears a stale selection on
  press. The grab state suppresses label hover, so sweeping the sheet no longer lights every name.
- **The ninth field is on the map.** `Masjid an-Nabawī` now sits at Madinah (`FIELDS` + `FOCUS`),
  with its own link, a small `Madinah` city line above the marker, a wider 44 px label pad and an
  English/Urdu aria label. The gate map keeps its current field in step with the hovered or focused
  door; all nine doors light their own field. Makkah's square mark is now the same field diamond as
  the rest, so the key no longer carries an unexplained symbol.
- **Urdu is placed, not mirrored.** The sheet keeps the drawing's left-to-right anchors while the
  words read right-to-left (`direction: ltr` + `unicode-bidi: plaintext`), so labels no longer grow
  back across their markers. The parallel Arabic line is hidden in Urdu (the Urdu name is already
  in the same script). The timeline, scrub head, caption and arrow keys all run right-to-left;
  a pinch keeps the sheet point under the fingers and the remaining finger no longer jumps when
  one is lifted.
- **The index fits above the deck.** The atlas measures the real deck and caps itself; the footer
  is sticky, the Urdu footer stacks its ethic and shortcuts, Escape closes the card, and focus
  returns to the battles tool. The 11 px floor now holds across the atlas, legend, timeline names
  and map head; the smallest type in the desktop shell is 11 px.
- **The map's own head** reads `the Ḥijāz` (not `the fields`), at 11 px for the folio, note and
  action pair; the map foot's faint ink is darkened for legibility. The route label is clickable
  with its leader, and the map close returns focus to the map door even when it was opened over
  the index.
- **The walk chrome steps back.** World labels fade to 55% while walking, and the leave pill sits
  at the field's top-left instead of below the hidden bar.
- **The gate** keeps its printed plate; the register head and year are raised to the same 11 px
  floor.

### Verified
- 27/27 route sweep clean at 1440×900, 768×1024 and 390×844: every model boots, no error banner,
  no horizontal overflow.
- Map current field checked on all eight model pages that carry the map and all nine gate doors:
  each lights its own field; the Hijrah opens on its survey as designed.
- A real CDP drag across the sheet leaves `window.getSelection()` empty; the before frame carried
  the old brass selection.
- Atlas Escape closes the card and returns focus to `battles`; the card ends above the deck in
  both languages; the Urdu footer fits.
- `inspect`: Badr **0 FAIL / 0 WARN**; Khandaq and Masjid **0 FAIL / 1 WARN** (the intentional
  three-typeface count); the gate **0 FAIL / 2 WARN** (the year overline micro-label and the same
  typeface count).
- `lint`: **0 FAIL / 8 standing WARN** (the engine's seven shadow matches and the page em-dash
  count); `node --check` clean on every touched script.
- Stamped every `?v=` to `20261129g`; descriptors at `build at`; regenerated the nine routes.

### Known limits
- The Masjid page still carries four bar tools (no map) at 390 px; the mosque is the ninth door on
  the gate's sheet, and the bar keeps its one-row tool group.
- The map's 8 px `MADINAH` city line is a drawn caption, not UI text; it scales with the sheet.

## The survey sheet — both halves (local, not pushed)
The 2D survey and the Hijrah's 3D survey were the last two surfaces still speaking an older
dialect: a run-on note, a tab-like `the whole road` control, projected station labels under 44 px,
and a landscape 3D plate that collided with the turn-upright card.

### Shipped
- **The 2D head is a printed running head now.** `the seerah atlas` is a brass small-caps folio
  with a hairline rule out to the measure; the title has two voices — `the Ḥijāz` in ink and
  *a survey* in italic brass; the bearings line is a caption strip of three clauses with brass
  rules, not a sentence. The current field sits under its own hairline.
- **The action is a real control.** `◈ YOUR FIELD` / `⤢ THE WHOLE ROAD` and the close share one
  44 px bordered instrument with a brass spine and a hairline divider. The gate's map now opens on
  the survey (its normal screen); a field is the zoom. The old vertical-rule text is gone.
- **The sheet fits the frame.** A phone or portrait tablet takes a crop shaped like the frame:
  the old letterboxed strip is gone, the focus keeps 300 units on a phone and 408 on a tablet, and
  a survey fills any portrait frame. Cropped views hide a mark whose name had to be culled, so no
  unlabeled brass diamonds. Field names carry 44 px clear pads; `Muʿtah` is spelled consistently.
- **The 3D survey uses the same language.** Its plate has the folio rule, a 32 px route title and a
  small-caps caption; a `KEY` legend replaces the plain block; `the drawn sheet` and `return to the
  journey` are a 44 px bordered pair with map/play glyphs; station tags are 30 px paper plates with
  46 px hit pads, and their collision pass now respects the plate, key and action pair.
- **Landscape tells the truth.** On a landscape phone the 3D plate stands down so the turn-upright
  prompt keeps its corner; the action pair, key and visible station tags remain.
- **The 2D head copy keeps the project spelling**: `Muʿtah`, not `Mutah`, in the note, the inset
  and the aria labels.

### Verified
- 2D map at 1440×900, 768×1024, 390×844 and 844×390; title/note/head measured (note 1 line at
  1440, 2 at 768, hidden on phone), action pair 178–217 × 44, no horizontal overflow.
- 3D survey at 1440×900, 390×844, 360×780 and 844×390, English and Urdu: plate 307/262/178 px,
  action buttons 173/216 × 44, station tags 30 px (34 Urdu) with 46 px pads, no overflow; landscape
  plate `display:none` and the turn card clear.
- 27/27 route sweep clean on the final assets; lint 0 FAIL (the 7 model-grade WARN are the engine's
  and hijrah.js's `shadowMap` matches plus the page's em-dash count); `node --check` clean.
- Stamped every `?v=` to `20261129f`; regenerated the nine routes.

## Phone pass — the instrument at thumb scale (local, not pushed)
The chrome was still desktop-first under 700 px: five bar tools at 26–40 px wide, a 103 × 67 key
card over the field, a 36 px reset, 17–28 px timeline cells and a 38 px leave pill. The gate put
its first field row at y 669 on an 844 phone.

### Shipped
- **Every bar control is a 44 px square.** Battles, map, walk, sound and the language switch share
  one 44 × 44 hit box. The brand falls to 21 px (19 px and no mark at ≤360) so 390 and 360 keep one
  row; only ≤350 takes the two-row head. The masjid has four tools (no map), and at 340 the head
  wraps rather than clipping `masjid an-nabawī`.
- **The key is one strip.** `KEY | □ Muslims | ■ Confederates` is 216 × 28 at 390, down from
  103 × 67. It stays in the physical right corner in Urdu — a logical inset met the base's physical
  right and stretched it across the whole field.
- **The deck is thumb-sized.** Reset and speed are 44 px and the speed menu's rows are 44. On a
  phone the ruler is one 44 px scrub target rather than seven 17–28 px buttons (the segment buttons
  are pointer-inert below 700; the drag still works). Play stays 82 × 46 and reads `play`.
- **The teardown leaves the transport.** On the masjid, `take apart` now sits at the caption's
  right end (44 px, fixed to the deck's foot), so the ruler keeps 170 px at 390 instead of 96. It
  was 40 px high and took a transport slot.
- **The walk fits a thumb.** The compass rose is 122 px (was 104), the knob 54, `leave` is 44 high,
  and the hint sits 26 px above the rose. Labels cap at 11 px with an ellipsis at the screen edge.
- **The gate gives the index its screen back.** At 390 the stage is 245 px (was 287), the masthead
  and plate are tightened, and the register starts at 594 instead of 669; 575 at 360, 552 at 320.
  Rows are 62 px with a 70 × 46 thumb. The tablet and landscape-phone registers now use 44 px rows
  (they were 39 and 22). The map sheet's mode/close are 44, and the running-head home and survey
  links carry 44 px hit areas without moving the printed line.
- **No horizontal overflow** at 390 / 360 / 340 / 320, in English or Urdu.

### Verified
- CTA and register y stay constant for all nine previews at 390 (524 / 594), 360 (505 / 575) and
  320 (482 / 552).
- All nine routes at desktop, phone and Urdu: **27/27 clean**, the previous run's one Ḥunayn
  desktop screenshot timeout re-ran clean with the same pause/seek (0 clipped labels, 0 console
  errors).
- `node --check` clean; lint 0 FAIL on the model page, the gate and the map sheet.
- Stamped every `?v=` to `20261129d`; regenerated the nine routes.

## Build as — the walk that does not stall: canonical mouse capture, and the pocket fixed at its cause (local, not pushed)
The owner's one remaining blocker was the walk: "why did you not lock the cursor inside model?", and
stalls — spots where the body stops moving even with the stick held.

### Shipped
- **The cursor is captured, canonically.** Mouse look is now Three.js r128 `PointerLockControls`
  behaviour exactly: the pointer is requested from the field click and from walk entry, relative
  motion is read only while locked (`movementX || mozMovementX || webkitMovementX`), the pitch is
  clamped, and `pointerlockchange`/`pointerlockerror` are handled. The request was previously
  gated behind `(pointer: fine)`, which is false in headless, VM and some remote setups — that one
  line is why nothing was ever captured. Only touch-only devices skip it now.
- **Two ways of aiming that were not mouse look are gone.** Absolute-cursor aim and hover-look are
  removed. A held-button drag stays only as the fallback when a browser refuses the capture, and
  the unlocked hint says "click the field to capture the mouse" in English and Urdu.
- **Space left the walk.** WASD/arrows, Shift to run, Escape to return. Nothing else.
- **The stall had three causes, all fixed.**
  1. **A step was two different heights.** The cell grid refused anything standing above 0.36 m
     while the ground test happily stepped 0.45 m, so a 40 cm paving lip read as a wall and the
     body stopped dead in open sand. One number now, and it is 0.45.
  2. **"Did it move?" was the wrong test.** A body wedged between two jambs shuffles 3 cm back and
     forth at a walking pace, which satisfied every progress check, so the escape never armed and
     the walker ground in place indefinitely. Progress is now a high-water mark measured **along
     the direction the player is pushing**, the way a shooter counts a death run: sideways shuffle
     never raises it.
  3. **The escape aimed at a point it could not reach.** It picked the nearest free cell, found its
     first stride blocked by a jamb, and failed forever. It now scores **directions**, requires room
     either side before it will move the body at all, and steps out at walking pace (0.24 m max per
     call, never a 0.6 m pop).
- **Two supporting additions.** A `detrap` guard runs at the top of every fixed step, so nothing
  (spawn, slope, scene edit, an oscillating push-out) can leave the body inside geometry. A
  `place`/`trace`/`band` probe surface makes the walker measurable from outside.
- **The phone walk is a game now, not a form.** The field goes full-screen: the bar, transport and
  legend step away, and the only things left are a compass thumbstick, a hairline sight, one
  `leave` pill and a hint that fades by itself. The stick is a real stick (position, not delta):
  eight tick marks in a rose, a paper knob that rides the ring, brass when pressed, a 48 px
  padded touch target and no disc-with-a-dot look. It sits at the thumb, clear of the deck.
- **Sharp corners are gone from the controls.** The walk hint, the pressed walk tool, the play
  control, every bar tool, the deck buttons, the speed menu, the legend, the atlas close and the
  scene labels are all rounded now; the hint and tools read as pills. As asked: nothing square
  the player can touch.
- **The phone is told to stand up.** The model is composed for the upright phone, so a phone held
  sideways gets one quiet `turn upright for the full field` card, in English and Urdu; its tap is
  also the fullscreen request. Upright, or on a pointer device, it never appears. It belongs to
  the page, not the walk, so it greets a landscape arrival too.
- **Touch look actually works.** The hint claimed `drag the field to look` while the pointer
  handler only armed look for non-touch pointers. Fixed: a finger now arms the drag path, and the
  same drag turns the head (−0.31 rad measured over a 120 px swipe).

### Fixed after the owner's first pass
- **The arrows are WASD.** ArrowUp is W and ArrowLeft is A; the left and right arrows no longer
  turn. Two names for the same four directions, as a game binds them.
- **The panel can now be read and copied, which it could not.** It vanished the moment the
  player left the walk to reach the mouse, and clicking it started a pointer capture that ate the
  click. It is now a control (clicks never capture), it keeps the last report on screen after the
  walk ends, it has a close button, and `C` copies without any pointer at all. Escape frees the
  captured cursor first and only leaves the walk when the cursor is already free.
- **Walk entry no longer captures the pointer at all.** That was the last thing freezing the
  cursor: on a touchpad that cannot drive a locked pointer, every walk started with the cursor
  gone and no way to get it back. Capture is now available only from a deliberate click on the
  field, and such a capture is released after 2.2 s of walking with no motion ever received.
  Verified: entering the walk leaves `locked: false` with no capture attempts, and W held while
  the pointer moves turns the head −0.918 rad with no capture involved.
- **The owner's own readout found it: `lock LOCKED`, keys held, `0 moves` in two seconds.** Their
  capture engages, but their touchpad delivers nothing at all while it is held — a touchpad that
  reports absolute position goes silent under pointer lock rather than emitting zero deltas, so
  there is no event to observe. The drop is now judged on *recent* silence (no motion for 2.2 s
  while a movement key is held) instead of on a lifetime "has ever moved" flag, which one stray
  delta at capture time had permanently satisfied. Verified against their exact signature: after
  2.2 s the lock is released (`err: silent`) and the touchpad then turns the head, −0.918 rad.
- **A silent capture is dropped while walking.** If the player is holding a movement key and the
  capture has never delivered a single motion after 0.9 s, the device cannot drive a locked
  pointer and the lock is handed back; the hint then reads `Q/E turn · R/F look up/down · drag to
  look` instead of asking for a click that will not help. Judged only while a key is held, so a
  click followed by a pause never loses a good capture.
- **The root cause, found by measuring where the cursor was.** Hover look turns the view by
  moving the real pointer, and a pointer that has reached the screen edge cannot move further, so
  the view stops dead. A mouse cures that by being lifted and re-centred; a touchpad cannot. The
  walk button sits in the top-right corner of the bar, so clicking "walk" parks the cursor at an
  edge and the touchpad then appears to do nothing — which is exactly the owner's report, and
  why moving the mouse first "fixed" it. Measured: yaw turns −0.544 between x=520 and 840, −0.201
  more to x=899, then **0.000** for every further move at the edge. The capture is now requested
  at the *start* of walk entry, before the collider scan can outlive the click's activation, and
  again on the first movement key, so the pointer never reaches an edge at all. The panel now
  prints the cursor position and names the edge it is stuck against.
- **The diagnostic is now unmissable.** The panel was behind `?debug=1`, so the owner asked
  "what panel?". It opens by itself on the first walk of a visit, stays for the whole walk, and
  states a verdict in words. `?debug=0` turns it off; `?debug=1` forces it on every time.
- **Q/E turn and R/F pitch.** A look that needs no pointer at all, for a keyboard-only player, a
  touchpad the OS suppresses while typing, or a browser that will not give the pointer up.
- **A capture that is completely silent is now dropped too.** A touchpad that goes quiet under
  pointer lock produces no events to observe, so nothing event-driven could catch it; a 1.2 s
  clock does, and the cost is only a visible cursor because pointer motion looks anyway.
- **A laptop touchpad looks now, five ways, and the readout is readable.** A click on the field
  arms a drag marker; if the browser then swallowed the release (the usual outcome when a
  pointer-lock request is refused), that marker stayed armed and silently disabled hover look for
  the rest of the walk — each input worked alone and not together. A move with no button held now
  clears it. A capture is dropped only on evidence (a captured move carrying no delta), never on a
  timer, so capturing and *then* starting to walk no longer loses the lock before the first look.
  `?debug=1` now opens a fixed panel that outlives the walk and prints a plain verdict —
  `look arrives WHILE walking` or `look does NOT arrive while a key is held` — instead of writing
  into the hint that fades after four seconds. The hint now retires on the first real input
  rather than on a stopwatch.
- **A laptop touchpad looks now, four ways.** The walk used to read look only while the pointer
  was captured, so a touchpad (which reports motion without a held button) felt dead. Moving the
  pointer over the field turns the head; when a driver reports `movementX` as 0 while the cursor
  is moving, the change in `clientX` is used instead; two-finger scroll turns and pitches; and a
  capture that produces no motion at all while the player is walking is handed straight back —
  an absolute-position touchpad freezes under pointer lock, so the lock itself was the problem,
  not the input. That watch does not fire during a pause: it waits for a movement key. Measured:
  motion −0.238 rad, zero-movement fallback +0.204, scroll −0.264 pitch / −0.286 yaw, hover after
  a dropped lock −0.169, W held with pointer motion 10.9 m and −0.367 rad in the same second.
  Moving over the bar still does nothing (0.000).
- **The masjid's blocked point was invisible walls from ten other eras.** The collider scan tested
  `o.visible` on the mesh alone, but the mosque hides whole eras by switching a *group*; 158 of
  its 176 meshes stayed `visible === true` inside hidden groups, so the walk was walled by every
  era at once. The scan now walks the parent chain, and the collider cache key carries a signature
  of the visible set so an era swap rebuilds instead of keeping the last era's walls. Collider
  cells: masjid **34,696 → 1,199**, Badr 10,484 → 8,585, Ḥunayn 227 → 77. Walking the mosque now
  covers the full 21.4 m on seven of eight spokes (was 1.8–8.6 m); the eighth stops at the burial
  chamber's own wall. The chamber was pushed from six directions and never entered.

### The touchpad fault, and what it taught the project
- **The cause was not in the page.** The owner's touchpad produced `0 moves` for two seconds while
  WASD was held, yet 51 moves with SHIFT+WASD, with the pointer captured in both cases. That
  asymmetry — a modifier curing it — pointed below the browser. The desktop had
  `org.gnome.desktop.peripherals.touchpad disable-while-typing = true`: GNOME disables the touchpad
  while a key is held, and libinput **exempts modifier keys**, so SHIFT+WASD was never counted as
  typing. Turning it off fixed it. Recorded here because the page cannot see it and no test that
  fabricates pointer events can ever catch it.
- **The lesson for the probes.** Headless Chrome cannot engage pointer lock, so every earlier test
  faked `pointerLockElement` and hand-wrote the motion. That proves the rotation maths and nothing
  about delivery. When a fault is reported as "it works only with SHIFT", test the input stack
  underneath the page before touching the page again.
- **What the page now does about it.** Walk entry no longer captures the pointer (only a deliberate
  field click does), Q/E turn and R/F pitch work with no pointer at all, and with `?debug=1` the
  panel names the exact case: `OS withholds the touchpad while a key is held`. The panel is a
  diagnostic again, not part of the walk.

### UI pass — the instrument head, the deck, the field index and the gate
- **The walk captures the pointer again, and only the walk.** Entering the mode requests pointer
  lock; Escape frees the cursor first and only leaves the field when it is already free. Every
  diagnostic hook built while chasing the touchpad fault is gone: no `?debug=1` panel, no counters,
  no `place`/`trace`/`band` survey API, no Q/E/R/F fallback keys. The walker exposes only what the
  shell needs (`info`, `locked`, `setPad`, `enter`, `exit`, `update`, `apply`).
- **The head is letterpress, not pills.** Each tool is a small-caps rule with a hairline divider and
  a brass underline that draws in on hover; the pressed walk state keeps the brass text. On the
  phone the dividers step out and the glyphs get their own air.
- **The field key is a printed key.** A hairline frame with a `KEY` folio, two rows, dotted rule
  between; it steps aside while the index is open. Labels are annotation plates with a brass tick,
  a hairline edge and small-caps place names, not chat bubbles.
- **The deck reads as a scale.** Phase names are letterpress caps on the ruler with a brass current
  phase; the play control is an uppercase instrument key with a brass glyph; deck buttons share one
  10 px radius; the speed menu is a hinged card.
- **`battles` is a contents card, not a takeover.** Inside a field it opens as an anchored index
  under its trigger — non-modal, the model still live behind it — with the place as a small-caps
  kicker over each name, the year as a folio, `you are here` on the current field, Esc or an outside
  click to close. On a phone it rises as a bottom sheet. The full-screen spread stays at the gate,
  where choosing a field is the page.
- **The gate's rail is stabilised.** The masjid title is set smaller so it holds one line; the plate
  now reserves its height and lets the title take the slack, so the action and the register stay on
  the same baselines for all nine previews (measured: CTA y 327, register y 396 on desktop;
  589 / 669 on the phone, every field). The register sets Arabic beside each name, all nine fit one
  screen, the masthead has a rule, and a colophon carries the faceless-figures statement.

### Verified
- **The phone walk, in a 390×844 emulation.** Entering walk hides the bar and deck (opacity 0,
  no pointer events), shows the stick and `leave`, fades the hint after 4.2 s, and holds the pad
  clear of the deck (`[14,728,104]`). The stick walks (0.78 m on a 1.5 s hold, capped by the
  engine's 0.45 s substep), the knob travels and springs home, and drag-look turns the head.
  Landscape shows the turn card under the bar, clear of the legend and the deck; portrait never
  shows it. Both languages keep their string (`leave` / `واپس`, `turn upright…` / `پورا میدان…`).
- **Nine fields, 0 traps.** A dense survey (0.9 m grid around each spawn × 8 directions, 1.1 s of
  held forward each, across ~13,000 spots and ~104,000 walks): **0 traps on all nine fields.** The
  two spots the 0.5 m bar flags in the mosque are wall corners, not traps: re-probed over eight
  directions each, every one moves 0.26–0.57 m, so a player can always walk out of them. The
  burial chamber was pushed from all four sides and never entered.
- **Long walks.** 20 s of held forward on eight spokes per field: Uhud, Khandaq, Muʿtah and Ḥunayn
  cover the full 21.4 m on **every** spoke with **zero** escapes; the Hijrah does the same on four
  spokes and the rest stop against real props; Badr 5/8, Khaybar 6/8, Makkah 6/8, Masjid 5/8 — every
  stop is a wall, a tent, a fort or the burial chamber, never open ground.
- **Canonical capture.** Free cursor with no capture → Δyaw **0.000**. Captured, 100 px → **−0.220
  rad**. Captured, the mouse stays live while walking. Exit releases.
- **Arrows and WASD agree.** ArrowRight and D each move the body 0.90 m in 0.8 s and turn it 0.000
  rad; ArrowUp/ArrowDown are W/S.
- **Touchpad.** Real dispatched pointer motion over the field turns the head (−0.238 rad), the
  zero-`movementX` fallback works (+0.204), two-finger scroll pitches and yaws (−0.264 / −0.286),
  and a move over the bar turns nothing (0.000). W held while the pointer moves: 7.5 m walked and
  −0.408 rad turned in the same second.
- Gates: `node --check` clean; lint **0 FAIL / 9 standing WARN**; nine-route sweep re-run.

### Known limits
- Pointer lock cannot engage in headless Chrome (synthetic clicks are not trusted gestures), so the
  captured path is proved by faking `pointerLockElement` and synthetic `movementX`, not in a real
  browser. It needs one real click by the owner to be certain.
- Two near-wall spots read "tight" (Makkah 7.7,8.4 at 0.57 m; Masjid 14.9,−4 at 0.54 m). They are
  wall contact, not traps: each still moves 0.26–0.57 m in every direction.
- The mosque's prayer hall is dense; the escape will step a body out of a niche but will not thread
  it through a colonnade gap narrower than the 0.3 m bubble.


## Build ar — the survey atlas, finished: the gate's composition, the printed shell, the phone, and a map that never slices a name (local, not pushed)
The owner kept the restored stone-paper survey atlas and asked for craft, not a new concept. This
pass works the four surfaces in that order: gate composition, model-page shell, phone experience,
identity. No new content, no new historical claims; the only map edits are structural (how labels
are grouped and culled).

### Shipped
- **The gate.** The year is a brass serif folio at the plate's top right; the Arabic name and the
  place read as one bilingual context line; the field name grows to `clamp(56px, 5.7vw, 84px)`;
  `enter the field` becomes the spread's one filled ink action. On the phone the register gains
  76 px real model thumbnails (64 px at the smallest width), so every door is identifiable before
  selection. Masjid an-Nabawī's long name steps down at each breakpoint rather than crowding the
  folio, and the 320 px masthead note holds one line.
- **The shell.** Fine paper grain on the bar and deck; the play control is filled ink; the type
  floor rises to 12.5–13 px across tools, scale names and legend; legend detail is wrapped in
  `.legend-detail` and the scene labels are opaque paper plates, event labels inverted to ink.
- **The phone.** `--bar-h: 54px`, `--deck-h: 44px`, `--edge: 16px`; scale names hide at ≤900 px
  and the deck caption names the phase instead, so nothing clips. The mosque's `take apart` moves
  to a second row at ≤360 px, in Urdu as well.
- **The atlas sheet.** The kicker is gone and the title leads the head; row rhythm is
  `clamp(9px, 1.4vh, 15px)`, so all nine fields fit a 900 px sheet with no dead scroll.
- **The survey map.** A label that would cross the frame edge now steps out whole instead of being
  sliced: `cullText()` measures every text against the sheet, a marker keeps its bilingual name
  pair and leader together or loses them together (Thawr and the Hijrah route are grouped so their
  leaders follow the same rule), and a `ResizeObserver` re-measures when the dialog becomes
  visible. The map dialog now opens before its camera is set, so the first cull measures a real
  frame. `map-kicker` is renamed `map-folio`: it is a folio, not an eyebrow.
- **Build.** All nine descriptors at `build ar`, every page at `?v=20261124ar`, routes regenerated.

### Verified
- `node --check` clean on every touched script; `lint.mjs --app` **0 FAIL / 0 WARN** over the gate,
  shell and survey-map files; `inspect.mjs --app` **0 FAIL / 1 WARN** on `/`, `/app/index.html`,
  `/app/masjid.html` and `/app/hijrah.html` (the intentional three-typeface count).
- Map probes on the gate, Badr and the Hijrah at 1440×900 and 390×844, focus and whole-road modes:
  **zero sliced labels**, zero console errors. Focus crops cull 20 texts / 7 mark groups on the
  desk and 10 / 2 on the phone; the whole road culls none.
- Transport measured: track 46 px tall on the desk, 44 px on the phone, 124 px wide at 320; full
  phase names kept on each segment's `aria-label` in both languages; Urdu deck reads
  زمین ۰:۰۰ / ۱:۱۶ with `dir="rtl"`. A real drag seeks (0 → 0.618) while an instrumented canvas
  listener records no pointer events, so scrubbing never orbits the camera by accident.
- Legend and deck never overlap at 1440, 768, 390 or 320; the desk atlas sheet measures 900/900,
  the phone sheet 957/844 by design.

### Known limits
- Three typefaces remain intentional: Archivo, Cormorant and Amiri as a parallel language, not a
  decorative third face.
- The focus crop hides edge labels by design rather than reflowing the survey; the whole-road view
  always shows every name.
- The phone atlas sheet scrolls deliberately; the nine rows are not squeezed into one screen.
- Per-field checks that no panel covers a phase's focal object stay with the 5.x field reviews.

## Build aq — masjid-presence, the grade pass: soft light, a sheen on the stone, the city on the skyline (local, not pushed)
The owner's second review: the signatures were in but the frame read flat — hard shadow edges,
matte surfaces, an empty sky, and no context. This pass finishes the frame.

### Shipped
- **The southern skyline (MAS-046, new).** The Abraj al-Bait complex — podium, towers, the clock
  tower with its pale band, green crown and crescent — rises south of the mosque in era 11 as a
  compressed, haze-washed backdrop (REPORTED, sourced; era-gated like the ṣuffah, no year
  asserted on screen). The dunes are lowered toward it so its base reads on the horizon instead
  of floating.
- **The light's finish.** Soft shadow edges (PCFSoft on this page's renderer, bias and
  normalBias tuned); per-fabric roughness — the modern marble and plaza hold a sheen gradient as
  the sun climbs, mid eras soften, mud brick stays matte; a dawn sun bloom that fades as the sun
  rises; drifting clouds.
- **The plaza widens** to wrap the building generously; the atlas plate is re-captured from the
  north-east — mosque, open umbrellas, dome sea and the city behind it.
- **Build and docs.** All nine pages at `?v=20261104aq`, descriptors at `build aq`, routes
  regenerated; ledger now 46 entries / 41 elements.

### Verified
- Both viewports at rest: era 11 at 31 calls / 295,604 triangles (desk) and 29 calls / 286,240
  (phone) — the standing budget documented at 32; earlier eras at 20–26 calls, triangles
  unchanged from the split baseline.
- The anatomy probe passes whole on both viewports: measured steadiness, transitions, teardown
  lifts (plaza, umbrellas and city grounded), the chamber ray probe clean, plan and discovery
  labels, zero console errors. `node --check` clean; lint **0 FAIL**; inspect **0 FAIL /
  0 WARN**. Badr and Uhud still boot untouched by the environment.

### Known limits
- The skyline is a compressed backdrop, not a surveyed model; its heights and distance follow
  the atlas's own compression note. MAS-046 is REPORTED.
- The sun bloom is a sprite, not a bloom pass — the engine carries no composer, and none was
  added.

## Build ap — masjid-presence: the present mosque looks like itself, and the field is alive (local, not pushed)
The owner's review of build ao: the present era read as a white slab with sticks — nothing on
screen said *this is Masjid an-Nabawī as it stands today*, and nothing moved. This build renders
the modern mosque's signatures, gives its materials a response to light, and puts life on the
plain.

### Shipped
- **The umbrellas (MAS-045, new).** The King Fahd courtyard umbrellas — the mosque's most
  photographed modern element — join era 11 as a graded, sourced REPORTED entry: white canopies
  with gold rims on baked poles (a new `umbrellas` part the diff transition raises in), rendered
  as one instanced mesh that folds at dawn and spreads as the phase's morning advances. A
  representative group; no count asserted. A scrub plays the morning.
- **The crown line.** The King Fahd gates carry framed portals surmounted by square pavilions,
  pyramidal caps and gold crescents, the north gate larger; the modern minarets are rebuilt —
  square foot, tapered shaft, two balconies with the green glass band, lantern crown, pyramid,
  crescent. The green dome gains its gilded drum band, slight point and crescent finial.
- **The plaza (EL-piazza amended).** The marble apron renders in era 11 — a two-tone slab grid
  with inlay bands — under an amended ledger note recording that the owner's direction superseded
  the anatomy pass's out-of-frame decision. The crowd walks it.
- **Materials.** A painted dawn sky becomes an environment once at boot (PMREM); reflectance is
  opt-in per part through one new `bakeToMesh` argument (default 0 — every other field renders
  exactly as before, verified on Badr and Uhud). Modern marble ~0.42 with a procedural grain of
  a few percent; mid eras 0.12; mud brick 0.05; domes sheened; ground and palms dimmed.
- **Life.** A faceless instanced crowd — white ihram, dark thobes, abayas — walks closed loops on
  the apron and through the courtyard in era 10–11, with a stride bob and a slight waddle, alive
  while paused; birds cross the sky all eras. The present era's sun climbs and warms through its
  phase. The hero shot and portrait endpoints come closer and lower so the crown line fills the
  frame; the atlas plate is re-captured from the new build.
- **Build and docs.** All nine pages at `?v=20261104ap`, descriptors at `build ap`, routes
  regenerated; ledger gains MAS-045 + EL-umbrellas; change in `openspec/changes/masjid-presence/`.

### Verified
- The anatomy probe still passes whole at 1440 and 390: measured steadiness at every boundary
  (the plaza and umbrellas arrive with era 11), transition stills, teardown lifts (the new parts
  stay grounded), the chamber ray probe clean, register parity with the ledger, plan and
  discovery labels — zero console errors.
- Frame cost at rest: eras 1–9 at 19–23 calls as before; era 10 at 25; era 11 at 28 calls /
  295,598 triangles (the standing era-11 budget of this change). `node --check` clean; lint
  **0 FAIL**; inspect **0 FAIL / 0 WARN**.
- Umbrella morning verified at t 0.12 (folded) / 0.45 (spreading) / noon stills; other fields
  boot with zero console errors and no environment.

### Known limits
- The ledger remains `awaiting_owner_review`; MAS-045 is REPORTED and the umbrella group is
  representative, not a count. The EL-piazza note amendment is recorded for the owner's gate.
- The umbrellas fold at t < 0.16 of the present phase — the folded state is a dawn state, and the
  authored cameras leave the aerial before noon; free orbit sees both states.
- The crowd is generic visitors; no named figures, no narration, no faces, no leader.

## Build ao — masjid-anatomy: the building comes apart, the chambers stay findable (local, not pushed)
The eleven-era mosque showed eleven finished buildings and never *what changed*; the household's
chambers vanished in a wholesale swap with nothing on screen saying where they stood or when they
went. This build makes the parts the unit of change, adds a teardown that opens the built form to
its plan, and names the chambers in every era in which they stand.

### Shipped
- **Named-block diff-build.** Each era is assembled from 22 named parts (floor, courtyard, hall
  floors, trace, four walls, arcade, chamber, ḥujurāt, ṣuffah, maqṣūra, minbar, palm trunk,
  figures, roof, dome, dome field, sliding domes, minarets, misc), baked one mesh per part. On an
  era change a block stays, rises out of the ground, or sinks into it — 0.9 s each, staggered 35 ms
  in assembly order, driven from the render frame so a scrub plays the same assembly and a new era
  change retargets it. Whether a block is "unchanged" is **measured** — vertex count plus a
  weighted position sum of the baked geometry — never declared: the ʿAbbāsid boundary holds the
  courtyard, the south wall and the chamber because their geometry measures identical, and the
  turning holds the east/west walls, the floor, the chambers and the south room.
- **The turning keeps its walls.** Era 2's massing height now equals era 1's (2.6 m): MAS-006
  records the turning as a change of qibla wall, doors and roofed bays on an unchanged plan, so
  the east and west walls measure steady across it — the measured signature and the ledger now
  agree.
- **Teardown.** `T`, a deck chip ("take apart" / کھولیں), and the same on touch: the roof, dome,
  dome field and sliding domes lift +34, the four walls +16, the arcades +8, and the plan stays —
  courtyard, chamber enclosure, Rawḍah, ṣuffah, maqṣūra, minbar, palm trunk, figures. Release
  returns every part over 1.1 s; play closes it; an era change closes it instantly. The camera's
  keep-outs rise with the parts.
- **The chamber never opens.** Its lift is the roof's, its volume stays closed, and a ray probe
  down through the lifted roof finds zero surfaces between the chamber's lid and the lifted cover,
  at both 1440 and 390 widths (MAS-036 stays UNKNOWN, no interior).
- **Plan labels.** Courtyard, burial chamber ("closed"), ṣuffah, maqṣūra and Rawḍah are gated on
  teardown through a new `when(env)` predicate in `ENGINE.labels` — additive, default-off; scenes
  that pass no predicate render exactly as before. English and Urdu.
- **Discovery.** The ḥujurāt carry their label in eras 1–6, ʿĀ'ishah's (RA) ḥūjra is named on the
  row, and the absorption beat in the Umayyad era plays as three sequenced facts — bought and
  absorbed 88–91 AH · they stood on the east side until then · no standing chambers were removed
  in the 1950s (MAS-014 and the ledger's correction). On a phone's narrow interior frame the
  beats claim the centre in turn; the household's own names yield.
- **Build and docs.** All nine pages at `?v=20261104ao`, descriptors at `build ao`, routes
  regenerated; probe at `.taste-skill/probe-anatomy.mjs`.

### Verified
- Measured steadiness at every boundary (probe): the chamber is steady in all ten; the ṣuffah
  moves with every northward growth and holds through 6→7; the turning moves only the south and
  north walls, roofs, bays and fittings.
- Triangles **exact** against the pre-split build at every era read (126,844 / 148,284 / 184,212 /
  271,124); draw calls at rest 18–22 across the eleven eras — under the 24 target, on the same
  at-rest gauge that read 6–7 before the split.
- Transition stills at 0.15 / 0.5 / 1.0 s; a three-boundary scrub leaves no part off rest.
- Teardown lifts read back per part (`roof:34, wall-*:16, arcade:8, everything else 0`) at the
  present era and era 1, desk and phone; the race where a still-assembling era could slam an open
  teardown's lifted parts back down is fixed — the landing height carries the teardown lift.
- Zero console errors on every pass, both viewports; `node --check` clean; lint **0 FAIL**;
  inspect **0 FAIL / 0 WARN** on `app/masjid.html`.

### Known limits
- The mosque ledger remains `awaiting_owner_review`; the teardown adds no historical claim — it
  reveals geometry the register already renders and labels it with the register's own terms.
- Parts are coarse by design: a wall that changes in one bay lifts whole ("the wall was rebuilt").
  The minarets stay grounded in teardown (the task's "everything else 0"); the lifted wall band
  threads the standing towers, which reads as rings on a post, not as an error.
- The plan-set labels yield to each other by the placer's collision rule: at the wide present-era
  shot the chamber's plan label steps aside, and shows wherever the camera actually frames the
  chamber (verified at the held look and the dome era).
- The maqṣūra plan label exists only in era 5, the only era that builds it.

## Build an — Masjid an-Nabawī joins the Atlas: eleven eras of one building (local, not pushed)
The mosque was built but not public: no page, no route, no plate, no door. This build finishes the
first pass — eleven eras from the 1 AH enclosure to the present complex — and cuts it as the ninth
field.

### Shipped
- **The ninth door.** The Atlas gate carries Masjid an-Nabawī last (09 · 1 AH – today) with its own
  plate, plan glyph, Arabic name and link to `masjid/`; the sheet is nine columns on the desk and
  nine rows on the phone, the gate copy reads “nine models · 1 AH – today”, and `models.json`,
  `scripts/build-routes.mjs` and `shell.js` list nine fields.
- **The plate.** `assets/landing/img/masjid-field-1400.webp` and `-800` are a real capture of the
  present era at dawn — the ten minarets, the sliding domes over the courtyard, the green dome over
  the chamber — not a drawing.
- **The eleven eras.** first build 1 AH · turning 2 AH · enlargement 7 AH · ʿUmar 17 AH · ʿUthmān
  29–30 AH · Umayyad 88–91 AH · ʿAbbāsid 161–165 AH · dome read at 888 AH · Ottoman 1265–1277 AH ·
  first Saudi 1372–1375 AH · present 1406–1414 AH. The building's rectangle never rotates: the
  turning changes which wall carries the qibla, not the plan.
- **Doors drafted from the wall, not the origin.** `doorsFor` spaced the later eras' door pattern
  from `0` instead of the wall midpoint, so eras 6–11 hung lintels past their corners — the white
  slabs floating off the north-east corner. Doors are now centred on `(W+X)/2` and `(S+N)/2`, and
  `wallRun` drops any opening that does not sit wholly inside its wall. `node --check` clean.
- **Minarets on the building.** The era-11 side towers were placed at `z −40`, south of the 27.5
  wall line, so six shafts stood in the sand. They now spread along the real perimeter
  (`S+44`, `(S+N)/2`, `N−44`), every tower rising from the wall it serves.
- **An elevation with a head.** The long blank facades got a projecting door surround (jambs,
  lintel, sill), a lighter pier rhythm on the modern walls and a cornice under the fascia; the
  modern doors widened from 3.2 to 4.4 m so they read as portals, not slots.
- **Chrome.** The shared deck no longer prints eleven truncated phase names between 700 and 900 px —
  below 900 the model's own era label names the phase and the track stays a scrubber; the phone
  masthead drops the “· fourteen centuries” suffix under 480 px so it no longer collides with the
  tools.
- **Build and docs.** All nine pages at `?v=20261103an`, descriptors at `build an`, routes
  regenerated; `README.md`, `AGENTS.md` and `models.json` list nine live fields; the change folder
  records the eleven-era spine in `design.md` Decision 3 and the finished groups in `tasks.md`.

### Verified
- Real-browser probe, all eleven eras at 1440×875 and 390×844: zero console errors, zero
  anachronisms, draw calls 6–7, triangles 126,844 (era 1) to 271,124 (era 11).
- Keep-out: the camera reports `inside:false` in every era, shot and free orbit; the chamber is a
  closed volume with no interior geometry and the turntable never centres on it.
- Era-11 plate: the north-east 3/4 at r≈275 frames all ten minarets and the whole roof; no floating
  lintel, no minaret in the sand.
- Gates: `node --check` clean; `lint.mjs --app` and `inspect.mjs --app` **0 FAIL** on
  `app/masjid.html` and the gate with the standing allowances.

### Known limits
- The mosque ledger remains `awaiting_owner_review`; the field ships for review, not as approved
  history. Unresolved: the minbar's first year (7 vs 8 AH), minaret counts per era, two
  incompatible sets of pre-modern areas, the ṣuffah's construction date, the “fourth grave” report's
  grade, and Fāṭimah's (RA) house (MAS-043, UNKNOWN — deliberately not staged).
- The ḥujurāt are exterior volumes only (MAS-014); the chamber interior is UNKNOWN and never
  rendered (MAS-036). There is no cutaway yet — that is the next change, `masjid-anatomy`.
- Eras crossfade wholesale, so the model shows each finished state but not *what changed*; the
  named-block diff-build is also `masjid-anatomy`.
- Portrait era 11 is full-bleed: the footprint is wider than the portrait frame at the camera's
  maximum radius, so the east corner sits at the edge; the turntable and pinch bring it in.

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
