"""Bake ambient occlusion into a vertex colour attribute named AO, on the CPU.

    ~/opt/blender/blender --background kit.blend --python bake_ao.py -- --kits kits.json

No GPU is required: Cycles runs on the CPU here. The bake is what lets a matte form read as carved
under one dawn key without adding a light, and it costs nothing at runtime — the engine multiplies
it into the part colour it already bakes.
"""
import os
import sys

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.append(HERE)
import lib  # noqa: E402

SAMPLES = 112
DISTANCE = 0.20   # metres: a girth or a jaw reads as a crease, a barrel does not
STRENGTH = 0.64   # how far a crease may darken the part colour at most — a bake
                  # that must survive maquette distance, not a thumbnail zoom


def ensure_ao_layer(me):
    attr = me.color_attributes.get("AO")
    if attr is None:
        attr = me.color_attributes.new(name="AO", type="FLOAT_COLOR", domain="POINT")
    elif attr.domain != "POINT":
        me.color_attributes.remove(attr)
        attr = me.color_attributes.new(name="AO", type="FLOAT_COLOR", domain="POINT")
    me.color_attributes.active_color = attr
    return attr


def clamp_ao(me):
    """Fold the bake into the range the engine multiplies by: 1.0 is unoccluded."""
    attr = me.color_attributes.get("AO")
    if attr is None or attr.domain != "POINT":
        return
    for d in attr.data:
        v = 1.0 - (1.0 - min(1.0, max(0.0, d.color[0]))) * STRENGTH
        d.color = (v, v, v, 1.0)


def setup(scene):
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = SAMPLES
    scene.cycles.use_denoising = False
    scene.render.bake.target = "VERTEX_COLORS"
    if scene.world is None:
        scene.world = bpy.data.worlds.new("AO")
    scene.world.light_settings.distance = DISTANCE
    # the bake render still drives from a camera; a scene without one bakes nothing
    cam = scene.camera or bpy.data.objects.get("ao_bake_cam")
    if cam is None:
        cam_data = bpy.data.cameras.new("ao_bake_cam")
        cam = bpy.data.objects.new("ao_bake_cam", cam_data)
        scene.collection.objects.link(cam)
        cam.location = (3, -3, 3)
        cam.rotation_euler = (1.0472, 0.0, 0.7854)
    scene.camera = cam
    scene.render.resolution_x = 256
    scene.render.resolution_y = 256


def bake_objects(objs, save=True):
    """Bake AO for every object in the list, against the whole scene, then clamp."""
    setup(bpy.context.scene)
    baked = 0
    for obj in objs:
        ensure_ao_layer(obj.data)
        for o in bpy.context.selected_objects:
            o.select_set(False)
        obj.select_set(True)
        bpy.context.view_layer.objects.active = obj
        bpy.ops.object.bake(type="AO")
        clamp_ao(obj.data)
        baked += 1
    if save:
        bpy.ops.wm.save_mainfile()
    return baked


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    kits_path = os.path.join(HERE, "kits.json")
    for i, a in enumerate(argv):
        if a == "--kits" and i + 1 < len(argv):
            kits_path = argv[i + 1]
    manifest = lib.load_manifest(kits_path)

    objs = []
    for key, kit in manifest["kits"].items():
        coll = lib.find_collection(kit["collection"])
        if coll is None:
            continue
        for spec in kit["parts"]:
            obj = lib.find_object(coll, spec["object"])
            if obj is not None:
                objs.append(obj)

    n = bake_objects(objs)
    for obj in objs:
        print("baked %s" % obj.name)
    print("AO bake: %d part(s)" % n)


if __name__ == "__main__":
    main()