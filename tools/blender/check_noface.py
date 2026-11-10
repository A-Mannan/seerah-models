"""The no-face gate. A head that can present a face must not export.

Run standalone:
    ~/opt/blender/blender --background kit.blend --python check_noface.py -- --kits kits.json

Or imported by export_parts.py, which calls check_object() on every part flagged `head` and also
checks every part's names, because a face is not only geometry.
"""
import os
import re
import sys

import bpy

sys.path.append(os.path.dirname(os.path.abspath(__file__)))
import lib  # noqa: E402

# A head may be cloth, a helm, a veil. It may not be a face.
FORBIDDEN_WORDS = (
    "eye", "eyes", "eyelid", "eyebrow", "brow", "iris", "pupil",
    "nose", "nostril", "mouth", "lip", "lips", "tooth", "teeth", "tongue",
    "face", "facial", "cheek", "jaw", "chin",
)
FORBIDDEN_MATERIALS = ("skin", "face", "eye", "mouth", "nose", "flesh")
MIN_FEATURE_EDGE = 0.005  # metres: anything smaller on a head can read as a feature


def _bad_name(name):
    low = name.lower()
    for w in FORBIDDEN_WORDS:
        if re.search(r"(^|[_\-. ])%s($|[_\-. ])" % w, low):
            return w
    return None


def _name_problems(obj):
    problems = []
    w = _bad_name(obj.name)
    if w:
        problems.append("object name %r contains %r" % (obj.name, w))
    for vg in obj.vertex_groups:
        w = _bad_name(vg.name)
        if w:
            problems.append("vertex group %r contains %r" % (vg.name, w))
    for slot in obj.material_slots:
        if not slot.material:
            continue
        low = slot.material.name.lower()
        for bad in FORBIDDEN_MATERIALS:
            if bad in low:
                problems.append("material %r is named for a face or skin" % slot.material.name)
    return problems


def _watertight(me, tris):
    edges = {}
    for a, b, c in tris:
        for e in ((a, b), (b, c), (c, a)):
            k = (min(e), max(e))
            edges[k] = edges.get(k, 0) + 1
    open_edges = [k for k, n in edges.items() if n != 2]
    if open_edges:
        return ["head is not a closed volume: %d edge(s) not shared by exactly two faces"
                % len(open_edges)]
    return []


def _too_fine(me, tris):
    """Any edge below the feature threshold can read as a modelled feature."""
    small = 0
    for a, b, c in tris:
        for e in ((a, b), (b, c), (c, a)):
            d = (me.vertices[e[0]].co - me.vertices[e[1]].co).length
            if d < MIN_FEATURE_EDGE:
                small += 1
    if small:
        return ["head carries %d edge(s) below %.1f mm — too fine for a featureless volume"
                % (small, MIN_FEATURE_EDGE * 1000)]
    return []


def check_object(obj):
    problems = _name_problems(obj)
    me = obj.data
    tris = lib.triangles(me)
    if not tris:
        return problems + ["head part has no faces"]
    problems += _watertight(me, tris)
    problems += _too_fine(me, tris)
    return problems


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    kits_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), "kits.json")
    for i, a in enumerate(argv):
        if a == "--kits" and i + 1 < len(argv):
            kits_path = argv[i + 1]
    manifest = lib.load_manifest(kits_path)

    failures = 0
    for key, kit in manifest["kits"].items():
        coll = lib.find_collection(kit["collection"])
        if coll is None:
            continue
        for part in kit["parts"]:
            obj = lib.find_object(coll, part["object"])
            if obj is None:
                continue
            problems = _name_problems(obj)
            if part.get("head"):
                problems += check_object(obj)
            if problems:
                failures += 1
                print("FAIL %s / %s" % (key, part["object"]))
                for p in problems:
                    print("     - %s" % p)
    if failures:
        raise SystemExit("%d part(s) failed the no-face gate" % failures)
    print("no-face gate: pass")


if __name__ == "__main__":
    main()