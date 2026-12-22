# Livestock 2.5 — formal private packet (goat/sheep three-weakest fix/recapture)

**Date:** 2026-12-10. **HEAD:** `f184ffd394e73e06d184322331820478ea4e8393` (build aw).
**Scope:** scene-craft task 2.5 non-owner portion only, rerun on current HEAD hashes.
**Status:** private evidence only. No public `app/js`, ledger, route, checkbox or
existing review was edited by this packet; no live substitution is claimed and no
owner acceptance is claimed. New evidence files use the `livestock25-*` prefix only.

Machine records: [`livestock25-bench-summary.json`](livestock25-bench-summary.json),
[`livestock25-stations-summary.json`](livestock25-stations-summary.json),
[`livestock25-hashes.txt`](livestock25-hashes.txt) (SHA-256 for all 120 plates/summaries).

## Source and builder hashes (this run)

| File | SHA-256 |
|---|---|
| `app/js/hijrah.js` (= HEAD blob, verified) | `80cfe7f3005fa8a073a1bea855514ef92fe27ba425be94987ad705173db73817` |
| `app/js/engine.js` (= HEAD blob, verified) | `89172848acfe91c7575f156366b93d24a441e3290c06665f81e51c16adc40a5e` |
| `evidence/models/goat-1804830-2000.stl` | `c7cdce9a8ef39167bf64548a84c2cb39de028833731bf283540fa555d782b457` |
| `evidence/models/sheep-1804831-2000.stl` | `ed8ecb2d84f733c77cf2b52098dd01041cf42f61c1e79c770a3bfd3ea6fc77e9` |
| `.taste-skill/scene-craft-coat.js` (original coat) | `7a10562d97fc3c34c6ba58f8688001093c5218cdb519a1fa0faf81b4b1f99f27` |
| `.taste-skill/livestock25-coat.js` (fixed coat, private) | `70d31811aa12ba9444d4f6820d56c9bb6eb52fd9104fa4bd61064563d588d24d` |
| `.taste-skill/livestock25-bench.js` (verbatim copy of `scene-craft-bench.js`) | `5908de3062956d370db9e70463d4c2e5b66bf1ddf69d47e887bc1d6c2ed8415e` |
| `.taste-skill/livestock25-bench-orig.html` | `00bdf0fa0cd2bb800d75cea2313c5bb9782d0879480b47f5a2dba4809527b587` |
| `.taste-skill/livestock25-bench-fixed.html` | `b1b245d28343fa65ea31bf13becaeee6dd3cb30fcd51261d3daaf8cbaed4094c` |
| `.taste-skill/livestock25-probe-bench.mjs` | `6c1f6dca87d74d973c8b27792d5afa2454f16a535cb64c2a925a79c51562a189` |
| `.taste-skill/livestock25-make-station-geometry.mjs` | `017f9e94e20fe180af71de134107473af31f6ad06e62c1f22ba5625975986d87` |
| `.taste-skill/scene-craft-station-geometry.js` (original payload) | `38fdaef68395de55dccf4e63c881c33b61b9b647bfaddd9bae3e3c18c1a3ca0b` |
| `.taste-skill/livestock25-station-geometry.js` (fixed payload, private) | `e7601ba942539e150296badd95605b1519387388e894c3c2bb1c17b57baf1267` |
| `.taste-skill/livestock25-probe-stations.mjs` | `82528f4fececa7d57aa3c7cb614110e3cbc767548dd4e805f89f0d78f023b6f3` |
| `livestock25-bench-summary.json` | `ef0619b659d312bcb68939cb2073d49d368dbc91ce0f064b6c398ff9e1c8fe6b` |
| `livestock25-stations-summary.json` | `841b610ad9cd23c64a8683b08b19cad61864e8d98759d5786bf180a872a0502f` |
| `livestock25-hashes.txt` | `06a0290d94a7beec4d09a1bdc5aacc813ec2c133a76fd62b1e169ac62eb6fe54` |

Prior station evidence (`stations/summary.json`, source `a95cef27…`) is superseded
by this HEAD rerun; its final XZ/Y positions are reproduced exactly (15/15, below).

## The three weakest results (from pre-existing bench/station evidence)

**W1 — Goat coat renders near-black in the field.** Bench dawn plates
(`bench/contact-goat-desk.jpg`, `goat-dawn-head-desk.jpg`) read tawny, but the
station plates (`stations/contact-stations-desk.jpg`, `tent-after-close-desk.jpg`,
`thawr-after-close-desk.jpg`) show the goat as a near-black silhouette in tent
shadow and Thawr dusk. Measured original-coat linear luminance: goat all 0.1303,
legs-low 0.0942 (darkest of any region). **Disposition: FIX (private coat only).**

**W2 — Sheep face is paler than its fleece; species separation at 20 m is weak.**
`bench/sheep-dawn-head-desk.jpg` shows a white face/muzzle indistinguishable from
fleece. Root cause measured in `scene-craft-coat.js`: sheep face darkening is gated
by `(1-smooth(yn,.66,.79))`, but ~90% of head vertices have yn 0.7–1.0, so the gate
excludes them. Measured original luminance: sheep face-front 0.4201 vs torso 0.5634
and head-all 0.3151 — the face is the lightest head region. At 20 m
(`bench/contact-sheep-phone.jpg`) only white bulk + dark legs separate sheep from goat.
**Disposition: FIX face mask (private coat only); REJECT horn/face-level separation
at 20 m and milch-ewe horn fidelity (geometry unchanged, see Rejections).**

**W3 — Thawr station contact/visibility, on stale evidence.** The only station
probe cited source `a95cef27…` (STALE vs HEAD `80cfe7f3…` per the 7.1 evidence map);
Thawr maximum sole residual was 10.81 mm from terrain curvature, and the authored
dusk shot shows the goats as faint dark specks. **Disposition: REJECT the
zero-residual and authored-visibility claims; rerun and measure on HEAD.**

## Private fixes applied (colours only; geometry untouched)

Only `.taste-skill/livestock25-coat.js` changed, and only vertex colours:
goat palette lightened (`0x8b795f→0x9d8867` body, `0xa39378→0xb3a284` belly,
`0x554a3b→0x655741` dark; leg blend 0.82→0.70, dorsal 0.32→0.22; horn/eye colours
unchanged); sheep face mask replaced with
`smooth(front,.36,.47)*(1-smooth(yn,.92,1.01))` at blend 0.92, dark
`0x625a4d→0x544b3e` (legs/horns otherwise as before). Measured effect (linear
luminance, identical regions): goat all 0.1303→0.1733, legs 0.0942→0.1464, torso
0.1944→0.2539; sheep face-front 0.4201→0.1508 (−64%), head-all 0.3151→0.2432,
torso unchanged 0.5634. Eye-mask strong vertices unchanged (goat 9, sheep 16 of 1002).

Payload equality (original vs fixed station geometry, executed comparison):
positions, indices, contacts and scale identical for both species; only colour
values differ (goat 2997/3006, sheep 1653/3006). Bench cameras/bounds/contacts are
identical orig-vs-fixed for both species (`cameraBoundsContactsIdenticalOrigVsFixed:
{goat:true, sheep:true}`), so recaptures are same-view by construction.

## Recaptures (same close/20 m views, desktop + portrait)

- Bench: `livestock25-bench-<goat|sheep>-<orig|fixed>-<neutral|dawn>-flat-<three|side|front|rear|field|head>-<desk|phone>.jpg`
  plus `-dawn-slope-three-` — 100 plates (25 per species×coat). Head plates use the
  original bench head cameras; field plates are the 20 m camera; close plates are
  the bounds-centred 4 m cameras. Visual check: fixed sheep head face is now a
  distinct mid-brown against a white poll/fleece; fixed goat is lighter tawny with
  softer legs and unchanged dark horns; at 20 m goat horns still silhouette while
  sheep separation is bulk/value only (see Rejections).
- Stations: `livestock25-station-<thawr|noon|tent>-<before|after>-<close|authored>-<desk|phone>.jpg`
  — 18 plates at the original probe cameras/phases. Before = live HEAD primitives;
  after = fixed-coat instanced candidates substituted in-memory only. Tent-before
  confirms the live defect on HEAD: no goats are visible at the tent (local/world
  height mix-up places them ~17 m above the station); tent-after shows all three
  goats seated at the tent base, readable as horned silhouettes in shadow.
  Thawr-after remains near-black specks at dusk (W3 stands). Noon-after sheep are
  readable with darker faces than fleece at close range.

## Verification on HEAD hashes

**Cost.** Bench per species: 2,000 tris / 1,002 verts / 1 mesh / 1 material /
0 textures; bench totals 2 calls / 2,002 tris including the ground plane — well
under the 2,500-tri small-animal ceiling. Station matched probe-close render
(before→after): thawr desk 24→26 calls, 553,658→578,738 tris, 34→36 geoms;
noon desk 26→28, 544,000→569,080, 39→41; tent desk 32→34, 556,799→581,879, 47→49;
phone deltas identical in form (+2 calls, +25,080 tris, +2 geoms; tent phone +5
geoms). Net +25,080 tris = 30,000 instanced animal tris − removed primitives.
Zero console exceptions and zero external resources in both probes.

**One shared geometry/material path per species.** Bench: one welded indexed
geometry and one `MeshStandardMaterial` (vertex colours, flat shading) per species.
Station audit (post-merge scene traverse): exactly one `InstancedMesh` per species
(goat ×10, sheep ×5), one geometry UUID and one material UUID each
(`MeshLambertMaterial`, `materialMap:false`, `vertexColors:true`). Recorded note:
bench inspection uses Standard/flat normals while the station deployment uses
Lambert over the indexed geometry's smooth normals (r128 Lambert ignores the
`flatShading` flag; audit reads `flatShading:false`) — faceting therefore differs
between bench and field plates. Within each deployment there is still exactly one
geometry/material path per species; no per-instance geometry or material exists.

**Instancing.** Goat flock = 1 InstancedMesh ×10, sheep flock = 1 ×5, in both
viewports; tagged holder groups are fully consumed (`taggedHoldersRemaining:0`).

**No static merge of animated parts.** Animals are static: 0 joints/clips
(manifest), 0 skinned meshes in scene, bench seek hashes identical at
t = 0/0.25/0.5/1 for both coats, and station instance-matrix hashes
(goat `b70795f1`, sheep `78436628`) unchanged across seek and across desk/phone.
The instanced meshes survive the boot-time `mergeStaticScene()` (present in the
post-boot audit) and carry `keep:true`; the merge itself skips instanced meshes
(`hijrah.js` mergeStaticScene and `engine.js` `collectMergeable` both return on
`isInstancedMesh`, and skip `keep`/`dynamicRoot` ancestors). No animated part is
statically merged because no animated part exists.

**Stations/counts/static default preserved.** Counts 10 goats (7 Thawr + 3 tent)
and 5 sheep (noon); maximum XZ change 0; final positions reproduce the Nov probe
exactly (15/15) on the new HEAD source. Cave remains `empty:true` (no web/dove/
person/interior) and caravan remains 2 she-camels in every row. The disclosed
exception is Y seating only: tent goats receive −17.25…−17.28 m world-terrain
corrections (the live local-height defect above), XZ unchanged. Animals remain
static by default; no idle/walk/milking was added.

**Contact.** Bench flat error 0 and slope ≤6.94e-18 for both species/coats
(four-foot, terrain-pitched). Station maxima (HEAD rerun, identical to Nov):
Thawr goats 0.01081 m, tent goats 0.00117 m, noon sheep 0.00265 m.

**No-face / no-texture.** Both meshes are single-component animal geometry
(manifest: watertight, 0 degenerate/boundary/non-manifold); measured textures 0
(bench) and `materialMap:false` (station audit); eyes are small vertex-colour
masks only (`#17130e`; 9 goat / 16 sheep strongly-darkened vertices per 1002) with
no geometry, glow or image faces, and no human features anywhere in either mesh.

## Recorded rejections (explicit non-passes — do not upgrade)

1. Sheep horn-curl/face separation at 20 m: **rejected**. At 20 m the sheep reads
   by white bulk and dark legs only; horns/face are not resolvable in either viewport.
2. Milch-ewe horn fidelity: **rejected as a claim**. The selected sheep geometry
   carries a prominent ram curl; the private fix changes colours only and does not
   remesh it. Retained only as a generic sheep pending owner judgment.
3. Thawr authored-distance visibility: **rejected**. Fixed-coat Thawr plates remain
   near-black specks in the deliberate dusk grade (grade unchanged by design);
   only the close bench silhouette is claimed.
4. Zero-residual Thawr contact: **rejected**. The 10.81 mm curvature residual is
   measured on HEAD; a rigid shared instanced geometry cannot conform four soles
   to curved terrain without per-instance deformation, which would break the
   one-geometry path. Recorded as a limit, not hidden by a root offset.

## Owner gate (separate — pending, not claimed)

Task 2.5 also requires **explicit owner acceptance before replacing the live
`goatAt`/sheep groups**. That gate is **pending**: no owner verdict is recorded in
this packet. Also pending under owner/adoption management: Printables licence
recheck before any public distribution (listings returned HTTP 403; hashes verified
here do not settle rights), the live-substitution decision itself, physical-phone
measurement (7.4) and full-route regression. Desktop/phone-emulation plates above
are not physical-device evidence. The live `goatAt`/noon-sheep primitives remain
the fallback; nothing in this packet substitutes them.

## Exact verdict

- **Non-owner requirements of 2.5: PASS** — three weakest named from existing
  evidence; W1/W2 fixed privately (colours only, geometry identical) and W3 plus
  the 20 m/horn sub-claims rejected, all with same-view recaptures at
  1440×900 and 390×844; cost, one shared geometry/material path per species,
  flock instancing, no-static-merge-of-animated-parts, station/count preservation
  and static default verified on HEAD `f184ffd` hashes above.
- **Recorded rejections stand** (20 m horn/face separation, milch-ewe horn
  fidelity, Thawr visibility, zero Thawr residual) and are not passes.
- **Owner-acceptance gate: PENDING.** Task 2.5 remains **unchecked** — its
  owner-acceptance clause is unsatisfied, and this private packet makes no
  checkbox edit and no live-substitution claim.
