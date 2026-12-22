# Tasks

## 1. Private baseline, guardrails and rights

- [x] 1.1 Create `.taste-skill/figure-lab.html`, `.taste-skill/figure-craft.js` and `.taste-skill/probe-figure-craft.mjs` with neutral/dawn lights, flat/sloped ground, fixed close/action/distance cameras, paused capture mode and no autonomous turntable; verify `node --check`, a loopback render with zero console errors and no public route/link/import referencing the lab.
- [x] 1.2 Capture the existing fighter, weapons and representative archer/crowd as private control plates alongside measured geometry/calls and their known wall-clock/contact limits; verify desktop and 390×844 controls are stored under `evidence/` without changing public code or claiming new motion.
- [x] 1.3 Record the original-figure/weapon provenance, no-paid/no-download rule, existing optional weapon hashes/licences/receipt and validator limits, physical-phone unavailability and the predeclared numeric tolerances in `evidence/baseline-and-rights.md`; verify every adopted asset has a complete record before use.

## 2. Featureless anatomy and human locomotion

- [x] 2.1 Author one anonymous fighter using custom tapered loft/ring surfaces, cloth/leather variation and explicit hip/knee/shoulder/elbow/grip/sole nodes; verify front/side/rear geometry contains no facial mesh/marks by construction, no named identity or texture is introduced, and `node --check` plus the geometry/material inventory probe passes.
- [x] 2.2 Implement `FIGURE.pose`, absolute `LAB.seek(step/time/distance/state)`, all-speed transport, reduced-motion stills and a stable state hash; verify repeated/shuffled seeks and 0.5×/1×/1.5×/2× playback reproduce matrices within the declared tolerance, with `performance.now()` excluded from posing.
- [x] 2.3 Implement distance-keyed gait, anchored stance targets and constrained human knee/ankle solves on flat ground and the nonhistorical slope; verify heel/toe stance error ≤0.015 m, planted-target drift ≤0.010 m, airborne clearance remains unconstrained, and motion strips/contact JSON show no unlabelled knee reversal, skating or interpenetration.
- [ ] 2.4 Capture the body and walk at 1440×900 and 390×844 under neutral then dawn light; verify a 100% three-weakest review records and fixes anatomy/collar/knee/gait defects then recaptures a visibly improved matched set with zero browser errors.
  - 2026-11-20 self-review: head candidates improved, complete clothed walk **rejected**. Measured penetration and rejected alternatives are retained in [self-review](evidence/self-review.md); no visual completion claim is made.
  - 2026-11-20 occlusion experiment: masking the leg with `depthWrite=false` + `renderOrder=1` was tested and rejected — it exposes the leg's shadow as a stain, breaks leg-versus-leg ordering, and cannot be baked into the instanced formation. Reverted; see the same review.
  - 2026-11-20 owner review: the existing wound turban is **accepted as it stands**. Turban and crown geometry are closed; do not rework them.
  - 2026-11-29 owner direction: retain the original **long, static qamīṣ**. Short-flare and contact-deformed cloth experiments were rejected; dynamic garment work is deferred to a separate later task. The builder was restored byte-for-byte to the accepted-turban revision, and this walking-cloth item remains open.

## 3. Sword, spear and shield craft

- [x] 3.1 Author tapered sword blade/guard/hilt, socketed spear and convex shield with exact grip/mount anchors; optionally compare rigid local weapons only after inventory/cost checks, and verify selected source/decision/hashes are recorded with no download or unreviewed replacement.
- [x] 3.2 Implement sword windup/drive/recovery and shield guard while soles and equipment remain attached; verify hand/grip and shield-mount world distances ≤1e-5 m at sampled frames, the nonhuman strike marker is reached only during the authored contact interval, and close/action/motion plates show coherent contact.
- [x] 3.3 Implement spear carry/level/draw-back/thrust/recovery with hand alignment and balanced stance; verify both weapon endpoints and grip transforms at each action segment, planted-foot error stays within tolerance, and front/rear/close probes expose no detached or reversed equipment.
- [x] 3.4 Review melee at 100% at both viewports against the control and existing visual language; verify the three weakest shapes/actions are fixed or the candidate is rejected, then repeat matched captures and `node --check` plus contact probes rather than accepting merely touching geometry.
  - Executed: [melee-review](evidence/melee-review.md) + [contact JSON](evidence/melee-v1-probe.json). Shield winding, spear support reach and action framing were corrected; 100%-scale motion/still sets and the latest probes retain zero attachment error. Public adoption is still gated by 6.x, not by this review.

## 4. Bow, string and arrow as one action graph

- [x] 4.1 Author bow limbs/nocks/grip and two fixed-topology string segments through one draw point with anchored arrow tail; verify geometry and attachment inventory, zero facial content, and that the pre-release drawing hand, string point and arrow tail share the same world vector within 1e-5 m.
- [x] 4.2 Implement draw/hold/loose/recovery in which the other hand holds the grip and the string returns to the nock span at release; verify complete action-frame contact reports and motion strips at both viewports, with no fixed-string segment or independently sliding draw hand outside the string contact tolerance.
- [x] 4.3 Derive release ID, origin, basis, velocity, ground termination and later YXZ flight entirely from absolute state; verify trajectory and release identity match after shuffled seeks, replay and all four rates, no duplicate persistent arrow survives a seek, and the launch transform equals the reviewed nock frame.
- [x] 4.4 Review the full bow cycle at 100% and record its three weakest visual/contact results; verify corrections with a second matched strip and numerical probe, explicitly retaining any failed pose as rejected rather than adding an unrelated bow model or imported human clip.
  - Executed: [bow-review](evidence/bow-review.md) + [contact/replay JSON](evidence/bow-v1-probe.json). Draw reach, release origin and framing defects were corrected and recaptured on flat/sloped terrain at both viewports; no imported human clip or unrelated bow was introduced. Public adoption is still gated by 6.x.

## 5. Shared near/mass implementation and robustness

- [x] 5.1 Bake/share static subparts and create a small explicitly nonhistorical formation using shared geometry and the same absolute action definitions, with no `AnimationMixer` per soldier; verify near/mass silhouettes and gait states match in comparison plates and a runtime inventory proves no per-man mixer or formation count claim.
- [x] 5.2 Measure evaluated triangles, renderer calls, matrix/buffer updates, CPU pose time and payloads on near and formation representations at desktop and 390×844; verify the ≤3,500 near-triangle/≤16 added-call and ≤12 squad-batch targets are either met without degrading accepted forms or recorded as failed and reduced before any field proposal, while physical-phone fps remains unverified.
- [x] 5.3 Test rapid action changes, shuffled scrubs, replay, pause, four speeds, reduced motion, resize/orientation and hidden-tab resume; verify state hashes and attachment/projectile contacts remain stable, no stale LOD or pool state accumulates, no console exceptions occur, and the lab stays interactive.
  - Executed: [robustness-review](evidence/robustness-review.md) + [probe JSON](evidence/robustness-v1-probe.json). Found and fixed a spear-shaft slide leak (0.11247 m) and a stale bow arrow transform across action changes; all 26 checks and both pre-existing pose/cost probes re-run green.
- [x] 5.4 Run a final all-angle geometry/no-face, texture/material, rights and attribution inspection plus lab `node --check` and a route-isolation probe; verify no Prophet/named figure, synthetic audio, unreviewed asset, public version string, public lab link or static-merge-consumable dynamic root has entered the implementation.
  - Executed: [inspection-review](evidence/inspection-review.md) + [probe JSON](evidence/inspection-v1-probe.json). 244 pose/angle checks across both kits and viewports, no textures or transparency, original rights unchanged and no executable public lab reference; five scripts pass `node --check`.
- [x] 5.5 Produce the canonical near/mass/control and action evidence at both viewports, name the three weakest remaining results, and verify fixes with matched recaptures plus `evidence/private-review.md`; if near and mass no longer agree, record the failure and keep the existing crowd without declaring readiness.
  - Executed: [private-review](evidence/private-review.md). Picture-by-picture canonical sets, ≤1e-5 near/baked comparison, six batches and zero mixers. Corrected actions recaptured; walking cloth, schematic hands and outstanding owner acceptance remain named failures, with public adoption still on the existing crowd.
  - The executed adversarial review is [self-review](evidence/self-review.md). It records three findings, corrected head plates and the unresolved cloth/gait failure; this does not close the 6.x/7.x acceptance gates.

## 6. Conditional field adoption

These tasks remain blocked until the corresponding private direction is accepted. They do not authorise skipping their own evidence or broadening a private anonymous figure into an unapproved identity.

- [ ] 6.1 Record an explicit private accept/reject verdict for form, walking, each weapon action and the instanced representation; verify unaccepted directions have no public edits and any accepted direction identifies precisely what the owner approved.
  - [Owner verdict register](evidence/owner-verdicts.md) records the actual verdicts. Only the existing turban is explicitly accepted. Complete walking form, mailed helmet, weapons and instanced adoption remain pending, so this task and 6.2–6.3 stay open.
- [ ] 6.2 For an accepted anonymous figure only, select one existing ledger-backed field role, reconcile depiction/named-figure permissions, and integrate it with previous objects retained and a pre-first-frame failure fallback; verify no new choreography/count/named person, no mid-shot swap, `node --check` on every touched script, and unchanged Urdu/honorifics/controls/audio/reduced motion.
- [ ] 6.3 Capture matched field before/after stills and motion at 1440×900 and 390×844, run lint/inspect on touched pages plus a deterministic/contact regression probe and all nine route boots; verify zero uncaught errors/banners, measured cost stays within the field's recorded budget, and owner acceptance precedes any other field.
- [x] 6.4 If a named physical mid-tier phone becomes available achieve a continuous interactive field run with device/OS/browser/build, fps/frame-time distribution, stalls and memory; otherwise verify `evidence/device.md` explicitly records this task unexecuted and no mobile acceptance is claimed or substituted with emulation.
  - Executed the no-device branch: [device.md](evidence/device.md) explicitly records no named phone, no device run, no mobile acceptance and no emulation substitute.

## 7. Closing integration and release control

- [x] 7.1 Re-read every `articulated-figure-craft` and binding `battle-visual-quality` scenario and link its executed evidence or named blocked/unverified gate in `evidence/acceptance-matrix.md`; verify no task is marked complete on a clean still, private repeatability or viewport emulation alone.
  - Executed: [acceptance-matrix](evidence/acceptance-matrix.md) links all 16 scenarios and retains open visual/public/device gates.
- [x] 7.2 Write `closing-report.md` with files, current canonical evidence, rejected candidates, three weakest known limits, all public diffs/unchanged-route controls, device/rights limits and next work; verify final scripts/probes pass, no public build string or unreviewed media/dependency exists, and no later field advances without its own acceptance.
  - Executed: [closing-report](evidence/closing-report.md) records all four probes, public-route isolation, rejected candidates and the unclosed design/owner/device gates.
- [ ] 7.3 After owner review and **explicit owner confirmation for that local commit**, commit only the accepted files and record the local commit hash; request push approval separately, verify nothing was pushed, and report blocked/unverified tasks rather than archiving them as complete.
  - Pending explicit approval for a new commit. This execution pass has not committed or pushed; 2.4, 6.1–6.3 and 7.3 remain open rather than being archived as complete.

## Workflow follow-up

- Archive only after owner acceptance, all required evidence is attached, rejected tracks are explicitly closed, and no conditional integration task is silently omitted.
- Verify the archived result separately. Never push without explicit owner approval.
