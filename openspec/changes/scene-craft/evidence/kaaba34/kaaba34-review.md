# Kaaba34 · formal 3.4 packet — existing vs replacement Kaʿbah

Private evidence only. **This packet does not check task 3.4 and does not claim
owner acceptance.** The owner-acceptance clause of 3.4 remains a separate,
still-open gate; `app/js/makkah.js` is unchanged and the previous Kaʿbah remains
the live fallback.

## 1. Provenance

| Item | Value |
| --- | --- |
| HEAD | `f184ffd394e73e06d184322331820478ea4e8393` |
| Live `app/js/makkah.js` SHA-256 (unchanged throughout) | `07366de114af0a4f70d7a3d41dc7a4c601201e5230c49e491190f462186359b9` |
| Ledger `data/ledger/makkah.json` SHA-256 | `78ac92409be235f5eab812047b306b00c1fe138b161061501a94d2ea6bd9d724` (status `awaiting_owner_review`) |
| Private candidate v1 (pre-fix copy) | `.taste-skill/kaaba34-candidate-v1.js` — `452419b46a779ba3297d81010552b7a50591a3f20a4d1c33b563b626f28276fe` (byte-identical to `.taste-skill/scene-craft-kaaba.js`) |
| Private candidate, fixed | `.taste-skill/kaaba34-candidate.js` — `60a0f4d56eef19ac1f403f582f86aea46b947a79114911a638c9ac452f61e559` |
| Probe | `.taste-skill/kaaba34-probe.mjs` (serves a candidate-injected copy of the Makkah page; public source is never edited) |
| Raw records | `kaaba34-before.json`, `kaaba34-v1.json`, `kaaba34-after.json` in this directory |

Method: deterministic paused seek to phase 5 ("the House", `fracOf(5,.5)`),
drift off, then four exterior directions (NE/NW/SE/SW, look target `[0,5.5,0]`)
at close and field distance, desktop 1440×900 and portrait 390×844 at 1× (100%).
Portrait close uses the portrait endpoint (same azimuth/elevation, 1.4× distance)
so the whole building is in frame; field distance is 2×. All plates verified
1440×900 / 390×844; zero console errors in every recorded capture.

## 2. Capture matrix (40 plates + 8 contacts)

- Existing (`kaaba34-before-*`): 4 directions × {close, field} × {desk, phone} = 16.
- Replacement, fixed candidate (`kaaba34-after-*`): same 16.
- Pre-fix candidate (`kaaba34-v1-*`): 4 directions × close × {desk, phone} = 8.
- Contacts (navigation only; the individual .jpg plates are the 100% record):
  `kaaba34-contact-{before,after}-{close,field}-{desk,phone}.jpg` (tiles NE, NW / SE, SW).

Named 100% comparison plates (viewed individually):
`kaaba34-before-ne-close-desk.jpg` vs `kaaba34-after-ne-close-desk.jpg`;
`kaaba34-before-ne-close-phone.jpg` vs `kaaba34-after-ne-close-phone.jpg`;
`kaaba34-after-{nw,se,sw}-close-desk.jpg`;
`kaaba34-after-ne-field-desk.jpg`, `kaaba34-after-ne-field-phone.jpg`.

What the 100% plates show:

- **Existing, NE close:** crisp black box; interlace-textured ḥizām; bright gold
  door with chasing, centre joint, boss and heavy raised frame; embroidered
  sitara with diamond motifs, fold strips and fringe; gold Black Stone corner
  plate/strips; top gold cap band; pale roof slab and parapet; two pale base
  steps. Maximally legible, but every fixture reads as later/m modern ornament.
- **Replacement, NE close:** continuous matte black cloth volume with restrained
  vertical fold shading; one quiet, unlettered gold ḥizām following the cloth
  ring; plain closed bronze door leaf with a thin light frame (no boss, no
  chasing); plain dark curtain panel with real geometric folds beside the door;
  single light stone footing; flat closed crown with no cap band, parapet,
  mīzāb or corner fixture. Door and ḥizām read clearly; curtain is the darkest
  element (see §6).
- **NW/SE/SW close:** no fixtures to misread; door/curtain face (+z) correctly
  oriented in NE/NW; south and west faces carry only cloth and ḥizām. Shadow
  faces (SW/SE) go near-black — silhouette and ḥizām carry the read (see §6).
- **Field distances (both viewports):** candidate sits correctly in the open
  Ḥaram — worn maṭāf ring, Ḥijr wall, fallen stelae, key plinth and labels all
  in their existing places; black mass and gold band read at field distance
  without any grade/exposure change.

## 3. Historical review (from `data/ledger/makkah.json`)

Ledger status remains `awaiting_owner_review`; no entry was edited or upgraded.

| ID | Grade | Anchor | Consequence for the candidate |
| --- | --- | --- | --- |
| MAK-032 | CERTAIN (Bukhari 4280) | House covered on the day of the conquest; ledger note: covering **with its gold band**, "No inscription or verse is invented on the cloth" | Continuous cloth volume + one plain unlettered ḥizām. Texture maps and interlace removed. |
| MAK-017 | CERTAIN (Bukhari 4288) | Door shut; refusal to enter while idols inside; "No image is recreated inside" | Closed plain door leaf; no doorway opening, no interior geometry of any kind. |
| MAK-019 | CERTAIN (Bukhari 1612; Muslim 1358a) | Tawaf and pointing at the corner | Corner kept as the spatial/choreographic anchor at its existing plan position; no literal modern corner fixture substituted. |
| MAK-020 | REPORTED (Bukhari 4289; Raheeq; Q4:58) | Key brought; custody/trust beat | Existing key-on-plinth beat untouched (phase sweep §5 shows identical `kaaba()` key state). No handover scene added. |
| MAK-022 | REPORTED (Raheeq; Bukhari 4289) | Roof call (`adhān`) | Flat closed crown, no parapet furniture, **no figure on the roof**; beat stays label/open sky. |
| MAK-029 | REPORTED (Bukhari 4286) | A curtain is mentioned (Ibn Khatal clinging to it) | A plain curtain panel may stand as a generic approximation; the existing embroidered motif design is not ledger-supported and is removed. No death staged. |

Keep / refine / remove against the existing object:

| Feature | Existing | Historical finding | Replacement decision |
| --- | --- | --- | --- |
| Covered volume | Hard box + separate hem box, fibre texture | Covering CERTAIN (MAK-032); dimensions schematic | One continuous closed cloth volume (hem folded into the surface); established 11.4 × 12.4 × 10.8 plan retained as a documented generic approximation, not a surveyed claim |
| Base / shadharwān | Two pale marble steps | No ledger support for the dressed two-step profile | One restrained generic stone footing; contact measured at local Y = 0.22 |
| Ḥizām | Textured interlace belt | Gold band supported (MAK-032 note); interlace is not | Plain unlettered band on the cloth ring; narrower in the fixed candidate |
| Top gold cap band | Continuous crown strip | No support | **Removed** |
| Door | Gilded leaf, chasing, boss, heavy frame | Closed door supported (MAK-017/020); ornament is not | Plain closed leaf + thin frame; no boss/chasing/furniture |
| Sitara | Embroidered diamonds, fold boxes, fringe | Curtain mentioned (MAK-029); design is not | Plain folded cloth panel; no motifs, no fringe |
| Black Stone corner | Gold strips, plate, stone box, shine facet | Corner role CERTAIN (MAK-019); fixture undescribed | Fixture **removed**; corner position/orientation preserved for choreography |
| Mīzāb + lip | Gold channel, west roof edge | No 8 AH ledger support | **Removed** (no back-projection of a later fitting) |
| Roof + parapet | Pale slab, four parapet boxes | Closed exterior required; no figure (MAK-022) | Closed cloth crown only; no parapet, no figure |
| Textures | 3 generated maps (fibre, interlace, diamonds) | No inscription may be invented (MAK-032) | **All texture maps removed (0)**; form and flat material carry the read |

## 4. Geometry review (measured in-page, `kaaba34-{before,v1,after}.json`)

| Metric | Existing | Candidate v1 | Candidate fixed |
| --- | ---: | ---: | ---: |
| Evaluated triangles (Kaʿbah group) | 460 | 1,176 | 1,368 |
| Meshes / materials / textures | 36 / 16 / 3 | 1 / 1 / 0 | 1 / 1 / 0 |
| Group bounds (size, world units) | 13.86 × 11.50 × 14.10 (incl. mīzāb + steps) | 11.84 × 11.02 × 12.84 | 11.60 × 11.02 × 12.70 |
| Main cloth body triangles | — (box) | 720 | 864 |
| Body boundary / non-manifold edges | — | 0 / 0 | 0 / 0 |
| Body degenerate triangles | — | 0 | 0 |
| Body watertight / signed volume | — | Yes / +1506.8849 | Yes / +1514.3103 |
| Door state (`BATTLE.kaaba().doorOpen`) | `false` (closed) | `false` | `false` in all 16 captures |
| Base contact | steps at 0.34 | cloth meets footing top at local Y = 0.22 (`baseContactY`) | same, verified |
| Whole-scene draw calls (range over shots) | 136–196 | 101–156 | 101–161 |
| Console errors | 0 | 0 | 0 |

Checks: closed volume PASS (watertight body, positive signed volume, 0 boundary
edges); door/curtain seated on the actual deformed cloth surface (`frontZ`
anchors: door surface Z 6.2283, curtain 6.2175 in the fixed candidate); no
floating attachments visible in any of the 16 fixed-candidate plates; plan and
orientation unchanged (door on +z face at x = 3.0, curtain at x = −0.35, both as
in the live object); cost within the audit target band (≤1,500 evaluated
triangles, 1 mesh/1 material) and draw calls reduced versus existing.

## 5. Preservation — fallback, phases, routes, labels

- **Fallback intact:** `app/js/makkah.js` SHA-256 identical before and after every
  capture (`07366de1…359b9`); no public file was edited for this packet.
- **Phases:** deterministic sweep `fracOf(i, .5)` for i = 0…7 in both modes —
  EN and UR phase names identical in all 8 phases
  (the city … the road / شہر … راستہ), and `BATTLE.kaaba()` state identical at
  every phase (idol-fall progression 0 → 13 down at phase 5 → 24 at phases 6–7,
  key visibility, `doorOpen: false` throughout).
- **Labels:** DOM label sets under `#labels .hud-label` identical between modes
  (61 label spans, same texts, all 8 phases); plate labels unchanged
  (e.g. `17:81 · “truth has come”`, `KEY` legend, `AL-MASJID AL-HARĀM · THE OPEN SQUARE`).
- **Routes:** no route/page files touched (`git status` clean for `app/`, `data/`,
  `makkah/`, `app/makkah.html`; the pre-existing `app/js/mounts.js` modification
  predates this packet and was not made by it).

## 6. Three weakest points → fixes → remaining weakest

Found on the pre-fix candidate (v1 plates, 100%):

1. **Door and curtain nearly illegible** — dark brown leaf sunk into black cloth;
   curtain invisible black-on-black in NE close. *Fix:* lighter plain bronze leaf
   (0xa5854e) with a light thin frame (0xc2a15c), door stood further proud of the
   cloth surface, curtain material warmed (0x4d3f28), curtain fold depth
   0.055 → 0.085 and offset increased.
2. **Ḥizām read as a wide flat orange ribbon** with a chamfered corner facet.
   *Fix:* band narrowed (0.82 → 0.62 high, same centre), brighter gold
   (0xb59045), ring resolution N 40 → 48 so the corner transition is finer.
3. **Pillowy corners and tray-like footing** — fold amplitude and hem flare bulged
   the walls; the square footing protruded as a dark plate past the rounded
   corners. *Fix:* fold 0.038 → 0.020, flare 0.18 → 0.07, corner exponent
   0.24 → 0.17 (crisper cube corner), footing overhang +0.44 → +0.20 and lightened
   stone (0xa79b80), cloth lifted slightly (0x2e2921) so folds survive in shade.

Remaining weakest points in the fixed candidate (named honestly for the owner):

1. **Curtain remains the least legible element** at close range — separable from
   the cloth in NE/NW by its fold shading, but still near-black. Any further
   lift would start to invent a two-tone hanging the ledger does not describe.
2. **Shadow faces (SW/SE) lose all fold read** at close distance and go almost
   pure black; silhouette, ḥizām and footing lip carry those views. This is the
   dawn key's doing, not a grade change — no exposure lift was applied.
3. **Corner is still softer than the existing box edge**, and the square footing
   tips show past the rounded cloth corners at SW. The corner's spatial position
   (MAK-019) is exact; only its edge crispness is gentler than the live object's.

## 7. Depiction constraints

- Closed volume: PASS — watertight cloth body (0 boundary/non-manifold edges),
  closed crown and base caps, door leaf shut in every capture.
- No interior: PASS — no doorway opening, no interior geometry, no removed
  panels; `features.interior = false`.
- No idol / person: PASS — no idol or figure geometry on or in the candidate;
  roof crown empty (MAK-022); `features.idols = false`.
- No invented sacred text: PASS — 0 texture maps, unlettered ḥizām, no
  pseudo-inscription or motif geometry; `features.inscriptions = false`
  (MAK-032 note honoured).
- No later fixtures: PASS — mīzāb, top cap band, roof parapet, door boss/chasing
  and ornamental corner frame all absent (`features.mizab/cornerFrame/roofTrim/
  doorBoss = false`).

## 8. Pass / fail against task 3.4

| 3.4 clause | Result | Evidence |
| --- | --- | --- |
| Compare existing vs replacement renders at 100% | **PASS** | 40 plates at native 1440×900 / 390×844, individually viewed; §2 |
| Four directions, close + field, desktop + portrait | **PASS** | NE/NW/SE/SW × close/field × desk/phone for both objects (32 plates) |
| Name the three weakest points | **PASS** | §6 (found → fixed → remaining) |
| Historical review from the ledger | **PASS** | §3 (MAK-017/019/020/022/029/032; ledger untouched, still `awaiting_owner_review`) |
| Geometry review | **PASS** | §4 (watertight, bounds, door state, contact, cost) |
| Preserve fallback / phases / routes / labels | **PASS** | §5 (hash-identical source; 8/8 phase + label parity; routes untouched) |
| Closed volume; no idol/person/interior/invented text | **PASS** | §7 |
| Fix only private candidate defects found | **PASS** | `.taste-skill/kaaba34-candidate.js` only; v1 copy retained byte-identical |
| Obtain explicit owner acceptance before changing `makkah.js` | **NOT DONE — separate gate** | No acceptance claimed; `makkah.js` unchanged; 3.4 left unchecked |

## 9. Remaining gate

Explicit owner visual acceptance of the replacement (this packet is the review
material). Until that gate is given: no change to `app/js/makkah.js`, no route or
ledger edits, task 3.4 stays unchecked, and the existing Kaʿbah remains live.
Full-route regression and physical-phone performance remain the separate 7.x
gates. File hashes for every artifact in this packet are in `kaaba34-manifest.json`.
