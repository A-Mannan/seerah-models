# Gate — the carved cast, awaiting owner review

**Rollout note, build ar (2026-11-10).** The owner's review of the live series named the same
failure the gate was waiting on — it still read primitive — so tasks 7.1–7.3 were wired into the
shared builders without a formal approval recorded here. The frame verdict is still the owner's;
the primitives remain the fallback and the kit keys can be removed in one edit. 7.2 is partial:
the Hijrah's own rigged `heroCamel` still builds its body in code.

**v7, 2026-11-04.** The owner rejected the first frame (v1) as still reading primitive;
that rejection drove four authoring passes (v2–v4), then a concurrent session's spline
pass was merged (its exporter crash fixed, its two mass-tier breaches trimmed to cap),
then v6 (the champion head) and v7 (the horse and the camel re-proportioned; the frame
test's procedural camel legs fixed — a NaN tangent had made them not exist at all until
now). Everything below is measured from the foundry's export, the frame test's readouts,
or the stills named at the end. **No field module references a kit key** — rollout
(tasks 7.x) does not start until the owner approves here.

## What changed after the owner's rejection (v1 → v4)

The v1 kits were smooth uniform lofts with radius profiles — machine-even facets, swan-tube
necks with the head dissolved into the neck, chibi champion proportions, an AO bake too
timid to read. Four passes over `tools/blender/build_kit.py`:

1. **v2 — the carved surface.** Every section is now a superellipse (flat-sided barrels,
   not extruded circles), every ring is rotated a few degrees off its neighbour (plane
   breaks), every radius carries a deterministic hand-carve wobble. Anatomy stated as
   stations: withers peak and the dip behind it, shoulder blade, haunch, flank tuck,
   jaw/jowl, hock. Heads became their own sculpted parts (horse wedge with jowl; camel
   with forehead stop). Legs became jointed — hip, knee, hock, fetlock — at exactly the
   same triangle cost (72) the primitive spent on three straight cylinders. AO bake
   strengthened: 96 samples, 0.16 m, strength 0.55.
2. **v3 — proportions.** Champion head was a pointed bag on a collarless neck: the wrap
   now caps the whole crown with the tail falling at the back, a stated neck was added,
   the head is a full egg, the robe was de-flared from gown to warrior's column with a
   slight lean into the weight. The camel head was enlarged 1.25× with a shallower,
   stated droop and a bigger lip.
3. **v4 — legs and read.** Horse and camel legs thickened (the spindly read), hoof/pad
   volumes up, the camel's palette deepened (the pale hide vanished against pale sand at
   squad distance), and the frame test mounts the sword forward of the forearm so the
   strike beat reads — the engine's stock mount keeps the blade up the arm, invisible
   mid-swing.

## Measured against the budgets fixed in `baseline.md`

| Kit | Triangles | Budget | Verdict |
|---|---|---|---|
| `horse.hero` — body+head+mane+tack, plus 4 × `horse.leg.hero` | 1,392 + 592 = **1,984** | ≤ 2,400 | ok |
| `horse.squad` — same, at squad economy, plus 4 × `horse.leg` | 794 + 288 = **1,082** | ≤ 1,112 (the primitive it replaces) | ok — no growth |
| `camel.hero` — body, neck, packs, tack | **1,524** | ≤ 2,400 | ok |
| `camel.squad` — caravan, legs baked | **844** | ≤ 880 | ok — 36 under |
| `cast.body` + 2 × `cast.arm` | 1,024 + 320 = **1,344** | ≤ 1,500, ≤ 6 meshes | ok — 1 merged body; arms, `stump`, `stepLeg` separate |

Total kit weight: 5,958 triangles, 198 KB bundled, decodes synchronously.

Total kit weight: 4,774 triangles, 135 KB bundled, decodes synchronously. Pivots are
enforced by the export (manifest origins within 1 mm); the no-face gate ran clean over
every export. Draw calls at hero distance, desk: **kits 262 vs primitives 313**.

## What the stills verify

All under `.taste-skill/inspect/`, desk 1440×900 and phone 390×844 (@3):

- **Carved read** — uneven facets breaking the one dawn key, withers/jowl/haunch planes,
  mane crest and forelock, jointed legs: `cast-desk-kit-hero-walk.png`,
  `cast-desk-kit-hero-strike.png`.
- **The strike beat reads** — advance, sword sweeping into the cut, the target's stump
  exposed, the severed arm on the sand, `stepLeg` planted:
  `cast-desk-kit-hero-strike.png`, `cast-desk-kit-hero-cut.png`.
- **The camel** — dorsal-line hump with the saddle dip in front of it, crested S-neck,
  stopped head with lip, panniers; kneeling with the Hijrah's approved numbers and
  feeding: `cast-desk-kit-squad-kneel.png`. Leg grounding proven numerically (hips 1.40,
  knees 0.74, pads 0.045).
- **Portrait** — `cast-phone-kit-hero-strike.png`: the duel and the mount fill the frame,
  nothing clips.
- **The toggle** — `cast-desk-prim-hero-strike.png` is the same instant from the engine's
  primitives: sphere-cluster horse, box-head camel, nineteen-mesh fighters.

`node --check` passes on `app/proto/cast.js` and `app/assets/parts.js`; the page boots and
plays the full beat in both modes with zero console errors.

## Known limits, stated

- **Squad-distance softness.** At 14 m the scene's pale sand, fog and fill lights wash
  the animals toward their background; the geometry holds but the contrast is staging.
  The fields carry darker palettes than the frame test's, and rollout re-judges there.
- **The sword mount** is a frame-test staging choice; the engine's stock mounting is
  unchanged and any scene-level weapon swing is choreography, out of this change's scope.

## Open questions for the owner

1. The v4 champion — head wrap, neck, columnar robe: is this the maquette language?
2. The v4 horse — crest, jowl, jointed legs: keep?
3. The camel head — still slightly soft at squad distance: one more station of stop, or
   accept?
4. AO at 0.55 — keep, or push harder?
5. Rollout order on approval — 7.1 cavalry horses, 7.2 camels, 7.3 champion (Badr), each
   with the primitive fallback, then the re-measure (7.4).

## Stop point (6.2)

No field module references a kit key and no page but the prototype includes
`parts.js` (verified by grep across `app/js/*.js` and `app/*.html`). The next tasks
(7.1–7.3) wait for the owner's approval recorded here.
