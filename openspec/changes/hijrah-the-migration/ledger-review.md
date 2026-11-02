# Ledger review — the Hijrah claim map

`data/ledger/hijrah.json` is `awaiting_owner_review` (32 entries: 13 CERTAIN, 16 REPORTED,
1 UNKNOWN, 1 DISPUTED, plus 2 CERTAIN-anchored). This file records the check required by task
1.4 and holds the field at the owner gate (task 1.5). No on-screen copy calls the history
approved; the page ships for review, not as approved history.

## How the field is carried

The traveller is never shown. The two laden she-camels, the road, the tent, the gate, the mosque,
the standards and the labels carry every beat. Every label and event cites a ledger id (`e:` in
`app/js/hijrah.js`); the scene renders nothing without one. Faceless bands stand only for the
watchers, the searchers, the escort and the people of Madīnah.

## Grade check, label by label

| Ledger entry | Grade | What the model renders | Does the copy overstate? |
| --- | --- | --- | --- |
| HIJ-003 | CERTAIN | “the two she-camels wait · fed four months” | No — the Bukhari + Raheeq wording. |
| HIJ-005 | REPORTED | “Makkah · the lane” (the deserted quarters) | No — a place name; the emptiness is the report. |
| HIJ-006 | CERTAIN | “8:30 · ‘they were plotting and Allah was planning’” | No — the Qur'anic sentence. |
| HIJ-007 | CERTAIN | “I have been given permission to migrate”; the house of Abū Bakr (RA) | No — Bukhari 3905 and Raheeq. |
| HIJ-008 | CERTAIN | “Asmāʾ (RA) · the bag and the two belts” | No — Bukhari 3907. |
| HIJ-009 | REPORTED | “36:9 · dust at the threshold” — no sleeper, no spell | No — the verse is quoted, the mantle/dust is not asserted. |
| HIJ-010 | REPORTED | “five miles to Thawr · the cave”; “the road south · the least expected” | No — the sirah-only distance stays on a REPORTED label. |
| HIJ-011 | CERTAIN | “three nights in the cave”; “the milch sheep · brought after nightfall”; “the guide · ʿAbdullāh ibn Urayqiṭ” | No — Bukhari 3905. |
| HIJ-012 | CERTAIN | “9:40 · ‘indeed Allah is with us’”; “‘Two, and Allah is the Third of us’” | No — Qur'an 9:40 and Bukhari 3922. |
| HIJ-013 | REPORTED | “the searchers pass below · reported”; “the searchers · reported” | No — the hundred-camel bounty is never printed. |
| **HIJ-014** | **UNKNOWN** | “the cave · empty”; no web, no dove, no nest | Correct — the refusal is the rendering. `cave.web`/`cave.dove` are false in `BATTLE.info()`. |
| HIJ-015 | CERTAIN | “the sea-shore”; “the sea-shore · ways hardly trodden”; “the road to the sea” | No — Bukhari 3905's “the guide led them along the sea-shore”. |
| HIJ-016 | CERTAIN | “the noon halt · the cloak and the milk”; “the pursuers · a dust line to the south” | No — Bukhari 3917; the pursuers stay a dust line, not a confrontation. |
| HIJ-017 | REPORTED | “‘this man shows me the Way’” | No — Bukhari 3911; graded REPORTED and left as the reported line. |
| HIJ-018 | CERTAIN | “Surāqah (RA) · the pursuer”; “the horse sinks to its chest”; “he asks for safety · and is forgiven”; “he turns back · and screens them” | No — Bukhari 3908/3911. |
| HIJ-019 | REPORTED | “Umm Maʿbad’s tent”; “the milk at Umm Maʿbad’s tent”; “the goat gives milk · a full vessel left” | No — the tent, goat and vessel carry a REPORTED beat; no figure of her. |
| HIJ-020 | REPORTED | “Abū Buraydah (RA) · the turban on the lance”; “seventy of his men embrace Islam · reported” | No — the reported number is on the label, marked reported. |
| HIJ-021 | REPORTED | “az-Zubayr (RA) · the caravan from Syria”; “two white garments” | No — Raheeq's caravan account, marked by the label's ledger id. |
| HIJ-022 | REPORTED | “Qubāʾ · the palm village”; “four days at Qubāʾ” | No — Raheeq; the four days stay REPORTED. |
| HIJ-023 | CERTAIN | “9:108 · ‘a mosque founded from the first day’” | No — Qur'an 9:108. |
| HIJ-024 | REPORTED | “ʿAlī (RA) · the trusts returned, then Qubāʾ” | No — Raheeq/Ibn Hishām. |
| HIJ-025 | CERTAIN | “ʿAbdullāh ibn az-Zubayr (RA) is born · the first child” | No — Bukhari 3909/3910. |
| HIJ-026 | CERTAIN | “the Anṣār come out near al-Ḥarrah · with their arms”; “‘Allah’s Prophet has come!’” | No — Bukhari 3911; the welcome is quoted as the reported call. |
| HIJ-027 | CERTAIN | “the camel kneels at the site of the mosque”; “alighted at the house of Abū Ayyūb (RA)”; “the camel at the gate” | No — Bukhari 3911. |
| HIJ-028 | REPORTED | “the Friday prayer in the vale of Banū Salīm · reported” | No — carries “reported” on its face. |
| HIJ-029 | CERTAIN | “the mosque · adobe and palm trunks”; “the rooms”; “the rooms along the east” | No — Bukhari's mosque fabric; the rooms are a building, not a claim about persons. |
| HIJ-030 | REPORTED | “the household’s camels arrive at dusk”; “‘make us love Madīnah as we loved Makkah’” | No — the supplication is quoted; the household's arrival is the reported beat. |
| **HIJ-031** | **DISPUTED** | “Rabīʿ al-Awwal · 1 AH” — **no day of the month** | Correct — the 8 vs 12 Rabīʿ al-Awwal variants are not harmonised; the model shows the month only. |
| HIJ-032 | CERTAIN | “Madīnah · the city”; “the Hijrah becomes the calendar · 1 AH”; “59:9 · the Anṣār prefer them over themselves” | No — Qur'an 59:9 and the calendar fact. |

The `UNKNOWN` entry is present in the ledger and absent from the field. The `DISPUTED` entry is
shown at the month, never at a day. No label upgrades a REPORTED claim to a certainty phrase.

## Owner gate

- Ledger `status` at hand-off: **awaiting_owner_review**.
- Owner is asked to review the graded ledger and this claim map together.
- Until the owner signs, the field stays a review build: no page copy, route, gate card or README
  line calls the history approved. The gate's register and the page's own copy say “awaits owner
  review” only where the ledger does.
