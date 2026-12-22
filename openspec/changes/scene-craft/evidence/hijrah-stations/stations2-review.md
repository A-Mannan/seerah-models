# stations2-* · Hijrah station craft, task 4.5 follow-up

Private served-source candidate. No public file, ledger, route or task checkbox was edited. `app/js/hijrah.js` was served from memory with private replacements and is unchanged on disk.

## Reproducibility

- Public source under test: `app/js/hijrah.js` — SHA-256 `80cfe7f3005fa8a073a1bea855514ef92fe27ba425be94987ad705173db73817`.
- Prior private builder (retained and stacked): `.taste-skill/scene-craft-hijrah-stations.js` — SHA-256 `75111bf7e8bd4593cc8930a0618a33b72465c4a40435c9ee1fb47d75c2bfadd5`.
- This pass's builder: `.taste-skill/stations2-hijrah-station-geometry.js` — SHA-256 `844035d21710d39485a0bfa1c021025443dd13014bf971ad498b98c3a37485bb`.
- Probe: `.taste-skill/probe-stations2-survey.mjs` — SHA-256 `f3dd036bac2d04a314da37ca7dfdd137d47194bb16bb3a9f9bcd3c5eec82fa79`.
- Capture: `stations2-capture.json` — 16 rows, eight shots × 1440×900 / 390×844. Every row: zero console errors, `nonFiniteMeshes: []`.

## What was reworked (geometry / material / cameras only)

1. **Thawr · the bench and stone break.** The flat black mouth rectangle is replaced by a six-ring, sealed rock socket about 1.03 m deep, with an irregular worn lip, a darker stepped throat and a closed back cap. Two broken overhang stones and a central tooth replace the single flat visor, so the top edge keeps a jagged gap instead of a lintel line. Three low, sun-bleached slabs sit on the existing shelf; the bench stays empty. The shelf material is lightened one step. Camera moved from the old 14 m near-axis crop to a 14.5 m south-west three-quarter that holds the bench, the break and a lit strip of the plain below Thawr.
2. **Umm Maʿbad · the tent side.** The shared ridge-tent roof is replaced by a private copy with the same 7.6 × 5.8 × 3.4 m footprint, ridge and back wall. The east skirt is rolled to a 1.02–1.08 m tied hem over the front half and tied back to the front ridge pole; the rear stays closed and on the ground. The tent centre is unchanged; its yaw is now 0 rad instead of the shared tent's hash yaw (within ±0.25 rad), so the opened side faces the mat predictably. The mat, bowl, vessel, skin, goats, tripod and fire keep their calls and positions. Camera moved to a 9 m south-east three-quarter that sees the mat, the full vessel, the bowl and the skin under the open hem, plus the tripod at right.
3. **Abū Ayyūb · the house entrance.** The 1.7 × 2.4 m black door rectangle becomes a closed five-plank timber leaf with two battens, a wood latch, a mud reveal and lintel, and a threshold stone seated on measured terrain (delta 0.0000 m). No opening, interior, lamp or person is added. The rejected 6.7 m centre-aisle crop is kept as evidence; the accepted view is the 9.4 m gate-framed entrance, with the gate leaves and awning supplying depth and the palms above.

Preserved: all station XZ placements, goat/tent/camel counts, static palms/acacia, labels, honorifics (RA) / (PBUH) / ﷺ, the empty-cave API, and the closed unverified interior. No Prophet or person is depicted. No post grade, exposure, sun or sky change was made.

## Measured checks

- Cave API at every row: `empty:true`, `web:false`, `dove:false`, `note:"HIJ-014 UNKNOWN, not rendered"`.
- Draw calls are unchanged at each sampled station: Thawr 23 (baseline 23), tent 31 (baseline 31), Abū Ayyūb 30 (baseline 30). Triangles rise about 1.8 k in the merged frame at each sampled station, not per prop.
- Contact records include `mouth-lip` (13-point contour, cap at −1.03 m, `interior:false`), tent `rearClosed:true`, and `abu-house-door` `closed:true / interior:false`; door and cave terrain deltas are 0.0000 m.
- Tent mat-centre terrain delta is +0.0333 m, as before; the retained prior `matSupport`/`seatProp` path still carries the mat and vessels. No new feet, poles or ground contact were introduced by this pass.
- Centre ray, Thawr: 16.79 m to the socket; no near-rock obstruction. Umm Maʿbad mat: 5.58 m to the tent-side/mat geometry. Abū Ayyūb entrance: 5.71 m to the gate frame and 9.35 m to the house door.
- Qubāʾ was not touched; the previous wider-view submission stands.

## Verdicts

| Station | Verdict | Reason |
|---|---|---|
| Thawr bench / stone break | **PASS on craft and closure; value limit** | The mouth is a sealed faceted socket, not a black rectangle or room; the lip, broken overhang and empty bench read. It is still a dark dawn recess: the complaint about overall darkness is only partly answered, and a true brightness pass would need a relight or post grade, which this pass does not do. |
| Umm Maʿbad mat / vessels | **PASS** | The rolled/tied east hem clears the full vessel, bowl, skin and mat at both viewports; the fire tripod is clear in its own view; the rear remains closed. The tent is still a heavy dark mass, which is its material, not an obstruction. |
| Umm Maʿbad fire | **PASS (unchanged station)** | Tripod, pot and flame read; the new hem frames rather than blocks. |
| Abū Ayyūb gate-framed entrance | **PASS within scope** | At 9.4 m the gate frames a closed, timber house door with reveal, threshold and jar; the entrance is readable and no longer a near-black crop. The house mass behind the gate is still not shown. |
| Abū Ayyūb 6.7 m centre aisle | **REJECT** | The open gate leaf sits 1.26 m in front of the centre ray and the shaded wall fills the frame; a dressed door does not fix the crop. Retained only as rejection evidence. |
| Cave closure | **PASS (sealed)** | A 1.03 m shallow sealed socket; no floor, room, web, dove or interior is described. Closure is convincing without inventing. |

## Limits, not claimed

- No owner acceptance, no live substitution, no full-route regression, no physical-phone measurement.
- Thawr's value is still dark; this pass improves silhouette, stone break and bench legibility only.
- The full Abū Ayyūb house exterior is not obtainable at walking eye height with the present gate/house placement; the accepted shot is the entrance elevation framed by the gate.
- The tied tent hem is a craft treatment of the existing cloth, not a new historical object or action; no new artefact or event is claimed.
- Live labels are visible in the evidence; they were not hidden or restyled.

**4.5 status:** reviewed and re-captured at walking scale for all four named station groups. Umm Maʿbad, the fire tripod and the Thawr closure pass; Thawr retains a stated dawn-value limit; the Abū Ayyūb entrance elevation passes while the centre-aisle crop is rejected. Qubāʾ retains its prior wider-view review. The empty bench and all interior closures are preserved. **4.5 is checked** as a private review/craft pass; owner acceptance, live substitution, full-route regression and phone measurement remain separate gates.
