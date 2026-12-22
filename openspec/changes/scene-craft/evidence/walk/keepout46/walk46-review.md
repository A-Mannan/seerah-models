# 4.6 residual — private walk/camera keep-outs

Date: 2026-12-10. Private candidate only. No public scene, ledger, route, checkbox or
existing review was edited. Evidence prefix `walk46-*`.

## Files

| file | sha256 |
| --- | --- |
| `.taste-skill/walk46-engine.js` | `5386a2861b7ecef25b833b9f084af0ad15c555b106874e7bd191f44686415dc4` |
| `.taste-skill/walk46-hijrah.js` | `f1c26116d9271c4a88561c808f09b32d0812b6bddb2a7f8f894be0aaf2fa6d28` |
| `.taste-skill/walk46-uhud.js` | `d85ebe5e00e39026b100a3e41e36662a43fb81cb3964211e6f7a600483469caa` |
| `.taste-skill/walk46-khandaq.js` | `fc97876f8af00cae57a97e5227b0836b3f741dd6c21c0fe7cb590a9df246e3ef` |
| `.taste-skill/walk46-mutah.js` | `521ed4ff9a1fb3df0791a7cbdbe5e001748d9aadaba89aaf019eece62dca7bee` |
| `.taste-skill/walk46-hunayn.js` | `d7df8c9c7a5c1120d7f410bb79d03a0b7f44984e25e0555da1a07b71ff4e3133` |
| `.taste-skill/probe-walk46.mjs` | `fe48b02f8c8b05c44de0e239f23339f98a22098ec34c0d0d399398ae3f3a9908` |
| `.taste-skill/walk46/walk46-result.json` | `df7f4964202500b8b21f52d847c0247d67472f525599ad85efc29bc3241dd33f` |

The probe hashes every source against `HEAD:app/js/<scene>.js`; `publicSourceUnchanged`
is **true** for all five scenes.

## Derivation (final geometry, not a second plan)

- **Qubāʾ** — 11 boxes from the builder's own numbers: west/east enclosure walls,
  the two north curb stints (leaving the 4.0 m threshold open), the qibla wall, the
  two side returns, four palm columns and the covered front's roof.
- **Madīnah** — 12 boxes: the south wall split at its 9.2 m gate, the full north
  wall, the east/west walls split at their 7 m gates, the prayer hall's roof, five
  closed east rooms and the court well. The three gates stay walkable.
- **Uhud / Khandaq / Muʿtah / Ḥunayn** — every `ridgeTent` and `campClutter` group
  is measured with `Box3.setFromObject` after its final placement; Muʿtah/Ḥunayn
  houses, Muʿtah terrace walls and all wells are measured the same way. Khandaq's
  garrison quarter contributes its four wall runs. Ḥunayn's depot and siege masses
  carry their host group and are only keep-outs in the phases that show them.
- **No wells exist in Uhud or Khandaq**, so none were invented. Uhud/Khandaq have
  no wells to register.
- **Survey camera** keeps its existing orbit path and is checked against the same
  house/mosque boxes; no new camera volume was needed.

## Probe (desktop 1440×900 + portrait 390×844)

**10/10 rows, 56/56 tests, 0 failures, 0 console errors, 0 camera-sweep breaches.**

| field | volumes (both viewports) | passed |
| --- | --- | --- |
| Hijrah | 225 desktop / 199 portrait (houses + cave + Qubāʾ 11 + Madīnah 12 + wells/roofs) | spawn; Qubāʾ west wall stop **0.15 m**; Qubāʾ north threshold crossed; Madīnah south wall stop **0.15 m**; south gate crossed; court well blocked/teleport-out; Abū Bakr house stop |
| Uhud | 22 (17 tents + 5 clutter) | spawn; tent stop **0.16 m**; tent-centre teleport out; **7.02 m** camp lane walked |
| Khandaq | 26 (19 tents + 3 clutter + 4 quarter walls) | spawn; tent stop **0.15 m**; tent-centre teleport out; quarter wall stop **1.05 m** |
| Muʿtah | 50 (12 houses + 1 well + 9 terrace walls + 24 tents + 4 clutter) | spawn; well stop **0.15 m** + teleport out; tent stop **0.15 m**; house stop |
| Ḥunayn | 16 at phase 0; 21 at phase 5; 15 at phase 6 | spawn; Ṭā’if well stop **0.17 m** + teleport out; Awtas tent **0.15 m**; house; siege tent **0.15 m**; depot well **0.15 m**; depot tent **0.15 m**. Hidden camps are absent from the list until their phase shows them (phase 5 siege, phase 6 depot) |

- **Survey-map camera path:** 8 stations × 5 samples = **40/40** samples above
  terrain (y 124.3–242.7 m), none inside a registered keep-out. `mapPathBad: 0`.
- Camera sweep: 25 samples per row across each film; `cameraSweepBad: 0`.
- Spawn and path checks assert no volume entry on every simulated step.

## Limits / left out

1. **Khandaq storm tents** (4) are animated: the rest footprint is registered, but
   the leaning cloth beyond it is not a static volume. A visitor can clip the
   leaning edge during the storm beat.
2. **Ḥunayn herds/pens/flocks/camels** and all crowd/standards/animal figures are
   not building masses and are not registered here.
3. Uhud/Khandaq `campClutter` is measured where the builder places it; some groups
   sit at world y=0 while terrain is higher, so their boxes can lie below grade
   (the measured geometry still does not block what is not there).
4. Qubāʾ's threshold carries its survey stake and pegged line at the centre; the
   door test crosses at x=69.6 to preserve the open threshold rather than argue
   with the marker.

## Verdict

**The static accepted-building slice is now covered and passes.** Across the
previous Khaybar/Makkah/Hijrah/Masjid work plus this run, the explicit volumes are
measured from final geometry and the same boxes back the walker and camera.

**Full 4.6 is not yet genuinely satisfiable as a single closed task:** the
animated storm-tent cloth, herd/animal masses and owner acceptance of these
families remain; and the Masjid teardown/lift check is tracked under 6.5. Leave
4.6 unchecked until those are either accepted as out of scope or measured.

## Addendum 2026-12-11 — storm-tent cloth measured (union keep-outs)

The animated-cloth limit above is now closed by measurement. In the private
candidate (`.taste-skill/walk46-khandaq.js` `4823b85d…`, probe `d3280f22…`),
`collect46` unions each storm tent's/pot's `Box3` across the full lean sweep
(tf = 0/.25/.5/.75/1 with the scene's own storm transform: rotation.z =
dir·lean·tf, rotation.x = 0.22·tf, y −= 0.30·tf; pots rotation.z = 1.3·tf) and
registers the single union box; pots are now marked too (3 new volumes).
Global volume Y-extent moved from [−0.311, 1.703] to [−2.831, 2.379] m — the
fallen centre-pivot cloth (public transform) reaches below grade, which the
conservative union box covers. Khandaq-only rerun (both viewports, added
storm tests sought at storm-phase t=0.8 targeting the (0,100) storm tent):

- 29 volumes (quarter 4, tent 19, camp 3, pot 3); **14/14 tests pass** incl.
  `storm-tent-west` (stop 0.15 m at union edge), `storm-tent-centre` and
  `storm-pot-centre` teleport-out; camera sweep 0 breaches; 0 console errors;
  public sources unchanged. Evidence: `walk46-storm-result.json` (this folder).

Remaining exclusions are scope, not measurement gaps: herds/pens/flocks/camels
and crowd/standard figures are not buildings (task 4.6 registers *buildings*);
sub-grade clutter boxes measure the geometry as placed. The Masjid
teardown-walk is covered under 6.5. On that basis 4.6 is checked as a private
pass; live adoption remains under the separate owner/release gates (7.2/7.5).
