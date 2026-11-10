# Proposal

## Why

The series' motion is finished; its **shape** is not. Crowd gait, the cavalry gallop, the archers'
draw, the arrow's yaw-then-pitch flight, the camel's neck-on-a-pivot — these were carried through
builds ak and al and they work. What still reads as cheap is that every object is assembled from
primitives in code: the horse is three UV spheres and a **box head** (`engine.js`, `horse()`,
spheres at 14×10 and 12×9), the camel is the same with a box muzzle and box panniers (`camel()`), and
the champion is **nineteen separate meshes** (`cast.makeFighter()`), most of them cylinders cut at
five or seven segments.

That is one problem with one cause, and it has a single fix: author the shapes once, properly, and
keep the engine's rig. `mergeParts([{geo, p, r, c}])` already bakes part colours into vertex colours
and merges into one flat-shaded geometry; the crowd already instances eight such geometries
(`engine.js`, `crowd.build`), and the cavalry already merges bodies and tack per squad and swings
the legs as one instanced mesh. Blender only has to replace the `geo` argument. Nothing about the
animation, the gait, the palette, the instancing or the draw-call structure moves.

Blender is also the only way to spend triangles correctly. Today's ~900-tri horse spends them on
sphere segment counts rather than silhouette: no neck arch, no withers, no shoulder blade, no
haunch crease, a head you could post a letter in. The same 900 triangles, hand-used, read as a
carved animal. That ratio — equal cost, better shape — is what makes this affordable at 1,313 men
and ~96 mounts per field.

## What Changes

- **A foundry, not a pipeline dependency.** `tools/blender/` holds one `kit.blend`, an export
  script (applied transforms, flat normals, baked AO, no materials), an AO bake, a **no-face
  check**, and a converter that writes the geometry out as `app/assets/parts.js` typed arrays — the
  same bundling convention `app/assets/data.js` already uses for the ledgers. The site still loads
  synchronously, still needs no loader, and still has no build step. Blender never enters the
  bundle.

- **The cast kit.** A sculpted champion body (robe, hem, shoulder, hands, knee-bent stance), the
  horse, the camel and their tack, authored at three levels: `hero` (close shots), `squad` (massed
  cavalry, must not grow) and `lite` (the mega crowds of Khandaq, Ḥunayn and Muʿtah).

- **Fewer meshes per champion.** `makeFighter` returns one merged body/robe/head mesh plus the live
  `armR` / `armL` / `stump` / `stepLeg` handles the scene code and the Badr vignette need: six
  meshes instead of nineteen, and about a dozen fewer draw calls per figure on screen without losing
  a single animation. The measurement corrected an earlier estimate that put the figure at most of
  Badr's calls; it is not.

- **Baked ambient occlusion in the vertex colour.** `mergeParts` gains an optional per-vertex AO
  attribute, multiplied into the part colour. This is what makes matte forms read as carved under
  one dawn key instead of extruded, and it costs nothing at runtime.

- **A frame-test gate before any rollout.** The standing `battle-visual-quality` requirement holds:
  a change to the figure language is proven on a standalone frame (candidate figures, field, light
  and props, playing advance → strike → hit) and does not roll out scene-wide until the owner
  approves. This change builds that frame first and stops there for review.

- **Per-object budgets, measured before they are promised.** A measurement task records draw calls
  and triangles for every field at 390×844 first; the budgets in the design are then set against
  real numbers, not guesses. The lite and squad tiers are required not to grow.

**Out of scope:** the crowd body kit and the fields (terrain heightmaps, masjid, forts, tents,
palms) — they are separate changes that follow once this pipeline is proven; fighting choreography,
sword clashes and arrow impacts — that is a code change, not a shape change; any skinned or
Mixamo-rigged hero, which the owner already rejected; photographic or diffusion-generated textures,
including StableGen, which needs a GPU this project does not have and whose projection output fights
the matte maquette language (and can paint eyes onto a head mesh, which the depiction rules forbid);
new historical claims, new gear, new ledger entries — every object keeps its existing ledger
governance and its existing count (the caravan stays two she-camels, `HIJ-003`); narration,
captions, info cards, references or scholar's mode; a public version string; pushing to GitHub.

## Capabilities

### New Capabilities

- `carved-asset-pipeline`: the dev-time authoring contract for the series' 3D objects — what the
  foundry may produce, how geometry reaches the bundle without a runtime loader, the no-face export
  check, the AO bake, the per-tier triangle and draw-call budgets, and the frame-test gate that any
  new object language must pass before it reaches a scene. Durable: it owns every future object
  (crowd, tents, forts, palms) without being renamed.

### Modified Capabilities

- `battle-visual-quality`: **Figure-language acceptance gate** now explicitly covers authored
  geometry kits, not only rigged assets; **Carved-maquette visual language** gains the clause that
  forms are authored rather than assembled from unmodified primitives, and that the triangle budget
  is spent on silhouette; **Mobile performance budget** gains per-tier object budgets and the
  requirement that the lite and squad tiers do not grow.

## Impact

- New: `tools/blender/` (kit source, export, AO bake, no-face check, converter),
  `app/assets/parts.js` (generated), `app/proto/cast.html` + `app/proto/cast.js` (the frame test).
- Additive: `app/js/engine.js` — `mergeParts` AO attribute, kit-aware `horse()`, `camel()` and
  `cast.makeFighter()`, with the current primitives retained as the fallback when a kit key is
  absent.
- Touched: the field modules pick the new geometry up through their existing `props` and `cast`
  calls; no scene module changes its layout, phases, shots or choreography.
- Measured: every field's draw calls and triangles at 390×844, desk and phone, before and after.
- Untouched: `data/ledger/*.json`, every historical claim, all copy and labels, the shell, the gate,
  `AGENTS.md`, `README.md`, and the build letter until the change is accepted.
- Risk: the owner may reject the carved kit at the frame gate, as with the rigged-GLTF experiment.
  If so, the fallback is the current primitives and the cost is one kit and one prototype page.