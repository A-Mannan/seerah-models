"""One-off: why does the ok.blend bake report no occlusion while the selftest does?"""
import os
import sys

import bpy

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.append(HERE)
import bake_ao  # noqa: E402
import lib  # noqa: E402

objs = [bpy.data.objects[n] for n in ("horse_leg_limb", "horse_leg_hoof") if n in bpy.data.objects]


def stats(tag):
    for o in objs:
        attr = o.data.color_attributes.get("AO")
        if attr is None:
            print(tag, o.name, "no AO attr")
            continue
        vals = [float(d.color[0]) for d in attr.data]
        print(tag, o.name, "min %.3f max %.3f n=%d" % (min(vals), max(vals), len(vals)))


stats("before")
bpy.ops.object.select_all(action='DESELECT')
for o in objs:
    o.select_set(True)
bpy.context.view_layer.objects.active = objs[0]
bake_ao.setup(bpy.context.scene)
bpy.ops.object.bake(type="AO")
stats("after-both-selected")
bake_ao.clamp_ao(objs[0].data)
bake_ao.clamp_ao(objs[1].data)
stats("after-clamp")
print("objects hidden:", [(o.name, o.hide_get(), o.hide_render) for o in objs])
print("scene objects:", [o.name for o in bpy.context.scene.objects])