# Tasks

## 1. Ledger and feature register (blocks everything else)

- [x] 1.1 Record the ten-era spine in `data/ledger/masjid.json`, one graded entry per era: date
  range, patron, physical change, footprint where known, grade, source. — Verified when every era
  carries at least one named source and a grade, and the sequence matches `design.md` Decision 3.
- [x] 1.2 Record the three corrections this pass forced, each with the popular variant captured
  alongside: **al-Walīd's work as 88–91 AH** (not the commonly cited 88–96); **no Ottoman-era fire of
  the mosque attested**; and **the dome's three separate dates** (first dome 678 AH / 1279, the
  standing structure 1817–18, the green 1837–38). — Verified when each carries its source and its
  variant, and none is silently resolved in favour of the familiar account.
- [x] 1.3 Build the **feature-introduction register**: every architectural element with its earliest
  attestation, source, grade, and an explicit `unknown` where no date can be established. — Verified
  when no element is stored without a date-or-unknown and a grade, and the concave miḥrāb, the
  minarets, the dome, the green paint and the minbar each carry their own first-date and source.
- [x] 1.4 Resolve the contested 1 AH facts: the two dimension traditions, the unstated cubit basis,
  and the north-facing orientation. — Verified when disagreements are stored as ranges, and the
  ≈0.51 m cubit reconciliation is marked as arithmetic rather than a sourced claim.
- [x] 1.5 Add the chamber and Rawḍah entries: the three burials with their years, the chamber's
  sealing in 88–91 AH, and the Rawḍah's extent recorded as administrative and conventional because
  the hadith gives no measurement. — Verified when neither entry asserts an interior description as
  part of the record.
- [x] 1.6 Record the pass's unresolved list as explicit unknowns: the minbar's first year (7 vs 8 AH),
  the minaret count in the Mamluk and Ottoman eras, the two incompatible sets of pre-modern areas,
  and the ṣuffah's construction date. — Verified when each is stored as an unknown or a range and
  never as a single value.
- [x] 1.7 Carry the `HIJ-029` building-fabric note into the masjid ledger so the two representations
  of the 1 AH mosque reconcile in one place. — Verified when the note is present and cross-referenced.
- [ ] 1.8 **BLOCKED — held by the parallel Hijrah work**, which has `data/ledger/glossary.json`
  modified in the working tree. Add the mosque's terms to `data/ledger/glossary.json` (al-ḥujurāt,
  al-rawḍah, al-maḥrāb, al-manāra, al-maqṣūra) once that file is free. — Verified when the JSON
  parses and each term the scene references exists.
- [ ] 1.9 **Owner gate:** present the graded ledger, the register, and the corrections list. Do not
  start group 3 geometry until approved.

## 2. `built-space` engine additions (additive, default-off)

- [ ] 2.0 Confirm `app/js/engine.js` is free before editing it — it is currently modified in the
  working tree by the in-flight Hijrah work. Land after the Hijrah, or take a worktree. — Verified
  when the edit does not race a concurrent change to the same file.
- [ ] 2.1 Declarable keep-out volumes, resolved by the camera under authored shots, free orbit and
  zoom. — Verified by a probe that drives the camera at a wall and asserts it never comes to rest
  inside a declared volume.
- [ ] 2.2 Continuous constraint resolution: no teleport, no inverted view, recoverable framing. —
  Verified by a probe driving into a corner and asserting no position delta above a set threshold,
  with usable framing after release.
- [ ] 2.3 Shadow coverage from a declared structure extent, map size and per-era far plane. —
  Verified by a colonnade probe at low sun: each column casts a shadow across the floor with none
  clipped at a frustum edge.
- [ ] 2.4 Interior key as a declared state reusing the handles `ENGINE.sky` already returns. —
  Verified by a probe under a declared roof: interior surfaces lit by the interior key, exterior
  light unchanged.

## 3. The scene, driven by the register

- [ ] 3.1 `app/js/masjid.js` reads `data/ledger/masjid.json` as its register and composes each era
  from registered element builders, including an element only when its introduction precedes the era.
  — Verified by a probe asserting no element appears in a phase earlier than its introduction.
- [ ] 3.2 Ground as flat pavement through the existing heightfield (`heightAt`, `material`,
  `colorAt`), keeping the under-floor lid and the `ctx.heightAt` sampler the camera stands on. —
  Verified by a probe still: no sand palette, and the camera stands on the pavement.
- [ ] 3.3 Element builders for the registered fabric, including the arcade, the roof, the minarets
  and the domes at the eras that own them. — Verified when every registered element renders, merges,
  and its draw-call cost is recorded.
- [ ] 3.4 Eras 1–10 assembled in sequence at true relative scale, each declaring its own `limits`. —
  Verified when each era's measured extent matches its ledger entry.
- [ ] 3.5 The qiblah axis: the roofed bays and qibla wall on the **north** side in era 1, and the
  turning staged in era 2 with the south wall becoming the qibla, the south door closing and a north
  door opening — **with the building's rectangle unchanged**. — Verified by probe stills of era 1 and
  era 2 and by asserting no rotation is applied between them.
- [ ] 3.6 The burial chamber as a closed volume with no modelled interior, inside a keep-out
  volume. — Verified when no camera position in any era, shot or free drag lands inside it, and no
  interior geometry exists.
- [ ] 3.7 The Rawḍah as a marked walkable floor, recorded as administrative extent. — Verified when
  the camera can occupy it and its extent matches its ledger entry.
- [ ] 3.8 The absorption beat, staged **inside the Umayyad era (88–91 AH)**: the chambers stand as
  exterior volumes with no interior through eras 1–5, are absorbed in era 6, and are absent
  thereafter. — Verified across the era sequence at desktop and 390×844.
- [ ] 3.9 Faceless instanced rows, present only where a phase needs scale, with no imām or leader in
  any era. — Verified by a close-frame inspection: no face, and no figure standing before the rows.

## 4. Cameras

- [ ] 4.1 One continuous shipped shot per era with a uniform portrait back-off, plus per-era
  `limits`; each era's establishing shot holds part of the previous extent in frame so the growth
  reads across a cut. — Verified by probe stills for every era at desktop and 390×844.
- [ ] 4.2 The chamber shot approaches, holds and withdraws; the idle turntable is never centred on
  the chamber; free orbit stays unconstrained beyond the keep-out volume. — Verified by a probe
  asserting no completed revolution in the authored shot, a turntable centre that is not the chamber,
  and a manual drag that can still circle the building.
- [ ] 4.3 Labels EN + Urdu (Nastaliq, RTL, Urdu numerals) with honorifics, placed via
  `ENGINE.labels`, and every era labelled with the span it represents so no era implies a single
  year. — Verified when the language switch moves every label together and none is clipped in any era
  at 390×844.

## 5. Page and route

- [ ] 5.1 `app/js/masjid-page.js` descriptor and `app/masjid.html`. — Verified when the page boots
  at the current build letter with zero console errors and both languages.
- [ ] 5.2 Generate the `masjid/` route via `scripts/build-routes.mjs`. — Verified when the route
  boots with no 404s and no stale `?v=` token.

## 6. Integration, gates and the build cut

- [ ] 6.1 **Deferred shared-file landing, gated on the Hijrah having landed** (a parallel agent holds
  these): `models.json`, `scripts/build-routes.mjs`, the gate at `index.html`, `app/assets/data.js`,
  `AGENTS.md`, `README.md`, `PROGRESS.md`. — Verified when the series reads nine models everywhere and
  no page carries a stale `?v=`.
- [ ] 6.2 Performance at 390×844 across every era. — Verified when draw calls stay in the low
  hundreds, triangles are recorded per era, and orbit, pinch, zoom-to-cursor and 0.5×–2× are
  unregressed.
- [ ] 6.3 Quality gates. — Verified when `node --check` passes on every touched script, lint reports
  0 FAIL, and `inspect.mjs` reports 0 FAIL on the mosque page and the gate.
- [ ] 6.4 Cut the build: bump the letter in every `app/js/*-page.js` descriptor and every `?v=` in
  all nine model pages and the gate, and add one entry to the `PROGRESS.md` build log.
- [ ] 6.5 Commit locally and request owner approval to push. — Never push without it.

## Workflow follow-up

- Archive the change after the owner accepts the model and the ledger review is satisfied.
- Still open for a later pass: whether the feature register should become a shared capability, and
  whether the precinct's footprint is ever indicated as a ground plane (Decision 11 fixes the final
  era to the building's own fabric; that remains).
