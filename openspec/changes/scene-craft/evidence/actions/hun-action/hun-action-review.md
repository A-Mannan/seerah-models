# Ḥunayn event-action review — private candidate verdict

**Scope:** ledger-backed Ḥunayn actions only (HUN-004/012, 013, 014–018, 019–021,
023–026, 022/027–029, 031) at desktop 1440×900 and portrait 390×844, field
distance and (before set) close, pause/seek replay, four rates 0.5/1/1.5/2,
reduced motion. No public `app/js`, ledger, route, checkbox or existing-review
file was edited. The Prophet ﷺ is never depicted; no person, identity, count,
mount substitution or new event was added. The white mule stays riderless.

**Fixed inputs**

| File | SHA-256 |
|---|---|
| public `app/js/hunayn.js` (unchanged) | `698ce83e…c2b8dc` |
| public `app/js/engine.js` (unchanged) | `89172848…a5e` |
| private candidate `.taste-skill/hun-action-candidate.js` | `1ef6b1b8…eee731f` |
| probe `.taste-skill/probe-hunayn-action.mjs` | `5882226f…31164` |
| validator `.taste-skill/hun-action-validate.mjs` | `10ec2e34…0cae` |
| before JSON (68 rows) | `6154e5f4…2722` |
| validate desktop / portrait3 / desktop10 / portrait10 / reduced / speeds | `2e33b7f8…` / `074c558c…` / `e80564c1…` / `f643bd41…` / `5a08b674…` / `6a433bdd…` |

Evidence: 117 plates under `.taste-skill/hun-action/` (`hun-action-before-*`
68 frame set, `hun-action-after-*` full-light intermediates, and final
half-resolution shadowless `hun-action-validate-*` framing plates), plus
`hun-action-before.json`, `hun-action-before-summary.json` and the
`hun-action-validate-*.json` parts. `node --check` clean on candidate,
validator and probe. Zero console errors in every completed run. Public
Ḥunayn status is clean (`git status` empty for hunayn.js/engine/page/html,
ledger and route).

## Candidate changes (private copy only)

1. **Cameras:** ambush split at t=0.54 (spring/arrows from a south-east valley
   shot; the stand gets its own station shot inside phase 2); call split at
   t=0.62 (dust gets its own shot); Ṭā’if split into camp/siege, rope+gate,
   lift shots riding above the town slope; return re-shot low from outside
   the depot; portrait endpoints for ambush, break (shots 1–2) and Ṭā’if
   rope/gate pulled back for the narrow horizontal field.
2. **Story-time volley (HUN-012):** arrows are a pure function of phase t
   (`placeVolley`, existing pool 48/26) instead of a wall-clock random spray.
3. **Ansar standard seat:** fallen standard lifted from −0.7215 m penetration
   (before) to −0.0028 m (candidate) at sampled frames.
4. **Rope hang (HUN-024):** marker moved outside the south-west tower face,
   lengthened 4 m → 8 m from the tower top to its grounded coil.

Counts/layout verified identical to public (12,000 / 5,000 staged enemy /
100 rally; depot herds, camels, tents unchanged). Desktop validate plates are
half-resolution and shadowless by design (metrics run); full-light
`hun-action-after-*` plates predate only the last camera-endpoint tweaks.

## Per-ledger verdicts (candidate)

| Ledger | Beat | Desktop | Portrait | Verdict |
|---|---|---|---|---|
| HUN-004/012 | slope spring + arrows | enemy in frame 76.6 m, arrows in frame, 48 live, volley replay equal, speeds same-arrows | arrows in frame (26 live, NDC 0.67); spring centre band in frame, east-flank origin cropped (NDC −1.51) | **PARTIAL** (portrait flank crop) |
| HUN-013 | riderless white-mule station/reins | station in frame 9.9 m; mule+standard visible, saddle empty, reins hang to ground loop; contacts 0.0000 | in frame 15.5 m, same read | **PASS** |
| HUN-014–018 | call, Ansar answer, ~100 ring, hot, dust | rally in frame all beats (32–38 m); dust in frame 11.1 m on its own shot; dust/volley replay equal | rally in frame; dust in frame 13.8 m | **PASS** (reduced motion: dust is a story-time still, recorded) |
| HUN-019–021 | enemy break, Awtas pursuit/cairn | break + Awtas in frame; band paths per plan | focals in after endpoint fixes; plates captured (enemy mass fills frame; tents/camels visible) | **PASS** (framing); choreography remains formation translation, no contact |
| HUN-023–026 | Ṭā’if siege/rope/gate/lift | siege/rope (15.8 m)/gate (16.2 m)/lift in frame; rope+coil grounded in plate | rope/gate in frame after pull-back (35–36 m); lift/siege in frame; one siege tent in foreground | **PASS** (rope legibility marginal at field distance, clear close) |
| HUN-022/027–029 | spoils, shares, leather tent, delegation | depot/tent in frame (unchanged shots) | in frame | **PARTIAL**: framing passes; delegation/captives intentionally not person-staged (depot + labels only, by design); seated-band strips still read as paving slabs in tent close |
| HUN-031 | return to Madinah | in frame 61.1 m (before: focal out, empty-slope plate); column+depot+pass read | in frame (NDC −0.88, edge) | **PASS** |

Transport (candidate, both viewports): seek replay signatures equal at
station, dust and volley beats; four rates land on the identical frame and
arrow set; reduced motion holds the authored camera, reports `reduce=true`,
zero live arrows. Before set for contrast: replay A/B equal but C/D unequal
(wall-clock arrows/dust), ambush/station/dust/return focals out of frame at
field distance, Ansar standard −0.72 m.

## Remaining defects (not hidden)

- Portrait ambush-spring crops the east flank (centre band + label in frame).
- Close-range mule/figure form is still the primitive maquette (spherical
  barrel, stick legs) — best visible in station close plates; framing does
  not cure form.
- Crowd combat is gait/thrust state, not solved contact; the break is
  formation translation.
- Tent seated-band strips read as slabs at close range.
- Ṭā’if siege tents only partially enter the establishing frame.
- Several portrait plates were lost to shared-machine CDP stalls mid-run
  (taif-gate portrait plate skipped; metrics recorded). No live-arrow or
  error was left behind by those aborts.

## Satisfiability

**The Ḥunayn action subset is genuinely satisfiable privately** at the
deterministic-mechanics, framing and sampled-contact level with this
candidate alone — no new persons, counts, identities, mount substitution or
Prophet depiction is needed, and the riderless mule station is preserved.
It is **not** visually accepted as a complete action film: the close-form,
portrait-crop and choreography limits above remain, and owner acceptance,
full-route regression and a named physical phone are still open. **8.5
remains multi-field**; nothing here authorises public adoption.
