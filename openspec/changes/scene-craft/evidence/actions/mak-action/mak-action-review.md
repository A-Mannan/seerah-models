# Makkah action subset — private review (mak-action-*)

Scope: MAK-010–013, MAK-014–016, MAK-018, MAK-019, MAK-020, MAK-022, MAK-026.
Method: matched field + close plates at 1440×900 and 390×844, pause/seek at
0.5/1/1.5/2, replay (seek away/back), reduced-motion holds, grounding contacts.
Public source unchanged; only a private copy was modified.

Hashes
- public `app/js/makkah.js` 07366de114af0a4f70d7a3d41dc7a4c601201e5230c49e491190f462186359b9
- candidate `.taste-skill/mak-action-candidate.js` ed899a2e3cc9fcadf70c86690bd50e2085e9f02a87793b7127a7e64d6594aab8
- engine `app/js/engine.js` 89172848acfe91c7575f156366b93d24a441e3290c06665f81e51c16adc40a5e
- static geometry signature (before = after): 5a4e816b, 61 meshes, 162390 verts.
  Kaʿbah/Ḥaram untouched (KW 11.4 / KD 12.4 / KH 10.8 / KB 0.34, Ḥaram ±60/±48).

Validation (completed runs, zero page errors)
- Before (07366…) and after (9d4b84303d6d85408c539179a0838c5043a047d3dd89d49a3408236742aacded):
  36 beat-rows each — same camera at 0.5/1/1.5/2 ×36, replay equal ×36,
  0 clipped labels, 0 console errors, reduced-motion camera held ×12,
  play-at-speed error banner hidden ×8. Label text/visibility stable across
  speeds (≤0.5 px sub-pixel drift on two labels).
- Final candidate tweaks after 9d4… (south endpoint −88→−78, portrait pull to
  [11.5, 6.2, −42]) verified by plates/diag frames; a full re-run timed out in
  headless Chrome under machine load (CDP timeouts only, no page errors).
  Geometry signature is unaffected by those tweaks (camera/plan/labels only).

## Per ledger group

### MAK-010 / MAK-011 — entry columns and passes — FAIL (authored field)
Field t=0.10: focal in frame (desktop NDC +0.78,−0.74) but the upper column is
corner-cropped bottom-right; most of the frame is empty lanes/houses. Label
visible desktop, hidden portrait (collision). Readable only in the close
probe. Counts: colUpper 680 desktop / 380 portrait.

### MAK-012 — upper-pass entry — FAIL (authored field)
t=0.78: focal NDC desktop (+1.23,+1.62), portrait (+6.22,+2.22) — the column
is out of frame in both viewports and its label is hidden. The plate shows
the Ḥajūn banner, the riderless she-camel emblem and the House instead.
Close probe passes (column centred). Exact failure: exit shot aims at the
station, not the entering column.

### MAK-013 — banner at al-Ḥajūn — PASS
Banner pole/cloth/finial in frame both viewports (desktop −0.57,+0.12;
portrait −0.08,+0.25), event + unit labels visible; close plate clear.
Camel and tent present, no rider/person. Small at field distance, but reads.

### MAK-014 / MAK-015 / MAK-016 — al-Khandamah — PASS after candidate fix
Before: roof-level survey; die-hards a strip between houses (~80 men);
Khālid's column front moves −128→−99 m during the fight window and only
arrives after the die-hards vanish (hidden t≥0.82); the two martyr markers
are swallowed by the lane crowd.
Candidate (only change): lane-mouth camera at street height, south column
front-loaded to arrive 0.36 with endpoint [10,−78] (front ≈2 m from the
die-hards by t=0.32 — spear range), phase-4 label anchors lowered to street
height, column name yields after t=0.22. After: two facing masses in the
lane, both white martyr flags flanking the line, labels over the action,
fight gate 0.66 inside 0.14–0.64. Counts preserved: die-hards 80, markers 2,
south column 760/440. No bodies, horses or faces — markers only.

### MAK-018 — idols brought down — PASS (representative)
24 abstract stelae fall outward in a wave: 3 touched at t=0.18, 24 touched at
t=0.35, 24 fallen by the tawāf beat. No striker, no figure, no idol imagery
beyond carved slabs; the label carries the sirah's 360 count (render:
approx). Not 360 instances — deliberate representative ring, count preserved.

### MAK-019 — ṭawāf — FAIL (action absent)
Both viewports, field and close: Kaʿbah, worn mataf ring and corner in frame,
label visible — but nothing circuits. No camel, no pointer, no motion on the
ring. The corner stone reads at close range; the act does not exist.
Unsatisfiable without an owner-accepted riderless-camel emblem decision;
rejection preserved (no person/Prophet depiction added).

### MAK-020 — the key — FAIL (authored desktop), object itself sound
t=0.27 desktop: key focal NDC y=−1.74 (below frame), label hidden; the shot
ends on the Ḥaram paving. Portrait: in frame (−0.70) with label, but the key
is a few pixels at the lower edge. Close probe: key large and clear on its
plinth, grounded, door closed. Exact failure: authored desktop camera never
lands on the key inside its label window.

### MAK-022 — adhān pennant — PASS
Roof pennant in frame both viewports at t=0.08 (desktop +0.39, portrait
+0.13), label visible; close plate clear. Marker only — no figure on the roof.

### MAK-026 — pledge at Ṣafā — FAIL (gathering absent)
Ṣafā hill, white standard and label are in frame both viewports, but the
pledge is not staged at the hill: the people of Makkah stand as a distant
block at [8,−32], and the men-then-women sequence never plays at Ṣafā's foot.
Exact failure: no gathering at the focal subject.

## Verdict

Makkah action subset: **does not pass**. Genuinely satisfiable and verified:
MAK-013, MAK-014/015/016 (after the private fix), MAK-018 (representative),
MAK-022. Exact failures preserved: MAK-010/011 framing, MAK-012 exit shot,
MAK-019 absent circuit, MAK-020 desktop key framing, MAK-026 absent pledge.
Camera-only reframing could rescue 010/012/020, crowd restaging could rescue
026, but 019 needs a depiction decision outside this mandate. The 8.5 action
pass remains multi-field.

Evidence: `.taste-skill/mak-action/mak-action-before.json`,
`mak-action-after.json`, `mak-action-before-validation.json`,
`mak-action-after-validation.json`, plates `mak-action-*.jpg` (56 per mode);
probes `.taste-skill/probe-mak-action-audit.mjs`,
`probe-mak-action-validate.mjs`, `probe-mak-action-final.mjs`;
candidate `.taste-skill/mak-action-candidate.js`.
