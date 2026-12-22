# Scene-craft 1.1 — current scene/action inventory

**Date:** 2026-12-09
**Status:** audit/inventory only. No app file, ledger, route, task checkbox or existing evidence was changed. This file is new.
**Question answered:** what the nine live routes actually contain now, what the existing evidence already proves, and what must still be captured before 1.1 can be checked.

**Confidence tags used below**

- **V — verified:** read from the current public source and/or a matched public capture that still matches that source.
- **S — stale capture:** the capture exists, but the public source changed after it. The old frame is not evidence of the current composition.
- **P — private candidate only:** the image proves a private builder/candidate, not the live public object.
- **M — missing:** no qualifying capture exists.

**Source of truth**

- Public descriptors and modules as of build **aw** (`?v=20261130aw`): `app/js/*-page.js`, `app/js/*.js`.
- Current public source hashes checked 2026-12-09: `badr.js c1e84df8…`, `engine.js 89172848…`, `khaybar.js b1df7c2c…`, `makkah.js 07366de1…`, `hijrah.js 80cfe7f3…`, `masjid.js b227e484…`.
- Evidence under `openspec/changes/scene-craft/evidence/`: `nine-field-audit.md`, `plates/`, `metrics/`, `landscape/`, `camp/`, `houses/`, `forts/`, `kaaba/`, `mosque/`, `actions/`, `regression/`, plus the family reviews.
- `nine-field-audit.md` is dated 2026-11-27 and pre-dates builds au/aw. Its camera numbers are historical on the changed beats and are not used here as current camera evidence.

---

## 1. Freshness of the existing phase evidence

All nine routes have a `plates/<route>-NN-<phase>-t50-{desk,phone}.jpg` pair and a `metrics/<route>-phases.json` row for each phase. Both were captured **2026-11-25/26**, before builds au (11-30) and aw (12-01).

| Route | Phase plate / metrics date | Public source change after capture | Current status |
| --- | --- | --- | --- |
| Hijrah | 2026-11-25 | `hijrah.js` 11-27 changed survey UI/labels only (scene camera and props unchanged) | **V** for the 3D scene |
| Badr | 2026-11-25 | `badr.js` + `engine.js` 11-30 (build au) and 12-01 (build aw): cameras, vignette, pennants, stray standards, walk-weight | **S — every phase** |
| Uhud | 2026-11-25/26 | `uhud.js` 11-30: archers and spoils reframed | **S** — archers, spoils; **V** — other phases |
| Khandaq | 2026-11-25 | none after 11-16 | **V** |
| Khaybar | 2026-11-25 | `khaybar.js` 11-30: duel/gate cameras; `championUnit` wrapper | **S** — duel; **V** — other phases |
| Muʿtah | 2026-11-25 | none after its 11-25 portrait-endpoint commit (plates captured after it) | **V** |
| Makkah | 2026-11-26 | none after 11-16 | **V** |
| Ḥunayn | 2026-11-26 | `hunayn.js` 11-30: ambush reframed | **S** — ambush; **V** — other phases |
| Masjid | 2026-11-26 | `masjid.js` 11-30: present camera only; eras 1–10 geometry unchanged | **V** — eras 1–10; **S** — era 11 |

The `metrics/masjid-phases.json` era-11 row is the pre-au inside-the-wall orbit shot (`camera [7.5, 3.7, −24]`), not the current `SHOTS.present`. `mosque/present.json`, `mosque/early-*` and `mosque/expansion-*` were served from private candidate scene/engine hashes, not the current public tree.

The 2026-12-09 regression check (`regression/review.md`, `remaining-nine.json` and `isolated-khandaq-desk.json`) reports 27/27 views booting with no horizontal overflow, no clipped labels and zero console errors. It does **not** capture scene composition, phase framing or asset read.

---

## 2. Route phase inventories

Cost is the recorded renderer count from `metrics/`, `calls / triangles` for desktop **|** phone. `S` means those numbers predate the current build and cannot be used as current cost. Builder lines are route-level and apply to every phase unless a phase note says otherwise.

### 2.1 Hijrah · the migration — 8 phases, 112 s

**Builders:** `app/js/hijrah.js` — `goatAt:1383`, `sheep:1470`, Umm Maʿbad set `:1800–1829`, `datePalm` / `palmGroveAt:851`, `standard:2875`, `heroCamel`, route/cave/tent/entry builders. Shared `engine.js` props: `ridgeTent:983`, `well:926`, `palm:1121`, `campClutter:1211`.

**Spatial frame:** Makkah lane at the Haram edge (~x 225, z 340); Thawr massif and cave at ~[150, 380]; coast road west/north; Suraqah crest ~[−204, 132]; Umm Maʿbad tent ~[−264, 46]; Qubāʾ ~[68, −262]; entry gate ~[33, −318]; Madīnah ~[16, −336].

| # | Phase (s) | Focal subject / action | Current camera / framing | Spatial relationship | Cost desk \| phone | Plate |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | the night (14) | the two laden she-camels leave through the Makkah lane; the Ḥaram beyond | low in lane `[225,4.2,341]→[224,5.0,336]`, then crane `[238,16,356]→[256,34,366]` | lane foreground; Ḥaram/court beyond; crane lifts over the town bowl | 34 / 549k \| 31 / 361k | V |
| 2 | the cave (15) | Thawr cave mouth and empty bench; searchers crossing the plain below | outside the massif below the bench `[101,7,363]→[107,8,366]`; then whole shoulder `[74,12,334]→[88,16,344]` | cave mouth in the cliff; bench empty; searchers on the plain below/right | 26 / 555k \| 26 / 367k | V |
| 3 | the road (13) | the pair on the coast road, sea behind them | low track `[−158,5.5,160]→[−166,6,156]`; high road `[−150,24,196]→[−172,32,186]` | pair on the littoral road; sea to one side, dunes to the other | 27 / 544k \| 26 / 356k | V |
| 4 | Suraqah (12) | Suraqah's horse down to its chest; the pair already past the crest | close low `[−216,5,142]→[−213,4.8,139.5]`; rise `[−220,14,158]→[−212,9,148]` | horse in the hollow below the crest; pair beyond at left | 30 / 551k \| 27 / 364k | V |
| 5 | the tent (15) | Umm Maʿbad's tent, fire, mat, vessels and flock; caravan northbound | tent hollow `[−248,4.2,62]→[−254,4.8,56]`; caravan `[−214,9,96]→[−226,11,80]` | tent in its hollow; fire and flock beside it; caravan on the road beyond | 31 / 557k \| 30 / 369k | V |
| 6 | Qubāʾ (14) | the palm village and the first mosque | south-west of Qubāʾ, high `[36,10,−232]→[42,9,−238]`; low through the grove `[58,2.8,−240]→[61,2.6,−244]` | mosque at the village heart; palms and grove around; eave/columns close | 25 / 548k \| 22 / 360k | V |
| 7 | the entry (13) | over the palms to the gate, Anṣār line beyond; camel kneeling at Abū Ayyūb's house | over palms `[58,11,−290]→[52,9,−296]`; at the gate `[44,7.5,−298]→[47,7,−301]` | gate on the Madīnah edge; house beyond; Anṣār line at the entry | 30 / 578k \| 29 / 379k | V |
| 8 | Madīnah (16) | the oasis/city, household camels, adobe mosque and palm roof | wide `[56,20,−294]→[44,26,−302]`; roof `[38,9,−312]→[40,8.6,−314]`; pull-up `[50,44,−284]→[38,62,−294]` | mosque at the city core; rooms east; palms and oasis around | 30 / 591k \| 28 / 388k | V |

### 2.2 Badr · the battle — 7 phases, 76 s

**Builders:** `app/js/badr.js` — `STAGE:494`, wells `:137` and `:191`, camps `:251–255`, champions `:308–313`, vignette. Shared `engine.js`: `banner:760`, `championUnit:870`, `well:926`, `ridgeTent:983`, `palm:1121`, `campClutter:1211`.

**Spatial frame:** flat valley corridor; wells at ~[8–11, 3–4] plus al-Qalīb well at [36, 8]; ʿarīsh knoll [−7.5, 23.5]; vignette stage [−9, −0.3] with r=3.5; Muslim camp z≈18.5; Quraysh camp z≈−26.5/−31.6; rout track to the north-west.

| # | Phase (s) | Focal subject / action | Current camera / framing | Spatial relationship | Cost desk \| phone | Plate |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | the ground (6) | both armies, the wells, the camps and the ʿarīsh | high oblique `[0,30,44]→[4,27,40]`, look `[0,1.4,0]`; portrait `[2,36,42]→[3,33,38]` | both ranks across the valley; wells right of centre; camps on the two banks | 190 / 935k \| 177 / 933k | **S** |
| 2 | 3 v 3 (16) | the six champions and their standards; walk-out then exchange | current low south-east walk `[16,1.7,11]→[14.5,1.65,9.5]`; exchange `[10,1.6,9.5]→[9.2,1.5,8.6]`; portrait wide then east long-lens | pairs start at z≈11.2–11.5 (Muslim) and z≈−13.8 (Quraysh), meet around z≈2.8…−1.4; standards behind each champion; wells clear of the lane | 182 / 934k \| 182 / 933k (old) | **S** |
| 3 | the advance (12) | the Muslim line closes on the Quraysh | high three-quarter `[34,20,22]→[24,15,8]`; portrait `[28,8.4,4]→[25,8,3]` | line runs off both frame edges toward the wells; Quraysh beyond | 190 / 935k \| 171 / 931k | **S** |
| 4 | the wells (12) | the two lines meet at the wells | high `[30,13,20]→[20,9,8]`; low `[16,4.5,13]→[11,3.2,9.5]`; portrait low `[15,4.4,7]→[13,3.8,6]` | wells between the closing ranks; ʿarīsh behind the Muslim line | 190 / 936k \| 178 / 935k | **S** |
| 5 | the sand (8) | Muʿādh, Muʿawwidh and Abū Jahl at the plinth; the cut, step and falls | current far-west side-on `[−13.6,2.8,−5.8]→[−12.4,2.4,−4]`; portrait `[−14.6,3.1,−7.2]→[−13.4,2.7,−5.2]` | stage west of the ranks; camera outside the Muslim rank; Quraysh line beyond | 246 / 941k \| 217 / 936k (old) | **S** |
| 6 | the rout (12) | the Quraysh break; ʿUmayyah flees, Bilāl cuts the pursuit | wide chase `[14,22,34]→[2,20,30]`; portrait low `[0,8,2]→[−2,7,0]` | backs going north-west; pursuit follows the worn track | 264 / 973k \| 175 / 965k | **S** |
| 7 | the reckoning (10) | dead, captives, spoils and graves across the field | high `[32,18,30]→[30,9,19]`; portrait `[26,9,18]→[22,8,15]` | aftermath marks and graves spread across the field; camps behind | 240 / 969k \| 228 / 971k | **S** |

### 2.3 Uhud · the battle — 7 phases, 74 s

**Builders:** `app/js/uhud.js` — `HILL:86`, `ARCHERS:376–384`, camps `:245–253`, `KHALID_PATH:856`. Shared `engine.js` props.

**Spatial frame:** Mount Uhud north (−z) along x −150…150; Muslim line z≈−27 with the mountain at its back; Quraysh line z≈26; archers' spur [54, −10]; Muslim camp under the massif; Quraysh camp south-west; pass south to Madīnah.

| # | Phase (s) | Focal subject / action | Current camera / framing | Spatial relationship | Cost desk \| phone | Plate |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | the ground (8) | the plain, the massif and the two lines | high south-east `[104,84,144]→[82,58,108]`; portrait `[40,60,96]→[30,44,70]` | massif behind the Muslim line; Quraysh between the Muslims and the city | 112 / 2.35M \| 106 / 2.35M | V |
| 2 | the archers’ hill (10) | fifty archers on the crest; bows, draw and the spur | current enemy-side `[50,14,−30]→[54,12,−26]`; then `[38,11,−20]→[40,10,−24]` | archers on the flat-topped spur; approach from the south; Muslim line below | 100 / 2.35M \| 100 / 2.35M | **S** |
| 3 | the charge (13) | the Muslim charge and the first clash | behind the line `[2,7,−42]→[0,5.2,−32]`; side `[32,6.4,−22]→[26,5.4,−14]` | charge from the mountain foot toward the Quraysh centre | 120 / 2.35M \| 119 / 2.35M | V |
| 4 | the spoils (9) | forty leave the hill, nine hold; then shields/spears on the ground | hill `[70,16,6]→[64,13,−2]`; ground `[8,4.5,28]→[6,4,24]` | hill right; abandoned post; spoils on the plain below | 103 / 2.35M \| 103 / 2.35M | **S** |
| 5 | the flank (12) | Khālid's horse wheels around the hill's skirt | high `[60,34,32]→[52,26,20]`; low `[34,12,−44]→[24,9,−40]` | cavalry path outside the spur; flank toward the Muslim rear | 108 / 2.35M \| 107 / 2.35M | V |
| 6 | the turn (11) | the Quraysh turn on the broken line | west `[−36,11,−30]→[−20,8,−20]`; east `[36,8,−47]→[32,7,−44]` | two sides of the same collapsing line; hill to the east | 111 / 2.36M \| 110 / 2.36M | V |
| 7 | the reckoning (11) | graves, markers and the quiet field | high `[88,64,98]→[60,40,62]`; close `[60,6,−22]→[50,4.5,−32]`; portrait close | graves/markers near the mountain foot; field behind | 112 / 2.36M \| 108 / 2.36M | V |

### 2.4 Khandaq · the battle — 7 phases, 78 s

**Builders:** `app/js/khandaq.js` — `TRENCH:44`, `FORT:46`, `STATION:47`, camps `:549–577`, storm tents `:571`. Shared `engine.js` `fort:1459`.

**Spatial frame:** trench x −104…68 at z≈−18; Banū Qurayẓa fort east at [104, −38]; Prophet's station at [−18, −52]; confederate camps at the two ends (~x ±110, z 70–116); storm tents z≈94–100.

| # | Phase (s) | Focal subject / action | Current camera / framing | Spatial relationship | Cost desk \| phone | Plate |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | the ground (8) | trench line, fort, camps and the two hosts | high north-east `[138,52,146]→[96,30,96]` | trench across the middle; fort east; camps at the flanks | 165 / 6.18M \| 128 / 6.17M | V |
| 2 | the trench (10) | picks and working parties cut the ditch | west/north low `[−56,13,17]→[−38,9,15]`; in the ditch `[−48,3,6.4]→[−36,2.6,5.8]` | ditch foreground; workers along it; camp behind | 128 / 6.17M \| 119 / 6.17M | V |
| 3 | the siege (13) | the two hosts stand off across the ditch | south-west high `[−92,15,−44]→[−64,8.5,−27]`; north-east high `[96,12,36]→[76,7,24]` | two blocks separated by the trench; fort on the east | 159 / 6.18M \| 128 / 6.18M | V |
| 4 | the crossing (11) | ʿAlī and ʿAmr at the crossing; the duel carried by standards | north-east high `[76,11,52]→[68,8,38]`; then south-east `[96,14,−30]→[86,10,−22]`; portrait east | crossing at the ditch neck; two standards at the lip; camps behind | 171 / 6.18M \| 125 / 6.18M | V |
| 5 | the covenant (12) | the Banū Qurayẓa fort and the broken pact | fort `[70,20,−2]→[80,15,−12]`; north-east high `[124,64,126]→[94,44,102]` | fort east of the ditch; station and camps beyond | 110 / 6.16M \| 110 / 6.16M | V |
| 6 | the storm (13) | rain, wind, the falling tent and the patrol | north-east high `[38,12,132]→[26,8,114]`; north-west cut `[−44,6.5,26]→[−36,5,20]`; west patrol `[−86,4.6,6]→[−60,3.4,3]` | storm over the camps; cut at the ditch; patrol along the line | 121 / 6.16M \| 105 / 6.16M | V |
| 7 | the reckoning (11) | the abandoned siege and the quiet | south-east high `[64,28,−74]→[36,17,−46]`; south low `[−2,14,−74]→[−8,9,−62]` | empty camps; ditch and fort behind; field culled by the shot | 88 / 1.49M \| 87 / 1.49M | V |

### 2.5 Khaybar · the battle — 6 phases, 86 s

**Builders:** `app/js/khaybar.js` — `COMPOUNDS:42–48`, `compound:309`, camp `:251–254`, date groves `:215–221`, wells `:223–224`. Shared `engine.js` `fort:1459`, `palmGrove:1558`.

**Spatial frame:** five compounds on the rising shelf (Naʿīm [−92,84], az-Zubayr [−44,92], ʿĀbī [2,102], an-Nizār [44,92], al-Qamūṣ [94,66]); Muslim camp south at z≈−78…−88; duel [70.5, 31.8]; wells [−70,−18] and [66,−10]; groves on the floor; station [0,−92].

| # | Phase (s) | Focal subject / action | Current camera / framing | Spatial relationship | Cost desk \| phone | Plate |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | the ground (10) | the oasis, the fort chain and the camps | high south-west `[−95,57,−170]→[−55,46,−128]`; portrait higher | forts on the shelf; camp and groves on the floor; dark ḥarra beyond | 118 / 1.08M \| 118 / 1.08M | V |
| 2 | the night march (13) | the column moves up in the dark | high south-east `[126,32,−34]→[92,24,−54]`; portrait `[152,72,−70]→[118,52,−86]` | column on the floor; fort shelf ahead; camp behind | 118 / 1.08M \| 114 / 1.07M | V |
| 3 | the first forts (17) | the assault on the first compounds; ram and arrows | sweeping west-to-east `[−150,62,−40]→[26,80,0]`; portrait `[−160,115,−100]→[−20,135,−80]` | compounds in a chain; assault parties at the walls; camp south | 110 / 1.08M \| 112 / 1.07M | V |
| 4 | al-Qamūṣ (14) | the gate, ram and capture of al-Qamūṣ | approach `[22,18,4]→[62,15,30]`; portrait `[14,40,−36]→[48,34,8]` | al-Qamūṣ east; gate in its wall; assault below | 107 / 1.08M \| 107 / 1.07M | V |
| 5 | the standard · the duel (18) | ʿAlī and Marḥab; then the gate carry (KHY-022) | approach `[40,12,4]→[52,8,16]`; duel `[64,3,36]→[66.5,2.6,37.5]`; gate `[64,3,30]→[63,2.8,32]`; portrait close | duel south of al-Qamūṣ; gate/wall at right; standards behind each champion | 129 / 1.08M \| 129 / 1.07M | **S** |
| 6 | the reckoning (14) | the field after; camp and oasis remain | high `[104,74,30]→[52,22,−46]`; portrait `[122,118,4]→[46,48,−78]` | empty camp; forts and groves behind; field culled | 119 / 1.07M \| 119 / 1.07M | V |

### 2.6 Muʿtah · the battle — 7 phases, 96 s

**Builders:** `app/js/mutah.js` — village houses `:280–300`, well `:296`, camps `:350–370`, hosts `:386–400`, standards/memorial `:520+`. Shared `engine.js` props.

**Spatial frame:** Muslims south of the dry wādī at z≈−112; enemy host north at z≈36; wādī around z≈0; village on the tell east at [112,18]; Muslim camp z≈−136…−158; enemy camp on the flanks z≈62…100.

| # | Phase (s) | Focal subject / action | Current camera / framing | Spatial relationship | Cost desk \| phone | Plate |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | the ground (10) | the upland plain, two hosts, village and wādī | high south `[0,24,−252]→[0,32,−216]`; portrait higher `[0,62,−296]→[0,46,−250]` | Muslims front; enemy beyond the wādī; village east | 92 / 4.31M \| 90 / 4.30M | V |
| 2 | the march north (13) | the column comes up from the south | high `[34,36,−188]→[16,24,−156]` | column behind the Muslim line; camp behind it | 90 / 4.31M \| 89 / 4.30M | V |
| 3 | the field (12) | the two hosts form across the wādī | high `[26,40,−170]→[12,26,−120]` | two blocks separated by the dry wādī; village east | 90 / 4.31M \| 87 / 4.30M | V |
| 4 | the three standards (18) | the three command standards; the host bears down | `[8,14,−50]→[6,11,−38]`; low behind `[−7.5,2.8,−24]→[−5.5,2.4,−21]`; portrait in on the row | standards on the Muslim front; enemy mass beyond; command line centre | 91 / 4.31M \| 89 / 4.30M | V |
| 5 | the nine swords (14) | the nine sword sites around Khālid's banner | low `[22,9,−30]→[18,7,−20]`; portrait `[31,7.4,−21]→[28.5,7,−22]` | nine sites spread around the banner at the command point | 100 / 4.31M \| 100 / 4.30M | V |
| 6 | the withdrawal (15) | the night ruse and the covering force | high `[0,30,−160]→[0,24,−140]`; portrait `[0,24,−96]→[0,20,−78]` | Muslim block withdrawing south; enemy beyond; night key | 103 / 4.31M \| 96 / 4.30M | V |
| 7 | the reckoning (14) | the memorial stones and the quiet field | high `[8,20,−80]→[4,12,−52]`; portrait `[8,22,−64]→[5,18,−48]` | memorial near the Muslim front; wādī and enemy ground beyond | 94 / 4.31M \| 91 / 4.30M | V |

### 2.7 Makkah · the opening — 8 phases, 112 s

**Builders:** `app/js/makkah.js` — Kaʿbah `:350–458`, `houseGeo:957`, instancing `:1080`, camp `:1227`, Zamzam well `:529`, standard `:778`. Shared `engine.js` props.

**Spatial frame:** city bowl around the Ḥaram (x −60…60, z −48…48); Kaʿbah at the centre; Marr al-Ẓahrān camp [−160,176]; al-Wateer [−112,−152]; al-Khandamah lane z≈−60…−112; Ṣafā [40,−30]; al-Ḥajūn [−28,80]; east road to Ḥunayn.

| # | Phase (s) | Focal subject / action | Current camera / framing | Spatial relationship | Cost desk \| phone | Plate |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | the city (12) | the Makkah bowl, the Ḥaram and the dense town | high south-east `[210,92,−228]→[128,52,−166]`; portrait `[238,156,−258]→[158,92,−188]` | Ḥaram at the bowl floor; town ring around it; ridges beyond | 116 / 523k \| 115 / 448k | V |
| 2 | the broken truce (12) | the two standards at al-Wateer; the breach and the letter | low `[−127,4.4,−166]→[−122,6.6,−169]`; then rise; portrait `[−129,8,−170]→[−123,10.5,−173]` | al-Wateer clearing south-west of the Ḥaram; town behind | 98 / 350k \| 93 / 343k | V |
| 3 | the camp (15) | the host around its fires at Marr al-Ẓahrān; the meeting tent | high over fires `[−56,28,108]→[−96,24,134]`; lane `[−152,5.6,171]→[−155,4,164]`; portrait | camp north-west; fires and clans in rings; meeting tent in the lane | 95 / 838k \| 91 / 668k | V |
| 4 | the entry (16) | the column through the pass; the white banner at al-Ḥajūn; the House below | low pass `[−58,7,196]→[−70,22,216]`; Hajun `[−14,8,116]→[−22,9,104]`; portrait | pass north of the city; Ḥajūn station; Ḥaram/House beyond | 191 / 1.66M \| 186 / 1.09M | V |
| 5 | al-Khandamah (12) | the brief skirmish in the lane | above the roofs `[5,11,−126]→[11,15,−104]`; portrait `[6,24,−148]→[12,22,−118]` | lane south of the Ḥaram; band in the street; House behind | 199 / 1.70M \| 188 / 1.14M | V |
| 6 | the House (17) | the Kaʿbah and the open Ḥaram; the idols come down | orbit `[42,14,46]→[−34,24,42]`; portrait `[56,26,70]→[−44,36,62]` | House centre; maṭāf around; town ring beyond | 141 / 1.65M \| 135 / 1.09M | V |
| 7 | the call (15) | roof adhān pennant, then the door/key, then the pledge at Ṣafā | roof `[16,19.5,21]→[10.5,3.4,14.5]`; cut to Ṣafā `[10,15,2]→[−2,21,17]`; portrait | House roof/door first; Ṣafā hill and standard after the cut | 150 / 1.82M \| 151 / 1.19M | V |
| 8 | the road (13) | the emptied House, then the train on the Ḥunayn road, then the town pull-back | House `[34,13,44]→[56,22,52]`; train `[120,8,20]→[132,12,30]`; pull-back `[170,10,48]→[116,76,−18]`; portrait | House west; train east on the road; town behind as the camera climbs | 130 / 1.83M \| 130 / 1.19M | V |

### 2.8 Ḥunayn · the battle — 8 phases, 109 s

**Builders:** `app/js/hunayn.js` — `STATION:43`, `TOWN:44`, `CAMP:45`, `DEPOT:46`, `TREE:47`, Ṭāʾif walls `:223+`, Awtas camp `:568`, Jirānah depot `:655+`, white mule. Shared `engine.js` props.

**Spatial frame:** valley narrowing north; Prophet's station [10,−34]; white mule/standard there; enemy slopes and narrows beyond; Awtas east [112,4]; Ṭāʾif north-east [150,152]; Jirānah depot [−6,−158]; the tree [−44,−98].

| # | Phase (s) | Focal subject / action | Current camera / framing | Spatial relationship | Cost desk \| phone | Plate |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | the valley (10) | the valley, the two hosts and the narrowing ground | high south `[0,26,−240]→[0,18,−196]`; portrait `[−8,14,−196]→[−4,11,−176]` | valley floor; enemy ahead; slopes on both sides | 156 / 5.27M \| 36 / 5.25M | V |
| 2 | the night march (13) | the column moves up by night | high `[−20,14,−186]→[−24,12,−158]`; portrait `[−20,11,−160]→[−64,8,−120]` | column on the floor; pass behind; enemy beyond | 41 / 5.26M \| 38 / 5.25M | V |
| 3 | the ambush (13) | the enemy slopes, spring, archers and arrows | current valley floor `[0,4.5,−2]→[2,4.2,0]`, look north `[0,3.5,12]`; portrait near-identical | camera low in the narrows facing the slopes; station behind the lens | 75 / 7.59M \| 73 / 7.58M | **S** |
| 4 | the call (16) | the white mule, the white standard and the hundred answering | mid `[16,10,−62]→[12,8,−52]`; side-on mule `[22,3.4,−31]→[20,3,−33]`; portrait | mule/standard at the station; line behind; enemy beyond | 108 / 7.64M \| 107 / 7.64M | V |
| 5 | the break (14) | the rout, Awtas and the force at the tents | three moves `[8,20,−58]→[26,15,−36]`, `[44,15,−8]→[62,13.5,−2]`, `[72,13,−12]→[80,11,−2]` | field left; Awtas tents/cairn right; pursuit across | 192 / 7.65M \| 92 / 7.64M | V |
| 6 | Ṭāʾif (15) | the walled height and the siege camp | `[64,30,44]→[86,26,62]`; portrait `[60,18,62]→[78,17,80]` | Ṭāʾif on its crown; wall/rope; siege camp at the foot | 37 / 5.26M \| 38 / 5.26M | V |
| 7 | the spoils (16) | the Jirānah depot: herds, bales, leather tent, standard | `[−34,24,−220]→[−24,18,−196]`; portrait `[6,13,−198]→[6,11,−186]` | depot ground south; pens and herds; camp behind | 55 / 5.35M \| 49 / 5.35M | V |
| 8 | the return (12) | the column returns north | `[−4,34,−126]→[−10,38,−140]`; portrait `[−2,16,−146]→[0,14,−140]` | column on the road; depot/camp behind; pass ahead | 48 / 5.35M \| 48 / 5.35M | V |

### 2.9 Masjid an-Nabawī · fourteen centuries — 11 phases, 170 s

**Builders:** `app/js/masjid.js` — `ERAS:145–167`, `buildEra:896`, part bake `:1362–1406`, transitions `:1424–1478`, teardown `:1487–1546`, `PART_ORDER` 25 names. No shared prop family is used.

**Spatial frame:** one plan, +z north. Extents: 30.5×35 (eras 1–2), 50×50 (3), 60×70 (4), 65×80 (5), 90×100 (6), 90×130 (7), 91.2×130 (8–9), 124×132 (10), 210×162 (11). Chamber at east (x≈17.5, z≈−10), closed in every era.

| # | Phase (s) | Focal subject / action | Current camera / framing | Spatial relationship | Cost desk \| phone | Plate |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | the first build (14) | mud-brick enclosure, north qibla bay, three doors, palm columns, households | south-east high `[58,22,−43]→[38,12,−27]`; portrait `[72,32,−52]→[46,18,−34]` | north qibla wall and roofed bays; courtyard; chamber/households east | 23 / 127k \| 20 / 127k | V |
| 2 | the turning (13) | the qibla turns; south wall becomes qibla, north door opens | north-east `[44,18,39]→[36,14,30]`; then south-west `[−40,17,−39]→[−31,12,−29]`; portrait both | two roofed bays around the court; south door bricked; north door open | 25 / 128k \| 22 / 128k | V |
| 3 | the enlargement (14) | the 7 AH westward/northward growth; courtyard arcade | south-east `[76,26,−56]→[98,36,−70]`; portrait `[92,38,−70]→[112,50,−82]` | enlarged court; arcade; earlier footprint traced | 25 / 130k \| 22 / 130k | V |
| 4 | ʿUmar’s expansion (14) | 60×70 plan, six doors, pebble floor | south-west high `[−106,31,−45]→[−132,45,−22]`; portrait `[−132,42,−58]→[−156,56,−28]` | east chambers held; court enlarged; six doors | 28 / 137k \| 23 / 135k | V |
| 5 | ʿUthmān’s stone (15) | dressed stone, teak roof, maqsura, 96 figures | south-east `[104,46,−86]→[78,54,−64]`; portrait `[132,62,−104]→[102,72,−82]` | stone walls; colonnade; maqsura; east chambers held | 26 / 148k \| 24 / 148k | V |
| 6 | the Umayyad mosque (18) | four corner minarets, arcade, concave miḥrāb, absorption of the chambers | wide south-east `[152,64,−118]→[118,70,−138]`; then low north courtyard `[6,10,34]→[8,8.5,26]`; portrait steep plan then court | 90×100 plan; four towers; court arcade; chamber closed | 27 / 167k \| 20 / 156k | V |
| 7 | the ʿAbbāsid enlargement (14) | north wall +30 m; minarets at the new north corners | north-east `[154,66,178]→[122,54,150]`; then `[94,40,146]→[68,34,122]`; portrait | long north extension; new corner towers; court south | 23 / 169k \| 21 / 166k | V |
| 8 | the dome (16) | dome over the chamber; Qaitbay minbar; 180 figures | wide south-east `[168,84,−152]→[142,74,−130]`; then dome close `[−14,23,−50]→[−5,21,−41]` | chamber dome at east; roof field; minarets at corners | 26 / 189k \| 21 / 183k | V |
| 9 | the Ottoman mosque (17) | 170 lead domes, five minarets, green dome | south-east `[130,52,−118]→[154,78,−96]`; then roof `[58,34,6]→[46,38,2]`; portrait | lead field over the halls; green dome east; five minarets | 26 / 266k \| 23 / 266k | V |
| 10 | the first Saudi (15) | 124×132 plan, four 72 m minarets, green dome | far south-east `[242,136,−222]→[218,144,−198]`; then far north-west `[−232,120,172]→[−206,132,150]` | enlarged white enclosure; four towers; green dome | 41 / 398k \| 26 / 246k | V |
| 11 | the present (20) | 210×162 plan, ten 104 m minarets, plaza, 8 umbrellas, 27 sliding domes, city | far south-east wide `[212,92,−186]→[176,80,−154]`; then `[38,34,−44]→[33,30,−40]`, i.e. outside the south/qibla wall with +z north; portrait `[260,128,−230]→[216,106,−192]` then `[48,42,−56]→[42,37,−50]` | whole mosque first; green dome/chamber second; plaza/umbrellas/city are in the first shot's ground | 41 / 407k \| 31 / 352k — **old inside-wall shot** | **S** |

*Note:* the source comment on `SHOTS.present` says “outside the north wall”, but the module's documented axis is +z north and `z0 = −27.5`; `z = −44` is outside the **south/qibla** wall. `mosque/eras-review.md` records the same naming correction. This is a code/axis fact, not a visual defect claim.

---

## 3. Family builders, counts and costs already recorded

| Family | Current public builder | Counts / geometry / cost already recorded | Close evidence |
| --- | --- | --- | --- |
| Goats / sheep | `hijrah.js:1383 goatAt`, `:1470 sheep`, Umm Maʿbad `:1826` | **10 goats** (7 below Thawr + 3 at Umm Maʿbad), **5 sheep** (noon); procedural sphere/cylinder forms, no recorded live tri count | Bench candidate only: goat/sheep 2,000 tris / 1 material / 0 textures each; 25 captures each incl. close, 20 m, flat/slope, desk+phone (**P**). No live close crop. |
| Kaʿbah | `makkah.js:350–458` | Current public: **460 evaluated triangles, 36 meshes, 16 materials, 3 generated textures** (`kaaba/audit.md`). Candidate: 1,176 tris / 1 mesh / 1 material / 0 textures, watertight main body (**P**). | Yes: before (public) four directions close desk+phone; after (candidate) four directions + portrait-wide + field desk+phone. |
| Makkah houses | `makkah.js:957 houseGeo`, `:1080` instancing | Four archetypes. Evidence records **160 instances** (36/37/49/38) and **57,640→90,280 tris** for the private candidate, city **116 calls/119 geoms**, 523,131→555,771 tris. Current public source allows **up to 470 desktop / 300 mobile** `HOUSES`; the 160 count is not reconciled with that source. | Yes: before (public) and after (candidate) four archetypes close + 20 m + city, desk+phone. Current-count reconciliation missing. |
| Khaybar forts | `khaybar.js:42 COMPOUNDS`, `:309 compound`; shared `engine.js:1459 fort` | Five compounds: Naʿīm, az-Zubayr, ʿĀbī, an-Nizār, al-Qamūṣ. Private candidate +384 tris per main compound, **+1,920** for the chain; al-Qamūṣ capture **135 calls/162 geoms, 1,079,610→1,081,530 tris**, gate open true. | Yes: four compounds + chain + open gate, before/after, desk+phone. Source hash predates current Khaybar but the fort geometry was not changed by build au. |
| Ridge tents / wells / clutter | `engine.js:983 ridgeTent`, `:926 well`, `:1211 campClutter` | Badr **19 tents / 4 wells / 8 clutter groups**; Khaybar **15 tents / 2 wells / 5 clutter groups**; Hijrah **2 tested tents**. Candidate adds **+1 draw / +1 geometry per route**, +4,968 tris Badr, +272 Hijrah, +2,072 Khaybar. | Yes: Badr/Khaybar tent, well, clutter close before/after desk+phone; Hijrah tent and station close. Other routes lack dedicated close crops. |
| Palms / acacias | `engine.js:1121 palm`, `:1558 palmGrove`; `hijrah.js datePalm/palmGroveAt` | Counts: Badr **7 palms**, Hijrah **144 desk / 98 portrait + 8 acacia**, Khaybar **220 palms**. Selected date palm 2,049 tris / 4 materials / 12 textures; acacia 1,644 tris / 1 material / 1 texture. Four static variants add 16 palm draws. | Yes: Badr/Hijrah/Khaybar before/after palms, grove, acacia, ridge/scrub desk+phone. No close palms for Uhud, Khandaq, Muʿtah, Makkah or Ḥunayn. |
| Standards / banners | `engine.js:760 banner`, `:870 championUnit`; per-module `standard()` (e.g. `makkah.js:778`, `hijrah.js:2875`) | `flags/review.md` classifies every route's formation, event-bearing and duplicate standards. No route-level standard count is recorded. Khandaq private removal test removes 2 poles + 2 cloth planes, saves 52 tris. Khaybar uses `championUnit`; build au wraps its standard 1 m behind the champion. | Partial: Muʿtah standards and Khandaq crossing have private action close plates desk+phone; Khandaq decorative-flag compare desk+phone (public). No dedicated standard family bench or close set for Badr, Uhud, Khaybar, Makkah, Ḥunayn. |
| Vessels / mats / equipment | `hijrah.js` Umm Maʿbad `:1800–1829`, noon set `:1418–1469`; `engine.js:1211 campClutter` | Umm Maʿbad: mat 4.6×2.8, vessel/bowl/skin/jar, 3 goats; noon: burd 2.7×3.7, milk bowl, jar, 5 sheep; camp clutter counts above. Station candidate: **+937 tris** total, draw calls unchanged; 7 vessel bases zero clearance/penetration, slope gap 0–0.0319 m. | Partial: Umm Maʿbad mat/vessel close desk+phone (stations2); Badr/Khaybar clutter close. No dedicated close for the noon milk bowl/jar/burd, Makkah or Ḥunayn vessels. |
| Masjid an-Nabawī | `masjid.js:145 ERAS`, `:896 buildEra` | Eleven eras; **25 `PART_ORDER` names**; per-era cost above; public doors 3/3/3/6/6/**19/19/19/19/19/19** (private candidate measured 20/24 for eras 6/7); chamber closed all eras. | Partial: eras 1–10 public t=0.5 desk+phone **field plates**, not close crops; private early/expansion detail desk+portrait (**P**); era 11 current public missing; no current close for plaza, umbrellas, gate pavilions or city. |

---

## 4. Close-crop coverage matrix

“Desk+portrait” means both 1440×900 and 390×844. “Close” means the subject is the frame's subject, not a figure in a phase plate.

| Family | Current public close, desk+portrait | Private candidate close, desk+portrait | Verdict |
| --- | --- | --- | --- |
| Goats / sheep | **No** — live procedural animals appear only in the Hijrah tent/phase plates at distance | **Yes** — bench: neutral/dawn, three-quarter/side/front/rear/head, 20 m, flat/slope | **M for live forms.** The bench proves the selected 2,000-triangle candidates, not the live `goatAt`/sheep groups or their HIJ-011/HIJ-019/noons staging. |
| Kaʿbah | **Yes** — four directions close, plus field-distance four directions | **Yes** — four directions + portrait-wide + field | **V for the current object**; candidate is private (3.4 owner gate open). |
| Makkah houses | **Yes** — four archetypes close/20 m and city | **Yes** — same four archetypes and city | **V for form**, but the current public instance count (up to 470/300) is not reconciled with the 160 recorded in evidence. |
| Khaybar forts | **Yes** — four compounds, chain, open gate | **Yes** — same cameras after battered-wall candidate | **V for fort form/contact**; current public Khaybar source hash changed only for the duel camera after capture. |
| Tents | **Partial** — Badr/Khaybar camp tents, Hijrah Umm Maʿbad and stations | **Yes** — same, plus community/storm candidate | **M for Uhud, Khandaq, Muʿtah, Makkah and Ḥunayn tents**; no dedicated close crop. |
| Wells | **Partial** — Badr (4) and Khaybar (2) | **Yes** — same | **M for Makkah Zamzam, Ḥunayn (2) and Muʿtah (1)**. |
| Palms / acacias | **Partial** — Badr, Hijrah, Khaybar | **Yes** — same + four variants | **M for Uhud (6), Khandaq, Makkah (5 groves + 3), Ḥunayn (3 groves)**; no close crop. |
| Standards | **Partial** — Khandaq decorative-flag compare only; no family close set | **Partial** — Khandaq crossing and Muʿtah standards action close | **M for Badr, Uhud, Khaybar, Makkah and Ḥunayn standards**, and for the formation standards on Khandaq/Muʿtah. |
| Vessels / mats | **Partial** — Umm Maʿbad mat/vessel and Badr/Khaybar clutter | **Yes** — same, plus repaired lathes | **M for the noon milk bowl/jar/burd**, and Makkah/Ḥunayn vessels. |
| Mosque eras | **Partial** — eras 1–10 t=0.5 field plates only; era 11 only the stale inside-wall plate | **Yes** — early eras 1–3 detail/qibla/suffah/households; expansion eras 4–10 detail/arch | **M for current public close crops of all eleven eras**, current era 11 plaza/umbrellas/gate/city, transitions/teardown visual plates, and public era 6/7 door counts. |
| Kaʿbah field relationship | **Yes** — four field directions | **Yes** — four field directions | Complete for the object; no missing field capture. |

---

## 5. Verified facts vs. unverified / missing evidence

### 5.1 Verified from the current source

- The nine routes and every phase name, order and duration in section 2 are current (build aw descriptors).
- Every current phase camera matrix quoted in section 2 is read from the current public module, not from the old audit.
- Every builder location is current: the line numbers were re-read in the public modules.
- Layout coordinates and spatial relationships are current: Badr valley/wells/camps/stage; Uhud mountain/line/hill/camps; Khandaq trench/fort/station/camps; Khaybar compounds/camp/duel/wells; Muʿtah hosts/wādī/village/camps; Makkah Ḥaram/camp/Wateer/Khandamah/Ṣafā/Ḥajūn; Ḥunayn station/Awtas/Ṭāʾif/Jirānah; Hijrah lane/Thawr/coast/Suraqah/tent/Qubāʾ/entry/Madīnah; Masjid era extents and chamber position.
- Family counts recorded in section 3 are supported by source or evidence, except the house count discrepancy, which is flagged rather than resolved.
- The 2026-12-09 regression sweep is clean for 27/27 views: no horizontal overflow, no clipped labels, zero console errors. That is a shell/route check, not a scene/action read.

### 5.2 Existing evidence that is valid but limited

- The family reviews (bench, landscape, camp, houses, forts, Kaʿbah, Hijrah stations, mosque early/expansion) are **private candidate** reviews. They deliberately kept the public builders unchanged; they do not prove the live public asset.
- The `nine-field-audit.md` observations remain historical evidence. Its camera distances for Badr, Uhud archers/spoils, Khaybar duel, Ḥunayn ambush and Masjid present are superseded by build au/aw source and must not be quoted as current.
- The phase plates are all at t=0.5, captured with the shell in orbit mode at the authored mid-phase camera. They are usable as geometry/plate evidence only where marked **V**; they are not a post-au/aw composition check.

### 5.3 Missing / unverified

- No current public phase sweep after build aw. The existing 69 phase pairs are 11-25/26. Badr is wholly stale; Uhud archers/spoils, Khaybar duel, Ḥunayn ambush and Masjid present are stale.
- No current public cost sweep after build aw. All Badr per-phase calls/tris and the Masjid era-11 cost are old.
- No live goat/sheep close crops. The bench covers only the selected private meshes.
- No standard-family close set across the routes; only private action-specific crops.
- No close tents/wells/palms for Uhud, Khandaq, Muʿtah, Makkah or Ḥunayn (as applicable).
- No close noon milk set (bowl/jar/burd).
- No current public mosque close crops. The `mosque/` folder was served from private scene/engine hashes (`2686b734…` / `f642a142…`), while the current public tree is `b227e484…` / `89172848…`.
- No current public era-11 capture of the plaza, eight umbrellas, gate pavilions or compressed city from the authored `SHOTS.present`.
- No visual transition/teardown plates for the mosque; `teardown-after.json` is a non-penetration probe at a wall-adjacent camera, not a composition pass.
- No reconciliation of the house instance count: evidence says 160; current source allows 470 desktop / 300 mobile.
- No current public Khaybar fort close against the current hash; the fort geometry is unchanged, but the recorded source hash is older.
- No public post-aw action capture. The action evidence is private candidate evidence, with explicit failed contacts and unaccepted verdicts (Badr arm/step, Khaybar handoff, Muʿtah nine-sword close, etc.). Those failures must not be transferred to the current public scene without a current capture.

---

## 6. Exactly what is still missing before 1.1 can be checked

### 6.1 Current phase sweep (required)

One current public sweep, 1440×900 and 390×844, every phase, with the authored camera and a recorded phase/timestamp, `calls/tris/geoms`, and `benchMass`:

1. **Badr, all 7 phases.** The old plates are invalid because the stray standards, duel/sand staging and cameras changed. Minimum matched set: ground; 3v3 walk-out at 0.12/0.2/0.34/0.46 and exchange at 0.55/0.75/0.9; advance; wells; sand at start/cut/step/fall; rout; reckoning.
2. **Uhud, archers and spoils** (the other five phases can reuse the valid old plates only if the sweep confirms the engine change did not touch them).
3. **Khaybar, the standard · the duel** — approach, close duel, gate carry; the champion-standard wrapper also changed.
4. **Ḥunayn, the ambush.**
5. **Masjid, the present** — both authored shots (wide + green dome), plus plaza/umbrellas/gate-pavilion/city read at both viewports.
6. **All other routes/phases** — either re-shoot in the same sweep or explicitly revalidate the 11-25/26 plate against the current source hash.

### 6.2 Current cost measurements (required)

- Re-measure every recaptured phase: `calls`, `tris`, `geoms`, `benchMassMs`, at both viewports. The existing Badr and Masjid-present numbers are stale.
- Record the current public Kaaba, house, fort, tent/well, palm and mosque-part costs only where a public capture is claimed; private candidate costs are not public costs.

### 6.3 Family close crops (required by 1.1)

7. **Live goats:** HIJ-011 below Thawr, HIJ-019 Umm Maʿbad, close and 20 m, desk+portrait, current procedural forms.
8. **Live sheep:** the noon flock, close and 20 m, desk+portrait, current procedural forms.
9. **Standards:** Badr (formation + champion pennants + event standards), Uhud (three Muslim/three opponent wings + Muṣʿab/ʿAbd ad-Dār), Khaybar (fort capture flags + champion standards), Makkah (Ḥajūn, Ṣafā, roof adhān, breach markers), Ḥunayn (white standard, Anṣār, Mālik, Jirānah). Desk+portrait.
10. **Tents:** Uhud, Khandaq, Muʿtah, Makkah and Ḥunayn camps; close and field, desk+portrait.
11. **Wells:** Makkah Zamzam, Ḥunayn (Awtas/Jirānah), Muʿtah village well; close and field, desk+portrait.
12. **Palms/acacias:** Uhud (6), Khandaq, Makkah (5 groves + 3), Ḥunayn (3 groves); close and grove, desk+portrait.
13. **Vessels:** the noon milk bowl/jar/burd; Makkah/Ḥunayn vessels; close, desk+portrait.
14. **Mosque eras:** current public close crops for all eleven eras, plus era-11 plaza, eight umbrellas, gate pavilions and city; desk+portrait. If the private early/expansion candidates are to count, they must be served from the current public hashes and labelled as candidates, not current.
15. **Kaʿbah:** already covered; no new capture needed unless the public `makkah.js` changes.
16. **Forts:** revalidate the existing close set against the current `khaybar.js` hash `b1df7c2c…`; new captures only if that hash's fort geometry differs.
17. **Houses:** reconcile the 160-instance evidence with the current 470/300 source; capture the current city/house count at both viewports if the count differs.

### 6.4 Mosque-specific evidence still missing

18. Current public `SHOTS.present` stills at both viewports (the existing `present-*` files used private hash `2686b734…`).
19. Era-11 umbrella/gate/city close or mid shots at both viewports, with the 8 umbrella instances and 27 sliding domes visible.
20. Visual transition plates and a genuine teardown composition; `teardown-after.json` is a wall-adjacent non-penetration probe, not a visual pass.
21. Current public era 6/7 door counts (public source still returns 19; private evidence measured 20/24).

### 6.5 What can be accepted without new captures

- The current phase names, durations, camera matrices, layout coordinates and builder locations from section 2 are source facts.
- The existing Kaʿbah, fort, house (form), tent/well (Badr/Khaybar), palm (Badr/Hijrah/Khaybar) and Hijrah station close sets are usable as **public before** or **private candidate** evidence, with the status labels above.
- The current route shell/regression check is clean, but it is not a substitute for scene/action evidence.

**Bottom line:** 1.1 is not checkable from the current evidence alone. The blocking gap is the post-aw nine-route sweep with current costs; after that, the live goat/sheep, standard, tent/well/palm, noon-vessel and current public mosque-era close crops are the remaining family-level gaps.
