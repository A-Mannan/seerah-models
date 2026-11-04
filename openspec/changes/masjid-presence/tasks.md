# Tasks

## 1. Ledger

- [x] 1.1 MAS-045: the King Fahd courtyard umbrellas (folding convertibles of the second Saudi
  expansion), REPORTED, sourced; `EL-umbrellas` element (era 11, from-era); EL-piazza's
  out-of-frame note amended. — Verified when the anatomy probe's register-parity check passes and
  `BATTLE.anachronism()` is empty.

## 2. Engine

- [x] 2.1 `merge.bakeToMesh(root, rough, envInt)` gains the optional reflectance scalar; default
  0 keeps every existing call in every other field identical. — Verified by booting Badr and
  reading `material.envMapIntensity === 0`.

## 3. The present mosque

- [x] 3.1 Umbrellas: baked poles (new `umbrellas` part) + one InstancedMesh canopy (gold-rimmed),
  `open01` driven from the era-11 phase clock; folded at dawn, open by mid-phase; a scrub plays
  the morning. — Verified by stills at t 0.15 / 0.45 / 0.8 and a scrub sweep.
- [x] 3.2 Modern minarets (era ≥ 10): square base, tapered shaft, green glass balcony bands,
  lantern crown, gold crescent. — Verified by close stills at 1440 and 390.
- [x] 3.3 Gate pavilions on the modern walls with pyramid caps and gold crescents; the north gate
  larger. — Verified by stills.
- [x] 3.4 The green dome: gilded drum band, pointed green profile, gold crescent finial. —
  Verified by stills at the dome and present eras.
- [x] 3.5 The marble apron renders in era 11 (the register gates EL-piazza to the present era)
  with paving grid and inlay bands; the earlier eras unchanged. — Verified by stills and by the anatomy probe (no anachronism).

## 4. Materials and life

- [x] 4.1 Generated PMREM environment + per-part reflectance (modern marble ~0.4, mid 0.12, mud
  0.05, gold 0.9 metal); ground and palms dimmed; other fields untouched. — Verified by reading
  material values and by booting two other fields error-free.
- [x] 4.2 Procedural marble grain (few-percent contrast) + faint bump on era ≥ 10 fabric. —
  Verified visually at the hero angle; no visible tiling.
- [x] 4.3 Instanced walking crowd (era 10–11) with gait bob and yaw waddle, mixed dress, no
  faces, no leader; birds on lazy arcs. — Verified by a moving-frame still pair (positions
  change while paused) and by draw-call readout.
- [x] 4.4 The present era's sun climbs and warms through the phase. — Verified by reading sun
  colour/position at t 0.1 vs 0.9.

## 5. Framing and the build cut

- [x] 5.1 Era-11 hero shot and portrait endpoints recomposed closer and lower; the atlas plate
  re-captured. — Verified by the new plate still.
- [x] 5.2 All eleven eras at 1440×875 and 390×844: zero console errors; the anatomy probe passes
  (transitions, teardown, chamber closure, register parity); frame cost recorded. — Verified by
  probe output.
- [x] 5.3 `node --check`, lint, inspect on the touched page; bump to `build ap` across nine
  pages, `?v=` everywhere, routes regenerated, PROGRESS entry. — Verified when no stale tag
  remains.
- [x] 5.4 Commit locally; no push without owner approval.

## Workflow follow-up

- Archive after owner review. The umbrellas entry is REPORTED and its on-screen note stays
  non-counted. Crowd dress is generic; no named figures, no narration.

## 6. The grade pass (owner's second review)

- [x] 6.1 The southern skyline renders in era 11: MAS-046 (Abraj al-Bait, REPORTED, sourced),
  `EL-city` era-gated with no year asserted on screen — a compressed backdrop, not surveyed
  fabric. Dunes lowered toward it so its base reads on the horizon.
- [x] 6.2 Soft shadow edges (PCFSoft on this page's renderer) with bias and normalBias tuned;
  per-fabric roughness — modern stone holds a sheen, mud brick swallows it.
- [x] 6.3 A dawn sun bloom and drifting clouds; the ground toward the city reads as haze.
- [x] 6.4 Plate re-captured from the north-east with the skyline behind the mosque.
