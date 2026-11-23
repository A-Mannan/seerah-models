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
