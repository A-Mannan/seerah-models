"""Build the fixtures the foundry's tests run against. Never shipped.

    ~/opt/blender/blender --background --python tools/blender/test/make_fixtures.py

Writes four .blend files under build/:
  ok.blend         horse.leg, two parts, both pivots correct
  bad_name.blend   the same, but a part carries a face-worded vertex group and material
  bad_open.blend   cast.body with an open (non-watertight) head
  bad_origin.blend horse.leg with one part's origin 0.5 m off its manifest pivot
"""
import os
import sys

import bpy

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(HERE, "build")


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def coll(name):
    c = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(c)
    return c


def put(obj, collection):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    collection.objects.link(obj)


def cube(name, collection, size=0.2, loc=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=size, location=loc)
    o = bpy.context.object
    o.name = name
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    put(o, collection)
    return o


def cylinder(name, collection, loc=(0, 0, 0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=0.08, depth=0.6, location=loc)
    o = bpy.context.object
    o.name = name
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    put(o, collection)
    return o


def plane(name, collection, size=0.3, loc=(0, 0, 1.34)):
    bpy.ops.mesh.primitive_plane_add(size=size, location=loc)
    o = bpy.context.object
    o.name = name
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    put(o, collection)
    return o


def save(name):
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, name)
    bpy.ops.wm.save_as_mainfile(filepath=path)
    print("wrote", path)


def horse_leg(limb_name="horse_leg_limb", limb_loc=(0, 0, 0), face_words=False):
    c = coll("horse_leg")
    cylinder(limb_name, c, limb_loc)
    hoof = cube("horse_leg_hoof", c, size=0.12)
    if face_words:
        # the gate has to catch a face that is only a name
        hoof.vertex_groups.new(name="eyes")
        mat = bpy.data.materials.new("face_skin")
        hoof.data.materials.append(mat)


def cast_body(head_open=False, head_name="cast_head"):
    c = coll("cast_body")
    cube("cast_robe", c, size=0.5)
    cube("cast_underlayer", c, size=0.3)
    cube("cast_feet", c, size=0.2)
    if head_open:
        plane(head_name, c)
    else:
        cylinder(head_name, c, loc=(0, 0, 1.34))


reset(); horse_leg(); save("ok.blend")

reset(); horse_leg(face_words=True); save("bad_name.blend")

reset(); cast_body(head_open=True); save("bad_open.blend")

reset(); horse_leg(limb_loc=(0, 0, 0.5)); save("bad_origin.blend")

print("fixtures ready")
# a compliant head: closed cylinder, manifest origin, featureless
reset(); cast_body(head_open=False); save("ok_head.blend")
