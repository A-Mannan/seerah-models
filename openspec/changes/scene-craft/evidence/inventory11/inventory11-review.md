# Inventory 1.1 — capture review (evidence only)

Scope: task 1.1 in `openspec/changes/scene-craft/tasks.md` — every live route/phase at
1440×900 and 390×844 with focal subject, framing, action/timing, spatial relationships,
geometry/cost and builder locations; close crops for goats/sheep, Kaʿbah, house variants,
forts, tents, wells, palms, standards, vessels, mosque eleven eras.
Sources audited: `inv11-phases.json` (main), `inv11-supplement.json`, both capture logs/scripts,
plus this review's targeted deskfix (`inv11-hunayn-deskfix.json/.mjs/.log`). No public `app/`
file, ledger or `tasks.md` was edited. This review does not check task 1.1.

## Verdict

**Row capture: complete. Task 1.1 as written: not yet fully satisfied.**

- All 138 phase plates exist (69 phases × 2 viewports) and all 84 intended close-crop plates
  exist (42 shot IDs × 2 viewports), plus 10 `-r` recapture plates = **232 JPGs**
  (116 desk exactly 1440×900, 116 phone exactly 390×844; no dimension mismatches).
  Ḥunayn desktop was the only missing block in the finished supplement (3 phases + 8 closes);
  it was captured by the targeted deskfix below — no completed capture was rerun.
- What remains is family/effectiveness, not row count: **no dedicated house-variants close
  crop exists in any route/viewport**, and the inspected desktop **Umm Maʿbad goats** and
  **Umm vessels** closes (original and `-r`) do not legibly show their claimed subjects.
  Until those are captured effectively (and the 22 supplement close rows gain the missing
  `spatialRelation` field, or that gap is accepted in writing), 1.1's family list is not
  fully evidenced. Exact remaining items are listed under “Remaining”.

## Coverage matrix — phases by route/viewport (unique plates)

| route | phases (live count) | desk 1440×900 | phone 390×844 | note |
|---|---:|---:|---:|---|
| hijrah | 8 | 8 | 8 | night, cave, road, suraqah, tent, quba, entry, madinah |
| badr | 7 | 7 | 7 | ground, duel, advance, clash, turn, rout, quiet |
| uhud | 7 | 7 | 7 | ground, archers, charge, spoils, flank, turn, reckoning |
| khandaq | 7 | 7 | 7 | ground, trench, siege, crossing, covenant, storm, reckoning |
| khaybar | 6 | 6 | 6 | ground, march, forts, qamus, duel, reckoning |
| mutah | 7 | 7 | 7 | ground, march, field, standards, swords, withdrawal, reckoning |
| makkah | 8 | 8 | 8 | city, truce, camp, entry, khandama, house, call, road |
| hunayn | 8 | 8 | 8 | desk phases taif/spoils/return added by deskfix (see below) |
| masjid | 11 | 11 | 11 | first…present eras; phone from supplement |
| **total** | **69/viewport** | **69** | **69** | **138 phase plates** |

Close-crop plates per route/viewport (unique): hijrah 10 (7 intended + 3 `-r`), badr 3,
uhud 7, khandaq 3, khaybar 3 (2 + fortflags `-r`), mutah 3 (2 + well `-r`), makkah 8,
hunayn 8, masjid 2 — 47/viewport, **94 close plates**. Phase + close = 116/viewport, 232 total.

Per-row data (235 JSON rows for 232 unique plates; 3 duplicate-row plates, see “Extra”):
every row carries `focalSubject`, `actionTiming` (paused seek, phase rows at local t=0.5),
`cameraKind`, exact `viewport`, `camera` (camInfo p/l/fov), `render` (calls/tris/geoms > 0),
`sceneStats`, non-null `benchMassMs`, `builder`, `plate` + `sha256`. Phase rows also carry
`spatialRelation` and per-phase timing/duration. Close rows carry per-shot `builder` and
requested/applied camera. Exceptions, precisely:

- `spatialRelation` is **absent in 22 supplement close rows** (hijrah 8, mutah 2, khaybar 2,
  masjid-phone 2, hunayn-phone 8). Focal subject/builder/camera are present on those rows;
  main-run and deskfix close rows do include the field.
- Phase-row `builder` is one route-level locator string repeated for all phases of that route
  (e.g. makkah `Kaʿbah:350-458 houseGeo:957 …`), not a distinct builder per phase; close rows
  are per-shot. Masjid supplement rows use a shortened variant of the same string.
- No row shows a visible error banner or new console errors; `chromeHidden` is true and
  horizontal overflow false on all rows. `labels` is an empty list on 62/235 rows (recorded,
  typically tight setCam crops) — recorded evidence, not a missing field.
- Cost spot maxima over unique plates (from row `render`): hijrah 34 calls/0.59M tris,
  badr 290/0.97M, uhud 120/2.36M, khandaq 171/6.18M, khaybar 126/1.08M, mutah 103/4.31M,
  makkah 211/1.83M, hunayn 192/7.65M, masjid 42/0.41M. (Headless counters; not a phone claim.)

## Close-crop matrix by family

| family (task 1.1) | shot IDs (both viewports) | plates | eye verdict (representative plates) |
|---|---|---:|---|
| goats / sheep | hijrah `goats-thawr-close`, `goats-thawr-field`, `goats-umm-close` (+`-r`), `sheep-noon-close`, `sheep-noon-field` | 14 | Sheep noon: clear (desk inspected). Thawr goats: present as a line but dark/small, top-down; `-r` mostly shadow. **Umm goats desk (original + `-r` inspected): not legible — subject missed.** |
| Kaʿbah | makkah `std-roof-adhan` (roof pennant shot on the House) + phase `house` elevation | 2 closes | Covered: roof/corner/ḥizām close is legible (desk inspected); `06-house` phase shows full front, door, maṭāf. No low ground-level full-elevation close shot ID. |
| house variants | — none — | 0 dedicated | **Missing as a dedicated close crop.** Houses appear only at field/medium distance in phase plates (makkah `city`/`house`, hijrah `night` lane roofs foreground on phone). Variants are not isolated legibly. |
| forts | khaybar `std-fortflags` (+`-r`); phases khaybar `forts`/`qamus`, khandaq `covenant` | 4 closes | Fort masonry/walls/keep legible close (`-r` desk inspected); **flags themselves not legible** in original or `-r` desk. Fort chain legible in `forts` phase (desk). |
| tents | uhud musl./quraysh, khandaq camp/storm, mutah muslim, makkah meeting, hunayn awtas | 14 | Covered: ridge tents legible close (khandaq storm desk inspected). |
| wells | makkah `well-zamzam`; mutah `well-village` (+`-r`); hunayn `well-jiranah`, `well-taif`; badr well incidental foreground in `std-pennants-close` | 10 (+2 incidental) | Zamzam clear (phone inspected). Mutah original desk is **blank** (labels only); `-r` shows the well, small. Ḥunayn taif well present/small both views (desk+phone inspected). No dedicated badr/khandaq well shot ID. |
| palms | uhud, khandaq, makkah, hunayn `palms` | 8 | Uhud palms legible close with camel (desk). Ḥunayn palm: single flat-crown palm, sparse both views (desk+phone inspected) — present but weak. |
| standards | badr 3 IDs, uhud 4, khaybar champions (+fortflags), makkah 4, hunayn 3 | 32 (+4 fortflags counted under forts) | Covered: banners/pennants legible (badr pennants desk, uhud musab-wing phone, hunayn white-ansar desk+phone inspected). |
| vessels | hijrah `noon-vessels-close`, `umm-vessels-close` (+`-r`); makkah `camp-clutter`, hunayn `depot-clutter` (jar proxies) | 10 | Noon cloth+bowl legible (desk). **Umm vessels desk (original + `-r` inspected): tent/fire/camels fill frame, mat/vessel set not legible.** Camp/depot clutter proxies tiny/dark (makkah desk inspected). |
| mosque eleven eras | masjid phase IDs `first`…`present` (11) + `present-wide-authored`, `present-dome-authored` | 22 era + 4 close | Covered as era plates both viewports. Framing varies by authored shot: era 1 desk is a wide aerial of the whole enclosure; umayyad phone is a close arcade/chambers shot; present phone is a close green-dome shot (all inspected). Only the present era has dedicated close shot IDs; eras 1–10 have no separate “close crop” IDs beyond their phase plates. |

Families overlap by design (e.g. `std-roof-adhan` is both a standard and the Kaʿbah close;
`std-fortflags` is both a standard and the fort close; badr pennants-close also frames the well).

## Plates inspected by eye (34, all nine routes, both viewports represented)

Good/legible: `inv11-close-hijrah-sheep-noon-close-desk` (5 sheep clear);
`inv11-close-makkah-std-roof-adhan-desk` (Kaʿbah roof/corner/ḥizām/pennant close);
`inv11-makkah-06-house-t50-desk` (Kaʿbah front, door, maṭāf, Zamzam ring);
`inv11-makkah-01-city-t50-desk` (bowl/Ḥaram/town, field distance);
`inv11-khaybar-03-forts-t50-desk` (fort chain aerial);
`inv11-close-badr-std-pennants-close-desk` (well foreground, champions/pennants/shields);
`inv11-close-uhud-std-musab-wing-phone` (white standard over shield rank);
`inv11-close-uhud-palms-desk` (3 palms + camel close);
`inv11-close-khandaq-tents-storm-desk` (ridge tents); `inv11-close-makkah-well-zamzam-phone`
(well centre, houses behind); `inv11-close-hijrah-noon-vessels-close-desk` (cloth + bowl, sheep behind);
`inv11-masjid-06-umayyad-t50-phone` (arcade/chambers close); `inv11-masjid-11-present-t50-phone`
(green dome close); `inv11-close-hunayn-std-white-ansar-desk` (standards + white mule);
`inv11-hunayn-06-taif-t50-desk` (walled Ṭāʾif towers/gate, deskfix).

Weak/missed (subject present in scene data, not legible in the inspected plate):
`inv11-close-hijrah-goats-thawr-close-desk` and `-r-desk` (dark sheep-like line top-right, most of frame shadow);
`inv11-close-hijrah-goats-umm-close-desk` (tent/bowl/palm; at most a tiny pale shape by the tent);
`inv11-close-hijrah-goats-umm-close-r-desk` (tent slope + empty sand, no goats);
`inv11-close-hijrah-umm-vessels-close-desk` and `-r-desk` (tent/fire/camel edge; mat/vessel set not in legible view);
`inv11-close-mutah-well-village-desk` (**blank brown frame, labels only** — superseded by
`inv11-close-mutah-well-village-r-desk`, which shows the well small between houses/slope);
`inv11-close-khaybar-std-fortflags-desk` and `-r-desk` (fort close, no legible flags);
`inv11-close-hunayn-palms-phone` and deskfix `-desk` (one palm, flat disc crown, mostly empty sand);
`inv11-close-hunayn-well-taif-phone` and deskfix `-desk` (well small against wall);
`inv11-close-makkah-camp-clutter-desk` (tents/fires clear, jar clutter tiny);
`inv11-close-hunayn-std-white-ansar-phone` (standards clear, mule cropped at edge);
`inv11-hunayn-06-taif-t50-phone` (Ṭāʾif distant, large empty middle; deskfix desk is fuller);
`inv11-hijrah-01-night-t50-phone` (lane roofs large, Kaʿbah small, camels tiny/dark);
`inv11-masjid-01-first-t50-desk` (whole enclosure wide aerial — era legible, not a close crop).

## Missing / extra rows

Missing row plates (none remaining after deskfix): the supplement's hunayn-desk job was
`failed: true` with only phases ground…break (ground duplicated). The 11 missing rows —
desk phases `06-taif`, `07-spoils`, `08-return` and desk closes `std-white-ansar`, `std-malik`,
`std-jiranah`, `tents-awtas`, `well-jiranah`, `well-taif`, `palms`, `depot-clutter` — were
captured targeted-only by `inv11-hunayn-deskfix.mjs` (per-shot fresh browser; all 11 succeeded
on attempt 1, exact 1440×900, hashes verified, rows in `inv11-hunayn-deskfix.json` + log).
No other phase/close row is missing at file level.

Missing effective coverage (plates/rows exist, inspected subject not legible — counted above):
houses dedicated close (0 plates); Umm goats desk original+`-r`; Umm vessels desk original+`-r`;
(phone counterparts of the Umm pair were not eye-inspected in this review, so their status is
unverified rather than passed). Khaybar fort flags legible in neither desk fortflags plate.

Extra / superseded: 10 `-r` recapture plates (hijrah goats-thawr/goats-umm/umm-vessels,
mutah well-village, khaybar fortflags; ×2 viewports) beyond the 42-ID intended list; the blank
mutah well originals remain on disk as failed attempts superseded by `-r`. Three plates carry
two JSON rows each from retry overwrites, so the first row's `sha256` is stale against the
current file (unique-plate coverage unaffected): `inv11-close-hijrah-goats-thawr-close-r-desk.jpg`,
`inv11-close-hijrah-goats-umm-close-r-desk.jpg`, `inv11-hunayn-01-ground-t50-desk.jpg`.
`inv11-summary.json` (written by the main capture script) is absent from the directory.
`inv11-phases.json` contains only the `routes` object (no top-level method/sourceHashes);
provenance is in the capture scripts/logs and per-row hashes below.

## Remaining to satisfy 1.1 as written (exact)

1. Capture a dedicated **house-variants close crop** set (both viewports) that isolates the
   variant forms legibly — none exists today in any route.
2. Recapture **Umm Maʿbad goats** and **Umm Maʿbad vessels/mat** closes with a camera that
   actually frames the mat group legibly (desk proven missed twice; verify phone by eye too).
   Thawr-goat darkness is a legibility weakness to note, not a missing row.
3. Add `spatialRelation` to the 22 supplement close rows in the JSON manifest (or record an
   explicit acceptance of that field gap), and annotate/remove the 3 stale duplicate rows +
   blank mutah originals so hashes validate 1:1 against files.

## Hash/file manifest

232 JPGs on disk, 235 JSON rows, 232 unique plates. Every file's SHA-256 below was recomputed
from disk for this review; 232/232 deskfix+main+supplement final-file hashes validate against
the last row for that plate (the 3 first-attempt duplicate rows listed above are stale).
Dimensions: desk files are exactly 1440×900, phone files exactly 390×844 (116 + 116).

| plate | viewport | sha256 |
|---|---|---|
| `inv11-badr-01-ground-t50-desk.jpg` | desk 1440×900 | `ee7ca71c73e9032061fb73a9800d8c3446e2c2c8321cdefa622a9dc91982f353` |
| `inv11-badr-01-ground-t50-phone.jpg` | phone 390×844 | `23d5d0a94aa4d92b21883a3b4cb7ce07f14419a900a2d76b468ce78c97aafa7f` |
| `inv11-badr-02-duel-t50-desk.jpg` | desk 1440×900 | `f5d06ff8a1b1baa809ab4ef40d91978743e40c86438193fe9f661d76173b091c` |
| `inv11-badr-02-duel-t50-phone.jpg` | phone 390×844 | `6b85b534c3ff9b1e9ce9a1ff98583e8065371af1dbe8ff7e6fe556fad47bf74e` |
| `inv11-badr-03-advance-t50-desk.jpg` | desk 1440×900 | `c302ffec5e73bf41741e3a9f8c440671053c99d6d8bdb32427d1d1f04d453b18` |
| `inv11-badr-03-advance-t50-phone.jpg` | phone 390×844 | `6cb411d4a62c155c9fe5a44e598a5b3983a77ef51ae806cde6381e8752276629` |
| `inv11-badr-04-clash-t50-desk.jpg` | desk 1440×900 | `9a18f796983d59365bdf9e2d4b3151618303c270e5ac4a47ab4523fea1e4b43e` |
| `inv11-badr-04-clash-t50-phone.jpg` | phone 390×844 | `e14f05937ab0603210e0de6425890dbc4c70f88995312e1c9d5bf60ea6d214bf` |
| `inv11-badr-05-turn-t50-desk.jpg` | desk 1440×900 | `c67a15d7de512beb6143dfc5190774d19b3fa5a8d29010ab635351a34083dc59` |
| `inv11-badr-05-turn-t50-phone.jpg` | phone 390×844 | `7ab5fca31305bcfea0c37854a92bdb9fc6a715c61a463663667394660a03d121` |
| `inv11-badr-06-rout-t50-desk.jpg` | desk 1440×900 | `c5fa142d6c853b3745732fa19b21aa569b148d2780a1dd446918b70222b4a25e` |
| `inv11-badr-06-rout-t50-phone.jpg` | phone 390×844 | `dd6181c615893ee2fa4fcc36785ea9a0b1f20d09764be6b93ba2b669d192cfdc` |
| `inv11-badr-07-quiet-t50-desk.jpg` | desk 1440×900 | `48537a39ac564ba033c0b328201b557b6062bad7866198f4e72c16de1a75a121` |
| `inv11-badr-07-quiet-t50-phone.jpg` | phone 390×844 | `93b53e592ee9075503626d5b75f0e0c44c5c6101efb4d44c43a1b949b86654d3` |
| `inv11-close-badr-std-musab-desk.jpg` | desk 1440×900 | `d8080dd5b9e31a781b419b0aa3cdd900bc11030d403d9a69b6544b6c789eef07` |
| `inv11-close-badr-std-musab-phone.jpg` | phone 390×844 | `91d67c06b84d04f6972b758def1ca91fca958d6b1e25611383d16b9b360f5d45` |
| `inv11-close-badr-std-pennants-close-desk.jpg` | desk 1440×900 | `b3fcde8e06977b7043d0df4781ef7dc245cec717022a3e7d2a7225af71aee2c2` |
| `inv11-close-badr-std-pennants-close-phone.jpg` | phone 390×844 | `d5570f0e738959ea42d730b6bfd2f7be01f6506389ab3d75d5382ebc8703c926` |
| `inv11-close-badr-std-pennants-walk-desk.jpg` | desk 1440×900 | `d238d20c04ac86b128ce5294a9547f86c83c13feb2b368fe6c83d52587202f12` |
| `inv11-close-badr-std-pennants-walk-phone.jpg` | phone 390×844 | `7fe9ac5ff2e8e2d882b2821db672dd5865792641d6e5f3285811fa8c58d70a6b` |
| `inv11-close-hijrah-goats-thawr-close-desk.jpg` | desk 1440×900 | `f4df1b9303e6e15366907fe5f811090070af39505e27c458b20deea6d8857a41` |
| `inv11-close-hijrah-goats-thawr-close-phone.jpg` | phone 390×844 | `9f23d56084371ce6df37c6bda0ec27484cc44b2da4459645d0b80032ab74021f` |
| `inv11-close-hijrah-goats-thawr-close-r-desk.jpg` | desk 1440×900 | `d5dced247da4c92de50df770dfc83f1d104b3251e9ceb7bd96dbcf3441ed0365` |
| `inv11-close-hijrah-goats-thawr-close-r-phone.jpg` | phone 390×844 | `96478326235d178e0d9596c0ff5f750bad09e79a548780ed7edda3425aef0393` |
| `inv11-close-hijrah-goats-thawr-field-desk.jpg` | desk 1440×900 | `f5cdf98f28f9ee971d5f387878a67789cd9c65132ef4d9acbaf8a168d666448c` |
| `inv11-close-hijrah-goats-thawr-field-phone.jpg` | phone 390×844 | `e46abfbe247c1d78b667cb1892edd7235a8281177909fa963d260af60a071fe9` |
| `inv11-close-hijrah-goats-umm-close-desk.jpg` | desk 1440×900 | `dc0ba2cbc495d1d98aafde676126d0f91ff77244229356f86a4068ac883a9160` |
| `inv11-close-hijrah-goats-umm-close-phone.jpg` | phone 390×844 | `564b0966bb9a16fb60ff0905e49a797137f19ba1bfab1d5c0f9a77ee48e28646` |
| `inv11-close-hijrah-goats-umm-close-r-desk.jpg` | desk 1440×900 | `f9484769d2463254cad6bc640889772f4c815be36d78c26bd93e45849d623fe0` |
| `inv11-close-hijrah-goats-umm-close-r-phone.jpg` | phone 390×844 | `185cf8f841b5e95704f28a04bbd621251579d0e05e2c73e7224bdf77f9517ee7` |
| `inv11-close-hijrah-noon-vessels-close-desk.jpg` | desk 1440×900 | `5c57e27fed14a45dbf89892ff02e94f0397904c9d41176b1953122fd3e717f7a` |
| `inv11-close-hijrah-noon-vessels-close-phone.jpg` | phone 390×844 | `5ac1cbd813de8314634025c308d8bdfb66d90574b3745001f7609dbeb83f31dd` |
| `inv11-close-hijrah-sheep-noon-close-desk.jpg` | desk 1440×900 | `d0fbe4808f7381e78d87eaca7c72a9aefec04d4895901cecff0fbfdee2851c5f` |
| `inv11-close-hijrah-sheep-noon-close-phone.jpg` | phone 390×844 | `dfd2dc45c5f48dd76fb8f5324b5b2fc4df051e73d4949429ddeeb64ad065fd56` |
| `inv11-close-hijrah-sheep-noon-field-desk.jpg` | desk 1440×900 | `97a2ec983a87445c1973f164fdd8c8522f178a9ac0c960155ab4aaa870e68b6c` |
| `inv11-close-hijrah-sheep-noon-field-phone.jpg` | phone 390×844 | `c969a4c2305c689d8a3aff35929b0714fa67e5a8432f0881a98d7bb8857139ac` |
| `inv11-close-hijrah-umm-vessels-close-desk.jpg` | desk 1440×900 | `886da67208e1b8fbde9a857aa5982a5e9d38ca41b58011b8f461a21fd21f3556` |
| `inv11-close-hijrah-umm-vessels-close-phone.jpg` | phone 390×844 | `7d61ba6822b3b5e2792ae49bd65efd1aebbff3a657d585543b9000ace30b81c9` |
| `inv11-close-hijrah-umm-vessels-close-r-desk.jpg` | desk 1440×900 | `a62790bf3fd5f4f51ea1a229b1b6f44b37ab2bb1c3c72304b4568bdb5a194fd8` |
| `inv11-close-hijrah-umm-vessels-close-r-phone.jpg` | phone 390×844 | `4fbb984154a531b8182199dbcc7fc94f98f96a6c5d12b5ec111b75d1a0f76122` |
| `inv11-close-hunayn-depot-clutter-desk.jpg` | desk 1440×900 | `b67b23a907fc20ebe3a955749fea31a408ce66c09085bb901f584b49881e63e7` |
| `inv11-close-hunayn-depot-clutter-phone.jpg` | phone 390×844 | `2f783189f28146d7dd4536e388b0ae64434784cef04b2e1048ca17ba943fb569` |
| `inv11-close-hunayn-palms-desk.jpg` | desk 1440×900 | `4b4fe6763db13bca6ad1e23a602cab9746538d7021f0619e9c9877a9595e391c` |
| `inv11-close-hunayn-palms-phone.jpg` | phone 390×844 | `34af263536880111fec090dce24d4bdb0991d212138b5916b6c65e9b9b007852` |
| `inv11-close-hunayn-std-jiranah-desk.jpg` | desk 1440×900 | `6480e588ef65a82eb944ae088bd5c6c1282276901de8c88642b9483d513a0e06` |
| `inv11-close-hunayn-std-jiranah-phone.jpg` | phone 390×844 | `49300f5ad23a458512c1c4b0a5a6b5fcf7db25c0d504248e4122875798dedeff` |
| `inv11-close-hunayn-std-malik-desk.jpg` | desk 1440×900 | `0645409f005c062323f093bfa627e39f0f3a808962487a385b085b231594a3ac` |
| `inv11-close-hunayn-std-malik-phone.jpg` | phone 390×844 | `70790a798b0759c6109677a356815c7f691bfbdb6211ee0d9ef51dc3eb9f618a` |
| `inv11-close-hunayn-std-white-ansar-desk.jpg` | desk 1440×900 | `234a05f61ee187161c8ee0c5b7d2a7a81903d71c779aeba9ae1c6bed3690592d` |
| `inv11-close-hunayn-std-white-ansar-phone.jpg` | phone 390×844 | `300105d50c5fa5a02aec35030ec54119b724ad80165de11695d1ef52a0813b8c` |
| `inv11-close-hunayn-tents-awtas-desk.jpg` | desk 1440×900 | `c2d4c18b52360101bcfabde29ab148bb975e190601bfc6370dcc69dc874e5639` |
| `inv11-close-hunayn-tents-awtas-phone.jpg` | phone 390×844 | `e11b8cc2ec3e513027788820bf0079d1521bce2ec50c03d71b2a4f2eb3571721` |
| `inv11-close-hunayn-well-jiranah-desk.jpg` | desk 1440×900 | `ca059e9ed75dec6953adc98272341c2da22e9db32d410df2a770b1d7570d882a` |
| `inv11-close-hunayn-well-jiranah-phone.jpg` | phone 390×844 | `dd1c047fe1d000397ae3e0f9fe1bcb56c508a84975fb3ae8e2a727ad22be6435` |
| `inv11-close-hunayn-well-taif-desk.jpg` | desk 1440×900 | `86983f5a844268cb0392d3b985c40acb55da0e9842d7cedd7744bb46d2d95a75` |
| `inv11-close-hunayn-well-taif-phone.jpg` | phone 390×844 | `67477eec67697b6512df286ecd7cfcee5b372ffcf9d94227030d38f8e2d8787e` |
| `inv11-close-khandaq-palms-desk.jpg` | desk 1440×900 | `740651aafc30db248b62c29c09151f90fd98186e4b7d1f8751718879ff3e0731` |
| `inv11-close-khandaq-palms-phone.jpg` | phone 390×844 | `b9471e74cc74ece872d3b99c0c9d542b5d083f1aaf41592b510db3ef8a2b326e` |
| `inv11-close-khandaq-tents-camp-desk.jpg` | desk 1440×900 | `c772d4e28fcf841781b33d2174d34751d353fb75415887b89d664d6c7c4e5d28` |
| `inv11-close-khandaq-tents-camp-phone.jpg` | phone 390×844 | `17514683821fcd3a5209248385039b8eb1494342798f7de9accdafa45e5d6188` |
| `inv11-close-khandaq-tents-storm-desk.jpg` | desk 1440×900 | `e226a33c50c1d9a7db380d52845a51c88ee415b320fa253ae6a37ac10a2f54ea` |
| `inv11-close-khandaq-tents-storm-phone.jpg` | phone 390×844 | `c7f470ab559f5b72565a1e9ac64078b4e45ea44858bf022d2547c16cc87fe31f` |
| `inv11-close-khaybar-std-champions-desk.jpg` | desk 1440×900 | `9db843fc47ffea278a91851d156b5fb8f1276d6bca45255dcbf81e631abd1ab5` |
| `inv11-close-khaybar-std-champions-phone.jpg` | phone 390×844 | `5af246044e1ec39e90187f954cdf29021c2ed71d0809cb7985b02a08c4a98770` |
| `inv11-close-khaybar-std-fortflags-desk.jpg` | desk 1440×900 | `43affcc30c9e12e696031de79ea224eecef710050fcb6b89c6aa719fc66b281e` |
| `inv11-close-khaybar-std-fortflags-phone.jpg` | phone 390×844 | `4731e5be029c21746845be94bc88a094b640ee5c181b6e2130cefabb03204d43` |
| `inv11-close-khaybar-std-fortflags-r-desk.jpg` | desk 1440×900 | `919e7b25ac2597121e971fb3a45fc62002357d73a195046557d125ab0f352d33` |
| `inv11-close-khaybar-std-fortflags-r-phone.jpg` | phone 390×844 | `1278e81ee087affd350b72d810f02c48bb304aa36f37a05a8ec69c578e43539d` |
| `inv11-close-makkah-camp-clutter-desk.jpg` | desk 1440×900 | `e87235091b720f446faed51782b7bc068cda7bb26f1a9e6429c1175c1f526bd8` |
| `inv11-close-makkah-camp-clutter-phone.jpg` | phone 390×844 | `b141c18e2930cce05a653b5b189fd663958f3b44bbdd5fcba765e15972edf37a` |
| `inv11-close-makkah-palms-desk.jpg` | desk 1440×900 | `cad9bd5707eb1f3a9ae152a70f711834f14749ff3bf9bc97d5dbd01382648e27` |
| `inv11-close-makkah-palms-phone.jpg` | phone 390×844 | `d2bff09519246b20692ea6ac6993d3c2565e2de76fcb9e16c2ba806ff03d97a3` |
| `inv11-close-makkah-std-breach-desk.jpg` | desk 1440×900 | `b3e08bc3f7292e92a9f8a0b3793887ed49d006457936440616c3a4f4d7ef34c6` |
| `inv11-close-makkah-std-breach-phone.jpg` | phone 390×844 | `6dfeb0dec1da6b497e856a68d45a47ce9a4224b0b08fb708ea00c10094ecc862` |
| `inv11-close-makkah-std-hajun-desk.jpg` | desk 1440×900 | `43b51ef940e16eb4e71993c768993dca1c23ff24738c73f711a8050131c7837d` |
| `inv11-close-makkah-std-hajun-phone.jpg` | phone 390×844 | `5c9418be6e57001bca40d7ad6a7876df03724dd516465e6ef92319688a5c80aa` |
| `inv11-close-makkah-std-roof-adhan-desk.jpg` | desk 1440×900 | `02b54e0471a7f27937bf4affebcb93d6aaf410feff8e420a7b72ad38df245203` |
| `inv11-close-makkah-std-roof-adhan-phone.jpg` | phone 390×844 | `32eed2bf22cbe80572d764a355803a0e02690e63556390f56926c81e623bc4cb` |
| `inv11-close-makkah-std-safa-desk.jpg` | desk 1440×900 | `6ad71463153f99d6ba3a6a6034ddfa280799045e82389c36d111647164954fb6` |
| `inv11-close-makkah-std-safa-phone.jpg` | phone 390×844 | `7d24bc329a9c4123e795f6c9f98a1bd3826a2d1b1ab7d5547438d0f2eca75fab` |
| `inv11-close-makkah-tents-meeting-desk.jpg` | desk 1440×900 | `6f646cae5eef11d7506c488aa37b1a66ffff0a07c695192963165b00640e54f9` |
| `inv11-close-makkah-tents-meeting-phone.jpg` | phone 390×844 | `d6a003a1987534bdb0a31eee69c66e72272728c03848a9be8d7f38078e98701b` |
| `inv11-close-makkah-well-zamzam-desk.jpg` | desk 1440×900 | `6364b021159799ef4273c92b38492d5c5e22af1438926805e9d13c5a446103f8` |
| `inv11-close-makkah-well-zamzam-phone.jpg` | phone 390×844 | `e59e14b39851060464306ab1b3ad4ecccd602427efb883e93318b61a2e68c00b` |
| `inv11-close-masjid-present-dome-authored-desk.jpg` | desk 1440×900 | `25cdee704238172316fb930fd636a1f6552e3601cf96fc4ed05502556007408d` |
| `inv11-close-masjid-present-dome-authored-phone.jpg` | phone 390×844 | `d76fe30eda9ac583777156749dabd57748d2ce502001d7fafe317b3eb995999a` |
| `inv11-close-masjid-present-wide-authored-desk.jpg` | desk 1440×900 | `9edd8fc30a5c92a6be3c38fa5c4eb41fbc9d96759daba566938fc4bd82d38bba` |
| `inv11-close-masjid-present-wide-authored-phone.jpg` | phone 390×844 | `03a5f24d732d34e1ec9fd24fb29d7a6d9af6f006af3e50b68b62e52f5c5d066f` |
| `inv11-close-mutah-tents-muslim-desk.jpg` | desk 1440×900 | `fd1d1bdedb762d84ab2ba6c3449cde002ef075b34cc9702ce827c720e200beda` |
| `inv11-close-mutah-tents-muslim-phone.jpg` | phone 390×844 | `aa50a34033a5e41aec15e11bde36272c5f5ddb8438d963c018b2a1711f579d64` |
| `inv11-close-mutah-well-village-desk.jpg` | desk 1440×900 | `571324abc107d5bb74619dbeb8cccec3a25342ae2cc60aabd7dfccea3b8ff1db` |
| `inv11-close-mutah-well-village-phone.jpg` | phone 390×844 | `754aac0fac1bf3583e98dbe19dcc3e53763c18189818eaa59636b55000c29463` |
| `inv11-close-mutah-well-village-r-desk.jpg` | desk 1440×900 | `8ef415c12a9ad87cea90bdbf195b1587b4f8fffc8c25c03f7b96997e74a6b189` |
| `inv11-close-mutah-well-village-r-phone.jpg` | phone 390×844 | `b2b4e34ab942790608dc80364d40522c2138dd2be632d3f7c078931b12b92fee` |
| `inv11-close-uhud-palms-desk.jpg` | desk 1440×900 | `9600c9d5854d4efceb61c97ae2ac49492f6abf37a31e822a1ea038a68d961f31` |
| `inv11-close-uhud-palms-phone.jpg` | phone 390×844 | `7c6a975be30b239a92b01f7c609c1fa8a59dcf3b3ecc60b13a672bc69400f5ff` |
| `inv11-close-uhud-std-abddar-desk.jpg` | desk 1440×900 | `c2b39459f6955902ba6410a8a111c0393d999140eed6960f3918ca823a7995b4` |
| `inv11-close-uhud-std-abddar-phone.jpg` | phone 390×844 | `47e4ef6ba37e03101fb9a84c5b7d1f1b98e9b03f51d253ed8b2d915849da4eaf` |
| `inv11-close-uhud-std-musab-wing-desk.jpg` | desk 1440×900 | `06ccad89076ddd17386cdf7b283092fd5648a9bc024ec166909e3b0b108746cd` |
| `inv11-close-uhud-std-musab-wing-phone.jpg` | phone 390×844 | `28b9b8b79334451e394a63c5f117622e08e9afc07e95ed43356c8f971c0d1eed` |
| `inv11-close-uhud-std-qcentre-desk.jpg` | desk 1440×900 | `8e3d99e98c9ded67f5657a253e711ef669d9753ca1aa3807ef8baf6ab5dcd351` |
| `inv11-close-uhud-std-qcentre-phone.jpg` | phone 390×844 | `96fbb96fabcf00b0e7df6d530a38778f9027d319cedd4e1a8af30713e3912c11` |
| `inv11-close-uhud-std-raised-desk.jpg` | desk 1440×900 | `3a5912d9c70a3bab3c4c752488d116df7d8e007e2ed2d93b159f66e976a76505` |
| `inv11-close-uhud-std-raised-phone.jpg` | phone 390×844 | `998d0855ddb29105d5aa068f634f7f4d5e9156bdb21935bee90235a92f25e9ef` |
| `inv11-close-uhud-tents-muslim-desk.jpg` | desk 1440×900 | `4501d23ff3e07ff10eae91a857c1619605a0bebaf2996534993605bd1c2d500a` |
| `inv11-close-uhud-tents-muslim-phone.jpg` | phone 390×844 | `4eddeca336b5c8cc580073db180f65658bb3a7310de3debc11d924be1e2bf53c` |
| `inv11-close-uhud-tents-quraysh-desk.jpg` | desk 1440×900 | `3a4347de0152eea644d95ebd4900940c34ce6b1af5022a4714a935b760e8e765` |
| `inv11-close-uhud-tents-quraysh-phone.jpg` | phone 390×844 | `5d1bf8cc6625833918dbb494723e39a50d6f08f3cd9ada9ce8df3ac8abd81bf0` |
| `inv11-hijrah-01-night-t50-desk.jpg` | desk 1440×900 | `ab568e87811199e9794a52ac5bb2d093b041fc06231aca5a03cd3a277ff5ca96` |
| `inv11-hijrah-01-night-t50-phone.jpg` | phone 390×844 | `37e9b141b66170cda2ff8d6e63c20eebeb2daaeaf72a854cde927f28f08f607f` |
| `inv11-hijrah-02-cave-t50-desk.jpg` | desk 1440×900 | `7aa10603bb56f3d2c2d9faed2464a678252448567fde27d6abcfc078620ab0a1` |
| `inv11-hijrah-02-cave-t50-phone.jpg` | phone 390×844 | `407ddabff02f2d4051dd8b157a9790567d3e98033677714d3603f7e7d6beb561` |
| `inv11-hijrah-03-road-t50-desk.jpg` | desk 1440×900 | `87794986a96a2eaddc50aca8269df2e7c7cd5df1d8c7f6de88d9e693a205a9f8` |
| `inv11-hijrah-03-road-t50-phone.jpg` | phone 390×844 | `bfc139ec0f66d21347544aa5637e0001c5997e5dfb860584ed6d32ae98068be7` |
| `inv11-hijrah-04-suraqah-t50-desk.jpg` | desk 1440×900 | `d5a7f61ee1983a839b811fbb9ebe24f86b511808b8640eb01048e73c4a7a00e2` |
| `inv11-hijrah-04-suraqah-t50-phone.jpg` | phone 390×844 | `9eae61d8cb993de61237d18fc5800764bbbd27104e31736c037e430c1785d1e1` |
| `inv11-hijrah-05-tent-t50-desk.jpg` | desk 1440×900 | `873b18c03324ad6a3ebef2b85f2a671cb6be2f256d0462b23a1635aa2c922174` |
| `inv11-hijrah-05-tent-t50-phone.jpg` | phone 390×844 | `e2d69d794c67db055da0a8f95b7ed519cf4cdecc897f8f849c94a85d0e8f14b0` |
| `inv11-hijrah-06-quba-t50-desk.jpg` | desk 1440×900 | `6142f1a5d992b6782801b41f592267ef13704d17829f9e061ef3257b1db84a09` |
| `inv11-hijrah-06-quba-t50-phone.jpg` | phone 390×844 | `210d82c6e757be39747920a5c5d5e93451557c1c969647cd48fe2cbf519b15d2` |
| `inv11-hijrah-07-entry-t50-desk.jpg` | desk 1440×900 | `3eac066685f48c1a628edd17404ec5baff055cc081723d994dd1acad2c44db25` |
| `inv11-hijrah-07-entry-t50-phone.jpg` | phone 390×844 | `e2f85c71510fb9e47bef4b2ff56235d827d9c60b40c9641ecb0c31a420a73add` |
| `inv11-hijrah-08-madinah-t50-desk.jpg` | desk 1440×900 | `49f35788f81bd220fe75c90eebce5e7c1d549b74a91d894232793322522e53cb` |
| `inv11-hijrah-08-madinah-t50-phone.jpg` | phone 390×844 | `8f9535f230ae35d47a0935c0e492918e32ddce21945a81e71b02027a4b1ee5c1` |
| `inv11-hunayn-01-ground-t50-desk.jpg` | desk 1440×900 | `6817613001e3cdb43290b4f02a865a3839a75990d48e15bf9c757ef2fe5a200f` |
| `inv11-hunayn-01-ground-t50-phone.jpg` | phone 390×844 | `fd11d9ba395b0ccb3be9be7e52cd1bb5d6ba9fb631c617d5c2a918ab20f003b3` |
| `inv11-hunayn-02-march-t50-desk.jpg` | desk 1440×900 | `7361d0008eb794c72eff51f29ef8cb52dacee496261fc184a5148880d86fa0ec` |
| `inv11-hunayn-02-march-t50-phone.jpg` | phone 390×844 | `ec571a6b0fc410c475716062fce4240a1769b13821766bd217ed3ece89f46c23` |
| `inv11-hunayn-03-ambush-t50-desk.jpg` | desk 1440×900 | `6d6f05775d8517230cd57a46627bcefc852931402f8f8de66c7bfcc0d3b1c7f1` |
| `inv11-hunayn-03-ambush-t50-phone.jpg` | phone 390×844 | `70a0e2511a676d57a7294e0acacbd10086fac1ac14c7edeb051a7f8a30270eb1` |
| `inv11-hunayn-04-call-t50-desk.jpg` | desk 1440×900 | `0c85d2e6fec579d711dd4edb331bebc56a1ef087dffc16161f091b7e31c3f645` |
| `inv11-hunayn-04-call-t50-phone.jpg` | phone 390×844 | `61a6b5f8604abc3a01e1827f8849b2deb1625cacbcd1deb15b512947fe5e4bc8` |
| `inv11-hunayn-05-break-t50-desk.jpg` | desk 1440×900 | `865ba3a233b3ba9f4982b40ff54fb7f47a38de16d1d8c30eff2087de5750057c` |
| `inv11-hunayn-05-break-t50-phone.jpg` | phone 390×844 | `41c8c28a43344e24ca893bb42b46bdb0ca5cef77b7b6636f46b9e4ade464b1b5` |
| `inv11-hunayn-06-taif-t50-desk.jpg` | desk 1440×900 | `011844f998538bc161e826be2dafa0fc27c62cf7546e44e7f75a05a7f9a12be3` |
| `inv11-hunayn-06-taif-t50-phone.jpg` | phone 390×844 | `f18ec6a33234308910a93e634853fe6c8e29c4defcdf5b6f18d3a1ff234d10e7` |
| `inv11-hunayn-07-spoils-t50-desk.jpg` | desk 1440×900 | `783411965c1d1bfebcbf64df9042802cfb898680c7aff8f19e2cc9fb4c199c3d` |
| `inv11-hunayn-07-spoils-t50-phone.jpg` | phone 390×844 | `0233a32657e4436fcb0183a0cfe196f5028b51ff09a9395ad3004fca7a7feb7d` |
| `inv11-hunayn-08-return-t50-desk.jpg` | desk 1440×900 | `ce208e74d16a22c66d0baf53bfb86ab1d8e1161809f086e642bae60d48567b47` |
| `inv11-hunayn-08-return-t50-phone.jpg` | phone 390×844 | `fe0a182d97c68497a4ec9ea4e10d856bbda35e896191a16b246496c223589517` |
| `inv11-khandaq-01-ground-t50-desk.jpg` | desk 1440×900 | `618ba0621dca15b9cb449794d8efcc48c3ec34b04ae744e273fcbbe68e10253a` |
| `inv11-khandaq-01-ground-t50-phone.jpg` | phone 390×844 | `dc770b4562c4fe2fcb56bb920821882329ed687ccf2efad5afedf2cd6b197d0f` |
| `inv11-khandaq-02-trench-t50-desk.jpg` | desk 1440×900 | `ab542b2eb8b32793b26e74c524027aad7c3c9f91b96c1ab6177332099c808987` |
| `inv11-khandaq-02-trench-t50-phone.jpg` | phone 390×844 | `9ce9c7274745694982e16e0c7cacaabb73a33c3f1ea549806bc38e1465f66636` |
| `inv11-khandaq-03-siege-t50-desk.jpg` | desk 1440×900 | `68b4876f2f9c2baec94e7304a5a13e2b24308b080937bd8209e67d93603bbe66` |
| `inv11-khandaq-03-siege-t50-phone.jpg` | phone 390×844 | `7915adef2210f7072babc870a23aac0b0584760dd86dfbb32bb2052fec24e6a4` |
| `inv11-khandaq-04-crossing-t50-desk.jpg` | desk 1440×900 | `28b5dcb72bf4a011099137326e2ea51fa85977e240d2b3dc4eaadb007bf06476` |
| `inv11-khandaq-04-crossing-t50-phone.jpg` | phone 390×844 | `68f79255605d986b9a3ede2ae10feffdcaeff00199c60174debfb7439e0aa5fa` |
| `inv11-khandaq-05-covenant-t50-desk.jpg` | desk 1440×900 | `4707e68e1144f3f52b174dd6ce83a1768f4d0a04e8dcb88ab70be2a87e72ea8b` |
| `inv11-khandaq-05-covenant-t50-phone.jpg` | phone 390×844 | `b42b711b9322890a272eb0dab140d1ebcf6ca967470ddf9d32c598dccc6fbae9` |
| `inv11-khandaq-06-storm-t50-desk.jpg` | desk 1440×900 | `ccd4d9c9b3863b29338dc812f82a99a96bb84e0774ebea2cdfbc4eca457bfc45` |
| `inv11-khandaq-06-storm-t50-phone.jpg` | phone 390×844 | `35e5dd213039462be3c44eb508e65032422986e8ac342455afea9ffeda07737c` |
| `inv11-khandaq-07-reckoning-t50-desk.jpg` | desk 1440×900 | `c7da7f879cc4d4b84068f33c00c0452c801e512c25d61988eb344fe59b52e9e7` |
| `inv11-khandaq-07-reckoning-t50-phone.jpg` | phone 390×844 | `d13b0c9f284b75fda061c09512d2bc5ae82e373c844a4662f3da7b7873ed901d` |
| `inv11-khaybar-01-ground-t50-desk.jpg` | desk 1440×900 | `ea0ed7994316bc10f24fb6adbaa1493bf9955ce518bfd4e0c9b69469c5272fd1` |
| `inv11-khaybar-01-ground-t50-phone.jpg` | phone 390×844 | `01b33d1b2e9402bc729ddc70505431f9b19544ff7e7484ddc6185f6c278cdb81` |
| `inv11-khaybar-02-march-t50-desk.jpg` | desk 1440×900 | `9957a779225fc029935cb4a453288005d5f8a47ab90be3901e7bf53bc00de69b` |
| `inv11-khaybar-02-march-t50-phone.jpg` | phone 390×844 | `54fb0c5c06be7dfe278017c8f89011f7a2ab7cc6b46aaa9066948fe76c34ebc1` |
| `inv11-khaybar-03-forts-t50-desk.jpg` | desk 1440×900 | `1fffd798b07250fe0e7ae35c676a7bc5828a299b3157582ddfd7700b411cc4b2` |
| `inv11-khaybar-03-forts-t50-phone.jpg` | phone 390×844 | `b2291087f2fc7b111499aad66a9520f1f7d97058a372f9d4c199a66074936819` |
| `inv11-khaybar-04-qamus-t50-desk.jpg` | desk 1440×900 | `24c60828b43b3e77fb18cfac8e20dbed7c534537ef742fffbda120c6abff94d7` |
| `inv11-khaybar-04-qamus-t50-phone.jpg` | phone 390×844 | `9ec2e8a0f557cae1137476e2148c5bc2d4787e715851e41588b56310b30f7682` |
| `inv11-khaybar-05-duel-t50-desk.jpg` | desk 1440×900 | `7765a02b8c8720a9c9ca0f23321ce2c35d363b8b6ba2cd5e8fe79cf4f5493234` |
| `inv11-khaybar-05-duel-t50-phone.jpg` | phone 390×844 | `aedc2f2c9b0f8db91eafc48b4209b269debe06c7aab2a94da0b9cd2c5b0c4d73` |
| `inv11-khaybar-06-reckoning-t50-desk.jpg` | desk 1440×900 | `8018fbd24345a6f064ec2f379a58bdb22ac6c8fbdf0026c33ce50d320fee240f` |
| `inv11-khaybar-06-reckoning-t50-phone.jpg` | phone 390×844 | `0dd7d938f9507ed1f15a0afa40ad0c94e6b97e4752fb09379a994377aa531bf8` |
| `inv11-makkah-01-city-t50-desk.jpg` | desk 1440×900 | `cd00ab361f6ba207ec0ac6d4bde0e935b179c5873cdf5897b04c1c18fc2ec353` |
| `inv11-makkah-01-city-t50-phone.jpg` | phone 390×844 | `fd06bc9f67243472263f05445e578aa9d7d1c7039ed6911e18fa16393b1701e1` |
| `inv11-makkah-02-truce-t50-desk.jpg` | desk 1440×900 | `b2aee4ef4ee7ae4fbd678e2d1427c702fb283a8ea5be2d23e281b481c02d38c4` |
| `inv11-makkah-02-truce-t50-phone.jpg` | phone 390×844 | `f1d43c5e9fb911e1064bedc9c45739f10f9133a6135771440b0b8542dabc7054` |
| `inv11-makkah-03-camp-t50-desk.jpg` | desk 1440×900 | `cdee069eb9a8d0ae4864f5da2c3538fa1ce11f51618b5075354358c3ee303a93` |
| `inv11-makkah-03-camp-t50-phone.jpg` | phone 390×844 | `a726096960f9c222b748f27c293fae8479741c3ef15f5381acf894e5e8cd3d4f` |
| `inv11-makkah-04-entry-t50-desk.jpg` | desk 1440×900 | `52581788a60fb939e3de6ba3663cd5ae04f92c9cd30c107383d262aab7bfc36a` |
| `inv11-makkah-04-entry-t50-phone.jpg` | phone 390×844 | `df96a929d877bbd5819a9467694d61834bc2a33f2a73f477d19aed8a538f720c` |
| `inv11-makkah-05-khandama-t50-desk.jpg` | desk 1440×900 | `c398ae2f9e0117397e710a8247118d77b05e5ff1341ab04797da496d52d3ad00` |
| `inv11-makkah-05-khandama-t50-phone.jpg` | phone 390×844 | `e3ed0f56b9a6682f234f4f90e9cf874c97e30f1ab2a863f8e5848a572c2bb44b` |
| `inv11-makkah-06-house-t50-desk.jpg` | desk 1440×900 | `07ebbec6809a4a82858b02d9fbc9ceea957d5990d64f5c2343a8c3ea709ca55c` |
| `inv11-makkah-06-house-t50-phone.jpg` | phone 390×844 | `42679223103398f9c9afd8320f9d97820e812699acc71f2f5daf77a8ba78c88d` |
| `inv11-makkah-07-call-t50-desk.jpg` | desk 1440×900 | `0d52de985ebc678154ac0ca72846fad27b3e2ea5aab5b0ae8ac41f7247e0dbbf` |
| `inv11-makkah-07-call-t50-phone.jpg` | phone 390×844 | `3f32a3536f7e2dc5199d3071796c8fefb20c9e26f7ce7ce6301504e8cdf24880` |
| `inv11-makkah-08-road-t50-desk.jpg` | desk 1440×900 | `9d19254b0f1f5c0b507f88db2d4177ae2d6cb0bce354515a5bbe0a54c6a1774d` |
| `inv11-makkah-08-road-t50-phone.jpg` | phone 390×844 | `95552895ad9ae6f3208739cce4ede47ae7913bd09cdfc5179d8b26af7c65bc62` |
| `inv11-masjid-01-first-t50-desk.jpg` | desk 1440×900 | `9b22bc032cf6473f65f8b0b88cd65fec4fb49e5e3badc152e1e3204ff1c7722d` |
| `inv11-masjid-01-first-t50-phone.jpg` | phone 390×844 | `48d0513debbd9ed768e579b58bbb1c9c75d2c6e754308cdf4c9f76c38c114874` |
| `inv11-masjid-02-turning-t50-desk.jpg` | desk 1440×900 | `b7080c348b377124685216970c072d6af27d1b954672af8e12c0c70816a5fb8d` |
| `inv11-masjid-02-turning-t50-phone.jpg` | phone 390×844 | `6e34a9e5551e5b933a7428cad660132c0d19cb17bf37bd1068baa4a1fe1d3c78` |
| `inv11-masjid-03-enlargement-t50-desk.jpg` | desk 1440×900 | `49a05ef8409dafad0e79e86d46f572d7deab1238981a121dac5c2b1dd60c1575` |
| `inv11-masjid-03-enlargement-t50-phone.jpg` | phone 390×844 | `632f2f40022d8d1cdd12fb4b92b43a32ebcb93ba94a1e5e9fba5351c6b5a02ea` |
| `inv11-masjid-04-umar-t50-desk.jpg` | desk 1440×900 | `25624a1fba0590eb3ac52bc059bcbd7823ab3c430e96c6266af5516bfcc8e5b3` |
| `inv11-masjid-04-umar-t50-phone.jpg` | phone 390×844 | `468a3df4d1f061aa1b4f32fbb0834feaa333818239cfde2e39707199978a055c` |
| `inv11-masjid-05-uthman-t50-desk.jpg` | desk 1440×900 | `26787a7236d5cbd916eaec3bae938881c0becf9fa84477cc956e42a2df016936` |
| `inv11-masjid-05-uthman-t50-phone.jpg` | phone 390×844 | `4b78edc1884288e99bc1afcceb4371b2bfe0cbfa46288a1589fb5f548acb14a8` |
| `inv11-masjid-06-umayyad-t50-desk.jpg` | desk 1440×900 | `3d1d4efd7d7365a00067ec982fc76d51feb8d4c7ce642674061facda5d8e7ccc` |
| `inv11-masjid-06-umayyad-t50-phone.jpg` | phone 390×844 | `995adb7b530a4d5b301a60d543939599eacfeffe90124a1baae75cb8bb15b989` |
| `inv11-masjid-07-abbasid-t50-desk.jpg` | desk 1440×900 | `010d1cc94b2b526418ead8280846c92bb28a30f49b7f86a6e1165ca03bc61f38` |
| `inv11-masjid-07-abbasid-t50-phone.jpg` | phone 390×844 | `20f49a64fe8452b7fa6e498deee6b8253fe3784e8645bb50075f4939083c86f5` |
| `inv11-masjid-08-dome-t50-desk.jpg` | desk 1440×900 | `6f0efc9209ae27428460438fe64275514e732d0edda375a1ea5be6c1928ff406` |
| `inv11-masjid-08-dome-t50-phone.jpg` | phone 390×844 | `7ad36671f7594e02a5c99acceee92f16e0977bde77ebc7d4accec1e129517562` |
| `inv11-masjid-09-ottoman-t50-desk.jpg` | desk 1440×900 | `af06c8057421d1456c20d19d81d625a68a348fd4fb706d9843fb6dd43c273739` |
| `inv11-masjid-09-ottoman-t50-phone.jpg` | phone 390×844 | `2904034541792de2fcd6083634d92cd192bb5c7c375847f930bb8a88a4bc02fd` |
| `inv11-masjid-10-saudi-t50-desk.jpg` | desk 1440×900 | `cf7773d841a521df2c5a0725661d7de948ce6ae706eebce6a99a5263876697c2` |
| `inv11-masjid-10-saudi-t50-phone.jpg` | phone 390×844 | `087a96eed0a8a53eff129dbf500c03f8a69d8a4e2a3ba67de1ae687519d1deb5` |
| `inv11-masjid-11-present-t50-desk.jpg` | desk 1440×900 | `40a467d462aa3da87347ac6468d05aeb91fd2f985c3e6321b6544978e11aa2b5` |
| `inv11-masjid-11-present-t50-phone.jpg` | phone 390×844 | `d3616191260d89292f6d1efbfa8b53980d280f8787304419157992e7caf69156` |
| `inv11-mutah-01-ground-t50-desk.jpg` | desk 1440×900 | `f231c2ae9714ae284a973b41d31ca444cc1979639683b06e20fd6a7cbdd5aa21` |
| `inv11-mutah-01-ground-t50-phone.jpg` | phone 390×844 | `029061f1334c868217a50eddddc65d63e43d91f474c76d4496add7773d3515d1` |
| `inv11-mutah-02-march-t50-desk.jpg` | desk 1440×900 | `0f07dce91f9b587b88cb058cbc9bdefe5dc596b02ca5881a83fbf0151d7fb2de` |
| `inv11-mutah-02-march-t50-phone.jpg` | phone 390×844 | `ca8dee0268f50e90fd61016b290b72dffd0f6dc7242af3910ef2b6f478e2f1a0` |
| `inv11-mutah-03-field-t50-desk.jpg` | desk 1440×900 | `3cc73861238f6c16a97838f02a9938bbbebc4903f97584fd0262dcfae5fdd5a5` |
| `inv11-mutah-03-field-t50-phone.jpg` | phone 390×844 | `0f88f5bfd1d25a3effd5472028bc1ec93e7c83e038a28fab5f3d8e7baab8a42a` |
| `inv11-mutah-04-standards-t50-desk.jpg` | desk 1440×900 | `de3d04c6764bf0b294eaf927a97a88ac4dfa8f73b9153aea99f827e7127c7dda` |
| `inv11-mutah-04-standards-t50-phone.jpg` | phone 390×844 | `d4d5b967fa11b1818162120d6642cd9745ec839438b16a5d49b3bf725f591948` |
| `inv11-mutah-05-swords-t50-desk.jpg` | desk 1440×900 | `0a18ba05ad52668e26501d9cd4df6a979a1daf186742efb2cd5ae2bd46f919bb` |
| `inv11-mutah-05-swords-t50-phone.jpg` | phone 390×844 | `fd268fda13ca2bbf9d1135d453a8a0675f3a8374d9d01078cc14c78ed6096c97` |
| `inv11-mutah-06-withdrawal-t50-desk.jpg` | desk 1440×900 | `57374b801ca0e14f108845b7450b2a08625a475364929a36396ed21ce5f5724a` |
| `inv11-mutah-06-withdrawal-t50-phone.jpg` | phone 390×844 | `7687f5a855a8caa0805f8ebe03836eea0628d0b533a40083d2c1e63bcc5e3f1a` |
| `inv11-mutah-07-reckoning-t50-desk.jpg` | desk 1440×900 | `8d1bb640fe76d5ed56d83678359bfcb9b90f622d51c9646a331fa8255d4b4e19` |
| `inv11-mutah-07-reckoning-t50-phone.jpg` | phone 390×844 | `b6810da2efeebd2bc8e94ad9c72aca1df698bd27fe157b9425e45ba302f374e2` |
| `inv11-uhud-01-ground-t50-desk.jpg` | desk 1440×900 | `3ef34acc5b79a86d38fb9db43b2cf02daf78bcb44bad6bd7ed019297e7187114` |
| `inv11-uhud-01-ground-t50-phone.jpg` | phone 390×844 | `7cb71eaa259bac3e9a29cc5a083853188f8b244e60d657694e4cd76ec3100e36` |
| `inv11-uhud-02-archers-t50-desk.jpg` | desk 1440×900 | `d166e5448264d36925a02396191afa2138684d0b46a5a8d709bee6fde179adb7` |
| `inv11-uhud-02-archers-t50-phone.jpg` | phone 390×844 | `90707361ecb8c36a96fc8e23ef0c73cb86b97de5ff0a2d3494099e93456d600f` |
| `inv11-uhud-03-charge-t50-desk.jpg` | desk 1440×900 | `8ed9f7271a43b0f4e8b2b0a952ee417e1578c4944e66307dbdbb2776dd178067` |
| `inv11-uhud-03-charge-t50-phone.jpg` | phone 390×844 | `77fef7516bd5324c47137f6d3a32e258852893db1739820f9e83210355736c94` |
| `inv11-uhud-04-spoils-t50-desk.jpg` | desk 1440×900 | `2775d285324adae935ad24df0ed47dcf14fee26d72356833cb0369b51713ffb0` |
| `inv11-uhud-04-spoils-t50-phone.jpg` | phone 390×844 | `5b89cd82c706a94885f530ecbc2a5492c004bf35f0f053162da10687db8b2753` |
| `inv11-uhud-05-flank-t50-desk.jpg` | desk 1440×900 | `3b2cf1dc75914a74ec21ae84ddeafe6fee1c4d1318cabdfeb2f06b42652d1392` |
| `inv11-uhud-05-flank-t50-phone.jpg` | phone 390×844 | `e6d2236a98dbb2cb608f045614eb82fb0f66defc66ecab276dafe2430480f486` |
| `inv11-uhud-06-turn-t50-desk.jpg` | desk 1440×900 | `862777648991bcd8561c6e797a8e0d0aedb49c9af0e6fecb80ea0f659b004ca6` |
| `inv11-uhud-06-turn-t50-phone.jpg` | phone 390×844 | `18cd32f6f56dd84d280c8c8ea466cb6a40d2aa6844668725b54e77fdc2c6b552` |
| `inv11-uhud-07-reckoning-t50-desk.jpg` | desk 1440×900 | `805290f509696312cd01e8614afb8d14b47f9b1b7b47dd29df69b437d07d5cff` |
| `inv11-uhud-07-reckoning-t50-phone.jpg` | phone 390×844 | `7001d363f30008db2800fb0b09b90ce1262cae06efa0acfb0d41802c92d4c860` |

## Addendum 2026-12-11 — targeted fixes (fix2/fix3) and measured Umm Maʿbad defects

Rows/scripts: `inv11-fix2.mjs/.json` (stations2-camera Umm recaptures + first house set),
`inv11-fix3.mjs/.json` (market-exclusion-corrected lane houses, east vessels camera, wide
great house; supersedes fix2 house-kind0/1/3/great rows at the same plate filenames),
`inv11-goatcheck.mjs` (scene-graph measurement). Zero console errors on all fix2/fix3 rows.

1. **House variants — now covered.** Lane houses surviving `planTown` exclusions
   (`MARKET (24,-50)` r<26 rejects the z=-60 east row — the fix2 kind0/1/3 cameras aimed at
   nonexistent houses and recorded neighbouring forms): kind2 at (6.5,-73) (fix2, legible),
   kind0 at (24.5,-86), kind1 at (24.5,-99), kind3 at (6.5,-86) (fix3), plus great house
   (-78,16) facade close (fix3, tighter than intended but legible: door lintel, windows,
   parapet). Both viewports each. Kind3 desk is partially occluded by a foreground house;
   kind0 desk is dark (shadow side) — recorded as legibility limits, forms still readable.
2. **Umm Maʿbad goats — public defect measured, plate impossible in public scene.**
   `goatAt` (hijrah.js:1383) sets world `heightAt(x,z)`; the Umm call (:1826-1828) passes
   mat-group-local coords, so goats sit at mat-group y + heightAt(1.9,1.6) = 3.24 + 17.36
   ≈ **20.6 m, ~17 m above the mat ground** (live `BATTLE.groundAt` measurement,
   `inv11-goatcheck.mjs`). No camera at the mat can frame them; the −r/−r2 plates correctly
   show no goats. The brown oval on the cloth in those plates is the mat *skin* prop.
   Private fix in the hij-action candidate (local seating, candidate SHA at review time);
   goats family evidence otherwise = Thawr flock closes + noon sheep (present, dark/small).
3. **Umm vessels — partially occluded by design defect in public scene.** Vessel/bowl at
   mat-group west edge sit under the tent slope base; SE (stations2), SE-low and due-east
   cameras (`umm-vessels-east`, fix3) all show mat + skin + tripod with vessel/bowl clipped
   by the cloth edge. Stations2/hij-action candidate plates (reworked tent) show the full
   set exposed. Recorded as a public-scene finding, not a capture miss.
4. **`spatialRelation` metadata — patched.** All 22 supplement close rows now carry
   `spatialRelation` annotated from their shot definitions/builders in
   `inv11-supplement.mjs` (field `spatialRelationSource` records the derivation; plates and
   hashes unchanged). Fix2/fix3 rows carry the field natively.

**1.1 verdict after addendum:** capture requirement satisfied — 138/138 phase plates,
84/84 intended closes + recaptures + fix2/fix3 targeted plates, every family in the task
list has at least one legible close except the two measured public-scene defects above
(Umm goats airborne; Umm vessels under the cloth edge), which are documented findings
with candidate fixes in flight (hij-action), not missing captures. Thawr-goat darkness,
kind0/kind3 legibility limits and fort-flag illegibility in the khaybar −r plate remain
recorded quality notes.

