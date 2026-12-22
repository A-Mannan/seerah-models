# Scene integration · findings log

## 2026-12-12 · first honest verification pass

The earlier "done" reports were wrong: they checked file promotion and boot,
not the rendered result. This pass verified in the running canonical pages and
found the following, in order of severity.

### Fixed and verified
- **Stale cache defeated the whole build.** The promotion reused
  `?v=20261130aw`, so browsers kept the old JS. All pages now use
  `?v=20261212all`; drag/orbit verified by synthetic pointer drag.
- **Imports never loaded.** `mounts-preload.js` ran before `GLTFLoader`, so
  horse/camel preload failed silently and scenes fell back to procedural
  animals. Script order fixed; `MOUNTS.ready('horse'/'camel')` is now true and
  the diagnostics report `loaded` with the expected SHA-256s.
- **Double figures ("old + new merged").** Hidden maquette meshes were still
  baked into the static merge because merging ignores `visible`. Champion and
  youth maquettes are now flagged `keep`; the duel renders FIGURE bodies only.
- **Crowd switched to FIGURE geometry** (all bands): torso/head/turban-or-helm,
  legs and arms baked from the decided figure and instanced by the existing
  crowd driver. Verified in-page: `figCrowd: true`, hip 0.873 m, shoulder
  1.233 m, ~1,099 tris/man.
- **Imported horses inside `props.horse`** — verified in Badr: the far-bank
  horses are the imported model, correct scale and orientation.
- **Imported camels** in Hijrah verified (pair standing at the tent ground).
- **Livestock GLB** goats/sheep still instanced (10 + 5) after the reorder.

### Open defects (not acceptable yet)
1. **Crowd decimation mangles heads/crowns.** Close Badr plate shows cone-like
   orange heads on the FIGURE crowd. The vertex-cluster weld drops colour/UV
   seams badly on the turban/head. Must rework `figure-crowd.js` (per-part
   budgets, keep crown silhouette, avoid colour bleeding) and re-verify close.
2. **Cost jump.** Badr 1.0→1.95M tris; Khandaq 6.2→8.6M; Uhud 2.4→5.1M and
   calls 113→547; Muʿtah 4.4→6.2M (562 calls); Ḥunayn 5.3→8.0M; Khaybar
   1.2→2.2M. Imported mounts are multi-mesh/skinned and the FIGURE crowd costs
   ~1.1k tris/man. Needs instancing/merging before this is shippable.
3. **Static-horse audit incomplete.** Khaybar/Makkah/Muʿtah/Ḥunayn horse sites
   not yet framed and checked (ground, facing, rider decision).
4. **Cavalry framing not verified** — Uhud wheel and Khandaq crossing cameras
   need matched plates with the imported horses.
5. **Kneeling gate camel** uses the `rest` clip; confirm the read.
6. **Youth close-up** must be re-shot after the crowd fix to confirm puppets
   (the earlier frame was dominated by the malformed crowd).
7. **`app/preview-all/` is stale** relative to the canonical build.
8. **Mobile/portrait pass not run** after these changes; no physical phone.

### Evidence (this pass)
- `/tmp/opencode/verify-badr-duel.jpg` — FIGURE duelists, maquettes gone.
- `/tmp/opencode/public-badr-armies.jpg` — FIGURE crowd ranks across the field.
- `/tmp/opencode/mount-badr-horse.jpg` — imported horse at the Badr bank.
- `/tmp/opencode/final-hijrah-camels.jpg` — imported camels at Umm Maʿbad.
- `/tmp/opencode/final-badr-youth.jpg` — **defect plate**: decimated crowd heads.
- In-page probes: `verify-badr.mjs`, `verify-crowd.mjs`, `verify-youth.mjs`.

### Crowd decimation rework (2026-12-12, main session)

Close-range verification (`crowd-close.jpg`) showed the first FIGURE crowd bake
was wrong in two ways: whole-subtree baking swallowed arms and equipment into
the torso, and the coarse weld merged turban/skin/cloth into orange spikes.
Rewritten: per-mesh bakes (torso excludes limbs and equipment), colour-aware
per-mesh decimation with a resolution floor (small meshes are never crushed
below ~160 tris or 1/16 of their diagonal). Result: correct hip (0.873 m) and
shoulder (1.233 m) origins, ~1,100 tris/man full kit, heads/turbans read
correctly at close range. Lite path (mega bands) still to verify in the
parallel field evaluations.

### Next actions (task order)
`tasks.md` §1 crowd decimation → §2 static-horse audit → §7 cost → §6 motion
regressions → §8 full regression evidence.

## 2026-12-13 · motion verification pass (33 frames, all nine fields)

Method: frozen-RAF harness (`verify-motion.mjs`) seeking authored shots at
multiple `t` per beat, plus live settle shots (2.6–3 s) where the frozen
single-flush frame caught lerps/transitions mid-flight. All pages boot with
zero console errors.

### Verified moving correctly
- **Badr:** duel build/strike/fall sequence; youths' walk-in (legs cycle,
  feet plant, robe hem grounded) and sword raise; advance masses.
- **Hijrah:** road pair walks away with packs seated; caravan camels pace
  side-on (leg phase changes between frames); gate camel rests/kneels at
  Abū Ayyūb's gate and reads correctly.
- **Uhud:** archers' draw arms cycle staggered in the volley window
  (phase 1 t>.62, phase 2) — side profile shows arms at the bow; cavalry
  squadrons are separated imported horses with seated FIGURE riders
  (gallop close-up: legs extended, riders seated, hooves grounded).
- **Khandaq:** crossing squadron separated with riders at the trench.
- **Khaybar:** duelists cross blades (after sword flip, below); gate leaf
  meets ʿAlī's hands and seats at his ground.
- **Makkah:** entry columns and the Ḥunayn road train walk seated packs.
- **Muʿtah:** standards seated on pole/shoe axis; nine swords are
  weapon-masses in the ground around the rising banner (by design).
- **Masjid:** dome-era close shot confirmed correct — earlier "empty sand"
  frames were the era assembly mid-transition (parts sink/rise ~0.9 s), a
  harness artifact, not a scene defect.

### Defects found and fixed this pass (each re-shot)
1. **Khandaq covenant shot lost the four.** They walk SCOUT_PATH
   (44,−32)→(100,−29) during t .15–.77 but the shot looked at fixed
   (84,−29); mid-beat they were ~35° off-axis (out of frame). Shot now
   tracks the path; portrait endpoint nudged likewise.
2. **Ḥunayn Ṭāʾif shot aimed below the plateau.** Gate base sits at
   ground y≈22; look target y12–14 put the town at the frame top over dark
   slope. Re-aimed (look y26–27, camera [84,40,84]→[90,37,92]).
3. **Makkah road pull-back lost the train.** Train stalls near (160,46)
   after t .65 while the old end looked at the empty city. End now sits
   ahead of the train looking back west (train foreground, city behind).
4. **Khaybar duel swords pointed up the forearm.** The loose prop's blade
   runs +y from the hand, so raised arms read as pointing fingers with
   blades hidden behind the head. `duelFigure` now flips weaponR (π about
   x) so the blade continues the arm — chops/thrusts read at strike peak.
5. **Khaybar fallen standard speared the gate shot.** Marḥab's standard
   toppled east (+x, rotation.z) into the gate-carry sightline from the
   west camera. Now topples north (rotation.x −1.45·fall), lying flat and
   clear of the carry path.
6. **Hijrah turbaned lance stood on the caravan track.** The lead camel
   walked through the pole. Lance moved (−238,52)→(−242,47), off the
   route (label anchor follows LANCE).
7. **Badr duel fall was a rigid plank.** Figure folds at the waist
   mid-fall (`+ 0.5·fr·(1−fr)`) instead of rotating as one board.

### Audits this pass
- Static mounts probed on all nine pages (`.taste-skill/probe-audit.mjs`):
  imported horse counts + rider pairing (Uhud 20/20, Khaybar 14/12,
  Muʿtah 23/22, Khandaq 13/10, Hijrah 8 escort cavalry seated per-frame,
  Makkah 3 static riderless, Ḥunayn 1, Badr 8 parked riderless). BBox
  "clearance" reads ≈ −3.3 m everywhere (skinned bind-pose bounds) —
  invalid metric; seating verified visually instead.
- Renderer budget at live load (method differs from §7 baselines — treat
  as order-of-magnitude): calls/tris — Badr 273/3.7M, Hijrah 72/0.55M,
  Uhud 550/10.1M, Khandaq 226/22.1M, Khaybar 221/4.2M, Muʿtah 564/15.6M,
  Makkah 147/1.2M, Ḥunayn 158/21.0M, Masjid 21/0.13M. benchMass likewise
  heavy on Khandaq/Muʿtah/Ḥunayn. §7 cost reduction remains open and is
  now the largest blocker; no phone claim until it lands.
- Portrait (390×844) re-shot for every changed beat: covenant, Ṭāʾif,
  duel, road all frame their subjects (nudged Khandaq/Ḥunayn/Makkah
  portrait endpoints after first pass).
- Gates: `node --check` all 30 app/js files OK; design-taste lint
  0 FAIL (8 pre-existing WARN); inspect passes index/khaybar/makkah,
  hijrah FAILs pre-existing tiny-text (10px shell labels, untouched),
  hunayn/khandaq inspect harness times out (pages themselves load clean).

### Still open (not silently done)
- §1: hero figures outside Badr are still maquettes (Khaybar duelists
  improved but not FIGURE puppets; Uhud ring/archers/descent likewise).
  FIGURE adoption per field needs its own pass with merge-keep discipline.
- §2: rider decision for parked/static horses (Badr 8, Makkah 3).
- §7: triangle/call budget (§7 numbers above) — decimation/instancing or
  an owner-accepted cost record; physical-phone measurement still blocked.
- §8: nine-route drag/play/speeds/reduced-motion regression not re-run
  this pass; inspect timeouts on hunayn/khandaq unresolved.

## 2026-12-14 · reset: eight fields locked, Badr rebuilt from scratch

Owner verdict: the integrated build looked bad and loaded badly, some routes
did not open. The fix is not another integration pass; the model is rebuilt.

### Locked (verified in the running server)
- `scripts/lock-pages.mjs` writes notice pages for the eight fields; no scene
  scripts load. Originals saved to
  `openspec/changes/scene-integration/locked-pages/` and still in git.
- `shell.js` marks the eight ATLAS entries `locked`: the register shows a
  “rebuilding” chip (EN + Urdu) and the note “Badr is live · the other eight
  fields are being rebuilt”.
- `hijaz-map.js` draws locked fields as hollow dashed markers, label
  “under rebuild”; `hijaz-map.css` styles them.
- Gate doors: `aria-disabled`, `tabindex=-1`, `pointer-events:none`, a
  “locked” mark; the stage stays on Badr.
- Routes rebuilt from the lock pages.
- CDP evidence: `/badr/` BATTLE true, 8 locked rows + chips, 0 exceptions;
  `/uhud/` lock notice desktop + phone, 0 exceptions; gate 8 locked doors.
  Screenshots `/tmp/opencode/lock-*.jpg`.

### New Badr lane (private, not the live page)
- `app/js/badr-next.js` + `app/dev-badr-next.html` (noindex, unlinked).
  Live `app/index.html` still runs the old `badr.js`; nothing public regressed
  while the new scene is built.
- Stage 1 world: new heightfield (flat battle corridor, dune walls, north
  pass, wells bowl, ʿarīsh knoll, dry wadis, south camera shelf), zoned vertex
  colour (trodden floor, worn lanes, well spill, wadi gravel, rock on slope),
  three masonry wells (continuous kerb, dark mouth, windlass, trough), two
  camps of A-frame tents, imported mounts, palms/acacia/reeds, statics baked.
- Cost: 159k tris / 88 calls (was 329 calls before the bake). Boot clean.

### Defects found and fixed while shooting stage 1
1. **Floating “pancakes”** above the dunes: `props.ridge` on top of a sculpted
   heightfield. Removed — the horizon is the heightfield itself now.
2. **Tents hovered/mis-angled**: the panel rotation was mirrored
   (`side·atan2(halfW,h)` instead of `−side·atan2(h,halfW)`). Fixed; back wall
   replaced by a triangular end panel; steeper pitch.
3. **Wells read as drums with blue water**: ring of 11 blocks left gaps and a
   blue disc showed through. Rebuilt as a continuous masonry ring, cap stones,
   dark near-black water in shadow.
4. **Quraysh camp climbed the dune wall** (x 26–70 crossed a 12 m rise). The
   corridor is wider (ridges start at |x| 58) and the camp moved inside it.
5. **329 draw calls** from hundreds of small prop meshes. Static props merged
   into one baked mesh; calls fell to 88.

### Stage 1 verdict: scaffold only, not accepted
Screenshots (`/tmp/opencode/next-*.jpg`) show the terrain, wells and camps
working, but the tents still read as folded cards, the field is empty until
the armies land, distant palms go black against the haze, and the hero frame
needs the battle to compose. Stage 2 (camps/props art) and Stage 3 (armies)
are next; the checklist is in `tasks.md`.

## 2026-12-15 · rebuild abandoned; previous Badr restored as the working scene

Owner direction: leave the rebuild, work on the previous Badr.

- `badr-next.js` / `dev-badr-next.html` removed from `app/`; archived to
  `openspec/changes/scene-integration/rebuild-lane/`.
- **Mistake and recovery:** on abandoning the rebuild, `git checkout HEAD --
  app/js/badr.js app/js/engine.js` ran and discarded the uncommitted
  integrated Badr files (HEAD is build aw, without FIGURE puppets/mounts).
  Both files were recovered byte-exact from the OpenCode snapshot object
  store (badr.js 91,393 B; engine.js 210,742 B) and restored to `app/js/`.
- Verified on `/badr/`: `BATTLE` true, zero exceptions,
  `info = 273 calls / 3,726,429 tris` (matches the pre-reset live load);
  duel and advance frames confirmed the FIGURE puppets, standards, wells and
  crowd. Screenshots `/tmp/opencode/prev-duel.jpg`, `prev-advance.jpg`.
- The eight other fields remain locked (previous owner instruction).
- Lesson recorded: never `git checkout` uncommitted work in this repo; the
  integrated state is not committed anywhere except snapshots.

## 2026-12-13 (later) · generated routes + boot watchdog (owner-reported load failure)

Owner reported Badr "the model could not load" on the public route.
DevTools (CDP) diagnosis, three stacked defects:

1. **Stale generated routes.** `/badr/` (and siblings) still carried the
   pre-integration script set (`?v=20261130aw`, no SkeletonUtils/GLTFLoader/
   figure-craft/mounts/veg), so the current `badr.js` threw
   `Cannot read properties of undefined (reading 'scrubField')` before
   `BATTLE` was set. Fixed by `node scripts/build-routes.mjs` — all nine
   routes regenerated from the current app pages.
2. **Boot watchdog too tight.** `shell.js` declared failure at 6 s with no
   recovery if the scene landed late. Raised to 20 s; `run()` now also
   removes a stale `.boot-fail` deck/banner when `BATTLE` arrives.
3. **Route-relative GLB fetches 404'd.** `mounts-preload.js` and
   `veg-trees.js` fetched `assets/models/…` relative to the page, which on
   `/badr/` resolves to `/badr/assets/…` (404 → silent procedural fallback).
   Both now resolve the base from their own script URL (`…/app/assets/models/`).
   Also fixed en route: all nine pages referenced a nonexistent
   `assets/audio.js` (404, sound dead); now `js/audio.js`.

Verification (CDP against the live :8000 server): all nine routes
(`badr hijrah uhud khandaq khaybar mutah makkah hunayn masjid`) reach
`BATTLE` with **zero console exceptions and zero failed resource requests**;
route screenshot shows the real GLB camels/palms. `/app/*` pages unaffected
(script-relative base resolves identically there).


## 2026-12-15 (later) · exact FIGURE crowd, horse stance, camels, 3v3 fixes

Owner reports fixed on the previous Badr scene (`app/js/badr.js`, `engine.js`,
`mounts.js`):

1. **Crowd is now the exact battle-figure-craft FIGURE.** `ENGINE.crowd` no
   longer draws the split-limb `FIGURE_CROWD.parts` replica. It bakes frames
   with `FIGURE.make` + `FIGURE.pose` + `FIGURE.bakeRig` (idle, 6 walk, 6
   sword, 6 spear frames per kit) — the same code and model as the 3v3
   champions and the ʿarīsh guard — and instances one `InstancedMesh` per
   frame. 272 calls / 4.0M tris (was 6.0M with the replica).
2. **ʿArīsh guard and 70 captives** were still old primitive maquettes /
   cylinders; both now FIGURE (guard posed idle, captives baked FIGURE
   instanced).
3. **Ansar trio sinking**: their FIGURE puppets were never posed or seated.
   Now posed idle/walk and seated on `heightAt` every frame (min vertex 0.00).
4. **Enemies crossing to the Muslim side in 3v3**: the FIGURE walk pose
   writes `root.position.z = distance`; the unit group already moves along the
   plan, so the puppet doubled the travel and overshot to the enemy side
   (t 0.36–0.46), snapping back at 0.48. Root travel zeroed after the walk
   pose (champions + vignette youths). Positions now progress monotonically
   to the meeting points.
5. **Enemy horses**: the six Quraysh horses were parked inside the rank block
   (crowd spans x −25..26, z −15..−4). Moved to the open flanks at x ±32–35,
   z −8..−20; visible.
6. **Horse right front foot / at rest**: the imported idle clip cocks the
   right fore leg. Standing horses now use the square four-hoof walk frame
   (phase .85) plus a small sole plant; hooves land on the ground.
7. **Camels sinking**: `props.camel` / `props.horse` placed the imported
   mount at y=0 while terrain at the camp rises to 0.78 m. Both now seat at
   `heightAt(x, z)`.

## 2026-12-15 (later still) · crowd grounding, weapons, old craft removed, Hamza sprint

Owner-reported defects fixed on the exact-FIGURE crowd:

1. **Soldiers sinking**: `updateFigureCrowd` placed every instance at y=0 while
   the ʿarīsh knoll rises to 0.56 m under the Muslim rear ranks. `ENGINE.crowd.build`
   now takes `heightAt`; instances sit on `heightAt(px, pz)`. Probe: 1,313
   instances, max |y − heightAt| = 0.0000.
2. **Height difference between soldiers**: `rec.hs` variation cut from
   0.94–1.06 (12%) to 0.99–1.01 (2%).
3. **No weapons at static**: `FIGURE.pose` idle/walk hide equipment. Added
   `walkSpear` / `walkSword` actions (walk legs + combat rest carry) and baked
   `standSpear` / `standSword` (combat rest frame) + `walkSpear` / `walkSword`
   frames per kit. Crowd now stands with spear or sword+shield, walks with the
   weapon carried, fights with the full swing/thrust cycle. Guard, Anṣār trio
   and champions use the same stand/walk actions; captives stay unarmed.
   `walkSword` uses sword time 1.2 (tip y=0.30, min frame y=0).
4. **Shields on the ground / old spear craft at flags**: removed the old
   primitive banner spears (3–7 per band) and shields (1–2 per band) from
   `ENGINE.cast.banner`, the 3 camp spears from `props.campClutter`, the stage
   dropped shield + two shafts, and the six spoil shields + eight spoil shafts.
   The FIGURE crowd carries the crafted weapons; banners are pole + cloth.
5. **Ḥamzah's run to ʿUtbah (3v3)**: the sprint block moved the group and the
   old leg rig but never posed the FIGURE puppet, so he glided in idle/sword.
   Sprint now calls `FIGURE.pose(..., action: 'walkSword', distance: arcLocal)`
   with root travel zeroed; verified action `walkSword`, distance rising
   0.02 → 5.62, then `sword` at t 0.90. Champion walk-out and wounded walk-off
   use `walkSword` / `walkSpear`; champions stand with weapons between beats.
6. **Crowd march frames**: fight frames no longer pre-empt walking when
   `fight < 0.5`; advance/rout use `walkSword` / `walkSpear`, clash/turn use
   the combat frames, ground/duel/quiet use the stand frames.

Verification (CDP, `/badr/`): `BATTLE` true, zero exceptions,
`BATTLE.info()` 260 calls / 4,209,725 tris; crowd acts at ground
`standSword 363 / standSpear 950`, advance `walkSword 363 / walkSpear 950`,
clash `sword 363 / spear 950`; 15 FIGURE roots (4 sword+shield, 11 spear) all
armed (equipment joints visible).
Screenshots: `/tmp/opencode/fix-desk-*.jpg`, `/tmp/opencode/fix-phone-*.jpg`.
Cache-bust `?v=20261215c`; routes rebuilt. `lint.mjs` 0 FAIL; `inspect.mjs`
0 FAIL after bumping `.atlas-lock` to 11px.

## 2026-12-15 (owner follow-up) · flat crowd, one scale, distance-driven walk

Owner: "still uneven heigh soldiers. soldiers not walking not correct."

1. **Uneven heights — terrain**: the Muslim rear rank stood on the ʿarīsh
   knoll / framing-mound skirts (ground rose to 0.51 m under the crowd).
   Narrowed the knoll in z (2.6 → 1.6) and the framing mounds (16/12 → 13/8).
   Crowd ground now spans −0.02..0.03 m (was −0.02..0.51).
2. **Uneven heights — scale**: `rec.hs` is now exactly 1.0 (no 2% variation).
   The FIGURE puppet root scale was also quadratic with the parent group scale
   (`opts.scale / 1.12` on a group already scaled by `opts.scale`): guard was
   0.893 (1.40 m), crowd 1.0 (1.57 m), champions 1.286 (2.02 m). Root scale
   is now 1.0, so guard = crowd = 1.57 m, Anṣār 1.1 = 1.73 m, champions 1.2
   = 1.88 m (the old scene's intended ratios).
3. **Crowd walking**: the walk phase was a fixed 0.55 Hz (advance) / 1.35 Hz
   (rout) while the bands moved ~0.76 m/s / ~6.8 m/s, so feet slid. The walk
   phase is now driven by each band's actual distance travelled along its
   plan segment, divided by the FIGURE stride 0.64 m, capped at 4 Hz for the
   rout. Advance frame index matches the expected distance phase at every
   sampled t (0, 3, 2, 0, 5); rout matches too (3, 4, 3, 2).
4. **Quraysh rout facing**: the rout moves north-west while the crowd faced +z
   (moonwalking backward). Crowd yaw now follows the unit's plan direction
   during march/rout; Quraysh rout yaw ≈ −2.66 rad (verified −2.4..−2.8 with
   per-man jitter); Abū Jahl's non-fleeing squad stays facing the field.
5. **Anṣār trio withdrawal**: they now turn to face +z while walking back to
   the line (yaw 0 at t 0.35/0.42, π while stepping out).
6. **Champion/vignette walk distance**: corrected to native FIGURE units
   (`u._gaitS`, `runDist / scale`, `(dist + mi·0.12) / 1.1`) so the 1.2× /
   1.1× / 1.01× figures' feet match their travel.

Verification: `BATTLE` true, zero exceptions; crowd 1,313 instances, scale
1.000, max |y − heightAt| = 0.0000; ground max 0.03 m; guard/champions
equipment visible; `BATTLE.info()` 260 calls / 4,209,743 tris. Cache-bust
`?v=20261215d`; routes rebuilt.

## 2026-12-15 (owner follow-up 2) · advance timing, contact fighting, formation, vignette

1. **Advance start attacked before marching**: phase 2 had `fight = 0.35`, so
   the stand frames fell through to fight frames before the move window
   (t < 0.12) and after it. Phase 2 `fight` is now 0; the crowd stands until
   the march starts, walks during it, and stands on arrival.
2. **Sword/spear fought without contact**: the clash crowd started fight
   frames at t 0 while the front ranks were 5–6 m apart, and every man in
   the mass swung. Now:
   - Quraysh crowd grid moved to z0 −21.6 (centred on the bands) and bands
     are straight at zBase −15.4; row spacing is preserved in every plan
     (Muslim 3.3 m, Quraysh 4.2 m) so formations no longer compress.
   - Clash closes in 3.4 s (moveEnd 0.40); fight ramps in at t 0.40–0.46.
   - Clash front ranks sit 0.94 m apart (turn 1.3 m), within sword/spear
     reach. Only the front rank (front row, front half of each squad) with
     an enemy in front (x overlap ±0.8 m) and in reach fights; rear ranks
     and flankers with no opponent stand with weapons. Clash 0.5: 64 men
     fighting (20 sword / 44 spear), 1,249 standing.
3. **Weapon mix checked**: 363 sword (28%) / 950 spear (72%), fixed per man
   across stand, walk and fight frames.
4. **Quraysh middle battalion split/sweep**: Abū Jahl's command standard was
   `qBands[10]` (x 2.6) and its plan swept to x −6.8, dragging 18 squads
   into the left cluster. It is now its own banner (`band(1, 2.6, −15.4)`),
   not a crowd block; `qBands[10]` stays as a crowd anchor with its banner
   hidden. Middle crowd x range stays −9.9..8.2 through the advance; all
   six middle bands carry squads (7/8/5/4/9/9).
5. **Vignette jumping after swings**: `seatFigure`/`minFigureBodyY` included
   the FIGURE sword/spear/shield equipment, so the sword tip dipping below
   the feet lifted the whole figure each swing. Equipment joints are now
   excluded from the body min-y; Muʿādh/Muʿawwidh y is constant (0.256 /
   0.254) through the swing cycle.
6. **Muʿādh's arm still attached**: the FIGURE puppet's right arm stayed on
   the body after the cut. After cut > 0.45 the puppet is mirrored
   (`scale.x = −1`), the shield arm (`Shoulder.L`) is hidden and the sword
   arm (`Shoulder.R`) stays visible, so the sword is in the left hand and
   the right side has no arm.
7. **Enemy rout swept unnaturally**: rout move window extended to
   0.12–0.96 (10 s), endpoint pulled in and kept in three separate lanes
   (`x − 8 − row·2`, `z −24 − row·2.6 − col·0.8`), `fight = 0` during the
   rout. Average speed ~2.6 m/s (was ~6.8 m/s, peak ~17 m/s); walk cadence
   capped at 4 Hz matches the stride, so the enemy runs instead of sweeping.
   Rout endpoint is on flat ground. Per-side `marchK0`/`marchK1` keeps the
   Muslims standing while only the Quraysh walk in the rout.

Verification: `BATTLE` true, zero exceptions; `node --check` clean; lint
0 FAIL. Cache-bust `?v=20261215f`; routes rebuilt.

## 2026-12-15 (owner follow-up 3) · melee, archers, Bilal/Umayyah, aftermath

1. **Only the front file fought**: replaced the front-rank-only rule with a
   melee dispersion. Per-man deterministic scatter (`mx` ±1.8 m, `mz` by row
   depth 0–8.4 m) ramps in over clash t 0.40–0.85 and stays through turn/rout;
   wings with no enemy in front wheel inward toward the shorter line. Sword
   and spear men fight once inside the 4 m melee zone; rear men walk forward
   while dispersing; archers shoot from the rear. Clash 0.9: 931 sword/spear
   fighting, 173 standing, 209 archers shooting (was 64 fighting).
2. **No bows/arrows**: added `walkBow` to FIGURE.pose and baked `standBow`,
   `walkBow` (6) and `bow` (8) frames per kit. Crowd mix is now ~15% bow
   (209), ~22% sword (294), ~62% spear (810), fixed per man. Archers hold a
   drawn bow with arrow nocked at rest/on the march and shoot the bow cycle
   in the fight.
3. **Bilal (RA) / ʿUmayyah not visible**: their standards are scaled 1.35×,
   Bilal's cloth brightened to cream, ʿUmayyah's to red-brown, and label
   heights separated (Bilal 5.0, ʿUmayyah 3.8). Both labels now show at
   rout t 0.3 and 0.6 (previously ʿUmayyah was hidden by overlap).
4. **Graves**: rebuilt as elongated raised earth mounds (0.84 × 2.1 m,
   rounded top) with a headstone at the qibla/south end and a low footstone
   at the north end, seated on `heightAt` per part.
5. **Captives looked like the Muslim army**: captives now use the Quraysh
   `mailed` FIGURE kit with a dusty tint and uniform 1.0 scale, unarmed.
6. **24 leaders / 70 dead were old primitive bundles**: both are now FIGURE
   lying bodies (`bakeDeadFigure('mailed')`, instanced). The 24 leaders are
   piled inside al-Qalib in four layers of six; the well was enlarged to
   R 1.55 m (windlass scaled) so they sit in the shaft, not around it.
7. **Shields**: sword men carry the FIGURE sword+shield in stand, walk and
   fight frames; spear men carry two-handed spears without shields; bow men
   carry bows. No old crowd/banner shields remain.

Verification: `BATTLE` true, zero exceptions; crowd 1,313 (294 sword / 810
spear / 209 bow); 24 leaders inside R 1.55 well (x 35.3–36.7, z 7.3–8.7,
y 0.88–1.48); 70 dead and 70 captives instanced FIGURE (captives dusty
mailed); graves max headstone y 0.78. Cache-bust `?v=20261215h`; routes
rebuilt.

## 2026-12-16 · fewer archers, Bilal/Umayyah figures, vignette on open sand

1. **Too many archers**: bow share cut from 15% to 5% — crowd now 58 bow /
   341 sword / 914 spear (1,313 total).
2. **Bilal (RA) and ʿUmayyah had no figures**: added faceless FIGURE figures
   (Bilal light kit, ʿUmayyah mailed kit, both scale 1.0) running the same
   BILAL_PATH / U_PATH beside their standards; Umayyah falls at the end.
   Labels now follow the figures; label heights separated (Bilal 6.2,
   ʿUmayyah 3.2 → 1.2 fallen) so both show through the rout.
3. **Vignette on a ring-shaped plinth**: removed the raised circular plinth,
   skirt and rim; STAGE.y = 0 so the five figures stand on the open sand.
   The keep-out around the fight grows to 8 m during the turn (ramped over
   t 0–0.25), clearing the enemy crowd from the immediate fight area so the
   two youths and Abu Jahl are not ringed by soldiers.

Verification: `BATTLE` true, zero exceptions; crowd 58 bow / 341 sword /
914 spear; Bilal/Umayyah figures visible in rout at (-13.4,-11.8) /
(-15.4,-13.7); vignette figures y 0–0.04, crowd min distance 8 m.
Cache-bust `?v=20261215i`; routes rebuilt.

## 2026-12-16 (later) · sound removed from all models

- Removed the `#soundBtn` control and `audio.js` script from the live model
  pages (`app/index.html`, `app/kaaba.html`) and regenerated routes.
- Removed the sound state/UI code from `app/js/shell.js` (sound button,
  localStorage sound choice, `S.cue`, `page.audio.tick`, debug sound line).
- Removed the `cue` and `audio` blocks from every `app/js/*-page.js`
  descriptor and the sound CSS rules from `app/css/style.css`.
- `app/js/audio.js` and `app/assets/audio/` remain in the repo unused.
- Verified `/badr/` and `/kaaba/`: `BATTLE` true, zero exceptions, no
  `#soundBtn`, no `.sound-label`, no `window.SOUND`, zero `audio.js` script
  tags; play/language/walk controls intact. Cache-bust `?v=20261216a`.

## 2026-12-16 (owner follow-up 4) · spear/shield poses, archer volleys, clear fight, wells, graves, lock icons

- **Spear carry pose**: stand/walk spear used the two-handed rest whose left
  support hand sat inside the torso. Added a carry branch: spear upright in
  the right hand at the side, left arm hanging; spear combat keys moved
  forward so both hands stay in front of the body.
- **Shield carry pose**: the stand/walk sword carry held the shield out with
  the elbow up at shoulder height. Left hand now at (-0.28, 1.00, 0.20) with
  the pole below/behind the shoulder, so the elbow hangs down and the shield
  reads at the left front.
- **Archers shooting**: bow cycle speed raised to 0.55 Hz; arrow volleys now
  spawn from actual bowmen positions (`ENGINE.crowd.archers()`) in advance,
  clash and turn, flying toward the enemy. 58 bowmen (5%).
- **Soldiers circling the vignette**: replaced the radial keep-out with a
  hide radius 11 m ramped over turn t 0–0.25 (and kept in rout/quiet); men
  inside the radius are not drawn, so there is no ring of soldiers around
  the two youths and Abū Jahl.
- **Wells/objects**: crowd avoidance circles for the three Badr wells, basin,
  trough and two edge rocks; no instance inside (min distance 1.55 m).
- **Captives vs camp**: left Muslim tents moved from x −22/−18 to −29/−25,
  clearing the 70 captives grid.
- **Graves sacred**: crowd no-go rect over the 14 graves (x 0.2–15.5,
  z 20.4–23.8) plus a walker keep-out volume (`walkVolumes`) so the ground
  walk cannot cross them.
- **24 leaders inside al-Qalib**: well returned to standard size R 1.15 with
  a 1.25 m shaft and dark inner lining; the 24 FIGURE bodies are piled at
  y 0.16–0.82, below the 1.25 m rim, inside the shaft.
- **Lock icon only**: landing door cards show a mask lock icon instead of
  “· locked”; atlas rows show a lock SVG instead of “rebuilding”; lock pages
  show a large lock icon and no visible locked/rebuild wording (titles and
  meta neutral).
- **Spear carry elbow**: right-hand pole moved below the hand so the elbow
  hangs behind the grip rather than rising to shoulder height.
- Verification: `BATTLE` true, zero exceptions; crowd 341 sword / 914 spear /
  58 bow; hide radius min crowd 11.0 m; wells min dist 1.55 m; no crowd in
  graves rect; leaders y 0.16–0.82, r ≤ 0.7; walker `probeVolume` true on
  graves, false outside; 8 atlas lock SVGs, 8 landing door lock masks, lock
  page icon present; lint 0 FAIL. Cache-bust `?v=20261216c`.

## 2026-12-16 (owner follow-up 5) · flags corrected, wells clear, seating, rocks, arish

- **Flags corrected to the ledger**: BADR-013 reports three Muslim white
  standards (Mus'ab's white standard, Emigrants' standard raised by 'Ali,
  Helpers' standard in Sa'd's hand) and no Quraysh banners. Hid all 18
  Quraysh band banners and 5 of 8 Muslim band banners (groups remain as
  crowd anchors), removed champion pennants, Ansar standards, Bilal/Umayyah
  standards and spoil standards. Abū Jahl's command is marked by a spear,
  not a flag. Three visible white standards remain, labeled.
- **Yellow circle in the ʿarish**: the emissive lamp sphere (and the two
  point lights) were not in the ledger; removed.
- **Pot and balls by flags**: removed the jar and helmet spheres from the
  banner builder and the dropped-helmet half-sphere from the vignette stage.
- **Soldiers sinking on the ʿarish**: guard, arish posts, graves, captives
  and dead now seat on `ctx.groundAt` (the rendered mesh bilinear) instead of
  raw heightAt. Guard dy vs mesh ground = 0.000 at all six stations.
- **Wells scene circle**: the ring was the avoidance push around the wells
  cluster; replaced with a hide rect over the wells/basin area (x 5–14,
  z −1.2–6.6) plus hide circles for edge rocks, so the wells and basin are
  clear and no circle of soldiers forms. Added a 'the basin' label.
- **Archers**: arrows made larger (shaft 1.05, head 0.055/0.20, fletch
  0.22/0.20); arrow volleys spawn from actual bowmen; `dbgParticles` now
  reports `arrowsLive` (6–7 live at clash/turn during playback).
- **Rocks**: rebuilt as angular vertex-deformed icosahedron boulders with
  satellite stones (no stacked pancakes), seated on `ctx.groundAt`; moved
  rocks out of the captives grid and away from the graves.
- **24 leaders**: al-Qalib R 1.25, shaft 1.35 m, dark inner lining; bodies
  y 0.16–0.82, rMax 0.70, below the rim and inside the shaft.
- Verification: `BATTLE` true, zero exceptions; flags 3 visible Muslim / 0
  Quraysh; wells/graves 0 crowd instances inside; leaders inside; guard dy 0;
  arrowsLive 7 in play; lint 0 FAIL. Cache-bust `?v=20261216f`.

## 2026-12-16 (rock follow-up)

- Rocks looked like prisms with see-through gaps: the old icosahedron
  displacement was keyed on vertex index, so duplicated face corners at the
  same point moved apart and opened seams. Rocks now use IcosahedronGeometry
  detail 2 with position-keyed deterministic displacement (duplicate corners
  stay welded), anisotropic boulder proportions, a flattened buried base, and
  double-sided rock materials; satellite stones for larger rocks remain.
  Cache-bust `?v=20261216g`.

## 2026-12-16 (owner follow-up 6) · spoils, camels, rocks, no vanishing, open vignette

- **Spoils in boxes**: removed the three armour boxes and the chest; replaced
  with period-appropriate loot on the sand: rolled cloth bundles with ties,
  round shields with rims/bosses, a criss-cross stack of spears with leaf
  heads, and a few domed helmets with rim bands and nasals.
- **Camel on the Muslim camp**: the two camels at (16,17.5)/(19,19.5) sat
  inside the right tent (x 16.1–19.9, z 16.1–20.9); moved to (13.5,18.5) and
  (26.5,18.0), clear of both tents and the spoils.
- **Spiky stones**: the rock noise was high-frequency/22% amplitude; reduced
  to gentle low-frequency ±11% on a detail-2 icosahedron, still position-keyed
  and welded, with an anisotropic flattened boulder shape and satellite
  stones. Scrub cones replaced with low three-lump bushes.
- **Soldiers vanishing during the fight**: removed every hide/continue rule
  from the crowd. The vignette was moved off the battle line to open ground
  on the right bank (centre 18, 11.5; figures 16.8–19.6 × 9.0–14.8) with a new
  turn camera; wells/rocks/graves use push-out circles with tangential jitter
  instead of hiding, so all 1,313 soldiers stay present. Phase 4 probe: 1,313
  drawn, 0 in wells, 0 in graves, nearest crowd to vignette 9.3 m, min well
  distance 1.35 m.
- **What is between the three wells**: the watering basin (stone ring + water
  at 9.6, 0.4) with the trough at 7.0, 2.8; added a "the basin" label. The
  earlier "circle" was the wells/basin avoid ring; now no ring and no hiding.
- **Arrows**: pool raised to 90, archer volley rate 36/s, arrow props enlarged
  again (1.25 m shaft, 0.075/0.28 head, 0.26/0.22 fletch); `arrowsLive` is 18
  at clash playback.
- Cache-bust `?v=20261216h`.

## 2026-12-16 (owner follow-up 7) · basin moved & labelled, full melee spread, vignette stilled, ʿUmayyah crowd strike

- **Basin**: it is the watering basin (حوض) of BADR-019 — al-Ḥubāb's advice
  to seize the wells, make a basin and stop the others — and the site of the
  first blood (BADR-027: al-Aswad vowed to drink from/destroy it; Ḥamzah
  killed him at the basin). Moved out of the melee to (25, 6) beside the
  well field on the right bank, with the trough at (26.5, 7.5); label stays
  "the basin"; landmarks are now placed before unit labels so wells/basin
  labels show in the wells scene. No crowd within 5.5 m; no ring.
- **Square enemy / everyone clashes**: increased melee scatter to ±6 m
  lateral, `depth*1.0 + hash*5.0` forward, wing wheel 0.70, slow swirl;
  archers keep 22%/12% scatter and stay at range. Phase 4 non-archer bounds:
  Muslims x −12.5..14.7, z −2.2..9.5; Quraysh x −19.5..19.8, z −3.6..6.8;
  94/100 sampled Muslims and 253/319 sampled Quraysh have an enemy within
  2 m. No square block.
- **Vignette stilled in rout/reckoning**: Muʿādh, Ikrimah, ʿAbdur-Rahman,
  Abū Jahl and the fallen Muʿawwidh freeze to static stand/idle poses from
  phase 5; Muʿawwidh stops swinging once fallen; seated after posing.
  Phase 6 probe: all five figures `idle`/`standSword`, no `sword`.
- **ʿUmayyah's fall**: BADR-041 reports a crowd killing, not a lone duel.
  Added five faceless pursuers running with Bilāl along BILAL_PATH; Bilāl
  and the pursuers strike (sword poses) at t 0.50–0.68 as ʿUmayyah falls.
  Phase 5.58 probe: 7 figures at the encounter (Bilāl + 5 pursuers in sword,
  ʿUmayyah fallen).
- Cache-bust `?v=20261216k`.

## 2026-12-17 · rout hover/swirl removed

- The remaining positional sway `if (sway)` in `updateFigureCrowd` (and the old
  crowd path) was keyed only on `disp > 0.004`, so in the rout (`disp = 1.6`)
  every crowd instance drifted on a wall-clock sine (`0.1*1.6`, `0.14*1.6`)
  even while standing. Sway is now gated on `fight > 0.012` — melee only.
- Verified during rout playback: stationary Muslims unchanged over 500 ms
  (meanX -0.18 → -0.18, same frame counts 77 sword / 223 spear / 13 bow);
  walking Quraysh advance normally (264 walkSword / 691 walkSpear / 45
  walkBow). Cache-bust `?v=20261217a`.

## 2026-12-17 (later) · no positional sway or swirl at all

- Owner asked why sway exists at all. Removed the melee swirl and the
  positional sway entirely from `updateFigureCrowd` (the old crowd path's sway
  was already gated to fight). A soldier's position is now purely a function
  of the story clock: formation anchors + deterministic melee scatter +
  obstacle push-out. No wall-clock drift, no swirl.
- Verified: paused seek to clash 0.7 after visiting phase 0 matches the
  earlier clash-0.7 positions exactly (all 1,313 instances, checksum
  2.802229); during rout playback the standing Muslims are identical across
  300 ms. Cache-bust `?v=20261217b`.
