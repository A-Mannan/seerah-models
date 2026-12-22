# Hijrah walking-scale station review

Recorded 2026-11-27 · scene-craft **4.5 / 5.3**. Private served-source candidate only; `app/js/hijrah.js` and the public route were not edited or wired to the builder.

## Reproducibility

- Builder: `.taste-skill/scene-craft-hijrah-stations.js` — SHA-256 `75111bf7e8bd4593cc8930a0618a33b72465c4a40435c9ee1fb47d75c2bfadd5`.
- Probe: `.taste-skill/probe-scene-craft-hijrah-stations.mjs` — SHA-256 `ea6de7a2e0f8af809ccb71cc19113e54f094f52e0caa4c0b9d9380e2861f6943`.
- Public source under test: `app/js/hijrah.js`, SHA-256 recorded independently in [`before.json`](before.json) and [`after.json`](after.json).
- Fourteen final captures: seven stations × 1440×900 / 390×844. The earlier defective candidate and obstructed-camera evidence is retained under [`superseded/`](superseded/), not presented as a pass.

## Repairs and measured results

1. **House footprint / NaNs.** The old private `blockGeo()` emitted seven perimeter points but indexed eight. It now emits the missing eighth chamfer point, closes both caps and conforms only the duplicated bottom-ring vertices to evaluated terrain. Sixteen sampled house-foot vertices across the Qubāʾ and Abu Ayyub houses have a maximum absolute support error below **0.00000006 m**; roof/wall-top positions and authored X/Z footprints are unchanged.
2. **Wrong skin substitution.** The broad first-match `SphereGeometry(1,10,8)` replacement could reach `goatAt()` before the waterskin. The candidate now replaces the exact `var skin = …` statement. No goat, count, location or ledger role is changed.
3. **Mat coordinate space.** Contact records now use final world height `heightAt + lift`, not the geometry's pre-parent local offset. Seven samples report 25 mm ground clearance, plus the authored free-edge fold up to 50 mm; residual arithmetic error is below 0.0000000000000002 m.
4. **Tripod feet.** Each foot is transformed to world space, seated at its own terrain height and transformed back before the pole is built. All three feet report **0 m** support error; leg lengths follow the terrain instead of forcing one parent plane.
5. **Vessels and jars.** Lathed vessel/bowl/skin/jar bases are seated against evaluated support geometry. Seven bases report **zero minimum clearance and zero penetration**. On sloping support, the opposite side of a flat base has a measured gap of **0–0.0319 m**; it is supported at the high contact rather than sunk to hide the slope.
6. **Thawr evidence camera.** A centre ray identified a rock 0.36 m from the old camera after keep-out resolution. The replacement camera sits on the actual cave-mouth axis; both viewport centre rays now reach the cave at **6.88 m**, with no near-rock obstruction.
7. **Closed cave.** The rectangular closure is privately replaced by an irregular sealed `ShapeGeometry` mouth. It is not a room or an open interior. `BATTLE.cave()` remains `empty:true`, `web:false`, `dove:false`, `HIJ-014 UNKNOWN`; no Prophet, person, animal or new event was introduced.

Every final row reports **zero console errors** and `nonFiniteMeshes: []`. Desktop and portrait candidate renders retain the baseline draw-call count at each sampled station and add **937 triangles** to the merged frame, not 937 per prop.

## Visual review — not yet accepted

The repaired lathes, stable houses and grounded equipment are improvements in the matched plates. The three weakest remaining results are:

1. **Thawr's sealed mouth is still too dark and graphically severe at walking scale.** Its contour is no longer a rectangle, but the rim/bench relationship needs another sculptural pass or rejection; numerical closure is not a beauty pass.
2. **The Umm Maʿbad tent cloth masks part of the mat/vessel arrangement in the close review.** The objects are grounded, but the authored focal composition needs a better sightline without moving the event stations.
3. **Qubāʾ / Abu Ayyub close-ups remain underexposed and visually cramped.** The candidate does not change the dawn grade or invent interior lighting, so this remains a composition/material-readability limit.

**Decision:** retain privately for further craft review. Tasks **4.5 and 5.3 remain open**. No owner visual acceptance, live substitution, full-route regression or physical-phone measurement is claimed.

## Follow-up sightline and closure attempts · 2026-11-30

Fixed public source: `80cfe7f3005fa8a073a1bea855514ef92fe27ba425be94987ad705173db73817`. The previous builder remains SHA-256 `75111bf7e8bd4593cc8930a0618a33b72465c4a40435c9ee1fb47d75c2bfadd5`; all 33 contact records and the closed/empty cave API remain intact, with zero console errors and zero non-finite meshes in both follow-up matrices.

- **Rejected radial backing.** [`refine-comparison-desk.jpg`](refine-comparison-desk.jpg) and [`refine-comparison-phone.jpg`](refine-comparison-phone.jpg) test a three-ring sealed rock backing (rejected builder SHA-256 `57ef599e760c64f9412a5d192e922a8d8295c4cfa78c528e0d0eb50f4e4184cf`, preserved separately). It reads as a pale flat sheet, not a cave mouth. It is not active in the retained builder.
- **Thawr remains unaccepted.** [`seal-comparison-desk.jpg`](seal-comparison-desk.jpg) and [`seal-comparison-phone.jpg`](seal-comparison-phone.jpg) reduce the original sealed dark contour behind the existing rock splinters. This is less severe than the radial sheet, but the mouth and bench are still too dark and graphically hard at walking scale. Neither closure experiment is a visual pass.
- **Retain the low Umm Maʿbad sightline privately.** The 0.50 m eye-height, front-axis camera finally shows the vessel and bowl together at both viewports without moving the mat, tent or props. The tent cloth remains a strong foreground diagonal, but the arrangement can now be inspected. See `seal-after-umm-mat-desk.jpg` and `seal-after-umm-mat-phone.jpg`.
- **Retain the wider Qubāʾ views privately, with a lighting limit.** The whole mosque and the house's complete exterior now fit; the door, frond knot and jars are visible in `seal-after-quba-house-desk.jpg` / `-phone.jpg`. The dawn material read is still dark, and no exposure/post-grade change or interior light was added.
- **Abu Ayyub's house close-up is rejected.** The oblique attempts hit pylons; the final centre-aisle captures [`desktop`](abucam-abu-house-desk.jpg) and [`portrait`](abucam-abu-house-phone.jpg) remove that obstruction but are too close to the door to explain the house. The wider gate view remains useful; the house still needs a supported exterior composition rather than another crop.

These are targeted sightline improvements, not completion of the station family. Thawr, Abu Ayyub, the remaining material-readability review, owner acceptance and all adoption gates stay open. No public file was edited.

## Station craft follow-up · `stations2-*` · 2026-12-09

See [stations2-review.md](stations2-review.md) and the 16 matched station plates. Public source was served privately and remained unchanged.

- **Thawr:** the flat mouth is now a sealed six-ring shallow rock socket with an irregular lip and broken overhang; the bench stays empty and no interior/web/dove is represented. Closure and silhouette pass; the value remains dark, so the previous brightness complaint is only partly answered.
- **Umm Maʿbad:** the tent’s east skirt is rolled/tied, clearing the full mat, vessel, bowl and skin; the mat/vessel view and fire tripod pass. The rear remains closed.
- **Abū Ayyūb:** the gate-framed 9.4 m entrance now reads as a closed timber door with reveal, threshold and jar. The 6.7 m centre-aisle crop remains rejected; the full house mass is still not explained from that eye-level position.
- All 16 rows have zero console errors and unchanged draw calls. **4.5 remains open** for the full exterior reading, Thawr’s material value, owner acceptance, full route regression and phone evidence.
