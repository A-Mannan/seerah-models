# Route-by-route standards / banners / flags audit

Recorded 2026-11-27 · scene-craft **8.8**. Classification uses the actual builders, labels, visibility gates and choreography in all nine scene modules. No identity or event standard was removed.

## Classification

| Route | Formation / identity markers | Event-bearing standards | Redundant decorative duplicates |
| --- | --- | --- | --- |
| Hijrah | Anṣār entry marker and armed files | `stdAnsar` belongs to the HIJ-026 arrival/entry composition | None found |
| Badr | Muslim/Quraysh band standards; division finials sit on existing poles rather than duplicating cloth | Musʿab’s white standard (BADR-013), Abū Jahl’s standard (BADR-037), Bilāl/rout and other moving event standards | None found |
| Uhud | Three Muslim and three opponent wings; Banī ʿAbd ad-Dār standard (UHUD-017) | Musʿab fall, ʿAbd ad-Dār fall/recovery, assault band and raised standard at the station (UHUD-024/028 choreography) | None found |
| Khandaq | Six army bands (KHANDAQ-034), Sīlāʿ station enclosure and its four ring pennants (KHANDAQ-019/033) | ʿAmr / ʿAlī crossing standards and Ḥudhayfah’s night-patrol standard (KHANDAQ-024) | **Two gate-tower cloth banners and their two poles**, described only as “for scale against the walls” |
| Khaybar | Three Muslim divisions (KHY-002), station/ring markers | ʿAlī / Marḥab champion standards (KHY-009/011), each fort’s dark-gate/white-keep capture-state pair, return marker | None found |
| Muʿtah | Muslim and enemy host bands (MUT-003/007) | Zayd → Jaʿfar → ʿAbdullāh ibn Rawāḥah → Khālid command sequence (MUT-011…016); two memorial pennants tied to the MUT-019/020 memorial composition | None found |
| Makkah | Camp/column standards (MAK-006) and the road-to-Ḥunayn band | Al-Ḥajūn white banner (MAK-013), Ṣafā standard (MAK-025), roof adhān pennant (MAK-022), Khuzāʿah / Banū Bakr breach markers | None found |
| Ḥunayn | Muslim/opponent bands (HUN-006/001), Jiʿrānah depot marker | White station standard (HUN-013), Anṣār fall/rise, Mālik’s banner and the reported rally band | None found |
| Masjid an-Nabawī | No flag/banner builder or cast standards in the eleven-era scene | None | None found |

The Khandaq station ring pennants were **not** swept into the decorative deletion: they belong to that enclosure’s spatial identity and remain visible in the matched after plate. Khaybar’s dark/white fort flags are capture state, not ornament.

## Private removal test

- Probe: `.taste-skill/probe-scene-craft-flags.mjs`, SHA-256 `b4a88a86f60001c0a4951ce2daafadda658281a06280d8c020b1f2bd0ea0b54b`.
- Public Khandaq source under test: SHA-256 `e06c6ab543b681e5052c82f49dadb11388f92735d5dc50cf8334b3a8050b91f7`.
- Raw records: [`before.json`](before.json), [`after.json`](after.json). Matched sheets: [`compare-desk.jpg`](compare-desk.jpg), [`compare-phone.jpg`](compare-phone.jpg).
- Baseline identifies exactly four decorative mesh nodes (two poles + two cloth planes). Candidate identifies zero. No other source block is replaced.

At the fort, crossing and Sīlāʿ station, at both 1440×900 and 390×844:

- station, ʿAmr, ʿAlī, patrol, Muslim-band and Quraysh-band transforms/visibility/ledger labels are unchanged;
- all label-box text and visibility records are unchanged, including honorifics;
- zero console errors;
- the fort still reads at architectural scale without the decorative pair, the crossing factions/actions are unchanged, and the station retains its main standard and four ring pennants.

The visible fort capture loses 52 submitted triangles; other shots vary only with existing phase visibility/batching. This small geometry saving is not presented as a performance reason for deletion—the reason is redundant visual language.

**Decision:** the private removal passes task **8.8**. Public adoption still requires the combined whole-frame review, owner acceptance, full-route regression and physical-phone gate.
