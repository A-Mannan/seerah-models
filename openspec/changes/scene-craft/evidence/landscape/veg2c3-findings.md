# Veg2c3 — grove cell 0.050 cost experiment

Recorded 2026-12-11. Private iteration on veg2c2: identical builders/probe except
`GROVE_CELL 0.032 → 0.050` (`.taste-skill/veg2c3-trees.js`, probe `.taste-skill/veg2c3-probe.mjs`).
All 52 after rows rerun; zero console errors; every row `belowMinus5mm = 0`,
`contactBelow = 0`, static hashes stable (same gates as veg2c2-findings.md).

## Numbers (first-shot renderer counters vs live)

| Route | veg2c2 (845 tris/tree) | veg2c3 (622 tris/tree) |
| --- | --- | --- |
| Hijrah | −4.0% / −0.5% | **−9.2% / −5.6%** |
| Khaybar | +13.9% / +11.6% | **+9.4% / +7.1%** |
| Makkah | +12.9% / +12.2% | **+9.1% / +7.8%** |
| Ḥunayn | +1.1% | +0.9% |
| Badr / Uhud / Khandaq / Muʿtaḥ | unchanged (no groves) | unchanged |

Call counts fall slightly (Khaybar 123→119, Makkah 78→74 desk) because fewer
grove variant batches survive culling at some shots; no instance moved/removed.

## Visual trade-off (inspected)

- Khaybar night grove plate (`veg2c3-after-khaybar-grove-desk.jpg`): silhouettes
  still read as palms at field distance.
- Makkah close palms (`veg2c3-after-makkah-palms-desk.jpg`): frond cards shred into
  torn ribbons at city close range — visibly worse than veg2c2's fuller crowns.

## Verdict

Cost improved by roughly a third of the remaining growth but the clause is still
not closed (Khaybar/Makkah ≈ +9%, Badr +8.3% from scrub/hero palms), and the
close-range crown degradation is real. **veg2c3 is not preferred over veg2c2**
unless the owner values the triangle saving over close crown quality; further
decimation would worsen the shredding. 5.2 stays unchecked: the remaining owner
decision is veg2c2 quality at +9–14% route triangles vs veg2c3, alongside the
separate 7.4 device gate. Evidence: `veg2c3-after.json` + 52 plates in this folder.
