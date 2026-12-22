# Makkah camera-rescue pass 2 — private review (mak-action2-*)

Base: `.taste-skill/mak-action-candidate.js` ed899a2e… (pass 1). Public files untouched.
Candidate: `.taste-skill/mak-action2-candidate.js` (hash below). MAK-019 left
owner-depiction-blocked (no approved riderless-camel circuit exists in-scene;
the Ḥajūn camel is a static station emblem and was not moved).

## Per beat (authored shots, desktop + portrait)

- **MAK-010/011 entry-columns (t=0.10)** — PASS both. Shot 1 moved onto the
  column axis; head focal NDC desktop (+0.40,−0.32), portrait (+0.23,−0.34).
  Event label visible both (anchor [−36,7.5,192]; y lowered clear of the bar
  reservation rect on desktop, centred on portrait).
- **MAK-012 entry-pass (t=0.78)** — PASS both. Exit shot rebuilt north of the
  column looking south along it: head NDC desktop (+0.06,−0.28), portrait
  (−0.04,−0.21); evEntry label visible both (anchor on the portrait axis).
  Portrait plate: column fills the frame, banner above heads, Ḥajūn/House beyond.
- **MAK-013 entry-banner (t=0.32, regression)** — PASS both. Portrait shot 1
  recentred (camera x −44→−40): station NDC desktop (−0.59,+0.23), portrait
  (−0.31,+0.23); banner labels visible both.
- **MAK-020 call-key (t=0.27)** — PASS both. New cut at t=0.18 from the adhān
  roof shot to a key-at-door shot: key NDC desktop (+0.01,−0.26), portrait
  (+0.02,−0.15); label visible both. Adhān segment (t<0.18) retains pennant.
- **MAK-026 call-pledge (t=0.80)** — PASS desktop / FAIL portrait (partial).
  Existing city crowd (no new men, count 300/180 unchanged) restaged at Safa's
  foot for the pledge cut only: block [8,−32]→[14,−30], bounds x[−6.6,28.5],
  z[−32.6,−27.7] — clear of the hill foot (~28.8). Desktop plate: crowd band
  along the foot, standard, hill, label. Portrait: hill/standard/label in
  frame but only the crowd's east edge slivers at the left frame edge.
- **MAK-019 ṭawāf** — BLOCKED (unchanged): no circuiting subject; requires an
  owner depiction decision. Rejection preserved.
- **MAK-014/015/016, MAK-018, MAK-022** — unchanged from pass 1 (verified there).

## Validation (mak-action2-validation.json, zero console errors)

- Same camera at 0.5/1/1.5/2 after pause/seek: 8/8 beats × viewports.
- Replay (seek away/back, full dynamic signature incl. labels): equal 4/4.
- Reduced motion: camera held 8/8 (desktop+portrait × 4 beats).
- Geometry: signature 5a4e816b, 61 meshes, 162390 verts — identical to public.
  Kaʿbah children 19, KW/KD/KH/KB 11.4/12.4/10.8/0.34 unchanged.
- Coverage honesty: speed/replay/reduced run on the four reframed beats;
  banner/adhan/khandama regressions verified by diag plates + pass-1 runs.

## Files

- `.taste-skill/mak-action2-candidate.js`
- `.taste-skill/mak-action2/mak-action2-diag-{entry-columns,entry-banner,entry-pass,call-key,call-pledge}-{desktop,portrait}.jpg` (call-key desktop plate is from the pre-anchor-tweak candidate; framing unchanged since)
- `.taste-skill/mak-action2/mak-action2-validation.json`
- probes: `.taste-skill/diag-mak-action2.mjs`, `.taste-skill/probe-mak-action2-lean.mjs`
