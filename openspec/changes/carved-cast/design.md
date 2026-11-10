# Design

## Context

See `proposal.md` — Why. The facts this design is built on, all read from the current engine:

- **`mergeParts(parts)`** (engine.js) bakes a list of `{geo, p, r, c}` into one indexed
  `BufferGeometry` with a flat per-part colour in the `color` attribute, and returns it. It is the
  single funnel for every massed object.
- **`crowd.build`** turns those geometries into ~8 `InstancedMesh`es — body, two legs, weapon arm,
  spear, shields, helms — and animates them by writing instance matrices.
- **`cavalry.build`** merges horse bodies and tack per squad with
  `collectMergeable` / `mergeMeshList`, and swings the four legs as one `InstancedMesh` pivoted at
  the hip.
- **`cast.makeFighter`** returns a `Group` of ~19 unmerged meshes plus the live handles the scenes
  drive: `armR`, `armL`, `weaponR`, `weaponL`, `stump`, `stepLeg`.
- **`horse()` / `camel()`** return `Group`s of ~20 primitives each — UV spheres at 14×10 and 12×9,
  box heads, box panniers — and are surfaced to scenes through the field factory's `props`.
- **`bakeToMesh`** merges `MeshLambertMaterial` meshes into one vertex-coloured mesh.
- Measured field cost today: Badr 191 draw calls, Khandaq 169, Ḥunayn 141, Khaybar 120, Makkah 116,
  Uhud 112, Muʿtah 92; Hijrah 30 on the desk and 26 on the phone, 543,818 / 356,098 triangles.

The frame-test precedent is `app/proto/hero.html` + `hero.js` — the rigged-GLTF proof the owner
rejected. It stays in the tree as the record; this change adds a sibling, not a replacement.

## Goals / Non-Goals

**Goals**
- Replace the geometry that four builders already consume, without touching their animation.
- Keep the site synchronous and dependency-free: kits arrive as bundled data.
- Make the no-face rule a build failure rather than a review note.
- Cut the champion's draw calls by merging what does not animate.

**Non-Goals**
- The crowd kit and the field/architecture kits — later changes on the same foundry.
- Any change to gait, gallop, phases, shots, impacts, labels or copy.
- Any new historical claim, gear or ledger entry; every object keeps its count and its governance.
- Skinning, Mixamo clips, textures, StableGen.

## Decisions

### Bundled typed arrays, not GLB plus a loader
Kits are written to `app/assets/parts.js` as typed arrays by the export step, mirroring how
`app/assets/data.js` bundles the ledgers. *Alternative rejected:* ship `.glb` and load with the
already-vendored `GLTFLoader` — it would make scene boot asynchronous across all eight fields, add
a request per kit, and put a failure mode between load and first frame. The `.blend` stays in
`tools/blender/` as the source; `parts.js` is generated and committed.

### The kit replaces the geometry, never the rig
Every builder keeps its part list, its colours, its pivots and its per-instance matrix maths; only
the `geo` argument changes. This is what separates this change from the rejected GLTF experiment,
which tried to bring its own skeleton. *Alternative rejected:* rigged heroes — the crowd cannot be
skinned on the mobile budget, and the owner has already rejected the chibi/face failure mode.

### AO baked into the part colour
`mergeParts` accepts an optional per-part `ao: Float32Array` aligned to its vertices; the merge
multiplies `c * ao` into the colour attribute. In Blender the AO is baked with Cycles on CPU (no GPU
required) and exported per vertex. *Alternatives rejected:* an AO map needs UVs and a texture per
object and doubles the memory of a 1,313-man crowd; an extra fill light violates the standing
one-key rule.

### Three tiers, keyed, with the primitives as fallback
`parts.js` exports a `KIT` keyed by object and tier (`horse.hero`, `horse.squad`, `camel.hero`,
`cast.body`, `cast.head`, …). Builders ask for a key and fall back to the current primitive when it
is absent. This makes rollout per-scene and reversible, and it means the frame test can run on the
same code path that ships.

### The champion merges what stands still, and only that
`makeFighter` becomes one merged body (torso, robe, skirt, belt, head, legs) plus separate arm
groups and the two standing handles for the Badr vignette. The arms must stay separate because the
scenes rotate them; `stump` and `stepLeg` must stay separate because they toggle per phase. Target:
six meshes per champion instead of nineteen.

### Triangle budget follows silhouette, measured first
The squad and lite tiers are required not to grow the triangle count, which forces the budget onto
outline — neck arch, withers, haunch crease, robe hem, shoulder slope — and off segment counts. Task
0 of `tasks.md` measures every field at 390×844 before any budget is fixed; the numbers in the table
below are provisional until it runs.

| Object | Measured today | Budget |
|---|---|---|
| Champion, all meshes | 624 tri, 19 meshes | ≤ 1,500 tri, ≤ 6 meshes |
| Hero horse | 1,144 tri | ≤ 2,400 tri |
| Squad horse | 1,112 tri (824 + 4 × 72) | ≤ 1,112 tri — shape re-earned, not grown |
| Hero camel | 880 tri | ≤ 2,400 tri |
| Caravan camel | 880 tri | ≤ 880 tri |
| Field draw calls | 84–268 | equal or fewer |

Measured on 2026-11-03; the method and the full table are in `baseline.md`. Tightening one claim from
the proposal: the champion's nineteen meshes are real, but they are a small share of Badr's 191
calls, not most of them. Merging saves roughly a dozen calls per visible figure.

### Blender is a foundry, and it stays out of the bundle
Blender 4.5 LTS from the upstream tarball under `~/opt/blender`, driven headless
(`blender --background --python`). No snap package: its sandboxing breaks headless Python. Cycles
CPU bakes the AO. Nothing GPL is linked into the site — the only artefacts that ship are the typed
arrays, which are the author's own geometry.

### The no-face check fails the export
`tools/blender/check_noface.py` runs inside the export and refuses to write the bundle when a head
part is not a closed volume, when a part carries a `skin` / `face` material, when a part or vertex
group is named for eyes, a nose or a mouth, or when the head has geometric detail below 5 mm that
could read as features.

## Risks / Trade-offs

- **The owner rejects the carved kit at the frame gate** → the primitives are still the fallback and
  no field references the kit until approval; the cost is one kit and one prototype page.
- **Baked AO reads as dirt under flat shading** → bake at low intensity, clamp the multiplier, and
  judge it in the frame test at all three distances before rollout.
- **A merged champion breaks the severed-arm vignette** → `stump` and `stepLeg` stay separate,
  visible-by-default-false handles; the Badr phase is a required verification, not an assumption.
- **Kit pivots drift from the code's expectations** → the export derives hip, shoulder and neck
  origins from a manifest that names them, and the frame test checks a walking and a mounted pose
  before any field uses the kit.
- **The crowd still reads primitive after this change** → this is visible and deliberate; the
  crowd kit is the next change and `PROGRESS.md` must say so plainly.
- **Triangle budgets set by guesswork** → Task 0 measures first; the table above is provisional.

## Migration Plan

1. Measure every field's draw calls, triangles and `benchMass` at 390×844 and 1440×900.
2. Install Blender and build the foundry: kit source, export, AO bake, no-face check, converter.
3. Author the hero horse first; export; wire it into `app/proto/cast.html` only.
4. Frame test at hero, squad and mass distance, playing advance → strike → hit; owner gate.
5. On approval: squad horse, camel, champion body; wire the builders with the primitive fallback.
6. Re-measure every field; confirm no draw call added and the mass tiers did not grow.
7. Bump the build letter and every `?v=`, regenerate routes, one `PROGRESS.md` entry, local commit,
   request push approval.

**Rollback:** delete the `KIT` keys (or the whole of `parts.js`); every builder falls back to the
primitives it has today. No data migration, no scene change to unwind.

## Open Questions

- Whether the camel's panniers ride in the camel kit or become their own key — answerable during
  authoring, and it changes neither the specs nor the task order.
- Whether `parts.js` stays one file or splits per kit once the crowd and field kits land — a
  packaging question for the next change, not this one.
- The exact hero budget for the camel, which the Task 0 measurement will settle.