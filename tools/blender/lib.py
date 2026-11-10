"""Shared helpers for the foundry. Imported by the export, the bake and the face check.

Blender is Z-up; the engine is Y-up. Everything leaves this module in the engine's frame.
"""
import array
import base64
import json
import os
import sys

import bpy


# ---------------------------------------------------------------- frames

def to_engine(v):
    """Blender (x, y, z) metres -> engine (x, z, -y). Up becomes +y."""
    return (float(v[0]), float(v[2]), -float(v[1]))


def to_engine_dir(v):
    x, y, z = float(v[0]), float(v[1]), float(v[2])
    return (x, z, -y)


# ---------------------------------------------------------------- manifest

def load_manifest(path):
    with open(path, "r", encoding="utf-8") as fh:
        return json.load(fh)


# ---------------------------------------------------------------- scene access

def find_collection(name):
    for c in bpy.data.collections:
        if c.name == name:
            return c
    return None


def collection_objects(coll):
    return [o for o in coll.objects if o.type == "MESH"]


def find_object(coll, name):
    for o in coll.objects:
        if o.name == name and o.type == "MESH":
            return o
    return None


def is_pure_translation(obj, eps=1e-4):
    """The part must be authored with its pivot as its origin: no rotation, no scale."""
    m = obj.matrix_world
    ident = m.to_3x3()
    for r in range(3):
        for c in range(3):
            want = 1.0 if r == c else 0.0
            if abs(ident[r][c] - want) > eps:
                return False, "rotation or scale is not applied"
    return True, ""


def world_origin(obj):
    t = obj.matrix_world.translation
    return to_engine((t.x, t.y, t.z))


# ---------------------------------------------------------------- mesh reading

def triangles(me):
    me.calc_loop_triangles()
    return [tuple(t.vertices) for t in me.loop_triangles]


def vertex_normals(me):
    try:
        return [(n.vector.x, n.vector.y, n.vector.z) for n in me.vertex_normals]
    except Exception:
        return [(v.normal.x, v.normal.y, v.normal.z) for v in me.vertices]


def corner_normals(me):
    """Per-loop normals, so smooth and flat faces keep their authored edges."""
    try:
        return [(n.vector.x, n.vector.y, n.vector.z) for n in me.corner_normals]
    except Exception:
        try:
            me.calc_normals_split()
        except Exception:
            pass
        return [(l.normal.x, l.normal.y, l.normal.z) for l in me.loops]


def ao_values(me):
    """The AO colour attribute, per vertex, in [0, 1]. Missing means no occlusion."""
    attr = me.color_attributes.get("AO") if hasattr(me, "color_attributes") else None
    if attr is None:
        return [1.0] * len(me.vertices)
    if attr.domain == "POINT":
        return [float(d.color[0]) for d in attr.data]
    # corner domain: average the loops that touch each vertex
    acc = [0.0] * len(me.vertices)
    cnt = [0] * len(me.vertices)
    for poly in me.polygons:
        for li in poly.loop_indices:
            vi = me.loops[li].vertex_index
            acc[vi] += float(attr.data[li].color[0])
            cnt[vi] += 1
    return [(acc[i] / cnt[i]) if cnt[i] else 1.0 for i in range(len(me.vertices))]


# ---------------------------------------------------------------- encoding

def b64_f32(values):
    a = array.array("f", values)
    return base64.b64encode(a.tobytes()).decode("ascii")


def b64_u16(values):
    a = array.array("H", values)
    return base64.b64encode(a.tobytes()).decode("ascii")


def b64_u32(values):
    a = array.array("I", values)
    return base64.b64encode(a.tobytes()).decode("ascii")


# ---------------------------------------------------------------- the part record

def collect_part(obj, role, pivot, head=False):
    """One part record: local geometry, engine frame, with its pivot and its AO.

    `pivot` is given in the Blender frame, as an author sees it in the file; the record stores it in
    the engine frame, where the builder will place the part.
    """
    pure, why = is_pure_translation(obj)
    if not pure:
        raise SystemExit("part %s: %s — apply rotation and scale" % (obj.name, why))
    want = to_engine(pivot)
    got = world_origin(obj)
    if max(abs(got[i] - want[i]) for i in range(3)) > 1e-3:
        raise SystemExit("part %s: origin is %s but the manifest says %s (Blender frame %s)"
                         % (obj.name, tuple(round(v, 3) for v in got),
                            tuple(round(v, 3) for v in want),
                            tuple(round(float(v), 3) for v in pivot)))

    me = obj.data
    tris = triangles(me)
    if not tris:
        raise SystemExit("part %s has no faces" % obj.name)

    # Split by corner normal: a smooth robe keeps one vertex per point, while a
    # flat box gets its face normals and a hard edge. Triangle count is
    # unchanged; only the vertex count reflects the authored shading.
    cns = corner_normals(me)
    ao = ao_values(me)
    base = [to_engine((v.co.x, v.co.y, v.co.z)) for v in me.vertices]
    pos, nrm, idx = [], [], []
    seen = {}
    for t in me.loop_triangles:
        for li in t.loops:
            vi = me.loops[li].vertex_index
            n = cns[li]
            key = (vi, round(n[0], 4), round(n[1], 4), round(n[2], 4))
            cur = seen.get(key)
            if cur is None:
                cur = len(pos) // 3
                seen[key] = cur
                pos.extend(base[vi])
                nrm.extend(to_engine_dir(n))
            idx.append(cur)
    ao_out = []
    for key, cur in sorted(seen.items(), key=lambda kv: kv[1]):
        ao_out.append(ao[key[0]])
    big = len(pos) // 3 > 65535

    return {
        "role": role,
        "head": bool(head),
        "origin": [round(want[0], 5), round(want[1], 5), round(want[2], 5)],
        "position": b64_f32(pos),
        "normal": b64_f32(nrm),
        "index": b64_u32(idx) if big else b64_u16(idx),
        "indexType": "u32" if big else "u16",
        "ao": b64_f32(ao_out),
        "vertices": len(pos) // 3,
        "triangles": len(tris),
    }