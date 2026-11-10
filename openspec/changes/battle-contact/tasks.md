# Tasks

## 1. Baseline

- [ ] 1.1 Record every staged fight in the eight fields — Badr's duel and the ʿarīsh, Uhud's ring, the defile and the rout, Khandaq's ring, Khaybar's gate, Muʿtah's line, Ḥunayn's defile, Makkah's entry, the Hijrah's skirmish — with its phase and clock beat, in `baseline.md`; verify each entry names the scene and the beat, not the battle alone
- [ ] 1.2 Record the current fall plan per field — who falls, when, and the ledger entry that governs it — and verify the counts are written down before any choreography changes them
- [ ] 1.3 Record the current `AUDIO.debug()` report and every place `melee()` / `volley()` is called today; verify the list shows which calls have no on-screen moment behind them

## 2. Contact registry

- [ ] 2.1 Implement the contact registry — pair registration, strike window derived from `t`, edge detection, and the jump guard for a scrub — and verify a scripted clock that steps, reverses and jumps fires each contact exactly once in the forward pass and none in the reverse
- [ ] 2.2 Implement the contact record (`kind`, `point`, `a`, `b`) and verify a synthetic pair reports a point on the swing arc that matches the arm's own angle at the strike fraction
- [ ] 2.3 Implement the reset contract — phase change, seek jump and scene teardown all clear a pair's last `t` — and verify a phase cut does not fire a contact left pending from the phase before

## 3. Consequences

- [ ] 3.1 Bind the spark and dust pools to the contact record and verify one blow produces both at the contact point, with the field's draw calls unchanged at 390×844
- [ ] 3.2 Add the contact cue path to `app/js/audio.js` beside the phase cue path, using the existing recordings, and verify a clash fires on the contact frame
- [ ] 3.3 Implement the sound budget — at most two contacts per frame, a per-name interval and a voice cap — and verify Khandaq's and Ḥunayn's melee stays legible rather than a wall of clashes
- [ ] 3.4 Verify the degraded paths: muted audio still sparks, unbooted audio raises no error, and a reduced-motion page still plays the sound

## 4. Paired choreography

- [ ] 4.1 Convert one field's fight ring (Khandaq) to paired playwright — raise, swing, clash, recoil, recover — and verify both figures react on the clash frame
- [ ] 4.2 Verify against 1.2 that the ring's fall plan is unchanged: the same men fall in the same order at the same beats
- [ ] 4.3 Convert the champion duels — Badr, Khaybar's gate, Ḥunayn's defile — and verify each duel reads at hero distance without the recoil reading as a dance
- [ ] 4.4 Convert the remaining staged fights and verify each phase's fall plan still matches 1.2 field by field
- [ ] 4.5 Verify an unpaired swing stays a silent air stroke — no spark, no sound — in a phase where only one side is striking

## 5. Missiles

- [ ] 5.1 Give the arrow pool a `spent` state — landing transform clamped to the ground sampler, standing pose, readable hold, fade — and verify no arrow disappears in mid-air
- [ ] 5.2 Verify the pool under a sustained volley: spawning prefers an unused arrow, reuses only a faded one, and never removes a standing arrow early
- [ ] 5.3 Verify the standing-arrow budget on the massed volleys (Uhud, Ḥunayn) at 390×844 — no litter, no draw-call increase

## 6. Cavalry

- [ ] 6.1 Add the per-rank lateral offset and speed variation to `cavalry.update` from the existing deterministic hash and verify a side-on charge shows no horse inside another
- [ ] 6.2 Verify the gallop still reads as one pressing mass and that no field's charge changed its timing or its path (Uhud, Khandaq, Ḥunayn, Khaybar, Muʿtah)

## 7. Integration and docs

- [ ] 7.1 Verify determinism end to end on one field: drag the clock backwards and forwards across three clashes a dozen times and confirm each plays once, in the right place, with no drift in the fall plan
- [ ] 7.2 Re-shoot every touched phase at 390×844 and verify nothing clips, no label collides and the portrait framing still holds
- [ ] 7.3 Run the standing gates — `node --check` on every touched script, the lint script, and `inspect.mjs` with the standing allowances on the touched pages — and verify zero new failures
- [ ] 7.4 Update `PROGRESS.md` with what shipped and how it was verified, and verify no historical claim or casualty count changed
- [ ] 7.5 Bump the build letter in every `app/js/*-page.js` descriptor and every `?v=` query, run `node scripts/build-routes.mjs`, and verify all eight routes boot with the error banner hidden
- [ ] 7.6 Commit locally and ask the owner for push approval; verify nothing was pushed

## Workflow follow-up

- Archive only after the owner has walked the converted fights.
- If `carved-cast` lands first, re-verify the clash points against the new arm pivots — the pair model reads the arm's own angle, so a pivot change is a contact-point change.