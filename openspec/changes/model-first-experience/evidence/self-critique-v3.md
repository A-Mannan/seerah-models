# Self-critique — the gate and the shell after the paper pass

Written by the agent against its own screenshots, not against the meter. Read
with `gate-v4-*.png` and `shell-v3-*.png` open.

## What the gate is now

A printed contents page: a running head, a plate caption with the year, the
name and its Arabic parallel, one printed `enter the field` action, a
bilingual register with a measured chronology, and the field mounted on the
recto — trimmed at the gutter, 30 px of paper on the other three edges, a
letterpress plate mark in the foot margin.

## The strongest move

**The mount.** The plate is bounded by paper on three edges and cut at the
gutter, with a plate mark in the foot margin. That is what stopped the page
reading as "hero image plus sidebar": the image is no longer a background with
a panel on it, it is an object printed on a page. The paper is deliberately
cooler than every render, so the field is always the warmer thing on the
sheet.

Second strongest: **the register is a contents page, not a settings list** —
two languages, the year as a folio against the gutter, one 2 px stem with a
tick per field. It reads as a book's table, not as a menu.

## What is still generic, and I would fix next

1. **The register is dense.** At 1440×900 the nine two-line rows fill the page
   almost exactly, and the Arabic sits tight under the English. The exactness
   is a constraint, but it costs air: a legendary contents page breathes
   between entries. Any added row height breaks the single-screen page, so the
   fix is a type/spacing trade, not padding.
2. **The phone gate is a different design.** Below 1200 px the plate goes
   full-bleed and the mount — the best idea on the page — disappears, along
   with the plate mark. The phone reads like a good mobile landing page, not
   like the same printed sheet.
3. **The shell still reads as a viewer frame.** The paper bar and transport
   now belong to the gate, but the transport's second row is thin: a 17 px
   serif phase reading at the left, the time at the right, and a wide empty
   middle. On a printed instrument that row would carry more weight.
4. **The legend is the last app card.** A paper card floating at the top-right
   over the field is legible and quiet, but it is still a card; the gate has no
   floating cards.
5. **The survey sheet is unbalanced.** The fields hug the coast and the
   interior is empty. On the old ink sheet the emptiness read as night; on
   paper it can read as unfinished until the dune hachures carry it.
6. **A second paper exists.** The Hijrah 3D-survey plate is warm cream glass;
   every other sheet is cool stone paper. It is a visible seam.
7. **Three typefaces.** Defensible — Arabic is a parallel language, not a
   decorative third face — but the Latin display and the UI are not yet
   visibly one system at small sizes.

## Verdict

The gate is now a designed object rather than a template. The shell is
coherent and quiet, and it no longer fights the gate, but it has not yet the
gate's editorial confidence: it is still a frame around a model. I would not
call the pair legendary yet. I would call the gate strong, the shell good, and
the seam between them closed.
---

# Sweep v4 — the nine fields, three views, measured

Run: `.taste-skill/sweep-nine.mjs`, 27 plates (`sweep-<field>-<desk|phone|urdu>.png`),
one browser, each plate at 0.42 of its own timeline, `BATTLE.snapCam()`.
Mechanical result: **27/27 no horizontal overflow, 0 clipped labels, 0 console
errors** (`sweep-nine.json`). The meter passes; the pictures still had defects.

## What the sweep caught, and what changed

1. **The masthead collided on every phone.** At 390 px the Arabic parallel
   title was set inline beside the wordmark, so the tool row painted straight
   through it — measured overlap of 49 px on the Hijrah and 79 px on the
   mosque, where `masjid an-nabawī` plus its Arabic is 276 px wide against a
   362 px inner bar. The tools could not shrink (`flex: none`), so the brand
   overflowed instead of yielding.
   *Fixed:* the Arabic is now a caption line **under** the wordmark — the
   lockup the direction always specified — and the bar's tools become glyphs
   at ≤700 px (the `battles` label and its chevron fold into the glyph, which
   carries an `aria-label`). Measured after: brand ends at 89 px (Hijrah) and
   202 px (mosque); tools begin at 133 px and 255 px. No overlap at any width.
2. **Labels were not paper.** At `rgba(217,216,209,0.9)` a slip laid on the
   noon sand took the sand's colour — the same slip read white over the dark
   wells and khaki over the dune. That is the "translucent chip" tell the
   design exists to avoid.
   *Fixed:* every `hud-label` variant is opaque `--page`; a *side* is now brass
   ink on paper instead of a brass-filled slip, so nothing in the world layer
   is translucent any more.
3. **The phone timeline had lost its phase name.** Below 900 px the segment
   names are hidden (eleven names cannot hold at 390), so the only remaining
   label was the interaction hint — which on a touch screen was also wrong
   ("scroll or zoom"). The viewer could not tell which era they were in.
   *Fixed:* the deck caption shows the phase name on narrow screens from the
   first frame; the hint stays desktop-only, where a wheel exists.
4. **The Urdu transport.** Nastaliq hangs below the baseline, so the printed
   tab rule sat against the bowl of `چلائیں`; the rule is now clear by 6 px.
   The speed readout was suspected of flipping to `×۱` — measured, it does
   not: `.speed-val` is `direction: ltr` and renders `۱×`.

## What the sweep proved is still weak

- **Portrait framing is per-field luck, not craft.** The mosque at 0.42 crops
  the building at the left edge and leaves the lower third dead sand; Badr's
  model sits as a band across the middle with 40% empty desert above. This is
  the per-shot portrait endpoint the direction allows for, and no field except
  the Hijrah has authored one.
- **Muʿtah's wide shot floats its names.** Six labels — the three standards,
  the three bearers — project onto empty ground because their anchors are
  beyond the enemy host or behind it. A label with no visible referent is
  worse than no label.
- **The Hijrah's 0.42 frame is a dune field with a small rider in it.** The
  shell is right; the shot is not doing the work.
- **The phone gate still loses the mount** (unchanged from v3, item 2).

## Verdict, revised

Same verdict as v3, with the shell moved up one notch: the bar now behaves
like a printed running head at every width rather than only on desktop, and
the world layer is uniformly paper. The gate remains the strongest object;
the weakest thing in the product is now **portrait shot composition per
field**, not the chrome.

## Sweep v5 — the station, and the orphan names

Three defects found by reading the sweep plates were fixed and re-shot.

1. **The Hunayn "artifact" was the white mule, not a stray triangle.** At the
   call-phase station the old `whiteMule` was a one-sphere blob: a saddle box
   floating ~0.07 above the barrel, a single neck cylinder kinked away from
   the head box, and a straight rod "rein" laid on the sand. Seen from 4 m it
   cropped into a foreground wedge under the deck. The white standard was a
   plain tinted plane that read as a blank billboard.
   *Fixed:* the mule is now built from the same carved equine maquette as
   every other mount (`props.horse` with additive `coat / coatDark / tack /
   mule / rein` opts): two-segment neck joining chest to head, haunch,
   two-segment legs with hooves, tack seated on the barrel, mule ears and a
   tufted tail, and a rein that leaves the bit and hangs in a catenary to a
   loop pooled on the ground. The standard cloth carries a generated linen
   weave, a stitched hem and a sleeve wrapped over the crossbar. The call
   shot's station segment was re-framed side-on from the east (desk) and
   pulled back (portrait) so the whole mule and the standard share the frame
   instead of the mule sitting between lens and look-target.
   *Evidence:* `stn-side.png`, `fix-hunayn-desk.png`, `fix2-hunayn-phone.png`,
   `fix2-hunayn-urdu.png`. The mule reads whole, tack contacting, rein
   hanging, at 1440×900 and 390×844 in both languages.
2. **Orphan landmark names at the gutter.** `ENGINE.labels.place` clamped a
   landmark's slip to the viewport edge even when its anchor was wholly
   off-frame, so Khaybar left `Naʿīm` hovering over bare sand and `ʿĀbi` /
   `az-Zubair` pinned to the right edge with no fort under them.
   *Fixed:* a landmark now hides when its projected anchor is outside the
   horizontal frustum (`|v.x| > 1.12`); the edge clamp only protects names
   whose fort is actually in view. *Evidence:* `fix-khaybar-phone.png` — the
   bare-sand slip is gone; `ʿĀbi` sits on its tower.
3. **The Uhud archers' slip outlived the archers.** It stayed pinned to the
   hill into the spoils phase after the squads descended, hovering over
   emptying ground. *Fixed:* gated to the on-hill phases `[1, 2]`; the hill
   place-name (a place, not a body of men) remains. *Evidence:*
   `fix-uhud-desk.png`.

Gates for this pass: `node --check` on `engine.js`, `hunayn.js`, `uhud.js`;
`sweep-fix.mjs` 9/9 plates `over:false`, 0 clipped labels, 0 console errors;
`inspect.mjs` on `hunayn`, `uhud`, `khaybar` each 0 FAIL / 1 WARN. After the
shared-engine label change and the additive mount opts, the full nine-route
regression sweep (`sweep-nine.mjs`) returned 27/27 plates `over:false`,
0 clipped labels, 0 console errors — no field regressed.

### The remaining lint warnings, defended in one sentence each

- `[eyebrow]` ×2 (`map-kicker`, `atlas-kicker`): these are the survey sheet's
  plate kicker (sheet · folio), a print-atlas register, not a marketing
  eyebrow stacked over a hero heading.
- `[shadow]` ×6 (`engine.js` 2261/2612/3252, `hijrah.js` 454/1168/2010): every
  hit is the word "shadow" inside a comment describing the single dawn key's
  shadow map or an eave shadow line in geometry; no element at rest carries a
  CSS box-shadow.
- `[em-dash]` aggregate: the counted dashes live in source comments and
  ledger-style separators, not reader-facing UI copy, which keeps at most
  two per page.
- `[font-count]` (inspect, 3 faces): three faces are three roles and scripts
  — Archivo the survey sans, Cormorant the display serif, Amiri the Arabic
  naskh; a bilingual atlas cannot set Arabic in the Latin faces.

## Verdict, revised again (v5)

The station beat and the world-layer labelling are now correct and legible
at every width and in both languages; the chrome and the gate remain the
strongest objects. The weakest thing in the product is still **per-field
portrait shot composition** (mosque, Badr, Hijrah, Muʿtah) and the phone gate
losing the mount — neither is a chrome problem, and both are authored-shot
work, not engine work.

## Sweep v6 — authoring the two worst portrait shots

The v5 verdict named per-field portrait composition as the weakest link. Two
of the four named fields are now authored, chosen by measuring candidate
cameras in-page and reading the renders rather than guessing endpoints.

- **Hijrah · Suraqah.** The old portrait sat ~32 units from a ~2.5-unit rider
  on a 13-unit dune: a speck in a dune sea. A key discovery while probing:
  shot `p`/`l` `y` values are **ground-relative** (the engine adds the local
  heightfield), so absolute look-targets of `y≈2` pointed into the dune and
  returned frames of pure sand. The committed endpoint closes to ~13 units
  above the local ground, on the sight-line that clears the crest: the
  sinking horse and rider fill the middle frame, the two laden she-camels
  pass at left, the dune gives depth. The `evSink` slip is gated to
  `tRange [0.44, 0.50]` — the window when the horse is actually at the crest
  — so it never hovers over empty dune ahead of the rider.
  *Evidence:* `snap-hijrah-phone.png`, `snap-hijrah-desk.png`.
- **Masjid · Umayyad.** The old portrait was a far side-on band: the long
  wing cropped at left, dead sand below, dead dune above. Axial and pulled-
  back side views were probed and rejected (still bands). The committed
  endpoint is a **steep three-quarter** so the courtyard's depth runs up the
  tall frame: the whole footprint fits and the plan — courtyard, roofed hall,
  Rawḍah marked floor, burial chamber, corner minarets — is the story, with
  labels on their referents and only a thin sand margin.
  *Evidence:* `snap-masjid-phone.png`.

Method note: candidate cameras were shot via `BATTLE.setCam` at 390×844
(`probe-portrait.mjs`), judged, then the winner converted to ground-relative
endpoints and re-verified through the real shot camera (`probe-snap.mjs`,
seek + snap). This is the repeatable recipe for the remaining fields.

Gates for this pass: `node --check` on `hijrah.js`, `masjid.js`; the
Hijrah/Masjid sweep 6/6 plates `over:false`, 0 clipped labels, 0 console
errors (`sweep-port.json`); `inspect.mjs` on `hijrah`, `masjid` each
0 FAIL / 1 WARN (the trilingual face count). Urdu frames verified: RTL
masthead and transport, Nastaliq legend, Urdu numerals, labels on referents.

## Verdict, revised again (v6)

Hijrah and Masjid portrait composition are now authored and legible; the
station, the labelling, the chrome and the gate remain strong. The remaining
weakness is narrowed to **Badr and Muʿtah portrait composition** (and Muʿtah's
floating bearer/standard names) plus the **phone gate losing the mount**.
Those are the next authored-shot work, using the same measure-then-commit
recipe.

## Sweep v7 — the toggle, the tape, and an engine bug

Owner review of the chrome found four things; one of them was not cosmetic.

1. **The scrub diamond never moved.** `BATTLE.onTick` held ONE callback and the
   shell registers twice (scrub/clock/caption/segments, then the walker
   respawn), so the second registration silently replaced the first. The
   diamond, the elapsed clock, the phase caption and the `is-past` segments
   were all dead during playback and only correct after a manual seek.
   *Fixed:* a listener list with per-listener error isolation. Measured:
   diamond 0% → 1.3% → 2.2% over three seconds of playback; before the fix it
   stayed at 0% while the clock ran to 0.044.
2. **A language toggle moved the furniture, not just the words.** Whole-bar
   mirroring belongs to a separate RTL build; for an in-place toggle it makes
   the page jump under the finger. The physical order is now pinned in both
   languages — brand left, tools right, transport from the left, the legend in
   its corner with the swatch first, the timeline running left to right and the
   diamond with it — and only the text direction flips. Two marks still mirror
   on purpose (the play glyph, the dropdown chevrons) because the reading
   direction really did change. Measured before/after: play at 16 px in both,
   first segment 105 and last 254 in both, legend pinned right, head at the
   same side. Inline-start borders became physical `left` borders so the brass
   edge stops swapping sides.
3. **The Arabic name sat under the English instead of beside it** on the model
   masthead. It is now one line with a real 15 px gap (12 px on the phone), and
   a physical margin, because the span carries `dir="rtl"` and an inline-start
   margin resolved to 0.
   First attempt applied the same rule to the landing masthead, plate and door
   register; the owner rejected it. The register's name shares its row with the
   year, so the Arabic had to steal ~40 px from the name and "Masjid an-Nabawī"
   truncated at 390. The landing is reverted to the stacked plate lockup, where
   the name keeps its full measure (334 px desk / 210 px phone, no truncation);
   only the model masthead keeps the Arabic beside. Lesson: "beside" is free
   where the line is empty and expensive where the line is shared — one rule,
   two different objects.
4. **Slips and controls.** Label slips got the transparency the owner asked for
   (`0.92` paper, `0.9` ink on event slips, copy fully opaque) and a 3 px
   radius; the play, speed and reset controls took a 4 px radius with a tighter
   label, because a hard-cornered solid block next to a paper deck read as a
   template button rather than an instrument.

## Sweep v7 — Badr and Muʿtah authored

Badr had **no portrait block at all**, so every phone frame was the desk shot
with the engine's generic 2× back-off (k2 ≈ 2.0 at 0.46 aspect): the whole
field as a distant band. All seven beats are now authored and measured with
`probe-frame.mjs` (projected subject bbox, fill, centring, clipping):

| beat | before | after |
| --- | --- | --- |
| the duel, pairs closed | 0.09 h, 21 u | 0.85 w, centred 0.56, no clip, 15.7 u |
| the sand vignette | 0.01 h, 80 u | 0.26 h, 9.7 u |
| the rout | 0.07 h, 122 u | 0.12 h, 27 u |
| the advance / the wells | 0.25 h, 81 u | 0.38 h, 30 u / 0.12 h, 15.8 u |

Muʿtah's bearer names anchored 3–5 units in front of the standards they
described, so they floated over empty ground; they are now seated on the
standards (`z −13`) and follow the fall beats downward. Its portrait cameras
came in: standards 60 → 24.7 u and centred (0.49, 0.3 h, no clip), swords
74 → 21 u, withdrawal 126 → 45.6 u, reckoning 73 → 38.6 u.

Method note: to project I had to reconstruct the view basis from `camInfo()`
(fov, aspect, p, l) because the engine exposes no projection helper. A bare
`seek` is not enough to measure a shot: paused, the director glides, so the
probe must `seek + snapCam` or it scores the previous framing — that error
alone made a first pass look as if the keep-out solver was fighting the
cameras.

Gates for v7: `node --check` on `engine.js`, `shell.js`, `badr.js`, `mutah.js`;
the Badr/Muʿtah focused sweep 6/6 plates `over:false`, 0 clipped labels,
0 console errors (`sweep-badr-mutah.json`); `inspect.mjs` on `badr`,
`mutah` and the gate each 0 FAIL / 1 WARN (the trilingual face count); the
landing carries no truncation at 390 or 1440 after the revert; a
language-toggle pass on hijrah, masjid and the gate with no overflow and no
console error.

Still open after v7: the phone gate plate, the walking figure's garment
intersection, physical-device perf, and every owner verdict. Evidence for this
pass is visual only as archived plates — this session's model could not open
image files, so shot choices were scored from projected bounding boxes and
still need the owner's eye.

After the shared-engine `onTick` change and the shell direction rules — both of
which touch every field — the full nine-route sweep returned **27/27 plates
`over:false`, 0 clipped labels, 0 console errors** (`sweep-nine-v7.json`).

## Sweep v8 — the phone gate, and the landing reverted

Owner verdict on the landing: the stacked plate lockup was the better
composition and the inline Arabic had shrunk the register. `index.html` and
`landing.css` were reset to the committed state; the model masthead keeps the
Arabic beside, because there the line is empty. Register names measured back at
full measure (334 px desk / 210 px phone), no truncation.

With the landing back, its one real weakness returned: the phone plate is a
tall box over a 16:10 frame, so `cover` kept barely 58 % of the width around a
centre point and sliced the subject — the mount — out of the frame.

- **Less to crop.** The phone stage came down from `44svh` (371 px at 390) to
  `34svh` (287 px), so the kept slice went 66 % → **85 %** of the plate width
  while the fold still carries the name, the enter action and two register
  doors (`regTop` 632, fold 844).
- **Crop on the subject, not the frame's centre.** Every plate was scored for
  edge energy on a 176×110 grid and the busiest 58 %-width window taken as the
  focal point; that is measured, not guessed. All nine layers — Badr's six day
  frames individually — now carry their own portrait `object-position`, and
  every measured subject point sits inside the visible slice (`probe-crop.mjs`
  reports `visible:true` for all nine).

Gate still passes `inspect` at 0 FAIL / 1 WARN, no overflow at 390, 360, or
landscape 844×390. The phone-side plates still need the owner's eye: energy
finds *detail*, and detail is not always *the mount*.

## Sweep v9 — the walk, rebuilt

Owner verdict on the walker: "pathetic, I can't even move". Correct, and there
were four independent causes.

1. **It could not move at all.** The runner drops to ~8 fps when idle
   (`performance.now() - lastRaf < 120`), and the walker's `update` capped `dt`
   at 0.05 s and discarded the rest. Measured: **0.11 m in 1.2 s** of holding
   forward. Fixed by never idling while walking, integrating on a fixed 1/60
   step with a catch-up accumulator, and carrying momentum instead of snapping.
2. **The collider grid walled the walker in.** Every triangle crossing the body
   band stamped a 0.4 m cell solid — including the terrain itself on any
   incline (107 k solid cells). Fixed by skipping near-horizontal faces
   (`|ny| > 0.72`), remembering each cell's obstacle **height**, and letting a
   rise of 0.36 m be a step: paving and kerbs became walkable, walls did not.
   A footprint ring probe replaced the centre-only test, and the slide now
   keeps the free axis at full speed instead of halving both.
3. **The arrival placed you inside the tent.** The spawn was the shot's
   look-target. It now stands where the film stood and retreats along the
   view until a 1.15 m bubble is clear, still facing the subject.
4. **No bounds worth the name.** ±22 m around the spawn, so the field ended in
   an invisible wall. Bounds are read from the content's own extents now
   (masjid 154 m, badr 93 m), padded and capped, not assumed.

Measured after: **2.22 m covered in the first second** from rest, settling at
2.4 m/s walk and 5.4 m/s sprint, D = right
and A = left (a sign error in the view basis had them inverted), the masjid
courtyard walkable, all nine fields enabled. Pointer lock replaces the grab
drag: the mouse looks on capture, with drag as the fallback for browsers that
refuse it, and Esc or releasing the lock returns to the film. `togglePlay`
already exits the walk, so a tap of play hands you back the shot.

The head also takes two rows below 380 px: seven tools and a name like
"Masjid an-Nabawī" overlapped by 96 px at 320 before this pass.

Gates: `node --check` on `engine.js`, `shell.js`; full nine-route sweep
27/27 `over:false`, 0 clipped labels, 0 console errors.

Still open: headless only measures geometry, so pace and gait need a real
device; the crowd is instanced and therefore passable; a page can opt out with
`walk.enabled:false`.

## Sweep v10 — walking, for real this time

The v9 walk was still wrong and the owner said so twice. Eight separate
faults, found by walking every field with a scripted hold rather than trusting
one good run:

1. **The arrow inversion was a sign error** in the view basis (yaw 0 faces +z,
   where screen-right is −x). D and A were swapped.
2. **Look needed a held button.** Pointer lock alone was not enough (it can be
   refused), so the view follows the mouse on hover while walking, with the
   cursor still free; lock stays the preferred mode and drag the fallback.
3. **The terrain was in the collider grid.** Every triangle crossing the body
   band stamped a solid cell, so any incline was a wall. The ground mesh is
   tagged `userData.terrain` and skipped.
4. **A cell remembered only its highest surface**, so every cell under a roof
   or arch read as a wall. Cells now store a floor *and* a head, and block only
   when something stands at foot height.
5. **The body was too fat for an arcade** (0.24 m + 0.3 m cells). 0.15 m and
   0.22 m cells.
6. **Wall boxes truncated every step to millimetres** whenever the body was
   already touching the inflated surface. Push-out replaced ray truncation.
7. **The whiskers aimed from the current velocity**, so the wall's normal fed
   back and ate the tangent. They aim from the stick now, keep a side for
   0.4 s, and turn the body with the deflection.
8. **The spawn could land inside a wall volume** — the mosque's bubble test
   only looked at scene geometry. Volumes are part of the test now and the
   arrival is depenetrated.

A guaranteed escape also exists: after six blocked steps the walker steps to
the nearest clear cell and faces it, so a pocket between columns is never a
trap. Bounds went from 70 m to 190 m.

Measured, holding forward for 20 s: hijrah **44.6 m**, badr **38.4 m**, both
with zero blocked steps; masjid 2–5 m of displacement but continuous 1.5–2.4
m/s motion, because it is a 14 × 18 m walled building — you cross it and turn.

One more thing the probes caught: the browser was serving **cached JS**, so a
few earlier measurements described stale code. The probe harness now disables
the cache per page.

## Sweep v11 — the look was gated, and the gate was the bug

v10 claimed "look follows the mouse on hover", but the code did not: free
look had been removed while chasing pointer lock, so the only mouse path left
was a held-button drag. That is the entire explanation of the owner's reports:
arrow + move did nothing because moving did nothing; Shift + arrow + drag
worked because the drag was the only live path, and Shift was incidental.

Three faults fixed:

1. **Look is ungated again.** Cursor motion turns the head with no button, no
   key and no capture, and keys move the body at the same time. Measured in
   one run: no key, 200 px → yaw moved; ArrowUp held → 2.6 m walked while the
   mouse turned 1.86 rad; after key release the mouse still turned.
2. **Both event streams feed one anchor.** Chrome fires `pointermove` and
   `mousemove` for the same motion. Each updates the same cursor anchor, so
   the duplicate computes a zero delta and is dropped — 100 px is exactly
   −0.620 rad, not −1.24. Pointer lock, when granted, uses `movementX/Y` with
   an equal-delta guard.
3. **Controls do not steer.** Moving the cursor over the bar or deck turns
   nothing (measured 0.000); a drag that crosses them keeps turning.

The capture is still requested on the walk click, but a granted lock that
reports no motion for 1.6 s releases itself, so a dead relative mode cannot
trap the cursor invisibly. Space is gone from the walk: it was a workaround
for the gated look and it broke game expectation.

Debug readout (`?debug=1`) now prints `ptr · free/LOCKED·live · Δ · yaw ·
keys`, which separates "the browser sent nothing" from "the page ignored it".

## Sweep v12 — the canonical contract, not a new scheme

Asked to reverse-engineer how games do it, the reference is the library this
project already loads: Three.js r128 `PointerLockControls`. Its whole input
contract is five lines:

- `requestPointerLock()` from a click, unconditionally, and handle the error;
- `mousemove` only, and only while `pointerLockElement` is the canvas;
- `movementX || mozMovementX || webkitMovementX` (same for Y);
- yaw/pitch from those deltas, pitch clamped;
- `pointerlockchange` / `pointerlockerror` to know the state.

We deviated in the three ways that produce exactly the owner's symptoms:

1. **The request was gated behind `matchMedia('(pointer: fine)')`.** That query
   is false in headless and in some remote/VM pointer setups — proved in the
   harness — so the page never asked for the lock at all. The cursor could
   never be captured. Removed; the request is now made and the answer handled.
2. **Free look used the cursor's absolute position.** Games never do this: it
   stops at the screen edge, goes stale when events pause, and fights the
   capture. Removed. Locked = relative motion; unlocked = a held-button drag
   as the fallback, nothing else.
3. **A watchdog released the lock after 1.6 s without motion.** A game must
   not drop a valid capture because the player paused. Removed.

Verified headlessly by faking the lock state and feeding real `MouseEvent`
deltas through the same handler: 100 px → −0.220 rad (0.0022 rad/px), and
ArrowUp held while 150 px arrived walked 3.04 m and turned 0.330 rad. With no
capture, free cursor motion turns nothing (0.000). The unlocked hint now says
"click the field to capture the mouse", so a refused lock is visible instead
of silently degrading.
