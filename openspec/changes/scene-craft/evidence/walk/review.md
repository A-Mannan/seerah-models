# Walk-volume and teardown evidence

## Masjid teardown chamber — control defect confirmed, private fix passes chamber check

Evidence: `mosque/teardown-before.json`, `mosque/teardown-after.json`, and matched open-teardown plates.

- Control: the camera is pushed out when closed, then sits at `[17.5, 2, -10]`, **inside** the closed burial chamber, once teardown is open (all three sampled eras, both viewports).
- Private fix: wall and dome volumes move with their lifted parts; the chamber volume stays at ground. The same camera test is pushed to `x≈14.91`, **outside** the chamber, in all six samples.
- The fix adds no geometry, interior, person or historical claim. The stabilized recapture now reports roof/wall lifts at **33.9/15.95 m** (portrait 34/16) and the chamber part at ground with the camera outside in all six samples, zero console errors.
- Tasks 6.3–6.5 remain open for the remaining era/keep-out review; 6.1 and 6.2 are checked. No public file was edited.

## Cross-field accepted-building keep-outs — partial 4.6 pass

Evidence: `walk/keepout/walk-keepout.json`, `walk/keepout/review.md`, and eight field/viewport plates.

- Private keep-out candidates now cover **Khaybar** forts/satellites and closed gates, **Masjid** walls/doors/chamber/ḥujurāt/roofs/pavilions/minarets, **Hijrah** houses and the sealed Thawr cavity, and **Makkah** houses/great houses/Kaʿbah.
- **52/52** walk/placement assertions pass, **200/200** sampled phase-camera positions remain outside camera volumes, and all eight desktop/portrait rows have zero console errors.
- Gate/door crossings work after capture; closed gates stop the body; the chamber, cave and Kaʿbah cannot be entered; roof/minaret camera teleports are pushed out.
- This is a **partial 4.6 pass**, not the whole task: Qubāʾ/Madinah mosques, other fields’ tents/wells, the Masjid teardown walk, survey-map camera and physical-phone validation remain. Public files were byte-identical before/after.

## Makkah instanced-house walk volumes — limited pass

Evidence: `walk/makkah-walkvol2.json`, `walk/makkah-walkvol2-desktop.jpg`, `-portrait.jpg`.

- The private engine now accepts scene `walkVolumes`; Makkah registers **160** rotated instanced-house footprints, and `MODEL_WALK.info().collisions` reports **160** (previously the walker was given an empty list).
- A sampled house centre reports inside; a sampled clear point reports outside.
- After correcting ground-height handling and the radius double-count, `debugPlace` pushes the house-centre sample to a clear point outside every registered footprint at both viewports. Zero console errors.
- This clears the Makkah instanced-house subset only. Other fields still have zero registered volumes, and a real walked path/shared collision regression is still required for task 4.6.
- No public route was changed.

## Residual cross-field keep-out coverage — 4.6 partial continuation

Evidence: `keepout46/walk46-result.json`, `keepout46/walk46-review.md`, and eight field/viewport plates.

- Qubāʾ (11 volumes) and Madīnah (12 volumes) now have measured walls, roofs, rooms, well and walkable gates/thresholds; Uhud (22), Khandaq (26), Muʿtah (50) and phase-gated Ḥunayn (16/21/15) tents, houses, wells, walls and camp masses are measured from final placements.
- **56/56** assertions pass at desktop+portrait, survey-camera path is **40/40** outside volumes, zero console errors, public sources unchanged.
- Still partial for the full task: Khandaq’s animated storm-tent cloth beyond rest footprint, Ḥunayn herd/animal/figure masses (not buildings), and ground-buried clutter boxes in Uhud/Khandaq are recorded limits. Owner acceptance of that scope remains required before checking 4.6.
