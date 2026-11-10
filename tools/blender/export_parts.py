"""Export every authored kit to build/<key>.json.

    ~/opt/blender/blender --background kit.blend --python export_parts.py -- \
        --kits kits.json --build build

Refuses to write when a part's origin disagrees with the manifest, when a handle is not applied,
when a kit exceeds its triangle cap, or when a head fails the no-face gate.
"""
import json
import os
import sys

import bpy

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.append(HERE)
import lib  # noqa: E402
import check_noface  # noqa: E402


def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    opts = {"kits": os.path.join(HERE, "kits.json"), "build": os.path.join(HERE, "build"),
            "only": None}
    i = 0
    while i < len(argv):
        a = argv[i]
        if a in ("--kits", "--build", "--only") and i + 1 < len(argv):
            opts[a[2:]] = argv[i + 1]
            i += 2
        else:
            i += 1

    manifest = lib.load_manifest(opts["kits"])
    os.makedirs(opts["build"], exist_ok=True)

    written, skipped, failures = [], [], []
    for key, kit in manifest["kits"].items():
        if opts["only"] and key != opts["only"]:
            continue
        coll = lib.find_collection(kit["collection"])
        if coll is None:
            skipped.append((key, "collection %r not in this file" % kit["collection"]))
            continue

        parts, total, problems = [], 0, []
        for spec in kit["parts"]:
            obj = lib.find_object(coll, spec["object"])
            if obj is None:
                problems.append("missing object %r" % spec["object"])
                continue

            # a face is a name before it is geometry, so every part is name-checked
            problems += ["%s: %s" % (obj.name, p) for p in check_noface._name_problems(obj)]
            if spec.get("head"):
                problems += ["%s: %s" % (obj.name, p) for p in check_noface.check_object(obj)]

            try:
                part = lib.collect_part(obj, spec["role"], spec["origin"], spec.get("head", False))
            except SystemExit as e:
                problems.append(str(e))
                continue
            total += part["triangles"]
            parts.append(part)

        if problems:
            failures.append((key, problems))
            continue
        if total > kit["cap"]:
            failures.append((key, ["%d triangles against a cap of %d" % (total, kit["cap"])]))
            continue

        record = {"key": key, "cap": kit["cap"], "triangles": total, "parts": parts}
        out = os.path.join(opts["build"], key.replace(".", "_") + ".json")
        with open(out, "w", encoding="utf-8") as fh:
            json.dump(record, fh)
        written.append((key, total, len(parts), out))

    for key, total, n, out in written:
        print("kit %-14s %5d tri  %d part(s)  -> %s" % (key, total, n, os.path.basename(out)))
    for key, why in skipped:
        print("skip %-13s %s" % (key, why))
    for key, problems in failures:
        print("FAIL %-13s" % key)
        for p in problems:
            print("     - %s" % p)

    if failures:
        raise SystemExit("%d kit(s) failed to export" % len(failures))
    print("export: %d kit(s) written, %d skipped" % (len(written), len(skipped)))


if __name__ == "__main__":
    main()