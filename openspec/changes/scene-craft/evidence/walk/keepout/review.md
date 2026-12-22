# Walk keep-out volumes — private candidate, 4.6 slice

No public route loads these files. Public `app/js/engine.js`, `khaybar.js`, `masjid.js`,
`hijrah.js` and `makkah.js` are byte-identical to `HEAD` (report:
`publicSourceUnchanged: true`).

## Candidate files (private, gitignored)

| file | sha256 |
| --- | --- |
| `.taste-skill/walk-keepout-engine.js` | `5386a2861b7ecef25b833b9f084af0ad15c555b106874e7bd191f44686415dc4` |
| `.taste-skill/walk-keepout-khaybar.js` | `598a26e84b7f01c878391438db371d90ad0e834865f26eb82a7fb69a2eefada7` |
| `.taste-skill/walk-keepout-masjid.js` | `24554138fd905b0380ad81faa86d84f95663c2c2aa2dee6fe26737cef81f2133` |
| `.taste-skill/walk-keepout-hijrah.js` | `837e0e589d2d712ac7c471b43f27c3d828854301f635f364feb615578eb09981` |
| `.taste-skill/walk-keepout-makkah.js` | `7e49ecd2c8e4d1a64691d1d3dc02993c94fb3881f6260c86a743f797f781936e` |

Probes: `.taste-skill/probe-walk-keepout.mjs`, `-smoke.mjs`, `-plates.mjs`; aggregate
`walk-keepout/walk-keepout.json`. Plates `walk-keepout/walk-<field>-<viewport>.jpg`.

## How the boxes are derived

The private engine keeps the existing `walkVolumes` path and adds only two private
probe helpers (`debugPose`, `setYaw`) and a local collider rebuild around a probe pose.
Nothing in the shipped engine is altered.

- **Khaybar** — every solid shell mesh (wall runs, corner towers, gatehouse, keep and its
  annex) is measured with `Box3.setFromObject` before the shell is merged; floor slabs,
  steps, string courses, merlons and rubble are dropped by a 0.9 m body filter. The three
  ruined satellite forts are measured the same way. Each gate's two closed leaves add one
  thin box across its own opening; the box leaves the list when `captured` swings the
  leaves (the same test exposes `gateOpen`).
- **Masjid an-Nabawī** — wall runs are regenerated with the same `wallRun` cursor logic and
  the same `doorsFor(E)` data, so each pier is a box and each door is a real gap. The
  closed burial chamber, the closed ḥujurāt row, each era's ten/five/four corner minarets,
  all 19 present-day gate pavilions and the six present roof bays are separate boxes.
  The 11-era camera seal keeps its existing inflated wall boxes; the walker gets the
  measured wall instead. Camera boxes lift 16 m with the walls / 34 m with the roof set
  when teardown is open.
- **Hijrah** — every `houseAt()` body, the Abu Ayyub gate house, the Kulthum house and the
  empty Thawr cavity register the world box of their own final mesh before the static
  merge. The lane, Qubāʾ village and Madinah houses are generated through the same
  `houseAt()` path, so their boxes are the same measured geometry.
- **Makkah** — the 160 instanced houses (desktop; 160 in portrait too) use the existing
  rotated-footprint boxes; the five great houses use their final `w × d` body and upper
  storey height; the Kaʿbah uses the outer shadharwān plan and roof height (door closed).

The boxes are axis-aligned, as the engine's collision volume type requires. Rotated
houses and the cave are therefore conservative in plan: they can deny a corner that the
mesh does not occupy, but they never allow a wall to be crossed. No box was typed from a
plan drawing; each is read off the built geometry or the final wall/roof formula that
built it.

## Probe result

`52/52` walk/placement assertions pass, `200` sampled phase-camera positions stay outside
the registered camera volumes, `0` console errors, both viewports
(`1440×900`, `390×844`).

| field | volumes (view) | camera boxes | actual walked checks |
| --- | --- | --- | --- |
| Khaybar | 545 (desktop and portrait) | 545 / 540 after capture | wall stop **0.15 m** outside the west wall; closed gate stop **0.15 m** outside the leaf; open gate crossed **10.22 m** into the courtyard; keep camera pushed **0.95 m** |
| Masjid | era 1: 10; present: 59 | era 1: 7; present: 41 | era-1 wall stop **0.15 m**; era-1 south door crossed **9.42 m**; chamber east stop **0.21 m**; present west wall stop **0.15 m**; present north gate crossed **9.42 m**; roof camera pushed **0.63 m**; chamber centre and minaret centre teleports pushed out |
| Hijrah | 199 desktop / 173 portrait | same | Abu Bakr house east stop **0.15 m**; Thawr cavity west stop **0.58 m** outside (bench approach, no cavity entry); cavity centre teleport pushed out; lane walk **11.82 m**; house camera pushed **2.20 m** |
| Makkah | 166 (160 houses + 5 great + Kaʿbah) | 166 | Kaʿbah north stop **0.15 m**; Kaʿbah centre teleport pushed out; Kaʿbah camera pushed **5.91 m** (resolved above the roof, not inside); house stop **0.15 m** |

The actual spawn path the shell computes is also walked for `120` steps at each field and
viewport; the spawn point is outside every registered volume and the path never enters
one. Plates show the walk standing at the gate, the courtyard, the Qubāʾ village and the
Kaʿbah.

## Verdict on task 4.6

**Partial — the accepted-building slice passes, the whole task is not closed.**

- Passed: Khaybar forts (5 compounds + 3 satellites), Masjid an-Nabawī (11 eras of wall
  runs, door openings, closed chamber/ḥujurāt, roofs, pavilions, minarets), Hijrah houses
  and the empty cave, Makkah houses and the Kaʿbah. No walk-through wall, no entry into a
  closed chamber, no inside-roof camera, no floating door at ground, zero errors.
- Not covered here: Qubāʾ/Madinah mosques and the other fields' tents/wells; the Masjid
  teardown walk (volumes stay at ground while the walls lift 16 m — task 6.5's
  keep-out-follows-teardown check is still open); survey-map camera; physical phone.
- Rotated-house/cave boxes are conservative AABBs, not oriented boxes. The failure mode is
  over-blocking at a rotated corner, never passing through a wall; the sampled lane,
  bench and door approaches do not hit it.

No public file, ledger, route, checkbox or review note was edited.
