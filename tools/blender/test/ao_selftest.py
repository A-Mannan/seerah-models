"""Prove the AO recipe actually occludes: bake a small box inside a large box.

    ~/opt/blender/blender --background --python tools/blender/test/ao_selftest.py

The kit objects are convex and sit apart, so their bake is honestly 1.0 everywhere — this fixture
puts one object inside another so the inside face must read darker than 1.
"""
import os
import sys

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.append(os.path.dirname(HERE))
import bake_ao  # noqa: E402

bpy.ops.wm.read_factory_settings(use_empty=True)

bpy.ops.mesh.primitive_cube_add(size=0.6, location=(0, 0, 0))
outer = bpy.context.object
outer.name = "ao_outer"

bpy.ops.mesh.primitive_cube_add(size=0.2, location=(0, 0, 0))
inner = bpy.context.object
inner.name = "ao_inner"

n = bake_ao.bake_objects([outer, inner], save=False)
vals = [float(d.color[0]) for d in inner.data.color_attributes["AO"].data]
mn, mx = min(vals), max(vals)
print("AO selftest: baked %d, inner min %.3f max %.3f" % (n, mn, mx))
if mn < 0.98 and mx <= 1.0:
    print("AO selftest: PASS — occlusion registered, range clamped into [0,1]")
else:
    raise SystemExit("AO selftest: FAIL — inner box shows no occlusion (min %.3f)" % mn)