# seerah-models

**The Seerah Atlas.** Ten interactive, graded 3D models on the shared engine — the Hijrah
(Rabīʿ al-Awwal 1 AH), the seven battle fields (Badr 17 Ramaḍān 2 AH, Uhud 3 AH, Khandaq 5 AH,
Khaybar 7 AH, Muʿtah 8 AH, Makkah 8 AH, Ḥunayn Shawwāl 8 AH), al-Masjid an-Nabawī, one building
across fourteen centuries in eleven eras, and the Kaaba, the House and its Ḥaram across seven
eras. Enter a field, orbit the ground, and follow the road, the day — or the building.

## Run it

No build step. Serve the repo and open the gate:

```bash
python3 -m http.server 8000
# → http://localhost:8000/
# direct: /hijrah/, /badr/, /uhud/, /khandaq/, /khaybar/, /mutah/, /makkah/, /hunayn/, /masjid/, /kaaba/
```

Opening `index.html` from disk also works: the doors link to explicit `index.html` files.
The source pages remain at `app/hijrah.html`, `app/index.html`, `app/uhud.html`,
`app/khandaq.html`, `app/khaybar.html`, `app/mutah.html`, `app/makkah.html`,
`app/hunayn.html`, `app/masjid.html` and `app/kaaba.html`.

## What's inside

- `index.html`, `assets/landing/` — the Atlas gate: one field, ten doors, each plate carrying a
  window onto the ground it opens.
- `app/` — the 3D experience (vanilla JS + Three.js r128, no build step)
  - `js/engine.js` — the shared engine: renderer, dawn sky, heightfield, wells, camps, palms,
    animals, instanced crowd, labels, camera director and orbit.
  - `js/hijrah.js`, `js/badr.js`, `js/uhud.js`, `js/khandaq.js`, `js/khaybar.js`, `js/mutah.js`,
    `js/makkah.js`, `js/hunayn.js`, `js/masjid.js`, `js/kaaba.js` — the scene modules: the Hijrah's
    continuous road world, stations, eight phases and survey mode; each battle's formations and
    choreography; the mosque's eleven eras, its growth from a palm-roofed enclosure to the present
    complex; the Kaaba's seven eras, crescent ḥijr, three lenses and eras sheet; and the `BATTLE` API.
  - `js/shell.js`, `js/*-page.js` — page boot and UI shell: clock, timeline, speeds, language
    switching (English/اردو RTL), the drawn Ḥijāz sheet and the Hijrah's 3D survey.
  - Sound is removed from the models; the CC0 recordings under `app/assets/audio/` remain unused.
- `data/ledger/` — the source of truth for each field: graded entries (CERTAIN / REPORTED /
  DISPUTED / UNKNOWN), Qur'an anchors, hadith verification log.
- `models.json` — the index of live models and their routes.
- `PROGRESS.md` — build log.

## Principles

- Every fact traces to a graded ledger entry; disputed figures shown as ranges, never harmonized.
- The Prophet ﷺ is never depicted. No figure has a face; named Companions appear only as
  stylized faceless figures where explicitly approved (the Badr vignette); elsewhere standards
  and weapon-masses mark the event.
- English and Urdu (Noto Nastaliq, full RTL) throughout.
- No Qur'anic text or Arabic lettering is simulated on the Kaaba's cloth. The gold ḥizām is
  geometric ornament only, so no sacred text can be rendered incorrectly.

## Status

- The Atlas gate: ten doors, each with a window onto its field, so every model is identifiable
  on touch without hover. One screen at 1440×900, 768×1024, 390×844, 320×640 and landscape
  phones.
- Staged rebuild: Badr and the Kaaba are open now; Hijrah, Uhud, Khandaq, Khaybar, Muʿtah,
  Makkah, Ḥunayn and Masjid an-Nabawī wait behind lock pages until their upgrade passes run.
- Hijrah: upgraded scene module on the shared engine, held behind its lock page — one continuous
  Makkah-to-Madīnah road, the cave bench left empty, the sea-shore road, Surāqah, the tent, Qubāʾ,
  the entry and Madīnah; its eight phases, 1,159-unit road, 3D survey and drawn-sheet door. The
  upgrade carries the imported camel and horse mounts with soft packs, crafted faceless FIGURE
  riders and crowds, imported date palms and acacias, and the farm-livestock set; its ledger is
  `awaiting_owner_review`.
- Badr: live model on the shared engine — the ground, the wells, the 3-versus-3 duel, the advance,
  the clash, the sand vignette, the rout and the quiet after; crafted faceless FIGURE crowds and
  combatants, scene-craft palms and acacias, imported mounts and livestock, the Qalib fallen, the
  field dead, the spoils and the three white standards; its ledger is `awaiting_owner_review`.
- Uhud: locked; its ledger is `awaiting_owner_review`.
- Khandaq: locked — the trench, the crossing, the seven phases from the digging to the withdrawal;
  its ledger is `awaiting_owner_review`.
- Khaybar: locked — the volcanic plain, the fort chain, the six phases from the muster to the
  reckoning; its ledger is `awaiting_owner_review`.
- Muʿtah: locked — the wādī, the three standards, the nine swords and the ordered withdrawal; its
  ledger is `awaiting_owner_review`.
- Makkah: locked — the valley city, the broken truce, the camp at Marr al-Ẓahrān, the entry,
  al-Khandamah, the House cleared of the idols, the call at the door and the road to Ḥunayn; its
  ledger is `awaiting_owner_review`.
- Ḥunayn: locked — the ambush in the valley, the stand at the station, the call to the Anṣār, the
  siege of Ṭāʾif and the spoils at Jiʿrānah; its ledger is `awaiting_owner_review`.
- Masjid an-Nabawī: locked — eleven eras from the 1 AH enclosure to the present complex, the qiblah
  turning, ʿUmar's and ʿUthmān's growth, the Umayyad chambers' absorption, the ʿAbbāsid north hall,
  the dome, the Ottoman mosque and the two Saudi expansions; its ledger is `awaiting_owner_review`.
- Kaaba: live model on the shared engine — seven eras from the reported founding enclosure to the
  present precinct, the crescent ḥijr bowl with its gates, and three lenses (kiswah, inside,
  reveal), with the House's correct handedness (facing the door wall, the Black Stone is on the
  left and the Ḥijr on the right); its ledger is `awaiting_owner_review`.
- The Atlas gate and all ten routes are in the repo; nothing is deployed without owner approval.
