# The foundry

Dev-time only. Nothing here ships. Blender is used to author the geometry that `app/assets/parts.js`
carries into the site; the engine keeps its rig, its colours and its instancing.

## Requirements

- Blender 4.5 LTS, installed as an upstream tarball under `~/opt/blender` (not snap — its sandbox
  breaks headless Python). No GPU is needed: AO is baked with Cycles on the CPU.
- Python 3 for `to_js.py`. No other dependency.

## Naming is the manifest

`kits.json` is the contract between this folder and the engine. It lists, for each kit key:

- `collection` — the Blender collection that holds the kit's parts
- `parts[]` — `role` (the colour the engine supplies), `object` (the mesh name), `origin` (where the
  object's origin must sit, in metres, in the kit frame)

The export refuses to run when a part's origin in the file does not match the manifest within 1 mm.
That is what stops a leg from being authored with its pivot at the knee when the engine will swing it
from the hip.

## Authoring rules

1. **One kit per collection. One part per object.** The object's origin is its pivot.
2. **Z-up, metres, 1 unit = 1 m.** The exporter converts to the engine's Y-up frame.
3. **Flat shading is the engine's job.** Author smooth or flat, it does not matter: every merged
   material is `flatShading: true`. Do not spend triangles on normals.
4. **No materials.** Colour is supplied by the engine from `role`. Materials are ignored entirely.
5. **No face.** A head part must be a closed, featureless volume. `check_noface.py` fails the export
   otherwise, and it is not advisory.
6. **Spend the budget on silhouette.** The triangle caps in `kits.json` are enforced, not aspirational.

## Commands

```sh
# 1. bake occlusion into the AO colour attribute (Cycles, CPU)
~/opt/blender/blender --background kit.blend --python bake_ao.py -- --kits ../kits.json

# 2. export every kit to build/<key>.json (fails on a bad pivot or a face)
~/opt/blender/blender --background kit.blend --python export_parts.py -- \
    --kits ../kits.json --build build

# 3. bundle the build into the site's data file
python3 to_js.py --build build --out ../../app/assets/parts.js
```

The three steps are separate on purpose: the bake is slow, the export is fast, and `to_js.py` is pure
Python so it can be run and checked without Blender installed.

## What the export guarantees

- Triangles only, welded, indexed, local to the part origin.
- A per-vertex `ao` array in `[0, 1]`, multiplied into the part colour by the engine.
- No material, no UV, no armature, no animation.
- A build log naming every part, its role, its origin and its triangle count.

## Adding an object

Add a collection, add its parts to `kits.json`, set the cap, bake, export, bundle. Then the builder
asks for the key and the engine falls back to its primitive until the kit is approved.