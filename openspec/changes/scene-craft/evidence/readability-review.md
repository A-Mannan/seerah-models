# Readability review — the three weakest current focal beats

**Status:** audit and ranking for scene-craft **1.6**. No public scene, page, ledger, route, checkbox, cache stamp or existing evidence file was changed. This is the only new file. Date 2026-12-10. Viewports: 1440×900 and 390×844 (390×844 Urdu where captured). No public build/version string.

## 1. What the 27-route sheet can and cannot prove

`regression/regression-27-sheet.jpg` is one paused frame per route from `BATTLE.pause(); BATTLE.seek(0.42); BATTLE.snapCam()` (`.taste-skill/sweep-nine.mjs` and `sweep-remaining.mjs`). It is a HUD/route regression, not a phase-action register:

- `regression/review.md` records **27/27** views with no horizontal overflow, no clipped labels and zero console errors. The Khandaq desk `CDP timeout` in `remaining-nine.json` was cleared by `isolated-khandaq-desk.json`; it was harness contention, not a page failure.
- “Clean” there means no overflow, no off-viewport label, no console error. It does **not** mean a phase reads, and `clippingLabels` does not count labels that overlap each other while fully on screen.

The single 0.42 seek lands at very different points of each phase:

| Route | Phase shown | In-phase u | What the frame can establish |
|---|---|---|---|
| Hijrah | Suraqah | 0.42 | mid-beat; readable |
| Badr | the advance | 0.83 | late advance; readable |
| Uhud | the spoils | **0.01** | phase start / hill establishing; **cannot judge the leaving or the spoils** |
| Khandaq | the crossing | **0.16** | opening challenge; **cannot judge the answer or the fall** |
| Khaybar | the first forts | **0.77** | late forts / storming label; representative |
| Muʿtah | the three standards | 0.30 | early-mid standards; representative |
| Makkah | the entry | 0.50 | mid entry; representative |
| Ḥunayn | the call | **0.61** | second (station) shot; representative of the station, **not the rally** |
| Masjid | the Umayyad mosque | 0.08 | first Umayyad shot; **cannot test the present** |

The sheet therefore cannot establish a live action defect for the Uhud spoils, the Khandaq answer/fall, Masjid present, the Badr duel/sand or the Khaybar duel/gate. Those are treated below as stale claims, private-only fixes or capture gaps — not as ranked live defects. The three ranked beats are established by the Dec 9 plates plus the current-source pre-candidate plates in the latest action review and the 2026-11-27 audit. Code coordinates are used only to name a cause **after** the defect is visible.

## 2. Ranked three

### Rank 1 — Ḥunayn · the call: the station mule is the subject; the answer is behind the lens

**Evidence:** `remaining-hunayn-desk.png`, `remaining-hunayn-phone.png`, `remaining-hunayn-urdu.png`, and the Ḥunayn column of the sheet.

**What is on screen.** The second call shot places the white mule at 3–4 m, centre-right, filling the middle of the frame; the white standard and Anṣār cloth stand left; the Muslim line is a thin white strip at the right horizon; the valley slopes are shallow dunes. On phone/Urdu the banner pole and cloth occupy the left half, the mule the right, the line the horizon, and dismounted spears/shield the near-left foreground. In all three views the phase reads as a station still life. No rally, no hundred answering, no dust or movement is in frame. No event label is visible at this time; only the key is on screen.

**Camera / choreography cause.** The call is a two-shot phase. The first shot (0–0.55) is the wide `[16,10,-62] → [12,8,-52]`, look `[8,4,-30] → [8,3.6,-26]`, which can hold the line. The second shot (0.55–1.001) is the station: `[22,3.4,-31] → [20,3.0,-33]`, look `[11,1.9,-35]`, portrait `[26,5.2,-26] → [24,4.6,-28]`. The route's 0.61 is inside this second shot. The rally band sits at `z ≈ -24`; the second camera is at `z ≈ -31/-28` looking toward `z ≈ -35`, so the rally is **behind the lens**. The visible line is the army, not the answer. The shot comment says “the hundred answering”, but the camera cannot include it at station distance. The mule's horse-with-ears geometry makes the near subject toy-like, but that is secondary; the primary failure is the missing answer.

**Status.** Current, **open**. The audit's call/ambush readability claim still holds for the call. Build au moved the ambush camera into the valley looking up at the slopes (`ambush` shot `[0,4.5,-2] → [2,4.2,0]`, look `[0,3.5,12]`), but did **not** change the call shots. There is no private field-action candidate for this beat. `ledger-action-matrix.md` explicitly says the mount work is a separate private candidate and cannot substitute for field evidence; 8.2/8.4 being checked privately does not make the call read.

**Fix or reject.** Either re-author the second call shot from the station's south-west looking north-east so the rally band and the Muslim line share the frame, or add a dedicated rally shot after the station. Matched 1440×900 and 390×844 recaptures are required. A rejection is acceptable only if written as “the call is a station-only beat; the answer is label-only” — it must not claim the rally reads.

### Rank 2 — Khaybar · the first forts: an 80 m survey for a rams-and-breach beat

**Evidence:** the Khaybar column of `regression-27-sheet.jpg` (source plates `sweep-khaybar-desk.png`, `sweep-khaybar-phone.png`, `sweep-khaybar-urdu.png` in `.taste-skill/inspect/`, Dec 9); audit §2 “Khaybar forts”.

**What is on screen.** At 0.77 of the forts phase the “an-Nizār is stormed with rams” label is on. The camera is the single 17 s crane:

- desktop `[-150,62,-40] → [26,80,0]`, look `[-88,20,64] → [84,24,82]`;
- portrait `[-160,115,-100] → [-20,135,-80]`.

The three compounds (al-Qamūṣ, an-Nizār, ʿĀbi) sit in a band of flat-walled courtyards; the Muslim columns are 1.7 m specks at the bottom; the label sits over an empty courtyard. There is no ram at the gate, no breach, no assault party. The phone and Urdu plates show the same fort band, with a larger empty foreground.

**Camera / geometry / choreography cause.** This is a survey camera for an event beat. The ram instance sits at `[20,34]` by the camp, not at an-Nizār `[44,92]`; the wall geometry is a flat plane with crenellation, no gatehouse depth or breach; the “storming” is a label, not a path. Build au's close Khaybar work covers the ʿĀmir/Marḥab duel (`0.5–0.68`) and the gate carry (`0.68–1.0`), not the forts phase.

**Status.** Current, **open**. No private forts/assault candidate exists. The KHY action review covers the preceding duel, the falls and the gate lift/carry; `ledger-action-matrix.md` lists KHY-008 fort captures but records no visual pass for the an-Nizār storming. Build au's public duel reframe does not fix this phase.

**Fix or reject.** Author a low an-Nizār gate/courtyard shot that shows the ram, the party and the breach (or a dedicated breach beat), and recapture 1440×900 and 390×844. Or reject the storming visual and keep the label as the only carrier, recording the limit. The 80 m crane must not be counted as a fix.

### Rank 3 — Khandaq · the crossing: two standards 40 m away, behind a rank

**Evidence:** `isolated-khandaq-desk.png`, `remaining-khandaq-phone.png`, `remaining-khandaq-urdu.png`; the current-source pre-candidate plates `replay-before-khandaq-crossing-3-0_58-desktop.jpg` / `-portrait.jpg`; audit §2 “Khandaq crossing”; `actions/review.md` Khandaq section; `replay-after-khandaq-crossing-*`.

**What is on screen.** At 0.16 of the crossing the desktop first shot `[76,11,52] → [68,8,38]`, look `[58,1.8,-1]`, puts the Confederate rank in the near foreground: the bottom ~45% of the frame is a wall of dark helmets. The two event standards are ~40 m away; the “ʿAmr ibn ʿAbd Wudd challenges” label floats over the line; no ʿAmr/ʿAlī figure appears (the approved language is standards-only). Phone/Urdu use the portrait endpoint `[40,14,-30] → [38.5,15.5,-33]`, look `[57,2,3]`: the bright Muslim rank fills the bottom third, the trench and the single white standard are mid-frame, the challenge label is over the host. The current-source 0.58 plates show the second shot `[96,14,-30] → [86,10,-22]`, look `[57,1.8,0]`: a high/wide survey with the standards small and “ʿAlī (RA) answers · ʿAmr falls” carried by the label. The 0.42 sheet samples the 0.16 opening only; a current mid-phase public capture is still missing.

**Camera / geometry / choreography cause.** Both public endpoints sit behind a formation (Confederate on desktop, Muslim on phone), and the lens is 40–50 m from the standards. The geometry provides only two standards 1.5 m apart in x and 10.8 m apart in z; no duel figures may be added. The labels carry the challenge/answer/fall. The private candidate's three-beat camera + transformed-vertex standard seating + seek-only `dt=0` reset addresses exactly this, but it is not in the public route.

**Status.** Current, **partially fixed privately, still open**. `replay-after-khandaq-crossing.*` retains the three-beat camera, seats both standards from transformed vertices, and passes standard-contact/replay at both viewports with zero errors. The review still rejects some portrait field views for heavy foreground ranks; there is no integration, owner acceptance or phone measurement. 8.3/8.5 remain open.

**Fix or reject.** Rebase the private camera and standard seating onto the current public source; choose a portrait endpoint outside the rank; capture the challenge, the answer and ʿAmr's fall at 1440×900 and 390×844. Or reject the duel framing and record the standards-only / label-only limit. Do not use the current rank-blocked plates as a pass.

## 3. Current verified vs stale

| 2026-11-27 audit claim | Current inspected state | Status |
|---|---|---|
| **Badr the sand** — 30–42 m, portrait inside the rank | Public build au `turn` is a 6–9 m far-side camera (`[-13.6,2.8,-5.8] → [-12.4,2.4,-4.0]`, look `[-9.2,1.0,0.3]`) with a portrait endpoint. Private `contacts4-badr-*` and `badr-ownleg2-*` pass the sampled arm/step/fall and own-leg contact subsets. The route sheet's 0.42 is the advance, not the sand. | **Camera fixed public; contact/replay private-only and still open for combat/framing.** The old 37 m/inside-rank claim is stale as a live camera defect. |
| **Badr 3v3** — three backs and six banners | Build aw/au moved the duel to a low side-on camera (desktop `[10.0,1.6,9.5] → [9.2,1.5,8.6]`, look `[0,1.35,0.5]`; portrait `[14.5,1.7,-0.5]`), with the cloth kept above the heads. The action review says the lane is visibly clearer, but target contact/recoil is still unaccepted. | **Camera fixed public; combat contact open.** Do not repeat “the camera hides the duel” as a current claim. |
| **Badr youth scale** — all five at `SC=1.15` | Public `badr.js` uses `SC_MUADH=1.01`, `SC_MUAWWIDH=0.95` against the 1.15 adult; the ledger note is reconciled with the faceless vignette and no age is asserted. | **Fixed.** |
| **Masjid present** — camera 3 m inside the north wall | Public build au present shot is outside the north wall: `[212,92,-186] → [176,80,-154]` then `[38,34,-44] → [33,30,-40]`, look `[17.5,27,-9]`. The 6.4 private present candidate is checked; the 6.5 review's remaining failures are teardown walking, minaret/parapet/slide/dome keep-outs, era-9 door conflict and the Urdu 1416 label. The 0.42 sheet is the Umayyad era, so it does not test present. | **Present camera fixed public; 6.5 keep-outs and label year open.** |
| **Khaybar duel** — 30–50 m, two figures at 2–4% | Public build au added a close approach (`[40,12,4] → [52,8,16]`), a close duel (`[64,3.0,36] → [66.5,2.6,37.5]`) and a dedicated gate-carry shot (`[64,3.0,30] → [63,2.8,32]`). The private upright source-leaf/grip/plant candidate is retained but not public; combat contact remains unaccepted. The 0.42 sheet is the first forts, not the duel. | **Duel camera fixed public; gate action private-only and open.** The 30–50 m claim is stale for the current public duel. |
| **Uhud archers** — fifty identical backs on a bald dome | Public build au moved the archers camera to the enemy side (`[50,14,-30] → [54,12,-26]`, look `[54,10,-12]`, then `[38,11,-20] → [40,10,-24]`). No current plate at the archers phase; the 0.42 sheet is the spoils. | **Reframed public; current read unverified.** Not a live claim from the sheet. |
| **Uhud spoils** — high over the hill, not the spoils/desertion | Public build au has a hill-first shot (`[70,16,6] → [64,13,-2]`, look `[54,9,-12]`) and a close ground shot (`[8,4.5,28] → [6,4.0,24]`, look `[2,1.2,18]`). The 0.42 sheet is at **0.01** of the spoils phase, i.e. the hill establishing frame, not the leaving/spoils. | **Reframed public; not testable from the sheet.** Needs a late-phase capture before calling it fixed or broken. |
| **Ḥunayn ambush** — behind the Muslim line, mule the only subject | Build au moved the ambush camera into the valley looking back up at the slopes: `[0,4.5,-2] → [2,4.2,0]`, look `[0,3.5,12]`, portrait `[0,5.2,0] → [2,4.8,2]`. The call was not changed. | **Ambush camera fixed public; the call remains open (rank 1).** |
| **Muʿtah standards** — three flags in empty sand; no figures | Public 0.42 is the standards phase at 0.30: three standards with shields/swords at their feet, Zayd's standard tilted, labels; the army is a distant line. The private `after-mutah-actions.*` candidate seats all four standards from transformed vertices and improves the three falls/Jaʿfar's take, but the exact-close is rejected (desktop deck loss, portrait crop) and the full succession/night/return is open. | **Current; private event framing only; open.** Fourth in this review. |
| **Khandaq crossing** — high and wide; ʿAlī/ʿAmr is a label | Current public first shot at 0.16 is the rank wall described above; the current-source 0.58 plate is the high/wide with the standards small; the private three-beat candidate is retained, portrait ranks still heavy. | **Current; partially fixed privately; open (rank 3).** |
| **Masjid era 6 portrait** — close crop of roof/wall | `remaining-masjid-phone.png` shows the Umayyad roof filling the frame; the `mosjid65-review.md` records the era-6 portrait as a visual gap (the full footprint/plan does not fit). Desktop is clean. | **Current; open (not ranked — phone-only era composition).** |
| **Masjid 6.5 keep-outs** — teardown walk/minaret/parapet/slide/dome | `mosjid65-review.md`: teardown walker still uses ground volumes, modern minaret bases under-covered (0.192/0.259 m), parapet band to H+1.10 uncovered, 27 sliding domes and era-9 lead domes not in camera keep-outs, era-9 north door inside the fifth minaret, Urdu era-10 says 1416. | **Open (keep-out/verification, not a focal beat).** |
| **Hijrah stations** — dark cave, obscured tent, cramped Qubāʾ/Abū Ayyūb | `hijrah-stations/stations2-review.md`: Thawr's sealed socket/bench/stone break pass with a stated dawn-value limit; Umm Maʿbad's rolled/tied hem clears the mat/vessels and passes; Abū Ayyūb's 9.4 m gate-framed entrance passes while the 6.7 m centre aisle is rejected; Qubāʾ's wider view stands. 4.5 is checked privately. | **Mostly stale; Thawr value, full house exterior, 4.6/route/phone remain open.** The 0.42 sheet is Suraqah, not a station. |
| **Makkah entry** — “over the column; readable; keep” | Desktop remains a good entry wide. Phone/Urdu show the entry column small and the al-Ḥajūn and white-banner labels overlapping at 390. The regression's `clippingLabels: 0` does not catch overlap. | **Current phone label defect; not an action/focal beat.** |

## 4. Watched but not ranked

- **Muʿtah · the three standards** is the fourth weakest. The event is in frame (Zayd's standard tilts, the labels name the handoffs) and the standards-only depiction is the approved language; the failure is scale/emptiness rather than an absent subject. The private event cameras improve the falls; the exact-close is rejected; the succession, night flanks and return remain open. A camera pass that brings the standards/fall closer at desktop without cropping the banner or losing the deck is still worth doing, but it is not a top-three block.
- **Uhud spoils / archers** are a capture gap, not a verified current defect. The 0.42 sheet is at 0.01 of the spoils; the current source has a close ground shot after 0.55. A late capture is required before either the old audit claim or a “fixed” claim is repeated.
- **Masjid Umayyad portrait** is a real phone crop (roof fills the frame; full plan does not fit). It is a 6.5-recorded visual gap, not a camera/choreography action failure; desktop is clean. Re-author the era-6 portrait endpoint or accept it explicitly.
- **Makkah phone label overlap** is a current legibility defect (al-Ḥajūn over the Kaʿbah area, white banner over it) that the regression probe does not measure. It is not a focal composition, but it should be deconflicted at 390 before the route is called clean.
- **Badr advance** is dense but legible at both viewports; no change is proposed. **Hijrah Suraqah** is readable; the mount geometry is toy-like but the scene reads. **Makkah entry desktop** remains one of the strongest wides.

## 5. Source snapshot and limits

- Public source at audit time: build **aw** (`?v=20261130aw`); engine `89172848…`; Badr `c1e84df8…`; Uhud `90f07cc1…`; Khandaq `e06c6ab5…`; Khaybar `b1df7c2c…`; Muʿtah `8bf0b1db…`; Makkah `07366de1…`; Ḥunayn `698ce83e…`; Masjid `b227e484…`; Hijrah `80cfe7f3…`.
- This review does not claim a public defect from code alone. Where a code coordinate is named, the defect is already visible in an inspected plate; the coordinate explains the cause.
- The audit's 2026-11-27 claims and the Nov 25 phase plates predate build au for the fields it touched. They are used only where the current source or a current-source before plate still matches, and are labelled stale otherwise.
- Remaining limits: no owner visual acceptance, no physical mid-tier phone measurement, no public integration and no replacement of the accepted long static garment. No checklist item is closed by this file.

## 6. Exact remaining capture/fix work before 1.6 can be checked

1. **Rank 1 — Ḥunayn call.** In a private candidate, either move the second call camera/author a rally shot so the rally band and the line are in the same frame, or write a rejection that the call is station-only. Capture matched before/after at 1440×900 and 390×844 (Urdu too if the deck changes). Verify the mule is not the sole subject and the banner cloth/pole does not cover the answer. Evidence to add under `evidence/` (no public edit).
2. **Rank 2 — Khaybar first forts.** Author a low an-Nizār gate/courtyard shot with the ram and the assault party, or reject the storming visual and keep the label. Capture 1440×900 and 390×844. The 80 m crane must not be presented as the fix.
3. **Rank 3 — Khandaq crossing.** Rebase the private three-beat camera and transformed-vertex standard seating onto the current public source; resolve the portrait foreground ranks (or reject that endpoint); capture challenge, answer and ʿAmr's fall at 1440×900 and 390×844. The existing `replay-after-khandaq-crossing-*` plates are private evidence, not a public pass.
4. **Fill the phase-time gaps the 0.42 sheet cannot supply.** Capture, at minimum: Uhud spoils at u≈0.55–0.95 (close ground shot) and the 40-leave/9-stay split; Uhud archers at u≈0.25/0.75; Khandaq crossing at u≈0.6; Masjid present at u=0.45/0.80 (the sheet lands in Umayyad); Badr duel at the 0.5 cut and the sand mid-phase; Khaybar duel at u≈0.55–0.68 and the gate carry at 0.68–1.0; Muʿtah standards mid-phase. Record each as pass, fix, reject or “not claimed”.
5. **Era/phone-only gaps.** Re-author or reject the Masjid era-6 portrait endpoint; deconflict the Makkah phone labels; record the Thawr dawn-value limit and the Abū Ayyūb exterior limit from `stations2-review.md`. These are not ranked action defeats but they are part of “all nine routes at desktop and portrait”.
6. **After any shared change, rerun the route gate.** All nine routes at 1440×900 and 390×844 (and the Urdu phone view), no uncaught errors/banners, no overflow/clipped labels, unchanged counts/ledger meanings, camera safety, `BATTLE.info()` and `benchMass()` within class; Masjid an-Nabawī remains the no-mount control. Run `node --check` on touched scripts and the page lint/inspect gate. No public adoption, no owner-acceptance claim and no checkbox.

**1.6 can be checked only when each of the three ranked beats has either a private fix or a written rejection, each with matched before/after plates at 1440×900 and 390×844, and the phase-time gaps above are either captured or explicitly “not claimed”.** The route sheet alone is not enough. 7.3 also remains open because the accepted set is not integrated and rerun, not because the current 27 routes fail the HUD probe.

