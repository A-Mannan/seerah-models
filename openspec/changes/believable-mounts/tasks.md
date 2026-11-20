# Tasks

## 1. Original asset authoring and reference gate

- [x] 1.1 Create an internal, zero-cost asset budget covering the selected horse/camel and a later mule's geometry, rigs, clips and validation; record target triangle/material limits and the physical phone make/model in `evidence/approvals.md`, with device verification marked unverified while no physical phone is available.
- [ ] 1.2 Complete the offline private bench for the selected imported rigs and local procedural companions; verify it runs entirely locally with no paid service and explains source, skeleton/cloning, surface fitting and clip provenance in `evidence/approvals.md`.
- [ ] 1.3 Record the selected horse and camel exports and derived runtime files; fill author, source path, zero price, original-work licence, source/derivative SHA-256, byte count, vertices, triangles, joints, materials, textures, clips and attachment-node names in `asset-manifest.md`; verify every field is filled and no prohibited human facial content is added.
- [ ] 1.4 Run the Khronos glTF Validator on each source and web export; preserve the full JSON report and tool version under `evidence/assets/validator/`, verify zero unwaived errors, and reject any asset that fails.
- [ ] 1.5 Complete the six reference notes required in `asset-manifest.md`; verify six working source links and observational principles are recorded, with no copied geometry, texture, footage or motion capture and failed/unverified links explicitly labelled.
- [ ] 1.6 Inspect every delivered mesh/material/texture from all sides against the no-face rule; verify a written check plus neutral-light turnaround plates show no human face and no prohibited facial feature before clipping/rider setup.

## 2. Baseline and isolated runtime

- [x] 2.1 Capture the pre-change baseline at 1440×900 and 390×844 and write the metrics/limits record; verify `evidence/baseline.md` and `evidence/baseline.json` exist and their stated method matches the capture script.
- [ ] 2.2 Add `app/js/mounts.js` with lazy preload, skeleton-safe cloning, keep flags, attachment lookup and diagnostics, loaded only by a private `.taste-skill` harness; verify `node --check app/js/mounts.js` and a harness page that is not reachable from public routes.
- [ ] 2.3 Add boot/fallback tests for a valid asset, 404, malformed GLB, timeout and unsupported glTF feature; verify the harness keeps its previous representation interactive, raises no uncaught exception, records the failure and never reports “loaded”.
- [ ] 2.4 Add `mountInfo()` evidence output with clip time, path distance, planted-foot world positions, terrain heights, saddle/rider/pack offsets and asset hash; verify the private probe reads the same state after seek and after playback.
- [x] 2.5 Add private close and exact-20 m cameras at 1440×900 and 390×844; verify clean neutral-light anatomy/attachment plates with overlay labels hidden before testing field light, and record them in `evidence/bench-review.md`.

## 3. Horse and rider proof

- [ ] 3.1 Mount the validated horse, normalise scale/orientation and verify bounds, skeleton root, attachment nodes, material slots and absence from static merge in `mountInfo()`.
- [ ] 3.2 Author/test the horse idle, walk and gallop playback from path distance; verify body/foot poses match at the same absolute fraction reached by seek and by 0.5×/1×/1.5×/2× playback.
- [ ] 3.3 Add stance contact correction and terrain pitch on the Hijrah dune and road gradient; verify contact-point reports for every sampled stance frame and a motion strip showing no skating, floating, knee reversal or detached hoof.
- [ ] 3.4 Attach the existing faceless Suraqah rider, saddle, packs and reins to named nodes; verify sampled seat/hand/rein offsets through turn, gallop, seek and pause and inspect front/rear/underside close-ups for detachment or body intersection.
- [ ] 3.5 Establish the horse hide/hair/leather/metal material response under the existing dawn key without a new post pass; verify close-up plates separate coat, mane, leather and bit under the same light and record the chosen material values.
- [ ] 3.6 Compose Suraqah at the crest (**HIJ-018**) with the horse/rider readable; verify stills at desktop and portrait, a recorded motion take and the pilot `mountInfo`/metrics report.
- [ ] 3.7 Review the horse pass at 100%; name the three weakest things, fix them or reject the candidate, then repeat matched captures and verify the new set is better than the previous set.
- [ ] 3.8 Present the horse evidence to the owner; verify written acceptance or mark the horse track rejected/blocked and do not wire it into a live route.

## 4. Camel proof

- [ ] 4.1 Mount the validated dromedary, normalise scale/orientation and verify its skeleton/attachment map, material slots and static-merge exclusion in `mountInfo()`.
- [ ] 4.2 Author/test camel idle, walk and rest poses separately from horse clips; verify close-up and 20 m plates read as a camel without a label and seek/replay reproduce the same pose at every speed.
- [ ] 4.3 Add independent camel foot contact, body pitch and pack support across the coast road/dune; verify contact probes and a motion strip show planted pad contacts with no skating, limb interpenetration or detached load.
- [ ] 4.4 Stage the two unridden laden she-camels for the road proof under **HIJ-003**, **HIJ-015** and **HIJ-027**; verify there is no rider/Prophet depiction and the existing unridden staging is preserved.
- [ ] 4.5 Establish camel hide/hair/cloth/leather material response under the same dawn key; verify close-up plates distinguish the animals and their loads without relying on a new grade.
- [ ] 4.6 Compose the camel close pass and 20 m read at both viewports; verify approved stills, a real-time motion take and the pilot metrics/contact report.
- [ ] 4.7 Review the camel pass at 100%; name the three weakest things, fix/reject them, then repeat and verify the replacement set is better.
- [ ] 4.8 Present the camel evidence to the owner; verify written acceptance or mark the track rejected/blocked and keep the current road representation otherwise.

## 5. Performance, motion and robustness gate

- [ ] 5.1 Optimise the accepted asset set against the pilot budgets in `design.md`; verify evaluated triangles, material groups, bytes, draw calls and time-to-`battle:ready` against the same baseline scene and browser.
- [ ] 5.2 Measure at least one continuous interactive pilot path on the named physical mid-tier phone; verify the report includes sustained fps/frame-time distribution, interaction stalls, memory and build/device/OS/browser details and honestly marks the 30 fps target passed or failed.
- [ ] 5.3 If the phone budget fails, reduce mesh/material/clip cost first, then evaluate an approved lower-cost LOD; verify the chosen fallback remains visually distinct as a horse/camel and rerun the device measurement rather than substituting desktop timing.
- [ ] 5.4 Test rapid phase scrubs, replay, pause, all four speeds, reduced motion, resize/orientation and hidden-tab resume on the harness; verify no state accumulation, pose drift, detached tack, console exception or stuck fallback.
- [ ] 5.5 Test valid load, slow load, 404, malformed GLB and timeout; verify a bounded pre-ready decision, no mid-shot pop, usable fallback, actionable diagnostics and no hidden broken hero.
- [ ] 5.6 Run the nine-route boot/regression probe at 1440×900 and 390×844 after the module and any shared changes; verify zero uncaught errors/error banners and unchanged labels, Urdu/RTL, honorifics, controls, real sound controls, reduced motion and camera keep-outs.

## 6. Hijrah integration and build report

- [ ] 6.1 Wire only owner-accepted mounts into `app/js/hijrah.js` for Suraqah and the unridden pair, preserving the prior representation as the load-failure fallback; verify `node --check` on every touched script.
- [ ] 6.2 Walk all eight Hijrah phases at both viewports, including deep links and portrait framing; verify cleaner anatomy/contact, no detached rider or packs, no label collision/regression, correct Urdu honors and zero console errors.
- [ ] 6.3 Run the required lint and inspect gates for the Hijrah and touched shared files; verify `lint.mjs --app` passes and `inspect.mjs` has only the approved standing allowances.
- [ ] 6.4 Capture matched before/after plates at 1440×900 and 390×844 for the accepted shots plus motion/contact/device evidence; verify filenames, dimensions, camera fractions, UI state and metrics make a fair comparison.
- [ ] 6.5 Run the literal no-face review on the integrated scene and imported assets from front/rear/side close-ups; verify no human face, no Prophet depiction and that Suraqah remains faceless.
- [ ] 6.6 Name the three weakest remaining things in the integrated Hijrah frame; fix or label each in the evidence, then look at all plates at 100% once more and verify no unlabelled failure remains.
- [ ] 6.7 Add exactly one truthful Hijrah `PROGRESS.md` entry once a visual change actually ships, recording what passed, how it was verified, build identifiers/routes if cut, and known limits; verify it distinguishes measured phone evidence from desktop emulation.
- [ ] 6.8 Commit the accepted work locally and verify the commit contains no unreviewed assets; never push. Ask the owner for push approval separately.

## 7. Field-by-field rollout

Each task may conclude “retained unchanged” when the field does not improve. Completing one field requires its own before/after evidence and owner gate, not just a global asset pass.

- [ ] 7.1 Makkah: evaluate the unridden she-camel emblem against **MAK-012** and **MAK-019**; if accepted, verify a riderless faceless camel, both viewports, existing labels/Urdu/controls and the three-weakest review before commit.
- [ ] 7.2 Badr: evaluate the two-horse/lightly equipped staging against **BADR-011** and the well/rain staging rules; if accepted, verify counted claims unchanged, mass cavalry stays instanced/LOD, both viewports and owner approval.
- [ ] 7.3 Uhud: evaluate the **UHUD-002**, **UHUD-013**, **UHUD-016**, **UHUD-020** and **UHUD-023** mounted beats; if accepted, verify the horse/camel silhouette and far-LOD cost, no extra named figures, archer/figure regressions and owner approval.
- [ ] 7.4 Khandaq: evaluate the marshy-ground horsemen for **KHANDAQ-011** and **KHANDAQ-038**; if accepted, verify cavalry/crowd instancing, trench contact, both viewports and owner approval, otherwise retain.
- [ ] 7.5 Khaybar: evaluate only currently staged mounted roles supported by **KHY-002**; if accepted, verify no invented rider counts, fort/label legibility intact, both viewports and owner approval, otherwise retain.
- [ ] 7.6 Muʿtah: evaluate only the mounted standard-bearer beat if already staged under **MUT-014**; verify no new horse formation/figure, existing formation and labels intact, both viewports and owner approval, otherwise retain.
- [ ] 7.7 Ḥunayn: generate/review a genuinely separate mule anatomy locally for the held white-mule station under **HUN-013**; verify no horse-with-ears substitution, faceless handling, Prophet ﷺ undepicted, untouched white mule retained if rejected, both viewports and owner approval.
- [ ] 7.8 Masjid an-Nabawī: verify no mount asset/runtime is loaded and its eleven eras, labels, teardown, controls and metrics are unchanged at both viewports; record it as the regression-control field.
- [ ] 7.9 After any battlefield acceptance, rerun all nine routes and record updated calls/triangles/transfer/boot/device evidence; verify no field over its stated budget and no previously accepted field regressed.

## 8. Closing acceptance and report

- [ ] 8.1 Re-read every specification scenario and check each against linked evidence; verify no requirement is called complete on emulation, desktop RAF, a single still or an unexecuted validator result.
- [ ] 8.2 Write `closing-report.md` with intent, files changed, verified evidence, measurements, departures from the initial brief, rejected candidates, unverified rights/device/reference facts, known weaknesses and next work; verify every claim links to evidence or is labelled unverified.
- [ ] 8.3 Run final `node --check`, lint/inspect and the full nine-route acceptance pass; verify results are attached and any failure is reported rather than waived.
- [ ] 8.4 Verify no public build/version string was added, no synth audio or unreviewed asset entered the tree, no public route serves the harness, and nothing was pushed; record the local commit hash and request owner review.

## Workflow follow-up

- Archive this change only after owner acceptance, all required evidence attached, and any rejected field tracks explicitly closed.
- Do not open a broad textures/audio rewrite as part of this change; use the baseline's named weaknesses to scope later changes separately.