# Uhud remainder review — tenth-squad fall, station attack, rally, raised standard, cavalry wheel, bow release

Private `scene-craft` work only. No public file (route, `app/js/*`, ledger, label, count or
checkbox) was edited; the fixed live inputs still hash to uhud `90f07cc169ff…` and engine
`89172848acfe…` after the run. Candidate code lives in two new private files
(`.taste-skill/uhud-rest-motion.js`, `.taste-skill/uhud-rest-probe.mjs`); the probe serves an
instrumented copy of the live scene over a local server and never writes to `app/`.
Evidence: [before JSON](uhud-rest-before.json), [after JSON](uhud-rest-after.json), field and
close plates under the `uhud-rest-before-*` / `uhud-rest-after-*` prefixes at 1440×900 and
390×844. Counts, placements, labels/honorifics, faceless figures and the long static qamīṣ are
unchanged; no person or event was added. The descent subset (squads 0–3) is built on as retained
in [the descent review](review.md); the tenth squad's fall is reported separately below and is
never counted as descent walking.

## Headline cause found first: the static merge swallowed the station actors

`mergeStaticScene()` in the live scene ends with
`merge.mergeMeshList(merge.collectMergeable(prophetMark), prophetMark, true)`, which removes
every ring fighter's meshes from its group and bakes them into the station root. Verified in the
live page: each ring fighter group contains **zero meshes** — so the two ring falls
(`ring[2].fallAt`, `ring[5].fallAt`) and every arm swing rotate empty groups and are invisible
in the shipped scene. The same swallow hit `raisedStd` (no keep flag): its meshes were merged
into the scene root at build time, so `visible`/`scale.y` drove an empty group and the raised
standard stood full-height from the first phase. Both are fixed in the candidate by merging each
fighter (and each arm, weapon and shield) inside its own group, keeping the station cloth live,
removing the invisible stump/stepLeg before merging so they are not baked visible, and marking
`raisedStd` keep-out of the static merge.

## Per-beat results (measured clearance = lowest transformed vertex − `groundAt`, sampled story times)

1. **Tenth squad fall (UHUD-022/023, reported separately). Retain privately.**
   Baseline: the holders' legs share the descent foot-offset bug (min clearance **+0.49 m**
   standing) and the fallen squad reaches **−0.358 m** at 50 s. Candidate (retained leg-local
   correction + foot seating while standing + whole-man seating during the fall, all five
   instance channels moved together): fallen squad **+0.002 m** from 50 s on; at 48 s the
   not-yet-fallen standing men show **−0.022 m**, the same shin-corner swing class the retained
   descent candidate already reports (−0.022 m) — not hidden. The fall stagger is compressed
   (`stag·0.22/0.20 → stag·0.14/0.18`) and the flank shot is extended (0.5 → 0.85) ending on the
   crest, because the authored fall completed at phase ≈0.96, after the shot had already cut
   away. Close desktop/portrait plates show the group going down with bows attached; the
   authored desktop field plate shows the onset at crest distance. **Portrait field framing is
   rejected**: the portrait endpoint is still pulled back by the director cap and the crest
   sits at the frame edge (see plate `uhud-rest-after-fallmid-48-portrait.jpg`).

2. **Station attack (UHUD-025/027/039). Retain privately.**
   After the un-merge fix the ring actually swings its sword arms and falls. Both falling
   fighters seat at **+0.002 m**; standing ring figures seat from −0.015…−0.028 m to +0.002 m.
   Close plates at 57 s show one fallen fighter lying by the standard and the others with
   raised swinging arms; the assault band's measured path is unchanged.

3. **Rally and raised standard (UHUD-024/028). Retain privately, with seating caveat.**
   `raisedStd` is now invisible until phase 5 `t>0.62`, rises by `scale.y`, and seats at
   **+0.002 m**; `ʻAbd al-Dār`'s standard seats from **−0.587 m** (fallen) / −0.43…−0.45 m
   (upright on the slope) to +0.002 m, as does Musʻab's fallen standard. Caveat, recorded not
   hidden: seating is by the lowest transformed vertex (a spear tip on the downhill side), so
   a fallen standard's shoe can hover when it is lifted to seat that tip. The authored turn
   close shot is re-aimed wider/east so the station standard is no longer cropped at the frame
   edge and the raised standard shares the frame. Desktop only: the portrait turn shot
   still crops the station pole at the right edge (`uhud-rest-after-rally-60-portrait.jpg`
   shows the raised standard and a fallen fighter, but the station cloth is cut off) —
   portrait turn framing is therefore only partially accepted.

4. **Cavalry wheel (UHUD-023). Retain the contact/replay subset; visual conviction limited.**
   The squadron group is anchored on `heightAt(anchor)`, so on the massif-foot slope hooves
   penetrate **−0.05…−0.63 m** in the baseline. Seating by the lowest transformed hoof vertex
   brings every sampled frame to **+0.002 m** (Ikrimah at 50 s reads +0.060 m — an airborne
   gallop instant, no penetration). The seek-only `dt=0` engine reset (as in the retained
   Khandaq/Muʿtah subsets) makes the wheel's yaw deterministic under shuffled seeks. In the
   close still the gallop legs dangle mid-stride and the mount/rider forms remain the existing
   crude maquettes; contact and replay pass, elegance does not.

5. **Bow release in the actual field (UHUD-011/012). Retain mechanics; reject close pose.**
   Baseline arrows spawn from `Math.random` archer picks on a history-dependent pool: men who
   had just released (age < 0.2 s of their draw cycle) had their nearest live arrow starting a
   mean **1.32 m** from their bow grip, and story-time replay at 16 s was non-deterministic.
   The candidate replaces the spawn with a pure function of story time: each man's arrow leaves
   his own bow grip at his draw-cycle loose (`du=0.68`), flies the pool's own arc for 0.8 s,
   and vanishes outside the volley windows / under reduced motion. Measured: just-released
   arrow origin distance **0.000 m**, 20 live arrows at 17 s, deterministic at all rates.
   The authored archers shot is moved to the enemy (south-east) side — the old shot filmed
   fifty backs — and portrait endpoints are added. What does **not** pass: at close range the
   bow hangs vertical at the body's side and the draw arm reads as a stiff horizontal stick;
   the release is now correctly timed and attached, but the archery pose itself is not
   convincing. That rejection is preserved; no qamīṣ or figure redesign was attempted.

## Determinism, reduced motion, errors, cost

- Shuffled seeks reproduce identical story-time signatures at **0.5× / 1× / 1.5× / 2×** at
  t = 16 / 46 / 57 / 61 s, both viewports (baseline: t16 false, reduced-motion checks false).
- Reduced motion: `reduce=true`, zero live arrows, same signatures, all four rates.
- **Zero console errors** in every row of both before/after JSONs.
- Draw calls: baseline 101–121 across sampled beats; candidate 101–155 (station phases carry
  the now-live ring meshes). Counts unchanged: 50 archers, 40 arrived, 10 holders.

## Is the Uhud remainder genuinely satisfiable?

**As a private mechanics/contact/replay subset: yes** — station attack, rally/raised standard,
tenth-squad fall and cavalry seating are now grounded, visible and deterministic, and the bow
release is synchronised and deterministic. **As convincing close-range action: no, not yet** —
the bow/draw-arm pose, the frozen gallop legs, the fallen-standard seating caveat and the
portrait field fall framing remain rejected above. Those need figure-rig and director-cap work
outside this pass's "weakest camera/choreography/pose causes" scope. Tasks 8.3 and 8.5 stay
unchecked; nothing here authorises live adoption, owner acceptance or a physical-phone claim.
