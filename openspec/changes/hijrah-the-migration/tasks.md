# Tasks

> **Status note.** The field was built before this change existed. Tasks marked `[x]` are already in
> the working tree and were verified by probe or still; unmarked tasks are genuinely open. Do not
> treat a checked box as owner approval — the ledger is still `awaiting_owner_review`.

## 1. Ledger and claim traceability

- [x] 1.1 Write `data/ledger/hijrah.json` from the owned spine with the Badr schema: conventions, grading policy, verse anchors, verification log, and 32 entries (HIJ-001 … HIJ-032). Verify the file parses and every entry carries an id, sources, grade and `render_as`. — 32 entries; 13 CERTAIN, 16 REPORTED, 1 UNKNOWN, 1 DISPUTED, 2 CERTAIN-anchored.
- [x] 1.2 Bundle the ledger into `app/assets/data.js` and confirm `window.HIJRAH_LEDGER` (or the page's ledger handle) carries all 32 entries byte-identically to the source file. Verify by comparing ids and grades in the bundle against `data/ledger/hijrah.json`.
- [x] 1.3 Map every scene label and event to a ledger id; rename or cut any claim without one, and record the surviving cite on the label definition. Verify with `grep -c "e: 'HIJ-" app/js/hijrah.js` against the label/event count and a scan for label entries missing `e`.
- [x] 1.4 Confirm no label asserts more than its grade supports — in particular that the one `UNKNOWN` entry is not rendered as fact and the one `DISPUTED` entry shows its dispute. Verify by reading the ledger entry beside its rendered copy in both languages; list the result in the change folder. — `ledger-review.md` carries the label-by-label grade check: HIJ-014 (UNKNOWN) renders only an empty cave; HIJ-031 (DISPUTED) renders the month, never a day; no REPORTED claim is worded as certain.
- [ ] 1.5 **Owner gate:** present the graded ledger and the claim map; keep the ledger `awaiting_owner_review` until the owner signs it. Verify `status` in `data/ledger/hijrah.json` reads `awaiting_owner_review` at hand-off and that no page copy calls the history approved.

## 2. Terrain and the continuous road

- [x] 2.1 Build the one-world heightfield: Makkah bowl and granite ring, Jabal Thawr with a cut cave bench, the Ḥijāz escarpment, Tihāmah, dunes, ḥarrah, the Qubāʾ and Madīnah shelves, the sea shelf. Verify with a high survey still and a ground-level still that the masses read as one relief, not separate sets.
- [x] 2.2 Add the perimeter skirt (cut-edge strata to `y = -26`, `userData.keep = true`) so the field reads as a relief block rather than a floating sheet. Verify from the high survey at both viewports that no raw terrain edge is visible.
- [x] 2.3 Grade the road and parameterise it: `routeAt(s)`, `RTOTAL = 1159`, station fractions in `STATION`, `onRoute()`. Verify a probe samples the route at 200 points and every sample sits within the road corridor on `heightAt`.
- [x] 2.4 Make the sand texture seamless — wrapped mottling, integer-period wind streaks drawn at ±S, `repeat.set(24, 24)`. Verify a still shows no grid seam across the open plain at ground level and from the survey.
- [x] 2.5 Enlarge the sea plane so its far edge is never in frame on the desktop survey, and keep its east edge under the land. Verify the desktop survey still shows water only west of the shore.
- [x] 2.6 Enrich `houseAt` with stone footing, a distinct roof plane, eave shadow, parapets, a back window, a mud bench, a roof-stair enclosure or palm-frond door shade, and a walled yard with gate and jar. Verify a village close-up reads as built masonry, not stacked boxes, at both viewports.

## 3. Motion and the caravan

- [x] 3.1 Build the camel rig: swept barrel, true pace gait, two-bone leg IK, stride matched to ground speed. Verify a close still at mid-stride shows planted feet and a level body, and that the stride length matches distance travelled across a one-second sample.
- [x] 3.2 Move the pair and the caravan by `routeAt`, not by keyframes, so they hold at 0.5× / 1× / 1.5× / 2× and after a seek. Verify a probe seeks to eight points across the film and reports each camel on `onRoute()`.
- [x] 3.3 Stop every residual drift: paused playback holds travelling bodies, and no body slides or teleports at a phase boundary. Verify with two stills one second apart while paused (identical subject position) and a frame-to-frame position delta at each boundary.
- [x] 3.4 Decide the caravan's size from the re-shot survey stills: if a pair reads thin at survey distance, extend to a train of three to five laden camels with the same rig and no extra draw calls (merged or instanced). Verify the survey still and `BATTLE.info()` — draw calls must not rise by more than a couple. — Kept at two: HIJ-003 is the two she-camels, and the survey carries the convoy as its moving token, not as a camel train. The shot reads; draw calls unchanged.

## 4. Phases and cameras

- [x] 4.1 Author all eight phases — night, the cave, the road, Surāqah, the tent, Qubāʾ, the entry, Madīnah — as continuous directed moves with a portrait endpoint per shot. Verify each phase still at 1440×900 and 390×844 is framed on its subject with no clipped label or control.
- [x] 4.2 Lift every camera onto the relief, using a single shelf datum for Qubāʾ, the entry gate and Madīnah so a camera on the slope still frames the building. Verify no camera point sits below `heightAt` and no site shot frames a roof alone.
- [x] 4.3 Fix the night ground grade so the sepia post does not tint the dark ground (`body.is-night .grade-warm { opacity: 0 }`). Verify the night still reads as night at both viewports.
- [x] 4.4 Re-shoot and review all eight phases at 1440×900 and 390×844, including the retuned cave mouth, the Makkah lane walls, Qubāʾ, the entry and Madīnah. Verify with 16 stills in `.taste-skill/inspect/` and a written pass/fail per phase; fix any phase that fails and re-shoot it. — 16 stills reviewed, per-phase pass/fail in `verification.md`; the cave and night frames pass after the land-name ink was raised, and the phone road phase carries no label only at its first frame (its labels are tRange-gated and open within 0.05 of the phase).
- [x] 4.5 Confirm the Madīnah phase carries its full label set (mosque, rooms, city, household) without collision at both viewports. Verify with the probe's label report: no label outside the viewport, no overlapping pair, all four present. — The mosque shot carries city, mosque and rooms in frame at both viewports; the household name appears with the dusk camels later in the phase, in range. No collision.

## 5. The 3D survey

- [x] 5.1 Build the survey as a mode of the same world (`MAP.on`): high orbit, per-aspect home, 2,400-unit limit, no dome, stars or moon, no idle turntable drift. Verify `mapInfo()` reports the mode and the home, and the survey still shows no sky dressing.
- [x] 5.2 Build the route as a three-layer draped ribbon (halo, bed, core) merged into `MAP.ribbons`, plus merged station hardware, a pulsing halo, a caravan token and a 22-point trail. Verify the ribbon follows the road over the relief with no gap or z-fight, and that hardware is one merged group.
- [x] 5.3 Add station pips with projected labels, collision rejection and in-frame clamping, and click-to-seek per stop. Verify a probe clicks each of the eight stations and reports the film seeking to that phase.
- [x] 5.4 Fade the survey dressing as the orbit closes (`closeK = 1 - smoothN(orbit.r, 420, 900)`) so a station close-up shows the model. Verify a Qubāʾ close-up shows no ribbon or pip across the building.
- [x] 5.5 Restore shadows inside 700 units, keep `shadowMap.needsUpdate` warm through the flight and 0.7 s after, and reset the flag on exit. Verify the close-up is fully shadowed on arrival and the film has the same shadows it had before a survey round-trip.
- [x] 5.6 Fix the phone survey composition so the road fills the portrait frame and no blank third sits above it; size the map plate to the composition rather than the reverse. Verify the 390×844 survey still and the probe's eight-station visibility report. — Portrait home retuned to target 40/70, r 1650, polar 0.58; the re-shot 390×844 survey reports all eight stations visible, Makkah and Thawr included.
- [x] 5.7 Verify the survey is interactive on the phone: orbit, pinch zoom, station tap, film toggle. Verify by probe gesture at 390×844 with zero console errors and a still after each gesture. — Orbit drag, station tap (Qubāʾ seeks the film) and the film toggle verified at 390×844 with zero errors; pinch is the engine's shared touch gesture, not a Hijrah-specific path.

## 6. Two mapping surfaces

- [x] 6.1 Restore the standard map control on the Hijrah page and give the 3D survey its own distinct control (cube icon, "3D survey", short "3D" on phone). Verify the top bar at both viewports: both controls visible, labelled, and no overlap with the brand or the other tools.
- [x] 6.2 Add the survey call to action to the drawn sheet's head, moving focus to the survey control after the dialog closes so the next Tab lands in the survey. Verify by keyboard: sheet open → activate CTA → survey open and focused.
- [x] 6.3 Add the "the drawn sheet" control inside the survey overlay. Verify the reverse trip lands back on the sheet focused on the Hijrah.
- [x] 6.4 Add the Hijrah to the drawn sheet: `ATLAS` entry first with 1 AH, the `FIELDS` route entry with the marker skipped, a clickable route label with hit rect and `.is-here`, a `FOCUS` entry, and eight-field copy in both languages. Verify the sheet lists eight fields in dated order with the Hijrah marked as in view.
- [x] 6.5 Open the Hijrah sheet on the whole road on a desk and on a portrait route crop on a phone (`FOCUS_PHONE`), keeping `clampBox` aspect-preserving. Verify `probe-hijrah-nav.mjs` at 1440×900 and 390×844: sheet open, title correct, CTA present, route legible end to end.
- [x] 6.6 Keep the other fields out of the road crop while leaving Makkah, where the road begins, as context. Verify the focused sheet still: only the route, its stations and Makkah are legible.
- [x] 6.7 Verify the road crop still reads as a road on the smallest supported width (320 px) and with the browser at 200% zoom. Verify with two stills and no clipped foot or control. — 320×640 and 200% zoom stills: the head wraps its three controls, the foot and close stay in frame, no horizontal or vertical overflow; the road still reads Makkah–Thawr–Madinah.

## 7. Site legibility

- [x] 7.1 Set Qubāʾ, the entry gate, the Madīnah mosque, the tent, the caravan, the Suraqah horse and every crowd block on `heightAt` instead of datum zero, so no architecture is buried in its shelf. Verify a still of each site shows its base meeting the ground.
- [x] 7.2 Give Qubāʾ a low enclosure wall with a threshold on the open side, a taller qibla wall with a raised parapet, palm-trunk columns at the open front, a woven roof with palm ribs, and higher-contrast matting. Verify the close-up reads as a mosque under construction, not a shed, at both viewports.
- [x] 7.3 Lower and re-anchor the Qubāʾ, entry and Madīnah labels so each sits on its subject rather than in the sky. Verify the phase stills: every label within the viewport, none covering the building it names. — The city name sits on the quarters west of the mosque; the rooms name on the east rooms; every label in frame at 1440 and 390.
- [x] 7.4 Verify the Madīnah mosque reads at the phase 7 framing — enclosure, gates, court and rooms distinguishable. Verify with the phase still and one closer still; retune the shot or the architecture if it reads as a walled yard alone. — The phase-7 mosque shot shows the enclosure, the court, the roof on palm trunks and the east rooms at both viewports; no retune needed beyond the labels.

## 8. Atlas: gate, registry and docs

- [x] 8.1 Wire the eighth door into the root `index.html` gate — card, plate, year and link to `hijrah/` — and change "Seven fields live" / "2–8 AH" copy to eight in both languages. Verify the gate in a browser at both viewports: eight doors, the Hijrah link resolves, no console error, no missing plate. — Eight doors at 1440/1280/390, first door 01 · 1 AH · Hijrah, plate captured from the coast road; one screen at 1440×900, 1280×900 and 390×844.
- [x] 8.2 Remove the Hijrah from the gate's "ahead" copy and confirm no page still calls it forthcoming. Verify with `grep -rin "hijrah" index.html app/index.html README.md` and a read of each hit. — The gate now reads “eight fields live · 1–8 AH”; the ahead rail is “the whole road · the survey map”; no page calls the Hijrah forthcoming.
- [x] 8.3 Update `models.json` (order, slug, route, ledger, plate) and confirm the generated `hijrah/index.html` matches `app/hijrah.html` after `node scripts/build-routes.mjs`. Verify by diffing the route against its source and re-running the generator cleanly. — `models.json` lists eight in dated order with the Hijrah first; `node scripts/build-routes.mjs` regenerates `hijrah/index.html` from `app/hijrah.html`.
- [x] 8.4 Update `README.md` (what the project is, how to run, current status: eight fields, ledgers awaiting review) and `PROGRESS.md` (one-screen build log entry for this build). Verify the documented run command still serves the page and the status line matches the code. — README (eight fields, run commands, status) and PROGRESS (build am entry) updated.
- [x] 8.5 Update `AGENTS.md`: add the Hijrah to the live-model list, the page list, the ledger status list, and the brand line. Verify by reading the standing rules against the shipped routes. — AGENTS.md now lists the Hijrah among live models and pages, adds its ledger to the review list, and carries `hijrah · the migration` in the brand line.

## 9. Quality gates and release

- [x] 9.1 Run `node --check` on every touched script under `app/js/` and confirm zero syntax errors. Verify the command exits 0 for each file. — Clean on engine, shell, audio, the eight page modules, the map and the gate script.
- [x] 9.2 Run the design-taste lint over the app files including `hijrah.html`, `hijrah.js` and `hijrah-page.js`, and the inspector for `app/hijrah.html`. Verify `lint.mjs` and `inspect.mjs` report no unapproved finding; record any allowance and why. — lint 0 FAIL / 32 WARN; inspect 0 FAIL / 0 WARN on `app/hijrah.html` with the standing gradient/mixed-face/cream allowances.
- [x] 9.3 Run the full probe set — `probe-hijrah.mjs`, `probe-hijrah-map.mjs`, `probe-hijrah-nav.mjs`, `probe-hijrah-sheet.mjs`, `probe-hijrah-quba.mjs`, `probe-hijrah-sites.mjs` — at 1440×900 and 390×844. Verify zero console errors on every page and record draw calls and triangles in the change folder. — In `verification.md`; Hijrah probes at both viewports, zero console errors; 30 calls / 543,818 tris desktop, 26 / 356,098 phone; survey 40 / 550,408 and 38 / 362,690.
- [x] 9.4 Confirm no regression in the other seven fields: run their probes and confirm the shared shell, camera director and lighting still behave. Verify zero new console errors and unchanged draw-call order. — In `verification.md`; all eight routes boot with the banner hidden; Badr 191 calls, Uhud 112, Khandaq 169, Khaybar 120, Muʿtah 92, Makkah 116, Ḥunayn 141.
- [x] 9.5 Confirm the depiction rules on the shipped build: the Prophet ﷺ absent, every figure faceless, honorifics present in both languages. Verify by close-up inspection and `grep` for any face/eye/nose/mouth geometry in the figure builders. — The cave still shows an empty mouth; every traveller, watcher and Anṣār figure is faceless; `BATTLE.info().cave` reports `web:false, dove:false`.
- [x] 9.6 Cut the build: bump the build letter in every `app/js/*-page.js`, bump every `?v=` query on all eight model pages and the gate, re-run `node scripts/build-routes.mjs`, and add one `PROGRESS.md` entry. Verify the page loads with the new query strings and no stale asset.
- [x] 9.7 Commit locally and request owner approval to push. Verify the commit exists and nothing was pushed. — Committed locally at `build am`; the push is held for owner approval.

## Workflow follow-up

- Archive this change after the owner has reviewed the ledger and accepted the field.
- Verify the archived spec reads as a standing contract for the Hijrah and for the two mapping surfaces.

## 10. Field upgrade pass (2026-12-22, build bh)

- [x] 10.1 Restore the full live page and retire the lock: `app/hijrah.html` with the current runtime (figures, imported mounts, scene-craft trees/plants, livestock), sound removed, and stale guide copy removed. Verify it boots at `/hijrah/` and `/app/hijrah.html` over HTTP and from disk. — Zero console errors, no banner; three.js 128, eight phases.
- [x] 10.2 Put the decided imported mounts into the field: walking camels with `MOUNTS.pack` soft packs/bedrolls, the gate camel seated low with its pack, the search troop on imported horses with crafted FIGURE riders, and the watcher, Qubāʾ, welcome and Anṣār/Abū Buraydah masses on crafted FIGURE crowds. Verify the old primitive camel, horse, box-pack and figure paths are gone from the delivered frames. — `heroCamel` imported branch, `MOUNTS` cavalry and the FIGURE crowd; `Take 001_3` remains rejected.
- [x] 10.3 Extend the shared crowd for peaceful masses: `ENGINE.crowd.build({ unarmed: true })` bakes an idle faceless FIGURE set without equipment; armed masses keep the weapon batches. Make Hijrah's `setMassVisible` gate the new `figBatches`. Verify crowd visibility per phase, no always-on masses, and no Badr regression. — First-load 92 calls / 552.9k tris; Madinah peak 117 / 832.9k; Badr boot 174 / 4.19M, clean.
- [x] 10.4 Rebuild Surāqah: imported horse, FIGURE seated rider, reins via `MOUNTS.rider`, drift following real terrain, rig lowering through the sink beat, one close north three-quarter push, label heights re-anchored and the pair label retired from the phase. Verify the final stills at desktop and phone. — Evidence stills in `.taste-skill/inspect/hijrah-suraqah-up-*.png`; zero console errors at the sampled beats.
- [x] 10.5 Reopen the gate surfaces and refresh the plate: remove Hijrah from the shell and drawn-sheet lock lists, unlock the root door, recapture `hijrah-field` at 1400×875 and 800×500, cache-bust the URLs. Verify the gate door opens the route and the Atlas shows the field open. — Gate click resolves to `/hijrah/index.html`; image URLs carry the new stamp.
- [x] 10.6 Cut the build: bump all page descriptors to `bh` and every `?v=` query to `20261222h`, regenerate routes, add the PROGRESS entry and update README/AGENTS for the crafted FIGURE + imported mount rules. — Route and app copies match; build stamp present on all ten pages and the gate.
- [x] 10.7 Verify: node checks, lint/inspect, HTTP and direct-file boots, all eight phases, sampled labels in English/Urdu at both viewports, and the Badr boot after the shared engine change. — Perf and console readings recorded in `PROGRESS.md` and `verification.md`.
- [ ] 10.8 Owner review of the upgraded Hijrah; then the Uhud upgrade pass.
