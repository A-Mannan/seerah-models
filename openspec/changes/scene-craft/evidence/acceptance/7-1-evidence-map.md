# Scene-craft 7.1 — evidence assembly map (audit only, no adoption)

**Date:** 2026-12-10. **HEAD:** `f184ffd` (build aw). **Scope:** every family/later
subset currently checked in `openspec/changes/scene-craft/tasks.md` or privately
retained in evidence, mapped against the six 7.1 dimensions: (1) deterministic
replay/scrub where meaningful, (2) no-face / no-Prohibited checks, (3) rights/hash
inventory, (4) contact/attachment reports, (5) geometry/material/call costs,
(6) three-weakest review. **No adoption is claimed. Task 7.1 is NOT checked.**
No public file, ledger, route, checkbox or existing review was edited by this audit;
this file and `7-1-inventory.json` are the only new files.

Legend: **PRESENT** = evidence exists and matches current sources · **PARTIAL** =
exists but sampled/private/subset only · **STALE** = evidence source hash ≠ current
disk hash, rerun needed · **MISSING** = no such record · **OWNER-BLOCKED** = awaiting
explicit owner/ledger/device verdict · **N/A-static** = static object, seek hash is
the replay equivalent.

## Current disk hashes at audit instant (working tree dirty — other agents active)

| Public file | SHA-256 (disk) | | Public file | SHA-256 (disk) |
|---|---|---|---|---|
| `app/js/makkah.js` | `07366de1…359b9` | | `app/js/badr.js` | `c1e84df8…492d` |
| `app/js/hijrah.js` | `80cfe7f3…3817` | | `app/js/uhud.js` | `90f07cc1…8a1` |
| `app/js/khaybar.js` | `b1df7c2c…1dd` | | `app/js/khandaq.js` | `e06c6ab5…1f7` |
| `app/js/masjid.js` | `b227e484…a21` | | `app/js/mutah.js` | `8bf0b1db…107` |
| `app/js/engine.js` | `89172848…c16e` | | `app/js/hunayn.js` | `698ce83e…8dc` |
| `app/js/mounts.js` | `04edf262…98e1` **dirty vs HEAD `ee174cad…`** | | | |

Verified today by `sha256sum`: evidence models `goat c7cdce9a…`, `sheep ed8ecb2d…`,
`acacia-optimized 38d3610d…`, `date-palm-2049 2a3c8590…` all match
`evidence/model-manifest.json`; mount derivatives `horse bb335c5e…`, `camel
3aab2b44…` match `believable-mounts/asset-manifest.md`; `figure-craft.js 12a6788b…`
matches `evidence/ensembles/review.md`. Private builders (`camp 341e311d…`,
`hijrah-stations 75111bf7…`, `stations2 844035d2…`, `props2-gear 37f1805e…`,
`trees 68454d35…`, `stones 68522b2a…`, `veg2 5b50e2bd…`, `veg2b e3620a4e…`) match
their review citations today — but all live under gitignored `.taste-skill/`
(see cross-cutting gaps). Grep confirms no public route loads any private
candidate; `app/js/mounts.js` is referenced by no route (grep hits are its own
diagnostics plus an unrelated `mounts` array in `engine.js`).

## Master matrix

| # | Family (tasks) | Replay/scrub | No-face / Prohibited | Rights/hash | Contact/attach | Cost | 3-weakest | Verdict |
|---|---|---|---|---|---|---|---|---|
| A | Small livestock goat/sheep (2.1–2.4 ✓, 2.5 ☐) | N/A-static PRESENT (identical hash t=0–1) | PARTIAL (bench text, no standalone doc) | PRESENT* licence recheck pending | PRESENT bench+stations HEAD (Thawr 10.81 mm rejected limit) | PRESENT 2,000 tris/1 mat | PRESENT livestock25 packet (W3/horn rejected) | OWNER-BLOCKED (2.5 acceptance+licence) |
| B | Kaʿbah (3.1–3.3 ✓, 3.4 ☐) | PARTIAL static, door-closed | PRESENT | PARTIAL (builder gitignored) | PRESENT watertight/base | PRESENT 460→1,368, 36→1 mesh | PRESENT kaaba34 packet | OWNER-BLOCKED (3.4 acceptance) |
| C | Makkah houses (4.1–4.2 ✓) | N/A-static PRESENT bench | PRESENT (no interior/person) | PARTIAL builder gitignored | PRESENT | PRESENT +6.24% tris, calls equal | PRESENT | Private-complete; owner/phone pending |
| D | Khaybar forts (4.3 ✓) | PARTIAL gateOpen only | PRESENT | PRESENT rerun71 on `b1df7c2c` | PARTIAL visual, no numeric footing table | PRESENT +384/compound | PRESENT | FRESH PASS (rerun71) |
| E | Camp tents/wells/clutter (4.4 ✓) | N/A-static | N/A−PRESENT | PRESENT rerun71 HEAD sources | PRESENT ≤4.9e-15 | PRESENT +1 call/route | PRESENT | FRESH PASS (rerun71) |
| F | Hijrah stations (4.5 ✓ + stations2) | N/A-static PRESENT 16 rows | PRESENT sealed cave/API | PRESENT `80cfe7f3` current | PRESENT | PRESENT calls unchanged | PRESENT (+1 rejected crop) | Private-complete; Thawr value limit |
| G | Terrain ridges/boulders (5.1 ✓) | N/A-static PRESENT | N/A | PRESENT rerun71 HEAD sources | PRESENT zero residuals | PRESENT corrected 720→500 tris (−30.6%) | PRESENT | FRESH PASS (rerun71) |
| H | Date palms GLB + 4 variants (5.6 ✓; 5.2 ☐) | N/A-static PRESENT | PARTIAL (no GLB no-face doc) | PRESENT hash; structural validator PASS (official Khronos missing) | PRESENT XZ Δ0 | PARTIAL Khaybar +359k tris, phone open | PRESENT (uniform rejected) | OWNER/device-blocked |
| I | Reeds/scrub/acacia procedural (5.2 ☐, veg2/veg2b retained) | PRESENT seek+2× (4 routes; acacia Hijrah only) | N/A plants | PRESENT original | PRESENT ≤3.5e-18 / exact | PRESENT +0.7–9% tris | PRESENT (faceted acacia rejected→fixed) | PARTIAL pass only; 5.2 open |
| J | Props vessels/mats/burd (5.3 ✓ props2) | N/A-static | N/A | PRESENT stacked hashes, sources current | PRESENT mm table | PRESENT 0 added calls | PARTIAL limits list, no formal 3-fix | Private-complete |
| K | Battle figures near/mass | PRESENT bench seek/4-rate; field NOT proven | PRESENT strongest (244 checks) | PRESENT original; comparators not adopted | PARTIAL bench ✓, walk cloth REJECTED | PRESENT bench budgets | PRESENT walk rejected | OWNER-BLOCKED (battle 6.1) |
| L | Weapons sword/spear/shield/bow | PRESENT bench ≤1e-5, 4-rate | PRESENT inspection | PRESENT original | PRESENT live (equip54 geometry + crowd grip/flight + draw-string pass) | PRESENT bench+field counters | PRESENT melee/bow reviews | Private-complete (5.4 checked; pose quality separate) |
| M | Mounts horse/camel/rider/bit | PARTIAL transport ✓, imported contact FAIL | PRESENT animal + faceless rider | PRESENT hashes; structural validator PASS (official Khronos missing, mounts 1.4 ☐) | PARTIAL seat/bit ✓, stance slip rejected→fallback | PARTIAL bench only; 5.1/5.2 ☐ | PRESENT visual-review-v2 | OWNER-BLOCKED; STALE vs dirty `mounts.js` |
| N | Flags/standards (8.8 ✓ Khandaq test) | PARTIAL transforms unchanged | N/A | PRESENT source current `e06c6ab5` | N/A preserved | PRESENT −52 tris (not a perf claim) | N/A audit table = review | Private-complete (decorative pair only) |
| O | Shadow removal (8.6 ✓ Badr private) | PRESENT transforms identical | N/A | PRESENT rerun71 HEAD sources | PARTIAL visual grounding | PRESENT pass calls/tris (not fps) | PARTIAL tradeoff noted | FRESH PASS (rerun71, Badr only) |
| P | Ambient-motion removal (8.7 ✓ Badr) | PRESENT 8/8 static hashes | N/A | PRESENT rerun71 HEAD sources | N/A | PARTIAL no CPU timing | N/A−PARTIAL | FRESH PASS (rerun71, Badr only) |
| Q | Mosque eras 1–11 (6.1–6.5 ✓ private) | PRESENT mosjid65 48 rows; signatures file STALE | PARTIAL chamber ✓, no per-era face plates | PARTIAL private chain, builders gitignored | PRESENT floating/ray/door pass | PRESENT within standing class; phone ☐ | PARTIAL per-era limits, no consolidated 3 | Private-complete; ledger decisions open |
| R | Walk keep-outs (4.6 ☐ partial) | PRESENT walked steps/teleports | N/A | PRESENT sources CURRENT (freshest) | PRESENT 0.15 m stops | N/A volumes only | PARTIAL explicit limits | PARTIAL — scope decision needed |
| S | Event-action subsets (8.5 ☐ retained) | PARTIAL sampled (Khandaq fresh; Badr/Uhud/Khaybar STALE bases) | PARTIAL (no new identities claimed) | PARTIAL candidate hashes, bases old | PARTIAL sampled contacts; blade gaps remain | PARTIAL JSON counters | PRESENT actions/review | Sampled subsets only; 8.3/8.5/8.9 open |

\* Livestock rights: Printables listings returned HTTP 403; owner-approved
personal/non-commercial use recorded, **licence must be re-checked before any
public distribution** (`model-decisions.md`). Hashes themselves are verified.

## Per-family evidence pointers and gaps

**A. Small livestock** — `evidence/bench-report.md`, `bench/summary.json`
(`goat.json`/`sheep.json`: flat 0, slope ≤6.9e-18, deterministic hash pass),
`model-manifest.json`, `stations/summary.json` (goat 10/sheep 5 stations, max
contact err 0.0108 — but `sourceSha256 a95cef27` **STALE** vs current `80cfe7f3`;
superseded for staging by stations2 counts preservation). Gaps: formal 2.5
three-weakest fix/recapture **MISSING**; standalone no-face record is bench prose
only; licence recheck OWNER-BLOCKED.

**B. Kaʿbah** — `evidence/kaaba/audit.md`, `candidate-review.md`, `before.json`/
`after.json` (`sourceSha256 07366de1…` = **CURRENT** makkah). PRESENT: keep/
refine/remove vs MAK-032/017/019/020/022/029, watertight main body (0 boundary/
non-manifold/degenerate, signed volume +1506.88), door/curtain/hizām from deformed
surface, base meets cloth at Y=0.22, 4-direction close+field both viewports.
Gap: no seek-hash row (static, minor); builder `.taste-skill/scene-craft-kaaba.js`
(today `452419b4…`) gitignored and unhash-cited in review; 3.4 owner acceptance
pending, generic dimensions/curtain remain approximations (recorded).

**C. Makkah houses** — `evidence/houses/review.md` + `before/after.json`
(`07366de1…` CURRENT), `bench/house0–3.json`. PRESENT: 4 archetypes distinct,
160 `InstancedMesh` matrices FNV-identical, city 116 calls both, tris
523,131→555,771. Gap: builder hash not cited in review (today `dc971e65…`);
4.6 footprints reconciled only via walk slices (row R), not marked in houses review.

**D. Khaybar forts** — `evidence/forts/review.md` + `before/after.json`
(`83a85b27…` **STALE** vs `b1df7c2c…`). PRESENT: +384 tris/compound (+1,920 chain),
135 calls/162 geoms both, `gateOpen:true` both, gate leaves/gate-carry untouched.
Gaps: no numeric footing/contact table (visual only); no 4-rate scrub of gate beat
in this family (KHY-022 action evidence is row S, also stale-based).

**E. Camp** — `evidence/camp/review.md` + `before/after.json` (sources
`c371fd97/a95cef27/83a85b27` **STALE** vs HEAD badr `c1e84df8`/engine `89172848`/
khaybar `b1df7c2c`). PRESENT: counts Badr 19/4/8, Hijrah 2, Khaybar 15/2/5;
post/peg/well residuals ≤4.885e-15; +1 call/+1 geom/route. Builder hash
`341e311d…` matches props2 retained record (current local). Rerun required.

**F. Hijrah stations** — `evidence/hijrah-stations/review.md`,
`stations2-review.md`, `stations2-capture.json`, `seal-after.json` (all
`80cfe7f3…` CURRENT). PRESENT: house verts <6e-8 m, tripod feet 0 m, vessels
0 min clearance, cave `empty/web/dove=false` every row, calls 23/31/30 unchanged.
Limits recorded: Thawr dawn value still dark; Abū Ayyūb full exterior unreadable
at eye level (6.7 m crop REJECTED, 9.4 m gate view retained); Qubāʾ prior wider
view only. Earlier `stations/summary.json` (`a95cef27`) is superseded — do not cite.

**G. Terrain** — `evidence/landscape/review.md` (5.1 portion; builder cites
`31404481…` superseded by `68522b2a…` in variant-review). PRESENT: Badr 15 +
Hijrah 4 contacts zero, Khaybar basalt ≤1.94e-16, ridges detail-4 5,120 vs
20,480 tris, transforms/keep markers retained. Sources **STALE** (`c371/a95c/83a8`);
untracked `veg2c-before-*` 9-route captures are before-only, no after review.

**H. Palms** — `model-manifest.json` (date-palm-2049: CC-BY 4.0 evolveduk,
source `0e7b711a…` 9,941 tris → final `2a3c8590…` 2,049 tris/4 mats/12 tex,
verified today), `landscape/variant-review.md` (4 variants, XZ Δ0, hashes per
route, 16 draws vs 4). Gaps: **no Khronos Validator report** for either GLB
family (mesh-study zero-defect counts only); Khaybar +359,020 visible tris vs
public unresolved; alpha overdraw/texture memory/phone unmeasured. The selected
GLB acacia (`38d3610d…`, CC-BY Poly, 1,644 tris/1 tex) is a *separate* candidate
from row I's procedural acacia — neither adopted; do not conflate.

**I. Reeds/scrub/acacia (procedural)** — `landscape/veg2-review.md`,
`veg2b-findings.md` + JSONs (sources `c1e84df8/80cfe7f3/b1df7c2c/698ce83e`
CURRENT for veg2; veg2b Hijrah `80cfe7f3` CURRENT). PRESENT: counts/XZ exact,
`contactBelow=0`, static across seek+900 ms@2×, live forms measured unseated
(scrub −0.467…+0.024 m etc.). Gaps: Uhud/Khandaq/Muʿtah/Makkah unplated; palm
family not combined into one build; veg2b acacia +28,264 tris Hijrah; 5.2
correctly unchecked.

**J. Props** — `evidence/props2/props2-review.md` + `props2-capture.json`
(24 rows, sources `80cfe7f3/b1df7c2c` CURRENT; stacked on retained camp+stations
builders, *before* = retained stack not live route). PRESENT: ring-contact mm
table (vessel +11.1 mm edge-bridge explained vs retained +31.9 mm max; bowl
+7.8 mm crease), drift ≤0.012 m, retained NaN jar fixed (54 verts, 0 NaN),
0 added calls. Gaps: no formal three-weakest fix/recapture (limits list instead:
mat shade, burd noon relief, vessel-not-filled, hidden hearth, rope clique);
pre-existing Khaybar non-finite mesh outside scope remains.

**K/L. Figures & weapons (battle-figure-craft, private)** —
`battle-figure-craft/evidence/inspection-review.md` (244 checks: blank head,
no face/identity terms, no textures, `keep+dynamicRoot`, route isolation PASS),
`baseline-and-rights.md` (original work; Quaternius CC0 weapons NOT adopted,
hashes recorded, receipts unreconstructed), `melee-review.md`, `bow-review.md`,
`robustness-review.md` (spear slide 0.11247 m + stale arrow found/fixed),
`private-review.md`, `self-review.md`, `owner-verdicts.md`. Replay PRESENT in
bench (absolute seek, shuffled, 0.5/1/1.5/2×, reduced); baseline explicitly warns
live crowd reads `performance.now()` — **field replay unproven**. Contact:
heel/toe tolerances pass in bench (2.3) but **complete clothed walk REJECTED**
(2.4 ☐; qamīṣ front +0.112 m, trouser +0.25078 m; occlusion masking rejected;
long static qamīṣ retained by owner direction 2026-11-29). Only turban accepted;
walk/helmet/weapons/mass adoption pending (battle 6.1–6.3 ☐). Scene 5.4 (live
weapon props) and 5.5 (formations; `formations/form55-note.md` PARTIAL/
OWNER-BLOCKED) remain open.

**M. Mounts** — `believable-mounts/asset-manifest.md` (horse CC-BY 4.0
antemeossa 3,902 tris/66 joints; camel CC-BY 4.0 planeta-elefante 3,354 tris/
39 joints/1 tex; source+derivative hashes verified today),
`evidence/assets/no-face-review.md` (24 captures, animal-only PASS; camel coat
inspected), `evidence/ensembles/review.md` + `scale-ladder.json`/`mouth-map.json`
(scene 8.1/8.2/8.10: seat gap 0.000 m, 0 deep verts, bit bar y1.552/z1.105,
0 rein crossings), slip probes + `locomotion-review.md` (imported horse stance
travel walk 0.2706/gallop 0.7686 m, camel 0.3394/0.7238 m — **REJECTED**;
procedural fallback 0.026–0.031 m measured; camel `Take 001_3` rest rejected).
Gaps: **Khronos validation MISSING** (mounts 1.4 ☐, no `validator/` dir);
budget/phone/robustness gates 5.1–5.6 ☐; owner 3.8/4.8 ☐; **STALE**: ensembles
cites `mounts.js 3bf2edd9…`, HEAD is `ee174cad…`, disk today `04edf262…` (dirty,
uncommitted gait/pitch edits by another agent) — rider/bit numbers must be
rerun against the final file. Scene 8.4 ✓ is by rejection+fallback, not
imported-hero acceptance.

**N. Flags** — `evidence/flags/review.md` + `before/after.json` (khandaq
`e06c6ab5…` CURRENT). All nine routes classified; only Khandaq's 2 gate-tower
decorative banners+poles (4 nodes→0, −52 tris) privately tested; labels/
honorifics/transforms unchanged. No three-weakest needed beyond the audit table.

**O/P. Shadow + ambient** — `evidence/economy/review.md` + `before/after.json`
(Badr `c371fd97…`/engine `df65a8d2…` **STALE** vs HEAD `c1e84df8/89172848`).
PRESENT: shadow pass 164–236 calls / 781k–816k tris (desktop), 8/8 ambient
hashes identical over 1.4 s, story transforms byte-identical. Gaps: Badr only,
no CPU/fps/phone claim (correctly), flatter-image tradeoff recorded; rerun on
HEAD required before any adoption discussion.

**Q. Mosque** — `evidence/mosque/eras-review.md` (6.1), `early-review.md` (6.2),
`expansion-review.md` (6.3: 134 stable/37 intended signature changes, 14/14),
`present64-review.md` (6.4: 4/4, only `slide` changed, 34 calls/298,292 tris vs
41/406,750 standing class), `mosjid65-review.md` (6.5 private rerun: 48/48,
162/162 camera samples, chamber `rayHits=0`, Urdu 50/50; `mosjid65-verify.json`
source `b227e484…` CURRENT), `metrics/masjid-signatures.json` + `masjid-doors.json`
(**STALE** scene/engine hashes `2686b7/f642a1` — superseded by expansion/mosjid65
signature chains). Gaps: era-6 trapezoid REJECTED as unbuildable (MAS-017/018
conflict) + era-6/7 massing basis OWNER/ledger decision; arch is extruded panel
not carved voussoirs; era-8 dome is end-state only (wooden phase labelled not
modelled); desktop present shot-1 crops city crown (recorded limit); public Urdu
year still `۱۴۱۶` until private fix merges; no consolidated mosque three-weakest;
per-era phone cost unmeasured.

**R. Walk keep-outs** — `evidence/walk/review.md`, `walk/keepout/review.md` +
`walk-keepout.json` (52/52, sources CURRENT), `walk/keepout46/walk46-review.md` +
`walk46-result.json` (56/56, sources CURRENT incl. uhud `90f07cc1`), 
`walk/makkah-walkvol*.json` (160 volumes, `collisions=160`), mosque teardown
chamber fix (`mosque/teardown-before/after.json`). Freshest family. Gaps keeping
4.6 ☐: Khandaq animated storm-tent cloth beyond rest footprint; Ḥunayn herd/
animal/figure masses excluded; sub-grade clutter boxes; teardown-walk now fixed
privately under 6.5 but owner scope acceptance still required.

**S. Action subsets (8.5 register)** — `evidence/actions/review.md`,
`ledger-action-matrix.md`. Retained sampled subsets only: Uhud descent
(`83c463b1…` STALE base, sampled transport/contact pass); Khandaq crossing
(`e06c6ab5…` CURRENT, sampled standard-contact + replay pass,
`replay-after-khandaq-crossing.json`); Badr replay (`83f0b986` base) + contacts4
arm/step/fall (`a033561a…` base, XZ gap 0, sole +0.0020 m) + ownleg2 follow-up —
all **not rebased to HEAD `c1e84df8…`** except as private rebase copies, combat
target-contact/recoil and framing still open, forearm flesh ~3.3 cm above plinth
recorded; Khaybar KHY-022 (`83a85b27…` STALE base, grip/terrain/replay limited
pass, blade gap 0.0186 m not accepted). Muʿtah actions source current but no
acceptance claimed. 8.3 (human locomotion/combat field proof), 8.5 (all ledger
actions), 8.9 (whole-frame) remain open.

## Cross-cutting gaps (block 7.1 for every family)

1. **Owner acceptance missing everywhere it matters:** scene 2.5/3.4, battle 6.1
   (only turban accepted), mounts 3.8/4.8, mosque trapezoid/massing + 6.5 merge,
   walk 4.6 scope. Private ✓ ≠ accepted.
2. **Staleness vs HEAD `f184ffd`:** forts, camp, terrain/landscape, economy
   (shadow/ambient), stations-summary, mosque signatures/doors, Badr/Uhud/
   Khaybar action candidates, ensembles vs dirty `mounts.js`. Fresh families:
   Kaʿbah, houses, stations2, props2, veg2/veg2b, flags, mosque-verify, walk.
3. **Validators missing:** Khronos glTF Validator for horse/camel GLBs (mounts
   1.4) and for palm/acacia GLBs (no report at all). Mesh-study counts ≠ validation.
4. **Physical phone missing universally** (7.4): battle `device.md` unexecuted,
   mounts 5.2 ☐, palm grove/alpha costs unresolved. Desktop emulation ≠ device.
5. **Durability:** builders/probes live in gitignored `.taste-skill/`; 369 evidence
   files untracked; working tree dirty at audit time. A 7.1 rerun trail must pin
   builder+probe hashes (several reviews already do) and commit evidence locally
   only after explicit approval (7.5).
6. **Open tasks feeding 7.1 scope:** 1.1 inventory ☐, 1.6 readability ☐ (audit
   exists in `nine-field-audit.md` but unchecked), 5.2 ☐, 5.4 ☐, 5.5 ☐, 8.3 ☐,
   8.5 ☐, 8.9 ☐, battle 2.4 ☐, mounts 1.4/3.3/4.2/4.3/5.x ☐.

## Exact files needed to satisfy 7.1 AFTER owner acceptance

All are **new rerun outputs on the then-HEAD** (`sourceSha256` = HEAD public
hashes, candidate builder+probe SHA-256 pinned inside). One JSON + one review
addendum per family; rejected families get a one-line rejection in the verdict
register instead. Proposed paths (create only at rerun time):

- `evidence/acceptance/7-1-rerun-manifest.json` — HEAD, disk hashes, builder/
  probe hashes, viewport/phone status; `evidence/acceptance/owner-verdicts-7-1.md`
  — owner accept/reject per family (owner-authored verdicts, not agent claims).
- `evidence/acceptance/livestock-7-1.json` + `livestock-7-1-review.md` (2.5
  three-weakest fix/recapture plates; licence-recheck note ref).
- `evidence/acceptance/kaaba-7-1.json` + `kaaba-7-1-review.md` (3.4 100% compare).
- `evidence/acceptance/houses-7-1.json` + `houses-7-1-review.md`;
  `evidence/acceptance/forts-7-1.json` + `forts-7-1-review.md` (numeric footings);
  `evidence/acceptance/camp-7-1.json` + `camp-7-1-review.md` (rerun on HEAD).
- `evidence/acceptance/stations-props-7-1.json` + `stations-props-7-1-review.md`
  (stations2 + props2 combined contact table; formal props three-weakest).
- `evidence/acceptance/terrain-7-1.json` + `terrain-7-1-review.md` (rerun on HEAD).
- `evidence/acceptance/palms-7-1.json` + `palms-7-1-review.md` (grove/phone cost
  or explicit reduction) and `evidence/acceptance/vegetation-7-1.json` +
  `vegetation-7-1-review.md` (combined 5.2 build, all nine routes).
- `evidence/acceptance/figures-7-1.json` + `figures-7-1-review.md`;
  `evidence/acceptance/weapons-7-1.json` + `weapons-7-1-review.md` (bench +
  live-field grip proof for 5.4, or recorded keep-current decision).
- `evidence/acceptance/mounts-7-1.json` + `mounts-7-1-review.md` (rerun on final
  committed `mounts.js`; imported-vs-fallback verdict per gait) plus
  `evidence/acceptance/validator-horse.json`, `validator-camel.json`,
  `validator-palm.json`, `validator-acacia.json` (full Khronos reports + tool
  version, zero unwaived errors).
- `evidence/acceptance/flags-7-1.json` + `flags-7-1-review.md` (only if the
  Khandaq decorative removal is adopted; else verdict-register line).
- `evidence/acceptance/economy-7-1.json` + `economy-7-1-review.md` (shadow/
  ambient rerun on HEAD, per-route or Badr-only scope stated).
- `evidence/acceptance/mosque-7-1.json` + `mosque-7-1-review.md` (fresh
  signatures/doors on HEAD, consolidated three-weakest, trapezoid/massing
  ledger decision ref, Urdu-year merge confirmed).
- `evidence/acceptance/walk-7-1.json` + `walk-7-1-review.md` (4.6 scope decision:
  storm cloth/herds in-or-out, teardown walk included).
- `evidence/acceptance/actions-7-1.json` + `actions-7-1-review.md` (rebased
  Uhud/Khandaq/Badr/Khaybar/Muʿtah subsets on HEAD, or per-action rejections).
- `evidence/acceptance/phone-7-4.md` — named physical-phone record per adopted
  family, or explicit BLOCKED with no emulation substitute (7.4).

Each JSON must carry, per family: replay/scrub hashes (or N/A-static statement),
no-face checklist result, source+derivative SHA-256, contact/attachment extremes,
triangles/materials/textures/calls vs baseline, and three-weakest plate paths.
Until these exist on then-current hashes with owner verdicts recorded, 7.1 stays
unchecked and no family is described as adopted or finished.

## Addendum 2026-12-11 (main session) — new private passes since this map

- **1.1 checked:** inventory packet complete (`evidence/inventory11/`, 138/138 phases +
  fix2/fix3 targeted closes; hashes in review + addendum). Two measured public Hijrah
  defects recorded there (Umm goats ~17 m airborne; vessels under tent slope).
- **Badr combat/gait (row S subset):** `badr-combat-full.json` (scene `ab6cbfa6…`) —
  every predeclared threshold passes both viewports incl. deterministic replay and
  reduced-motion signature identity; zero errors. (A probe-side dropped `signature`
  field briefly masked the reduced match; fixed and rerun.)
- **Khandaq remainder (row S subset):** `khan-rest-after3.*` — KHANDAQ-013/016/023/024/025
  pass privately both viewports (vertex-zero contacts, deterministic, zero errors).
- **Muʿtah nine swords:** exact-nine formally rejected (8 strict + 1 probable authored
  views, `mut-rest-review.md` v6 section); diagnostic top-grid 9-count not adopted.
- **4.6 checked (private):** storm-cloth union keep-outs measured
  (`walk46-storm-result.json`, 14/14 Khandaq tests incl. storm phase).
- **Vegetation cost (rows H/I):** veg2c3 (`GROVE_CELL` 0.050, 622 tris/tree) cuts Khaybar
  +13.9%→+9.4%, Makkah +12.9%→+9.1% vs live but shreds close Makkah crowns; not
  preferred over veg2c2 — cost clause remains an owner decision (`veg2c3-findings.md`).

7.1 itself remains **unchecked**: owner verdicts per family, official Khronos reports
(structural validator only), and the named physical-phone record (7.4 BLOCKED, no device)
are still outstanding. No family is adopted by any of the above.
