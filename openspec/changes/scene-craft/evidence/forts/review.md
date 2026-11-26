# Khaybar fort review · private battered compound walls

Recorded 2026-11-26. Task 4.3. Raw records: `before.json`, `after.json`.

## Scope and preservation

- Private builder: `.taste-skill/scene-craft-forts.js`; public `app/js/khaybar.js` and `app/js/engine.js` are unchanged.
- Only the compound `cBlock` structural blocks change. The existing shared keep tower, courtyard floors, walls, gatehouse, parapets, corner towers, flags and garrison remain in place.
- The gate leaves deliberately remain plain boxes so their pivot positions and swing clearances are unchanged.
- Fort count, names, positions, pad heights, duel ground, gate-carry geometry/timing and all labels/choreography are unchanged. No new interior is opened; the existing open gate/courtyard relationship is preserved.

## Visual and geometry result

The main wall blocks and tower masses now use connected beveled rings with a battered lower course instead of vertical box sides. This is a targeted form improvement, not a different fort layout.

| Compound | Triangles before | Triangles after | Delta |
| --- | ---: | ---: | ---: |
| Naʿīm | 6,576 | 6,960 | +384 |
| Az-Zubair | 5,248 | 5,632 | +384 |
| An-Nizār | 6,624 | 7,008 | +384 |
| Al-Qamūṣ | 5,392 | 5,776 | +384 |
| **Chain, including ʿĀbī** | — | — | **+1,920** |

At the al-Qamūṣ capture/open beat: **135 calls and 162 geometries before and after**; 1,079,610 → 1,081,530 triangles. `BATTLE.qamus().gateOpen` is **true in both runs**. Zero console exceptions across every before/after, close/authored and desktop/portrait capture.

Matched sheets: [`contact-close-desk.jpg`](contact-close-desk.jpg), [`contact-close-phone.jpg`](contact-close-phone.jpg), and [`contact-qamus-open-desk.jpg`](contact-qamus-open-desk.jpg). The open gate and gate-carry composition remain readable.

## Three weakest results → fixes → recapture

1. **Compound walls read as vertical slabs.** Added a measured battered lower course to the existing thick walls. Recaptured Naʿīm, az-Zubair, an-Nizār and al-Qamūṣ at both viewports.
2. **Corner and gatehouse masses shared the same hard profile.** Applied the same restrained bevel/batter treatment to large structural blocks while preserving small trim. Recaptured the gatehouse and corners.
3. **Changing the walls risked the required open-door read.** Kept the gate leaves planar and verified the capture phase still reports `gateOpen: true` with the same gate-carry beat. Recaptured the open gate before/after.

## Remaining gates

Physical-phone performance, accepted footprint/keep-out reconciliation (4.6), explicit owner visual acceptance, full route regression and live adoption remain pending. No public fort builder was changed.
