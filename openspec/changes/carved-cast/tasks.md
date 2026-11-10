# Tasks

## 1. Baseline

- [x] 1.1 Measure every field at 1440×900 and 390×844 — `BATTLE.info()` draw calls and triangles, `BATTLE.benchMass()`, and the console — and write the numbers to `baseline.md` in this change folder; verify every one of the eight routes is listed at both viewports with the error banner hidden
- [x] 1.2 Count the objects in scope from the code, not from memory: primitives and triangles in `horse()`, `camel()`, `cast.makeFighter()`, and the cavalry's merged body and instanced leg geometry; verify each count is recorded beside its builder and reconciles with 1.1's field numbers
- [x] 1.3 Fix the per-object budgets against 1.1 and 1.2 and record them in `design.md`; verify no budget promises a mass tier more triangles than it has today

## 2. Foundry

- [x] 2.1 Install Blender 4.5 LTS from the upstream tarball to `~/opt/blender` (not snap) and verify `~/opt/blender/blender --background --version` prints 4.5 without a display
- [x] 2.2 Scaffold `tools/blender/` with `kit.blend`, `export_parts.py`, `bake_ao.py`, `check_noface.py`, `to_js.py` and a `README.md`; verify the README's command line reproduces an export from a clean shell
- [x] 2.3 Implement the export manifest — part names, tier keys, and the pivot origins the code expects (hip, shoulder, neck, knee) — and verify a two-part dummy kit exports with each pivot landing where the manifest says
- [x] 2.4 Implement `to_js.py` writing `app/assets/parts.js` as typed arrays in the `data.js` manner; verify a generated `parts.js` passes `node --check` and that a page including it issues no additional network request
- [x] 2.5 Teach `mergeParts` the optional per-part `ao` attribute, multiplied into the colour; verify with a synthetic part that the merged colour is darker where `ao` is below 1 and unchanged where it is absent
- [x] 2.6 Implement `bake_ao.py` (Cycles, CPU) and verify a baked dummy kit's crease reads darker than its face under the standing light in the prototype page

## 3. The no-face gate

- [x] 3.1 Implement `check_noface.py`: closed head volume, no `skin`/`face` material, no part or vertex group named for eyes, nose or mouth, no head detail below 5 mm; verify a deliberately bad head fails the export with the offending part named and no bundle written
- [x] 3.2 Verify a compliant cloth-wrapped head passes, and that the check runs automatically on every export rather than only when invoked

## 4. Hero kit

- [x] 4.1 Sculpt the hero horse — neck arch, withers, shoulder blade, haunch crease, wedge head, tail — and verify the export reports a triangle count within the hero budget from 1.3
- [x] 4.2 Sculpt the tack (blanket, saddle, girth, bridle) as separate parts in the same kit and verify it seats on the sculpted back with no gap or interpenetration in the prototype
- [x] 4.3 Sculpt the squad horse at the mass tier and verify its triangle count does not exceed the primitive it replaces
- [x] 4.4 Sculpt the hero camel — swept neck, hump, pendulous lip, two-segment legs, panniers — and verify it holds the feeding and kneeling poses the Hijrah's `heroCamel` already drives
- [x] 4.5 Sculpt the champion body (robe, hem, shoulder, hands, knee-bent stance) with `stump` and `stepLeg` as separate parts and the arm pivots at the manifest origins; verify the exported kit reports ≤ 6 parts excluding the arms

## 5. Frame test

- [x] 5.1 Build `app/proto/cast.html` + `app/proto/cast.js` on the `hero.html` pattern — field, light, props, the candidate horse, camel and champion, playing advance → strike → hit — and verify it loads with zero console errors
- [x] 5.2 Verify every candidate is shown at hero, squad and mass distance in the same page, with a control to switch distance and to toggle kits against primitives
- [x] 5.3 Capture the frame at 1440×900 and 390×844 and store the stills under `.taste-skill/`; verify the merged champion preserves the severed-arm vignette's handles (stump, stepLeg) and that a walking and a mounted pose both read correctly
- [x] 5.4 Run `node --check` on `app/proto/cast.js` and `app/assets/parts.js`; verify both pass

## 6. Owner gate

- [x] 6.1 Record the frame-test stills, the measured budgets and the open questions in `gate.md` in this change folder; verify the owner has the frame, the numbers and the distances in one place
- [x] 6.2 Stop. Verify no field module references a kit key until the owner's approval is recorded in `gate.md`

## 7. Rollout

- [x] 7.1 Wire `horse()` to `KIT['horse.squad']` with the primitive fallback and verify Uhud, Khandaq, Ḥunayn, Khaybar and Muʿtah cavalry all render, ride and gallop with no draw call added
- [x] 7.2 Wire `camel()` to its kit key (the Hijrah's own rigged `heroCamel` still uses its primitives — recorded as a limit) with the primitive fallback and verify the caravan, the gate camel and the trust camel all seat on the terrain and animate
- [x] 7.3 Rebuild `cast.makeFighter` around the merged body, the arm groups and the two standing handles, and verify Badr's draw calls fall and its phases — including the severed-arm vignette — play unchanged
- [ ] 7.4 Verify the mass tiers did not grow: every field's triangles at 390×844 are no higher than `baseline.md`, and `node --check` passes on every touched script under `app/js/`

## 8. Integration and docs

- [ ] 8.1 Re-shoot every phase at 390×844 on the touched fields and verify nothing clips, no label collides and the portrait framing still holds
- [ ] 8.2 Run the standing gates — `node --check` on every touched script, the lint script, and `inspect.mjs` with the standing allowances on the touched pages — and verify zero new failures
- [ ] 8.3 Update `AGENTS.md` (the engine now has a kit seam) and `PROGRESS.md` (what shipped, how it was verified, and that the crowd and fields still await their kits) and verify the claims match the measurements in `baseline.md`
- [ ] 8.4 Bump the build letter in every `app/js/*-page.js` descriptor and every `?v=` query, run `node scripts/build-routes.mjs`, and verify all eight routes boot with the error banner hidden
- [ ] 8.5 Commit locally and ask the owner for push approval; verify nothing was pushed

## Workflow follow-up

- Archive the change only after the owner has accepted the frame and the rollout.
- Carry `baseline.md` forward into the crowd and field changes as their before-numbers.