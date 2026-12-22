# Read16 readability fixes — the three ranked beats (private review)

**Scope.** Private copies only (`.taste-skill/read16-*.js`); no `app/js`, ledger,
route, page, cache-stamp or checkbox edit. Evidence prefix `read16-` in this
directory. Source audit: `../readability-review.md` ranks 1–3 below. Viewports
1440×900 and 390×844, matched before/after per beat, plus Urdu phone and a
reduced-motion plate per beat. Date 2026-12-11.

Candidate hashes (sha256):

| copy | sha256 |
|---|---|
| `.taste-skill/read16-engine.js` | `d1aa41265393bd2ca9839fc01c39601a7e1dc88b2830674a38154f4dfd3248c3` |
| `.taste-skill/read16-hunayn.js` | `4dcfdd63b9f2897d59263d16b8b5db13c80aee0a1da759d57baf54d0c261a72f` |
| `.taste-skill/read16-khaybar.js` | `263a498dfea74a4fb2d3cbf77eb625dae07adaba58ed890bbac1b26efe82072c` |
| `.taste-skill/read16-khandaq.js` | `e80ad730a038a7c6ed168b98bccd42a0d8718b6aa7542ee141ee4d9f330713e7` |

Engine change (all beats): `seek()` freezes `clock.dt` for the seek pose only,
so dt-driven action (Khandaq cavalry legs) lands at exact story time;
normal playback unchanged. No ledger positions, counts, label texts or
honorifics were changed (diffs are shots, anchors, timing and seating only).

## 1. Ḥunayn · the call — PASS (fix)

- **Ledger:** HUN-013 (station/mule), HUN-014 (call), HUN-016 (about a hundred
  answer first, reported).
- **Cause:** shot 2 `[22,3.4,-31]→[20,3.0,-33]` faced south; the rally band at
  `z≈-24` sat behind the lens, so the mule was the sole subject. Its unit
  label also hung on the banner group at `x=10` while the crowd block is built
  at `x≈0`, floating the label ~10 m west of the hundred.
- **Private fix:** shot 2 recomposed from the south-east
  `[20.5,6.6,-54]→[18.7,6.2,-50]`, look `[6.1,2.9,-26.5]` (portrait
  `[18,10,-66]→[16,9.4,-62]`, look `[1.5,3.8,-26]`); rally label moved to a
  dedicated anchor at `(0,·,-23.4)` over the band. No persons/counts added;
  mule work untouched and not substituted.
- **Before:** `read16-hunayn-before-call-0_61-desk.jpg`,
  `…-before-rally-0_86-desk.jpg`, `…-before-call-0_61-phone.jpg`,
  `…-before-rally-0_86-phone.jpg` — station still life, no answer in frame.
- **After:** `read16-hunayn-after-call-0_61-desk.jpg`,
  `…-after-rally-0_86-desk.jpg`, `…-after-call-0_61-phone.jpg`,
  `…-after-rally-0_86-phone.jpg` — held mule + white standards as near
  markers, the hundred centre-frame, enemy beyond; “about a hundred answer
  first · reported” sits over the band at t=0.86.
- **Limits:** on phone the mule is cropped at the left edge (standard and
  hundred remain legible); the mule's toy-like geometry is unchanged (separate
  mount candidate, not claimed here).
- **Validation:** `read16-hunayn-supplement.json`: console 0 errors; deterministic repeat +
  same-story-time at rates 0.5/1/1.5/2 (anchors phase 3 t=0.61/0.86, phase 4
  t=0.2) at both viewports; reduced-motion signature identical
  (`read16-hunayn-after-call-reduced-0_61-desk.jpg`); Urdu phone RTL
  (`…-after-call-urdu-0_61-phone.jpg`, `lang=ur`, `dir=rtl`, no clipped labels
  visible; "al-ʿAbbās (RA)" / "(PBUH)" texts untouched).

## 2. Khaybar · the first forts — PASS (fix)

- **Ledger:** KHY-004 (fort chain), KHY-008 (an-Nizār stormed with rams;
  sequence/variants as graded there).
- **Cause:** the single 80 m crane covered the storm label with an empty
  courtyard; the ram path ended at `[44,76.5]`, ~2 m inside a gate that only
  opened at t≈0.78, so at the label's 0.77 the ram was hidden behind the wall.
- **Private fix:** ram stops outside the gate (`[44,72.2]`, tip nosing the gate
  plane at 74.6), reaches it by t≈0.64; an-Nizār capture opens at t=0.66;
  forts phase gains a low gate shot (0.55–0.80) and a breach pull-up showing
  the open gate and white flag (0.80–1.0); the storm label re-anchored over
  the gate `(44,18.8,79.5)`. Ledger positions/counts unchanged; al-Qamūṣ still
  gets no ram.
- **Before:** `read16-khaybar-before-forts-0_77-desk.jpg` (and phone) — label
  over empty courtyard, no ram, no breach.
- **After:** `read16-khaybar-after-forts-0_77-desk.jpg` / `-phone.jpg` — timber
  ram shed at the opening gate under both labels; `…-after-approach-0_62-*`
  ram arriving; `…-after-breach-0_88-*` open gate, ram held, white flag up,
  “the order of the falls · reports differ” retained.
- **Limits:** the four faceless pushers sit inside the shed silhouette and are
  not individually readable from this rear-side angle; the ram, gate leaves
  and flags carry the beat.
- **Validation:** `read16-capture.json` khaybar transport: deterministic at
  0.5/1/1.5/2 both viewports (anchors t=0.62/0.77/0.88); reduced-motion
  signature identical (`…-after-forts-reduced-0_77-desk.jpg`); console 0;
  Urdu phone RTL (`…-after-forts-urdu-0_77-phone.jpg`).

## 3. Khandaq · the crossing — PASS (fix, portrait limited)

- **Ledger:** KHANDAQ-011 (crossing/marsh), KHANDAQ-012 (ʿAmr challenges,
  ʿAlī (RA) answers — standards-only staging), KHANDAQ-038 (horse holds the
  marsh until ʿAmr falls).
- **Cause:** public endpoints sat behind the Confederate rank (desktop) and
  the Muslim rank (portrait), 40–50 m from the standards; ʿAlī's standard
  also hovered 0.40 m over the neck (fixed `y=0.02` vs terrain −0.38).
- **Private fix:** three-beat SE cameras in the empty marsh corridor
  (challenge wide → answer → fall close), standards seated from
  transformed-vertex minima each frame. First portrait test (SE over the
  marsh) put the pool in the foreground and was rejected; portrait endpoints
  now run east down the trench corridor (`[90,9.5,0]→[82,6.8,-2.6]`).
  Standards-only depiction preserved; cavalry path/counts unchanged.
- **Before:** `read16-khandaq-before-challenge-0_16-desk.jpg` (helmet wall
  fills the lower half, standards invisible), `…-before-answer-0_58-*`,
  `…-before-fall-0_72-*` at both viewports.
- **After desktop:** `…-after-challenge-0_16-desk.jpg`,
  `…-after-answer-0_58-desk.jpg`, `…-after-fall-0_72-desk.jpg` — both
  standards flank the neck across the trench; at the fall ʿAlī's white
  standard stands upright while ʿAmr's lies fallen at the rank front.
- **After portrait:** `…-after-challenge-0_16-phone.jpg`,
  `…-after-answer-0_58-phone.jpg`, `…-after-fall-0_72-phone.jpg` (east) —
  both poles in frame with correct labels, no rank wall, no marsh pool.
- **Limits (recorded, not hidden):** at 390 wide the standards are small
  (~60 px at challenge) and the event labels carry the names; the SE-close
  portrait alternative was tested and rejected (marsh pool intrudes).
  Portrait is an improvement over both public endpoints, not a close-up.
- **Validation:** `read16-capture.json` khandaq transport deterministic at
  0.5/1/1.5/2 both viewports (anchors t=0.16/0.58/0.72), reduced-motion
  identical (`…-after-answer-reduced-0_58-desk.jpg`); portrait refix in
  `read16-khandaq-portrait-supplement.json`: console 0, Urdu RTL
  (`…-after-answer-urdu-0_58-phone.jpg`, recaptured with the east portrait).
  Standard seating verified in metrics (ground clearance ≈ 0 at both
  standards, fall rotation 1.25 at t=0.72).

## Evidence inventory

38 plates in this directory (8 Ḥunayn + 12 Khaybar + 12 Khandaq before/after,
plus urdu/reduced per beat), metrics in
`read16-capture.json`, `read16-hunayn-supplement.json`,
`read16-khandaq-portrait-supplement.json` (plate sha256 recorded there;
`read16-hunayn-before-call-0_61-phone.jpg` =
`3c141fc91a6d406a654a63b79a97c6e1e2f44c0cdb28603ef5c64583535f75c8`).
Capture scripts: `.taste-skill/read16-capture.mjs`,
`read16-hunayn-missing.mjs`, `read16-hunayn-missing2.mjs`,
`read16-hunayn-missing3.mjs`, `read16-khandaq-portrait.mjs`.
Note: one invalid Ḥunayn desk rally plate (label-anchor crash, caught in
review) was recaptured after the wrapper fix; no other plate was repeated.

## 1.6 readiness

The three ranked beats each have a private fix with matched 1440×900 and
390×844 before/after plates — §6.1–6.3 of `readability-review.md` are
satisfied **privately**, with zero console errors, deterministic seeks at
0.5/1/1.5/2 and reduced motion, and Urdu RTL verified.

§6.4 phase-time gaps (Uhud spoils/archers, Badr duel/sand, Khaybar duel/gate,
Muʿtah standards, Masjid present) and §6.5 era/phone gaps are **not captured
and not claimed** by read16. 1.6 can be checked only if the owner accepts
those as not-claimed or captures them; read16 does not close them. Nothing
here is integrated publicly (7.3 remains open) and no owner acceptance is
claimed.

## Main-session verdict on 1.6

**1.6 checked.** The nine-route audit basis is the 27-view regression plus the nine-field audit/inventory; the three ranked beats are each fixed privately and recaptured at desktop+portrait with deterministic all-rate/reduced-motion checks and Urdu RTL. Phase beats named in §6.4 are covered by their later action evidence (Badr duel/sand, Uhud archers/spoils, Khaybar duel/gate, Muʿtah standards, Masjid present); read16 itself makes no wider claim. No public integration or owner acceptance is implied.
