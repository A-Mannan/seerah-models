#!/usr/bin/env python3
"""Offline structural validator for the selected mount/vegetation/livestock assets.

Custom, stdlib-only validator written for believable-mounts task 1.4 /
scene-craft task 7.1 evidence. It is NOT the Khronos glTF Validator:
no Khronos binary/package was found locally and nothing was downloaded.
This script therefore never sets khronosValidatorRun / gateSatisfied.

Coverage (glTF essentials, not the full official JSON schema):
  GLB container (magic/version/length/chunks), asset.version, extension
  required/used subset rules, index-range references, buffer/bufferView/
  accessor bounds (incl. stride and sparse), accessor component/type
  enums, POSITION min/max vs computed, non-finite float data, primitive
  modes, index-vs-vertex integrity, degenerate triangles, NORMAL/
  TANGENT lengths, WEIGHTS sums, JOINTS vs skin size, skin inverseBind-
  matrices count, animation sampler/input/output counts and time
  monotonicity, node cycles and matrix+TRS exclusion, material factor
  ranges, texture/sampler/image references, embedded-image magic bytes
  vs mimeType and parsed dimensions (PNG/JPEG/WebP), EXT_texture_webp
  source resolution, triangle/vertex counts, manifest SHA-256/byte
  cross-checks.
Coverage (binary/ascii STL; Khronos glTF Validator does not apply):
  header/count vs file size, finite coordinates/normals, stored-normal
  agreement, exact degenerate triangles, welded vertices, boundary /
  non-manifold / directed-inconsistent edges, connected components,
  bounds and signed volume.
"""
import base64
import hashlib
import json
import math
import os
import shutil
import struct
import sys
from datetime import datetime, timezone
from pathlib import Path
from urllib.parse import unquote, urlparse

ROOT = Path(__file__).resolve().parent
VALIDATOR_VERSION = "1.0.0"

COMP = {5120: ("b", 1), 5121: ("B", 1), 5122: ("h", 2),
        5123: ("H", 2), 5125: ("I", 4), 5126: ("f", 4)}
TYPE_COUNT = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4,
              "MAT2": 4, "MAT3": 9, "MAT4": 16}
FLOAT_MINMAX_TOL = lambda a, b: abs(a - b) <= 1e-5 + 1e-5 * max(1.0, abs(a), abs(b))  # noqa: E731


def sha256_bytes(data):
    return hashlib.sha256(data).hexdigest()


def is_int(v):
    return isinstance(v, int) and not isinstance(v, bool)


def is_num(v):
    return (isinstance(v, (int, float)) and not isinstance(v, bool))


class Collector:
    def __init__(self):
        self.issues = []
        self._agg = {}

    def add(self, severity, code, path, message, count=None, examples=None):
        issue = {"severity": severity, "code": code, "path": path, "message": message}
        if count is not None:
            issue["count"] = count
        if examples:
            issue["examples"] = examples[:8]
        self.issues.append(issue)

    def agg(self, severity, code, path, message, example=None):
        key = (severity, code, path, message)
        cur = self._agg.setdefault(key, {"severity": severity, "code": code,
                                         "path": path, "message": message,
                                         "count": 0, "examples": []})
        cur["count"] += 1
        if example is not None and len(cur["examples"]) < 8 and example not in cur["examples"]:
            cur["examples"].append(example)

    def flush_agg(self):
        for cur in self._agg.values():
            self.issues.append(cur)
        self._agg = {}

    def view(self, severity):
        order = {"error": 0, "warning": 1, "info": 2}
        out = [i for i in self.issues if i["severity"] == severity]
        return sorted(out, key=lambda i: (i["code"], i["path"], i["message"]))


# ---------------------------------------------------------------- targets
# Expected hashes/bytes/rights copied from the two manifests named per unit.
TARGETS = [
    {
        "id": "horse-runtime-glb", "family": "horse", "kind": "GLB",
        "path": ".taste-skill/assets/runtime/horse.glb",
        "manifestSource": "openspec/changes/believable-mounts/asset-manifest.md "
                          "'Selected delivery and private runtime derivatives' + "
                          "evidence/assets/asset-inventory.json (derivative)",
        "expectedBytes": 884424,
        "expectedSha256": "bb335c5e0a0c56808fd56934c3e73e71414bfda2d48dc29cff1a9182e0db2473",
        "rights": "CC BY 4.0 (publisher/supplied notice), antemeossa, Sketchfab "
                  "Low-Poly Horse d1ca14c1befe47c8a4686d2f64c82f45. Upstream "
                  "authorship beyond supplied notice not independently reconstructed.",
    },
    {
        "id": "camel-runtime-glb", "family": "camel (dromedary)", "kind": "GLB",
        "path": ".taste-skill/assets/runtime/camel.glb",
        "manifestSource": "believable-mounts asset-manifest.md selected delivery + "
                          "asset-inventory.json (derivative)",
        "expectedBytes": 720956,
        "expectedSha256": "3aab2b44c86a228b2d8ad7fe75170735e133fd828cb3e6615b2e0a9949d4282b",
        "rights": "CC BY 4.0 (publisher/supplied notice), planeta-elefante, Sketchfab "
                  "Dromedary 3e1ddd35d0f045ab84177f6f68678ef3. Upstream authorship "
                  "beyond supplied notice not independently reconstructed.",
    },
    {
        "id": "horse-source-gltf", "family": "horse", "kind": "glTF source set (scene.gltf + external buffer)",
        "path": ".taste-skill/assets/animated-horse/scene.gltf",
        "manifestSource": "believable-mounts asset-manifest.md selected delivery + asset-inventory.json (source)",
        "expectedBytes": 367740,
        "expectedSha256": "5be2338f89bac0fc29a3c234868a1165105274637cc40ac7830aaaaabc59d9c2",
        "companionFiles": [
            {"path": ".taste-skill/assets/animated-horse/ltf.bin", "expectedBytes": 680180,
             "expectedSha256": "fb386f7e7a643efd504e3716168693c91eae0717d085efb3d46f73a9b6fb1910"},
        ],
        "rights": "CC BY 4.0 (publisher/supplied notice), antemeossa, Sketchfab "
                  "Low-Poly Horse d1ca14c1befe47c8a4686d2f64c82f45.",
    },
    {
        "id": "camel-source-gltf", "family": "camel (dromedary)", "kind": "glTF source set (scene.gltf + buffer + image)",
        "path": ".taste-skill/assets/dromedary/scene.gltf",
        "manifestSource": "believable-mounts asset-manifest.md selected delivery + asset-inventory.json (source)",
        "expectedBytes": 310154,
        "expectedSha256": "35ee71f0448d845e21ea714218480aeba1cfd42d17c566aa780b5b94e8d39b0e",
        "companionFiles": [
            {"path": ".taste-skill/assets/dromedary/scene.bin", "expectedBytes": 428652,
             "expectedSha256": "9346b4bbd53b39853db164c24e9f4bcd266e3989ac5749b4d4b48ca5ac12ab33"},
            {"path": ".taste-skill/assets/dromedary/textures/camel1_baseColor.png", "expectedBytes": 121461,
             "expectedSha256": "1f3f99f514fe83bd27058cb77acb28c7b2738bfea7fd76d6630c615d6bb2ec55"},
        ],
        "rights": "CC BY 4.0 (publisher/supplied notice), planeta-elefante, Sketchfab "
                  "Dromedary 3e1ddd35d0f045ab84177f6f68678ef3.",
    },
    {
        "id": "date-palm-2049-glb", "family": "date palm", "kind": "GLB",
        "path": "openspec/changes/scene-craft/evidence/models/date-palm-2049.glb",
        "manifestSource": "openspec/changes/scene-craft/evidence/model-manifest.json id=date-palm-2049 (final)",
        "expectedBytes": 665832,
        "expectedSha256": "2a3c8590dde1a17c55ab578e17fbffc62cc3935413bc1f830af35a934a70c158",
        "expectedTriangles": 2049,
        "rights": "Creative Commons Attribution 4.0 per manifest; credit evolveduk "
                  "(Sketchfab Date Palm 11acf710e6c149daa8d6fb8cdc5d087f).",
    },
    {
        "id": "acacia-optimized-glb", "family": "acacia", "kind": "GLB",
        "path": "openspec/changes/scene-craft/evidence/models/acacia-optimized.glb",
        "manifestSource": "openspec/changes/scene-craft/evidence/model-manifest.json id=acacia-optimized (final)",
        "expectedBytes": 199448,
        "expectedSha256": "38d3610deeb14c4a1e2652b55150d833e9b8cde8efd1ba9c67e66cc0cf8eb3ef",
        "expectedTriangles": 1644,
        "rights": "Creative Commons Attribution per manifest (version not stated there); "
                  "credit Poly by Google (poly.pizza/m/0j86RMO4kQC).",
    },
    {
        "id": "goat-1804830-2000-stl", "family": "goat", "kind": "STL (binary)",
        "path": "openspec/changes/scene-craft/evidence/models/goat-1804830-2000.stl",
        "manifestSource": "scene-craft evidence/model-manifest.json id=goat-1804830-2000 (final)",
        "expectedBytes": 100084,
        "expectedSha256": "c7cdce9a8ef39167bf64548a84c2cb39de028833731bf283540fa555d782b457",
        "expectedTriangles": 2000,
        "rights": "Owner approved personal/non-commercial project use per manifest. "
                  "Listing https://www.printables.com/model/1804830-low-poly-goat could "
                  "not be re-fetched in that pass (HTTP 403); re-check licence before "
                  "any public distribution. NOT cleared by this validator.",
    },
    {
        "id": "sheep-1804831-2000-stl", "family": "sheep", "kind": "STL (binary)",
        "path": "openspec/changes/scene-craft/evidence/models/sheep-1804831-2000.stl",
        "manifestSource": "scene-craft evidence/model-manifest.json id=sheep-1804831-2000 (final)",
        "expectedBytes": 100084,
        "expectedSha256": "ed8ecb2d84f733c77cf2b52098dd01041cf42f61c1e79c770a3bfd3ea6fc77e9",
        "expectedTriangles": 2000,
        "rights": "Owner approved personal/non-commercial project use per manifest. "
                  "Listing https://www.printables.com/model/1804831-low-poly-sheep could "
                  "not be re-fetched in that pass (HTTP 403); re-check licence before "
                  "any public distribution. NOT cleared by this validator.",
    },
]

# Manifest-listed source originals that are NOT in this tree (find-verified).
MISSING_SOURCES = [
    {"family": "date palm", "manifestLocalFile": "date_palm.glb",
     "manifestBytes": 7300460,
     "manifestSha256": "0e7b711aa530489a3ae580f2bcd43843ca95abf11668041874708a6dedc9b8d6",
     "manifestSource": "scene-craft model-manifest.json date-palm-2049.source",
     "status": "NOT_FOUND_IN_TREE", "validatorVerdict": "NOT VALIDATED (file absent; no download performed)"},
    {"family": "acacia", "manifestLocalFile": "Acacia by Poly by Google - 0j86RMO4kQC.glb",
     "manifestBytes": 3726676,
     "manifestSha256": "735aa1b5cd9911359f4f85241c80d99134bed72d4f66603afe737526f2084b83",
     "manifestSource": "scene-craft model-manifest.json acacia-optimized.source",
     "status": "NOT_FOUND_IN_TREE", "validatorVerdict": "NOT VALIDATED (file absent; no download performed)"},
    {"family": "goat", "manifestLocalFile": "1e5ffcc5b6e5e17347422bd35bdcf5d3.stl",
     "manifestBytes": 2500084,
     "manifestSha256": "0c19fd2b99da60c1f277634b2a42cefeaf953c543337362b94658a0a8912cd48",
     "manifestSource": "scene-craft model-manifest.json goat-1804830-2000.source",
     "status": "NOT_FOUND_IN_TREE", "validatorVerdict": "NOT VALIDATED (file absent; no download performed)"},
    {"family": "sheep", "manifestLocalFile": "6d7133879670a742214360d3048d74b8.stl",
     "manifestBytes": 2500084,
     "manifestSha256": "4912a4831e62d7d0e23a69336ad901a9a24425f17efc85ec40a88a09b1da9934",
     "manifestSource": "scene-craft model-manifest.json sheep-1804831-2000.source",
     "status": "NOT_FOUND_IN_TREE", "validatorVerdict": "NOT VALIDATED (file absent; no download performed)"},
]


def khronos_search():
    found = []
    for name in ("gltf_validator", "gltf-validator", "gltf_validator_bin"):
        p = shutil.which(name)
        if p:
            found.append(p)
    for d in ("/usr/local/bin", str(Path.home() / ".local" / "bin")):
        try:
            for e in os.listdir(d):
                if "gltf" in e.lower() and "valid" in e.lower():
                    found.append(os.path.join(d, e))
        except OSError:
            pass
    return sorted(set(found))


# ---------------------------------------------------------------- images
def image_dimensions(data, mime):
    """Best-effort dimension parse; returns (w,h) or None. Magic checked by caller."""
    try:
        if mime == "image/png" and data[:8] == b"\x89PNG\r\n\x1a\n" and len(data) >= 24:
            return (struct.unpack_from(">I", data, 16)[0], struct.unpack_from(">I", data, 20)[0])
        if mime == "image/jpeg" and data[:2] == b"\xff\xd8":
            i = 2
            sof = {0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF}
            while i + 4 <= len(data):
                if data[i] != 0xFF:
                    i += 1
                    continue
                marker = data[i + 1]
                if marker in (0xD8, 0x01) or 0xD0 <= marker <= 0xD7:
                    i += 2
                    continue
                seglen = struct.unpack_from(">H", data, i + 2)[0]
                if marker in sof and seglen >= 7:
                    h, w = struct.unpack_from(">HH", data, i + 5)
                    return (w, h)
                i += 2 + seglen
            return None
        if mime == "image/webp" and data[:4] == b"RIFF" and data[8:12] == b"WEBP" and len(data) >= 20:
            fourcc = data[12:16]
            if fourcc == b"VP8X" and len(data) >= 30:
                w = int.from_bytes(data[24:27], "little") + 1
                h = int.from_bytes(data[27:30], "little") + 1
                return (w, h)
            if fourcc == b"VP8 " and len(data) >= 30 and data[23:26] == b"\x9d\x01\x2a":
                w = struct.unpack_from("<H", data, 26)[0] & 0x3FFF
                h = struct.unpack_from("<H", data, 28)[0] & 0x3FFF
                return (w, h)
            if fourcc == b"VP8L" and len(data) >= 25 and data[20] == 0x2F:
                bits = int.from_bytes(data[21:25], "little")
                return ((bits & 0x3FFF) + 1, ((bits >> 14) & 0x3FFF) + 1)
            return None
    except Exception:
        return None
    return None


def image_magic_ok(data, mime):
    if mime == "image/png":
        return data[:8] == b"\x89PNG\r\n\x1a\n"
    if mime == "image/jpeg":
        return data[:2] == b"\xff\xd8"
    if mime == "image/webp":
        return data[:4] == b"RIFF" and data[8:12] == b"WEBP"
    if mime == "image/gif":
        return data[:6] in (b"GIF87a", b"GIF89a")
    if mime == "image/bmp":
        return data[:2] == b"BM"
    return None  # unknown mime: caller warns


# ---------------------------------------------------------------- glTF core
class GltfValidator:
    def __init__(self, doc, buffers_data, buffers_actual, container_kind, base_dir):
        self.doc = doc
        self.buffers_data = buffers_data        # declared-length slices per buffer (or None)
        self.buffers_actual = buffers_actual    # backing lengths
        self.container_kind = container_kind    # GLB | glTF
        self.base_dir = base_dir
        self.c = Collector()
        self.stats = {}

    # ---- accessor decoding helpers
    def _slice(self, buffer_idx, offset, length):
        data = self.buffers_data[buffer_idx]
        if data is None:
            return None
        return data[offset:offset + length]

    def accessor_values(self, idx):
        """Return flat list of numbers for accessor idx, or None if undecodable."""
        accs = self.doc.get("accessors") or []
        bvs = self.doc.get("bufferViews") or []
        if not is_int(idx) or not (0 <= idx < len(accs)):
            return None
        acc = accs[idx]
        ct, typ, count = acc.get("componentType"), acc.get("type"), acc.get("count")
        if ct not in COMP or typ not in TYPE_COUNT or not is_int(count) or count < 0:
            return None
        fmt, csize = COMP[ct]
        ncomp = TYPE_COUNT[typ]
        elem = csize * ncomp
        values = [0] * (count * ncomp) if ct != 5126 else [0.0] * (count * ncomp)
        bv_idx = acc.get("bufferView")
        if bv_idx is not None:
            if not is_int(bv_idx) or not (0 <= bv_idx < len(bvs)):
                return None
            bv = bvs[bv_idx]
            buf_idx = bv.get("buffer")
            if not is_int(buf_idx) or not (0 <= buf_idx < len(self.buffers_data)):
                return None
            data = self.buffers_data[buf_idx]
            if data is None:
                return None
            start = (bv.get("byteOffset", 0) if is_int(bv.get("byteOffset", 0)) else 0) + \
                    (acc.get("byteOffset", 0) if is_int(acc.get("byteOffset", 0)) else 0)
            stride = bv.get("byteStride")
            if stride is None or stride == elem:
                need = start + elem * count
                if need > len(data):
                    return None
                chunk = data[start:start + elem * count]
                flat = list(struct.unpack("<" + fmt * (count * ncomp), chunk)) if count else []
                values = flat
            else:
                if not is_int(stride) or stride <= 0:
                    return None
                out = []
                unpacker = struct.Struct("<" + fmt * ncomp)
                for i in range(count):
                    off = start + i * stride
                    if off + elem > len(data):
                        return None
                    out.extend(unpacker.unpack_from(data, off))
                values = out
        sparse = acc.get("sparse")
        if sparse:
            scount = sparse.get("count", 0)
            sidx = sparse.get("indices") or {}
            sval = sparse.get("values") or {}
            ibv = sidx.get("bufferView")
            vbv = sval.get("bufferView")
            if is_int(scount) and ibv is not None and vbv is not None:
                if 0 <= ibv < len(bvs) and 0 <= vbv < len(bvs):
                    iflag = COMP.get(sidx.get("componentType"))
                    if iflag:
                        ioff = (bvs[ibv].get("byteOffset", 0) or 0) + (sidx.get("byteOffset", 0) or 0)
                        voff = (bvs[vbv].get("byteOffset", 0) or 0) + (sval.get("byteOffset", 0) or 0)
                        idata = self.buffers_data[bvs[ibv].get("buffer")]
                        vdata = self.buffers_data[bvs[vbv].get("buffer")]
                        if idata is not None and vdata is not None:
                            try:
                                idxs = struct.unpack_from("<" + iflag[0] * scount, idata, ioff)
                                vflat = struct.unpack_from("<" + fmt * (scount * ncomp), vdata, voff)
                                for k, vi in enumerate(idxs):
                                    if 0 <= vi < count:
                                        values[vi * ncomp:(vi + 1) * ncomp] = vflat[k * ncomp:(k + 1) * ncomp]
                            except Exception:
                                pass
        if acc.get("normalized"):
            bits = {5120: 8, 5121: 8, 5122: 16, 5123: 16}.get(ct)
            if bits:
                conv = []
                for v in values:
                    if ct in (5120, 5122):
                        conv.append(max(v / (2 ** (bits - 1) - 1), -1.0))
                    else:
                        conv.append(v / (2 ** bits - 1))
                values = conv
            elif ct == 5126:
                pass
        return values

    def run(self):
        doc, c = self.doc, self.c
        stats = self.stats

        # JSON-level non-finite numbers (e.g. 1e999 decoded to inf)
        def walk_json(o, path):
            if isinstance(o, float) and not math.isfinite(o):
                c.agg("error", "JSON_NON_FINITE_NUMBER", path,
                      "JSON number is not finite", example=path)
            elif isinstance(o, dict):
                for k, v in o.items():
                    walk_json(v, f"{path}.{k}")
            elif isinstance(o, list):
                for i, v in enumerate(o):
                    walk_json(v, f"{path}[{i}]")
        walk_json(doc, "$")

        # schema essentials: asset
        asset = doc.get("asset")
        if not isinstance(asset, dict):
            c.add("error", "ASSET_MISSING", "$.asset", "asset object is required")
            asset = {}
        if asset.get("version") != "2.0":
            c.add("error", "ASSET_VERSION", "$.asset.version",
                  f"asset.version must be \"2.0\", got {asset.get('version')!r}")
        if "generator" not in asset:
            c.add("info", "ASSET_GENERATOR_MISSING", "$.asset", "asset.generator absent (informational)")

        ext_used = doc.get("extensionsUsed") or []
        ext_req = doc.get("extensionsRequired") or []
        if not isinstance(ext_used, list) or not isinstance(ext_req, list):
            c.add("error", "EXTENSIONS_NOT_ARRAY", "$", "extensionsUsed/extensionsRequired must be arrays")
            ext_used, ext_req = [], []
        for e in ext_req:
            if e not in ext_used:
                c.add("error", "EXTENSION_REQUIRED_NOT_USED", "$.extensionsRequired",
                      f"required extension {e!r} is not listed in extensionsUsed")
        if ext_req:
            c.agg("warning", "EXTENSION_REQUIRED_LOADER_SUPPORT", "$.extensionsRequired",
                  "extensionsRequired present: conforming loaders without support must reject; "
                  "project-loader support for required extensions was not proven by this "
                  "structural validator", example=", ".join(map(str, ext_req)))
        stats["extensionsUsed"] = ext_used
        stats["extensionsRequired"] = ext_req

        buffers = doc.get("buffers") or []
        bviews = doc.get("bufferViews") or []
        accessors = doc.get("accessors") or []
        meshes = doc.get("meshes") or []
        nodes = doc.get("nodes") or []
        skins = doc.get("skins") or []
        materials = doc.get("materials") or []
        textures = doc.get("textures") or []
        images = doc.get("images") or []
        samplers = doc.get("samplers") or []
        animations = doc.get("animations") or []
        scenes = doc.get("scenes") or []
        stats.update({
            "buffers": len(buffers), "bufferViews": len(bviews), "accessors": len(accessors),
            "meshes": len(meshes), "nodes": len(nodes), "skins": len(skins),
            "materials": [m.get("name") for m in materials if isinstance(m, dict)],
            "materialCount": len(materials), "textures": len(textures), "images": len(images),
            "animations": len(animations), "scenes": len(scenes),
            "jointsPerSkin": [len(s.get("joints") or []) for s in skins if isinstance(s, dict)],
        })

        # buffers vs backing
        for i, b in enumerate(buffers):
            if not isinstance(b, dict):
                c.add("error", "BUFFER_NOT_OBJECT", f"$.buffers[{i}]", "buffer must be an object")
                continue
            bl = b.get("byteLength")
            if not is_int(bl) or bl < 0:
                c.add("error", "BUFFER_BYTELENGTH", f"$.buffers[{i}].byteLength",
                      f"buffer byteLength must be a non-negative integer, got {bl!r}")
                continue
            if self.container_kind == "GLB" and i == 0:
                if "uri" in b:
                    c.add("error", "GLB_FIRST_BUFFER_URI", f"$.buffers[{i}]",
                          "first GLB buffer MUST NOT have a uri (binary chunk holds the data)")
                actual = self.buffers_actual[i] if i < len(self.buffers_actual) else None
                if actual is not None and actual < bl:
                    c.add("error", "GLB_BIN_SHORTER_THAN_BUFFER", f"$.buffers[{i}]",
                          f"BIN chunk backing {actual} B is shorter than declared buffer byteLength {bl}")
                elif actual is not None and actual - bl >= 4:
                    c.add("warning", "GLB_BIN_LONGER_THAN_BUFFER", f"$.buffers[{i}]",
                          f"BIN backing exceeds declared buffer byteLength by {actual-bl} B (padding is <4 B)")
            else:
                actual = self.buffers_actual[i] if i < len(self.buffers_actual) else None
                if actual is None:
                    c.add("error", "BUFFER_UNRESOLVED", f"$.buffers[{i}]",
                          "buffer data could not be resolved offline (missing/external/remote)")
                elif actual < bl:
                    c.add("error", "BUFFER_FILE_SHORTER_THAN_DECLARED", f"$.buffers[{i}]",
                          f"backing data {actual} B shorter than declared byteLength {bl}")
                elif actual != bl:
                    c.add("warning", "BUFFER_FILE_LENGTH_DIFFERS", f"$.buffers[{i}]",
                          f"backing data {actual} B differs from declared byteLength {bl}")

        # bufferViews
        for i, bv in enumerate(bviews):
            if not isinstance(bv, dict):
                c.add("error", "BUFFERVIEW_NOT_OBJECT", f"$.bufferViews[{i}]", "bufferView must be an object")
                continue
            bi = bv.get("buffer")
            if not is_int(bi) or not (0 <= bi < len(buffers)):
                c.add("error", "BUFFERVIEW_BUFFER_INDEX", f"$.bufferViews[{i}].buffer",
                      f"buffer index {bi!r} out of range [0,{len(buffers)})")
                continue
            boff = bv.get("byteOffset", 0)
            blen = bv.get("byteLength")
            if not is_int(boff) or boff < 0 or not is_int(blen) or blen < 0:
                c.add("error", "BUFFERVIEW_BOUNDS_FIELDS", f"$.bufferViews[{i}]",
                      "byteOffset/byteLength must be non-negative integers")
                continue
            declared = buffers[bi].get("byteLength") if isinstance(buffers[bi], dict) else None
            if is_int(declared) and boff + blen > declared:
                c.add("error", "BUFFERVIEW_EXCEEDS_BUFFER", f"$.bufferViews[{i}]",
                      f"byteOffset+byteLength={boff+blen} exceeds buffer[{bi}].byteLength={declared}",
                      examples=[f"bufferViews[{i}]"])
            stride = bv.get("byteStride")
            if stride is not None:
                if not is_int(stride) or stride % 4 != 0 or not (4 <= stride <= 252):
                    c.agg("error", "BUFFERVIEW_STRIDE", f"$.bufferViews[{i}]",
                          "byteStride must be a multiple of 4 in [4,252]", example=f"bufferViews[{i}]={stride!r}")
            tgt = bv.get("target")
            if tgt is not None and tgt not in (34962, 34963):
                c.agg("warning", "BUFFERVIEW_TARGET_ENUM", f"$.bufferViews[{i}]",
                      "bufferView.target should be 34962 (ARRAY_BUFFER) or 34963 (ELEMENT_ARRAY_BUFFER)",
                      example=f"bufferViews[{i}]={tgt!r}")

        # POSITION accessor set (for min/max expectations)
        position_accessors = set()
        for mi, me in enumerate(meshes):
            if not isinstance(me, dict):
                continue
            for p in me.get("primitives") or []:
                pa = (p.get("attributes") or {}).get("POSITION")
                if is_int(pa):
                    position_accessors.add(pa)
                for tg in p.get("targets") or []:
                    ta = tg.get("POSITION")
                    if is_int(ta):
                        position_accessors.add(ta)

        # accessors
        computed_minmax = {}
        float_nonfinite_total = 0
        for i, acc in enumerate(accessors):
            path = f"$.accessors[{i}]"
            if not isinstance(acc, dict):
                c.add("error", "ACCESSOR_NOT_OBJECT", path, "accessor must be an object")
                continue
            ct, typ, count = acc.get("componentType"), acc.get("type"), acc.get("count")
            if ct not in COMP:
                c.add("error", "ACCESSOR_COMPONENT_TYPE", f"{path}.componentType",
                      f"invalid componentType {ct!r}")
                continue
            if typ not in TYPE_COUNT:
                c.add("error", "ACCESSOR_TYPE", f"{path}.type", f"invalid type {typ!r}")
                continue
            if not is_int(count) or count < 0:
                c.add("error", "ACCESSOR_COUNT", f"{path}.count", f"invalid count {count!r}")
                continue
            if count == 0:
                c.agg("warning", "ACCESSOR_COUNT_ZERO", path, "accessor count is 0", example=path)
            fmt, csize = COMP[ct]
            ncomp = TYPE_COUNT[typ]
            elem = csize * ncomp
            norm = acc.get("normalized", False)
            if norm and ct not in (5120, 5121, 5122, 5123):
                c.agg("error", "ACCESSOR_NORMALIZED_TYPE", path,
                      "normalized=true is only valid for integer component types 5120/5121/5122/5123",
                      example=path)
            bv_idx = acc.get("bufferView")
            if bv_idx is not None:
                if not is_int(bv_idx) or not (0 <= bv_idx < len(bviews)):
                    c.add("error", "ACCESSOR_BUFFERVIEW_INDEX", f"{path}.bufferView",
                          f"bufferView index {bv_idx!r} out of range")
                    continue
                if not is_int(acc.get("byteOffset", 0)):
                    c.add("error", "ACCESSOR_BYTEOFFSET", f"{path}.byteOffset", "byteOffset must be an integer")
                    continue
                aoff = acc.get("byteOffset", 0)
                if aoff % csize != 0:
                    c.agg("warning", "ACCESSOR_ALIGNMENT", path,
                          "accessor byteOffset is not aligned to component size", example=path)
                bv = bviews[bv_idx] if isinstance(bviews[bv_idx], dict) else {}
                stride = bv.get("byteStride")
                if stride is not None and is_int(stride) and count > 0:
                    need = aoff + stride * (count - 1) + elem
                else:
                    need = aoff + elem * count
                blen = bv.get("byteLength")
                if is_int(blen) and need > blen:
                    c.add("error", "ACCESSOR_EXCEEDS_BUFFERVIEW", path,
                          f"accessor needs {need} B from bufferView[{bv_idx}] (byteLength {blen})")
            sparse = acc.get("sparse")
            if sparse is not None:
                if not isinstance(sparse, dict):
                    c.add("error", "ACCESSOR_SPARSE", f"{path}.sparse", "sparse must be an object")
                else:
                    sc = sparse.get("count", 0)
                    if not is_int(sc) or sc < 0 or (is_int(count) and sc > count):
                        c.add("error", "ACCESSOR_SPARSE_COUNT", f"{path}.sparse.count",
                              f"sparse count {sc!r} invalid vs accessor count {count!r}")
                    for part in ("indices", "values"):
                        sub = sparse.get(part) or {}
                        svi = sub.get("bufferView")
                        if not is_int(svi) or not (0 <= svi < len(bviews)):
                            c.add("error", "ACCESSOR_SPARSE_BUFFERVIEW", f"{path}.sparse.{part}.bufferView",
                                  f"sparse {part} bufferView index {svi!r} out of range")
            mn, mx = acc.get("min"), acc.get("max")
            declared_ok = mn is not None and mx is not None
            if (mn is None) != (mx is None):
                c.agg("warning", "ACCESSOR_MINMAX_PARTIAL", path,
                      "accessor min/max must be defined together", example=path)
                declared_ok = False
            if declared_ok:
                if not (isinstance(mn, list) and isinstance(mx, list)
                        and len(mn) == ncomp and len(mx) == ncomp):
                    c.add("error", "ACCESSOR_MINMAX_LENGTH", path,
                          f"min/max length must equal component count {ncomp}")
                    declared_ok = False
                else:
                    for k in range(ncomp):
                        if is_num(mn[k]) and is_num(mx[k]) and mn[k] > mx[k]:
                            c.agg("warning", "ACCESSOR_MINMAX_ORDER", path,
                                  "declared min greater than declared max", example=path)
                            break
            if i in position_accessors and not declared_ok:
                # Custom severity choice documented in report: Khronos may be
                # stricter for POSITION; downgraded to warning here.
                c.agg("warning", "ACCESSOR_POSITION_MINMAX_MISSING", path,
                      "POSITION accessor without min/max (custom validator: warning; "
                      "official Khronos severity may differ)", example=path)
            # decode + finite/minmax checks
            if bv_idx is not None or sparse:
                vals = self.accessor_values(i)
                if vals is None:
                    c.agg("error", "ACCESSOR_DATA_UNREADABLE", path,
                          "accessor data cannot be decoded within declared buffers", example=path)
                else:
                    if ct == 5126:
                        nf = sum(1 for v in vals if isinstance(v, float) and not math.isfinite(v))
                        if nf:
                            float_nonfinite_total += nf
                            c.agg("error", "ACCESSOR_NONFINITE_FLOAT", path,
                                  "float accessor contains NaN/Infinity values",
                                  example=f"{path} nonFinite={nf}")
                    if not norm and count > 0 and len(vals) == count * ncomp:
                        cmin = [min(vals[k::ncomp]) for k in range(ncomp)]
                        cmax = [max(vals[k::ncomp]) for k in range(ncomp)]
                        computed_minmax[i] = (cmin, cmax)
                        if declared_ok:
                            bad = False
                            for k in range(ncomp):
                                if ct == 5126:
                                    if not (FLOAT_MINMAX_TOL(float(mn[k]), cmin[k])
                                            and FLOAT_MINMAX_TOL(float(mx[k]), cmax[k])):
                                        bad = True
                                else:
                                    if mn[k] != cmin[k] or mx[k] != cmax[k]:
                                        bad = True
                            if bad:
                                c.agg("error", "ACCESSOR_MINMAX_MISMATCH", path,
                                      "declared min/max do not match computed accessor data",
                                      example=f"{path} declaredMin={mn} computedMin={cmin} "
                                              f"declaredMax={mx} computedMax={cmax}")
        if float_nonfinite_total:
            c.add("error", "NONFINITE_FLOAT_TOTAL", "$.accessors",
                  f"{float_nonfinite_total} non-finite float values across all float accessors",
                  count=float_nonfinite_total)

        # ---- meshes / primitives
        total_vertices = 0
        total_triangles = 0
        prim_counts = {"points": 0, "lines": 0, "triangles": 0}
        mesh_skins = {}
        for ni, nd in enumerate(nodes):
            if isinstance(nd, dict) and is_int(nd.get("mesh")) and is_int(nd.get("skin")):
                mesh_skins.setdefault(nd["mesh"], set()).add(nd["skin"])
        degenerate_total = 0
        for mi, me in enumerate(meshes):
            if not isinstance(me, dict):
                c.add("error", "MESH_NOT_OBJECT", f"$.meshes[{mi}]", "mesh must be an object")
                continue
            for pi, p in enumerate(me.get("primitives") or []):
                pp = f"$.meshes[{mi}].primitives[{pi}]"
                if not isinstance(p, dict):
                    c.add("error", "PRIMITIVE_NOT_OBJECT", pp, "primitive must be an object")
                    continue
                mode = p.get("mode", 4)
                if mode not in range(0, 7):
                    c.add("error", "PRIMITIVE_MODE", f"{pp}.mode", f"invalid primitive mode {mode!r}")
                    mode = 4
                attrs = p.get("attributes") or {}
                if "POSITION" not in attrs:
                    c.add("error", "PRIMITIVE_WITHOUT_POSITION", pp, "primitive has no POSITION attribute")
                    continue
                pos_idx = attrs["POSITION"]
                if not is_int(pos_idx) or not (0 <= pos_idx < len(accessors)):
                    c.add("error", "PRIMITIVE_POSITION_INDEX", f"{pp}.attributes.POSITION",
                          f"POSITION accessor index {pos_idx!r} out of range")
                    continue
                pos_count = accessors[pos_idx].get("count") if isinstance(accessors[pos_idx], dict) else None
                if not is_int(pos_count):
                    continue
                total_vertices += pos_count
                for aname, aidx in attrs.items():
                    if not is_int(aidx) or not (0 <= aidx < len(accessors)):
                        c.add("error", "PRIMITIVE_ATTRIBUTE_INDEX", f"{pp}.attributes.{aname}",
                              f"accessor index {aidx!r} out of range")
                    elif isinstance(accessors[aidx], dict) and accessors[aidx].get("count") != pos_count:
                        c.agg("error", "PRIMITIVE_ATTRIBUTE_COUNT_MISMATCH", pp,
                              "attribute accessor count differs from POSITION count",
                              example=f"{pp}.{aname} count={accessors[aidx].get('count')} POSITION={pos_count}")
                idx_idx = p.get("indices")
                idx_count = None
                idx_vals = None
                if idx_idx is not None:
                    if not is_int(idx_idx) or not (0 <= idx_idx < len(accessors)):
                        c.add("error", "PRIMITIVE_INDICES_INDEX", f"{pp}.indices",
                              f"indices accessor index {idx_idx!r} out of range")
                    else:
                        iacc = accessors[idx_idx] if isinstance(accessors[idx_idx], dict) else {}
                        idx_count = iacc.get("count")
                        if iacc.get("type") != "SCALAR" or iacc.get("componentType") not in (5121, 5123, 5125):
                            c.add("error", "PRIMITIVE_INDICES_TYPE", f"{pp}.indices",
                                  "index accessor must be SCALAR with componentType 5121/5123/5125")
                        idx_vals = self.accessor_values(idx_idx)
                        if idx_count is not None and mode == 4 and idx_count % 3 != 0:
                            c.agg("warning", "PRIMITIVE_INDEX_COUNT_MOD3", pp,
                                  "TRIANGLES index count is not a multiple of 3",
                                  example=f"{pp} indices={idx_count}")
                        if idx_vals:
                            mx = max(idx_vals)
                            if mx >= pos_count:
                                c.add("error", "PRIMITIVE_INDEX_OUT_OF_RANGE", f"{pp}.indices",
                                      f"maximum index {mx} >= POSITION count {pos_count}",
                                      examples=[pp])
                vert_elems = idx_count if idx_count is not None else pos_count
                if mode == 4:
                    tris = vert_elems // 3 if is_int(vert_elems) else 0
                    total_triangles += tris
                    prim_counts["triangles"] += tris
                elif mode in (5, 6):
                    tris = max(vert_elems - 2, 0) if is_int(vert_elems) else 0
                    total_triangles += tris
                    prim_counts["triangles"] += tris
                elif mode in (2, 3):
                    prim_counts["lines"] += vert_elems // 2 if is_int(vert_elems) else 0
                elif mode in (0, 1):
                    prim_counts["points"] += vert_elems if is_int(vert_elems) else 0
                # degenerate triangles (indexed TRIANGLES only; needs positions)
                if mode == 4 and idx_vals and len(idx_vals) >= 3:
                    pos_vals = self.accessor_values(pos_idx)
                    if pos_vals and len(pos_vals) == pos_count * 3:
                        degen = 0
                        for t in range(0, len(idx_vals) - 2, 3):
                            a, b, cc = idx_vals[t], idx_vals[t + 1], idx_vals[t + 2]
                            if a == b or b == cc or a == cc:
                                degen += 1
                                continue
                            if not (0 <= a < pos_count and 0 <= b < pos_count and 0 <= cc < pos_count):
                                continue
                            ax, ay, az = pos_vals[a * 3:a * 3 + 3]
                            bx, by, bz = pos_vals[b * 3:b * 3 + 3]
                            cx, cy, cz = pos_vals[cc * 3:cc * 3 + 3]
                            ux, uy, uz = bx - ax, by - ay, bz - az
                            vx, vy, vz = cx - ax, cy - ay, cz - az
                            crx = uy * vz - uz * vy
                            cry = uz * vx - ux * vz
                            crz = ux * vy - uy * vx
                            if crx == 0.0 and cry == 0.0 and crz == 0.0:
                                degen += 1
                        if degen:
                            degenerate_total += degen
                            c.agg("warning", "PRIMITIVE_DEGENERATE_TRIANGLES", pp,
                                  "zero-area or repeated-index triangles in primitive",
                                  example=f"{pp} degenerate={degen}")
                # NORMAL / TANGENT lengths (xyz of each element; TANGENT is VEC4)
                for aname, want in (("NORMAL", 3), ("TANGENT", 3)):
                    if aname in attrs and is_int(attrs[aname]):
                        vals = self.accessor_values(attrs[aname])
                        aacc = accessors[attrs[aname]] if isinstance(accessors[attrs[aname]], dict) else {}
                        step = TYPE_COUNT.get(aacc.get("type"), want)
                        if vals and len(vals) % step == 0:
                            zero = 0
                            off = 0
                            for s in range(0, len(vals), step):
                                ln = math.sqrt(sum(v * v for v in vals[s:s + want]
                                                   if isinstance(v, (int, float)) and math.isfinite(v)))
                                if ln == 0.0:
                                    zero += 1
                                elif abs(ln - 1.0) > 0.01:
                                    off += 1
                            if zero:
                                c.agg("warning", f"PRIMITIVE_{aname}_ZERO", pp,
                                      f"{aname} contains zero-length vectors",
                                      example=f"{pp} zero={zero}")
                            if off:
                                c.agg("warning", f"PRIMITIVE_{aname}_NOT_UNIT", pp,
                                      f"{aname} contains non-unit-length vectors (|len-1|>0.01)",
                                      example=f"{pp} nonUnit={off}")
                # JOINTS / WEIGHTS
                if "JOINTS_0" in attrs and "WEIGHTS_0" not in attrs:
                    c.agg("warning", "PRIMITIVE_JOINTS_WITHOUT_WEIGHTS", pp,
                          "JOINTS_0 present without WEIGHTS_0", example=pp)
                if "JOINTS_0" in attrs and is_int(attrs["JOINTS_0"]):
                    jvals = self.accessor_values(attrs["JOINTS_0"])
                    linked = mesh_skins.get(mi)
                    if jvals:
                        jmax = max(jvals)
                        if linked:
                            maxj = max(len(skins[s].get("joints") or []) for s in linked
                                       if is_int(s) and 0 <= s < len(skins) and isinstance(skins[s], dict))
                            if jmax >= maxj:
                                c.add("error", "PRIMITIVE_JOINT_INDEX_TOO_LARGE", pp,
                                      f"max JOINTS_0 value {jmax} >= linked skin joint count {maxj}",
                                      examples=[pp])
                        else:
                            c.agg("warning", "PRIMITIVE_JOINTS_NO_SKIN", pp,
                                  "mesh with JOINTS_0 is not referenced by any skinned node",
                                  example=pp)
                if "WEIGHTS_0" in attrs and is_int(attrs["WEIGHTS_0"]):
                    wvals = self.accessor_values(attrs["WEIGHTS_0"])
                    if wvals and len(wvals) % 4 == 0:
                        bad = 0
                        for s in range(0, len(wvals), 4):
                            sm = sum(wvals[s:s + 4])
                            if sm != 0 and abs(sm - 1.0) > 0.01:
                                bad += 1
                        if bad:
                            c.agg("warning", "PRIMITIVE_WEIGHTS_SUM", pp,
                                  "WEIGHTS_0 rows with nonzero sum deviating from 1 by >0.01",
                                  example=f"{pp} badRows={bad}")
                # morph targets count parity
                for ti, tg in enumerate(p.get("targets") or []):
                    for aname, aidx in (tg or {}).items():
                        if is_int(aidx) and 0 <= aidx < len(accessors) \
                                and isinstance(accessors[aidx], dict) \
                                and accessors[aidx].get("count") != pos_count:
                            c.agg("error", "PRIMITIVE_TARGET_COUNT", f"{pp}.targets[{ti}]",
                                  "morph target accessor count differs from POSITION count",
                                  example=f"{pp}.targets[{ti}].{aname}")
                mat_idx = p.get("material")
                if mat_idx is not None and (not is_int(mat_idx) or not (0 <= mat_idx < len(materials))):
                    c.add("error", "PRIMITIVE_MATERIAL_INDEX", f"{pp}.material",
                          f"material index {mat_idx!r} out of range")
        stats["vertexAccessorEntries"] = total_vertices
        stats["triangles"] = total_triangles
        stats["primitiveCounts"] = prim_counts
        stats["degenerateTriangles"] = degenerate_total
        # union POSITION bounds from computed accessor min/max
        mins, maxs = [math.inf] * 3, [-math.inf] * 3
        seen = False
        for pa in position_accessors:
            if pa in computed_minmax:
                cmn, cmx = computed_minmax[pa]
                if len(cmn) >= 3:
                    seen = True
                    for k in range(3):
                        mins[k] = min(mins[k], cmn[k])
                        maxs[k] = max(maxs[k], cmx[k])
        stats["positionBoundsComputed"] = ({"min": mins, "max": maxs} if seen else None)

        # ---- nodes / scenes / skins
        scene_idx = doc.get("scene")
        if scene_idx is not None and (not is_int(scene_idx) or not (0 <= scene_idx < len(scenes))):
            c.add("error", "SCENE_INDEX", "$.scene", f"scene index {scene_idx!r} out of range")

        def check_index(v, n, path, what):
            if not is_int(v) or not (0 <= v < n):
                c.add("error", "REFERENCE_INDEX_OUT_OF_RANGE", path,
                      f"{what} index {v!r} out of range [0,{n})")
                return False
            return True

        for si, sc in enumerate(scenes):
            if not isinstance(sc, dict):
                c.add("error", "SCENE_NOT_OBJECT", f"$.scenes[{si}]", "scene must be an object")
                continue
            for ni in sc.get("nodes") or []:
                check_index(ni, len(nodes), f"$.scenes[{si}].nodes", "node")

        WHITE, GREY, BLACK = 0, 1, 2
        colour = [WHITE] * len(nodes)
        quat_bad = 0
        for start in range(len(nodes)):
            if colour[start] != WHITE or not isinstance(nodes[start], dict):
                continue
            stack = [(start, iter(nodes[start].get("children") or []))]
            colour[start] = GREY
            path_stack = [start]
            while stack:
                node_i, it = stack[-1]
                advanced = False
                for ch in it:
                    advanced = True
                    if not is_int(ch) or not (0 <= ch < len(nodes)):
                        c.add("error", "NODE_CHILD_INDEX", f"$.nodes[{node_i}].children",
                              f"child index {ch!r} out of range")
                        continue
                    if colour[ch] == GREY:
                        c.add("error", "NODE_CYCLE", f"$.nodes[{ch}]",
                              f"node graph cycle reaches node {ch} again (path {path_stack})")
                    elif colour[ch] == WHITE and isinstance(nodes[ch], dict):
                        colour[ch] = GREY
                        stack.append((ch, iter(nodes[ch].get("children") or [])))
                        path_stack.append(ch)
                    break
                if not advanced:
                    colour[node_i] = BLACK
                    stack.pop()
                    if path_stack and path_stack[-1] == node_i:
                        path_stack.pop()

        for ni, nd in enumerate(nodes):
            if not isinstance(nd, dict):
                c.add("error", "NODE_NOT_OBJECT", f"$.nodes[{ni}]", "node must be an object")
                continue
            pth = f"$.nodes[{ni}]"
            if "mesh" in nd:
                check_index(nd["mesh"], len(meshes), f"{pth}.mesh", "mesh")
            if "skin" in nd:
                ok = check_index(nd["skin"], len(skins), f"{pth}.skin", "skin")
                if ok and "mesh" not in nd:
                    c.agg("warning", "NODE_SKIN_WITHOUT_MESH", pth,
                          "node has skin but no mesh", example=pth)
            if "camera" in nd:
                check_index(nd["camera"], len(doc.get("cameras") or []), f"{pth}.camera", "camera")
            if "matrix" in nd and any(k in nd for k in ("translation", "rotation", "scale")):
                c.add("error", "NODE_MATRIX_AND_TRS", pth,
                      "node MUST NOT define both matrix and TRS properties")
            if "matrix" in nd and not (isinstance(nd["matrix"], list) and len(nd["matrix"]) == 16):
                c.add("error", "NODE_MATRIX_LENGTH", f"{pth}.matrix", "matrix must have 16 elements")
            rot = nd.get("rotation")
            if rot is not None:
                if not (isinstance(rot, list) and len(rot) == 4 and all(is_num(x) for x in rot)):
                    c.add("error", "NODE_ROTATION", f"{pth}.rotation", "rotation must be [x,y,z,w] numbers")
                elif all(math.isfinite(x) for x in rot):
                    ln = math.sqrt(sum(float(x) * float(x) for x in rot))
                    if abs(ln - 1.0) > 1e-3:
                        quat_bad += 1
                        c.agg("warning", "NODE_QUATERNION_NOT_UNIT", pth,
                              "rotation quaternion is not unit length", example=f"{pth} |q|={ln:.6f}")
            for key, want in (("translation", 3), ("scale", 3)):
                v = nd.get(key)
                if v is not None and not (isinstance(v, list) and len(v) == want and all(is_num(x) for x in v)):
                    c.add("error", "NODE_TRS_LENGTH", f"{pth}.{key}", f"{key} must have {want} numbers")
        stats["nonUnitQuaternionNodes"] = quat_bad

        for si, sk in enumerate(skins):
            if not isinstance(sk, dict):
                c.add("error", "SKIN_NOT_OBJECT", f"$.skins[{si}]", "skin must be an object")
                continue
            pth = f"$.skins[{si}]"
            joints = sk.get("joints") or []
            for j in joints:
                check_index(j, len(nodes), f"{pth}.joints", "joint node")
            if len(joints) != len(set(joints)):
                c.add("warning", "SKIN_DUPLICATE_JOINTS", f"{pth}.joints",
                      "skin joints contain duplicates")
            if "skeleton" in sk:
                if check_index(sk["skeleton"], len(nodes), f"{pth}.skeleton", "skeleton node"):
                    if sk["skeleton"] not in joints:
                        c.agg("warning", "SKIN_SKELETON_NOT_IN_JOINTS", pth,
                              "skeleton node is not listed in joints", example=pth)
            ibm = sk.get("inverseBindMatrices")
            if ibm is not None:
                if not is_int(ibm) or not (0 <= ibm < len(accessors)):
                    c.add("error", "SKIN_IBM_INDEX", f"{pth}.inverseBindMatrices",
                          f"inverseBindMatrices accessor index {ibm!r} out of range")
                elif isinstance(accessors[ibm], dict):
                    ia = accessors[ibm]
                    if ia.get("count") != len(joints):
                        c.add("error", "SKIN_IBM_COUNT", f"{pth}.inverseBindMatrices",
                              f"inverseBindMatrices count {ia.get('count')} != joints {len(joints)}")
                    if ia.get("type") != "MAT4" or ia.get("componentType") != 5126:
                        c.add("error", "SKIN_IBM_TYPE", f"{pth}.inverseBindMatrices",
                              "inverseBindMatrices accessor must be MAT4 / float32")

        # ---- cameras (basic)
        for ci, cam in enumerate(doc.get("cameras") or []):
            if not isinstance(cam, dict):
                continue
            pth = f"$.cameras[{ci}]"
            ctype = cam.get("type")
            if ctype not in ("perspective", "orthographic"):
                c.agg("warning", "CAMERA_TYPE", pth, f"invalid camera type {ctype!r}", example=pth)
            body = cam.get(ctype) or {} if ctype in ("perspective", "orthographic") else {}
            if ctype == "perspective":
                yf, zn, zf = body.get("yfov"), body.get("znear"), body.get("zfar")
                if not (is_num(yf) and yf > 0 and is_num(zn) and zn > 0 and (zf is None or (is_num(zf) and zf > zn))):
                    c.agg("warning", "CAMERA_PERSPECTIVE_RANGE", pth,
                          "perspective yfov/znear must be >0 and zfar>znear when present", example=pth)

        # ---- animations
        anim_channels = 0
        for ai, an in enumerate(animations):
            if not isinstance(an, dict):
                c.add("error", "ANIMATION_NOT_OBJECT", f"$.animations[{ai}]", "animation must be an object")
                continue
            pth = f"$.animations[{ai}]"
            samplers = an.get("samplers") or []
            channels = an.get("channels") or []
            anim_channels += len(channels)
            stats.setdefault("animationSummaries", []).append(
                {"name": an.get("name"), "channels": len(channels), "samplers": len(samplers)})
            for si2, smp in enumerate(samplers):
                sp = f"{pth}.samplers[{si2}]"
                if not isinstance(smp, dict):
                    c.add("error", "ANIMATION_SAMPLER_NOT_OBJECT", sp, "sampler must be an object")
                    continue
                inp, outp = smp.get("input"), smp.get("output")
                interp = smp.get("interpolation", "LINEAR")
                if interp not in ("LINEAR", "STEP", "CUBICSPLINE"):
                    c.add("error", "ANIMATION_INTERPOLATION", f"{sp}.interpolation",
                          f"invalid interpolation {interp!r}")
                in_ok = is_int(inp) and 0 <= inp < len(accessors)
                out_ok = is_int(outp) and 0 <= outp < len(accessors)
                if not in_ok:
                    c.add("error", "ANIMATION_INPUT_INDEX", f"{sp}.input", f"input accessor {inp!r} out of range")
                if not out_ok:
                    c.add("error", "ANIMATION_OUTPUT_INDEX", f"{sp}.output", f"output accessor {outp!r} out of range")
                if in_ok and out_ok and isinstance(accessors[inp], dict) and isinstance(accessors[outp], dict):
                    ic, oc = accessors[inp].get("count"), accessors[outp].get("count")
                    if accessors[inp].get("type") != "SCALAR":
                        c.agg("warning", "ANIMATION_INPUT_TYPE", sp,
                              "animation input accessor should be SCALAR", example=sp)
                    if is_int(ic) and is_int(oc):
                        expect = ic * 3 if interp == "CUBICSPLINE" else ic
                        if oc != expect:
                            c.add("error", "ANIMATION_OUTPUT_COUNT", sp,
                                  f"output count {oc} != expected {expect} for {interp} (input count {ic})")
                    # time monotonicity + finiteness from decoded input
                    tvals = self.accessor_values(inp)
                    if tvals:
                        dec = sum(1 for a, b in zip(tvals, tvals[1:]) if b < a)
                        eq = sum(1 for a, b in zip(tvals, tvals[1:]) if b == a)
                        if dec:
                            c.add("error", "ANIMATION_TIME_NOT_MONOTONIC", sp,
                                  f"input times decrease at {dec} step(s)", examples=[sp])
                        elif eq:
                            c.agg("warning", "ANIMATION_TIME_DUPLICATE", sp,
                                  "input times contain duplicate timestamps", example=sp)
                        if accessors[inp].get("componentType") == 5126:
                            if any(isinstance(v, float) and not math.isfinite(v) for v in tvals):
                                c.add("error", "ANIMATION_TIME_NONFINITE", sp,
                                      "animation input times contain non-finite values", examples=[sp])
                    # quaternion output unit check (rotation channels resolved below)
            for chi, ch in enumerate(channels):
                cp = f"{pth}.channels[{chi}]"
                if not isinstance(ch, dict):
                    c.add("error", "ANIMATION_CHANNEL_NOT_OBJECT", cp, "channel must be an object")
                    continue
                si3 = ch.get("sampler")
                if not is_int(si3) or not (0 <= si3 < len(samplers)):
                    c.add("error", "ANIMATION_CHANNEL_SAMPLER", f"{cp}.sampler",
                          f"sampler index {si3!r} out of range")
                tgt = ch.get("target") or {}
                check_index(tgt.get("node"), len(nodes), f"{cp}.target.node", "target node")
                if tgt.get("path") not in ("translation", "rotation", "scale", "weights"):
                    c.add("error", "ANIMATION_CHANNEL_PATH", f"{cp}.target.path",
                          f"invalid target path {tgt.get('path')!r}")
                elif tgt.get("path") == "rotation" and is_int(si3) and 0 <= si3 < len(samplers):
                    smp = samplers[si3] if isinstance(samplers[si3], dict) else {}
                    op = smp.get("output")
                    interp = smp.get("interpolation", "LINEAR")
                    if is_int(op) and 0 <= op < len(accessors) and interp in ("LINEAR", "STEP"):
                        vals = self.accessor_values(op)
                        if vals and len(vals) % 4 == 0:
                            bad = 0
                            for s in range(0, len(vals), 4):
                                ln = math.sqrt(sum(float(v) * float(v) for v in vals[s:s + 4]
                                                   if is_num(v) and math.isfinite(float(v))))
                                if abs(ln - 1.0) > 0.01:
                                    bad += 1
                            if bad:
                                c.agg("warning", "ANIMATION_ROTATION_NOT_UNIT", cp,
                                      "rotation sampler outputs with non-unit quaternion",
                                      example=f"{cp} nonUnit={bad}")
        stats["animationChannels"] = anim_channels

        # ---- materials / textures / images
        def texture_refs(obj, path):
            if isinstance(obj, dict):
                for k, v in obj.items():
                    np_ = f"{path}.{k}"
                    if k.endswith("Texture") and isinstance(v, dict) and "index" in v:
                        yield (v.get("index"), np_ + ".index", v)
                    yield from texture_refs(v, np_)
            elif isinstance(obj, list):
                for i, v in enumerate(obj):
                    yield from texture_refs(v, f"{path}[{i}]")

        for mi2, mat in enumerate(materials):
            if not isinstance(mat, dict):
                c.add("error", "MATERIAL_NOT_OBJECT", f"$.materials[{mi2}]", "material must be an object")
                continue
            pth = f"$.materials[{mi2}]"
            am = mat.get("alphaMode", "OPAQUE")
            if am not in ("OPAQUE", "MASK", "BLEND"):
                c.add("error", "MATERIAL_ALPHA_MODE", f"{pth}.alphaMode", f"invalid alphaMode {am!r}")
            if am == "MASK":
                ac = mat.get("alphaCutoff", 0.5)
                if not (is_num(ac) and math.isfinite(float(ac)) and 0 <= float(ac) <= 1):
                    c.agg("warning", "MATERIAL_ALPHA_CUTOFF_RANGE", pth,
                          "alphaCutoff should be in [0,1]", example=pth)
            pbr = mat.get("pbrMetallicRoughness") or {}
            if isinstance(pbr, dict):
                for fk in ("metallicFactor", "roughnessFactor"):
                    fv = pbr.get(fk)
                    if fv is not None and not (is_num(fv) and 0 <= float(fv) <= 1):
                        c.add("error", "MATERIAL_FACTOR_RANGE", f"{pth}.pbrMetallicRoughness.{fk}",
                              f"{fk}={fv!r} outside [0,1]")
                bcf = pbr.get("baseColorFactor")
                if bcf is not None:
                    if not (isinstance(bcf, list) and len(bcf) == 4
                            and all(is_num(x) and 0 <= float(x) <= 1 for x in bcf)):
                        c.add("error", "MATERIAL_BASECOLOR_FACTOR", f"{pth}.pbrMetallicRoughness.baseColorFactor",
                              "baseColorFactor must be 4 numbers in [0,1]")
            for tidx, tpath, tinfo in texture_refs(mat, pth):
                check_index(tidx, len(textures), tpath, "texture")
                tc = tinfo.get("texCoord", 0)
                if not is_int(tc) or tc < 0:
                    c.agg("warning", "TEXTURE_TEXCOORD", tpath, f"invalid texCoord {tc!r}", example=tpath)
            em = mat.get("emissiveFactor")
            if em is not None and not (isinstance(em, list) and len(em) == 3
                                       and all(is_num(x) and 0 <= float(x) <= 1 for x in em)):
                c.agg("warning", "MATERIAL_EMISSIVE_FACTOR", pth,
                      "emissiveFactor must be 3 numbers in [0,1]", example=pth)

        image_infos = []
        webp_declared = "EXT_texture_webp" in ext_used or "EXT_texture_webp" in ext_req
        for ii, img in enumerate(images):
            pth = f"$.images[{ii}]"
            if not isinstance(img, dict):
                c.add("error", "IMAGE_NOT_OBJECT", pth, "image must be an object")
                continue
            mime = img.get("mimeType")
            data = None
            dims = None
            kind = None
            if "bufferView" in img:
                kind = "bufferView"
                bvi = img["bufferView"]
                if not is_int(bvi) or not (0 <= bvi < len(bviews)):
                    c.add("error", "IMAGE_BUFFERVIEW_INDEX", f"{pth}.bufferView",
                          f"bufferView index {bvi!r} out of range")
                else:
                    bv = bviews[bvi] if isinstance(bviews[bvi], dict) else {}
                    data = self._slice(bv.get("buffer"), bv.get("byteOffset", 0), bv.get("byteLength", 0)) \
                        if is_int(bv.get("buffer")) and 0 <= bv.get("buffer", -1) < len(self.buffers_data) else None
                    if data is None:
                        c.add("error", "IMAGE_DATA_UNREADABLE", pth, "embedded image bytes unreadable")
                if mime is None:
                    c.add("error", "IMAGE_MIMETYPE_MISSING", pth,
                          "bufferView image MUST have mimeType")
            elif "uri" in img:
                kind = "uri"
                uri = img.get("uri")
                if not isinstance(uri, str) or not uri:
                    c.add("error", "IMAGE_URI", f"{pth}.uri", "image uri must be a non-empty string")
                elif uri.startswith(("http://", "https://")):
                    c.add("error", "IMAGE_URI_REMOTE_OFFLINE", f"{pth}.uri",
                          "remote image uri cannot be resolved by this offline validator")
                elif uri.startswith("data:"):
                    try:
                        head, payload = uri.split(",", 1)
                        data = base64.b64decode(payload) if ";base64" in head else unquote(payload).encode()
                    except Exception:
                        c.add("error", "IMAGE_DATA_URI", pth, "data: image uri cannot be decoded")
                else:
                    target = (self.base_dir / unquote(urlparse(uri).path))
                    if not target.is_file():
                        c.add("error", "IMAGE_URI_NOT_FOUND", f"{pth}.uri",
                              f"external image not found: {uri}")
                    else:
                        data = target.read_bytes()
            else:
                c.add("error", "IMAGE_SOURCE_MISSING", pth,
                      "image has neither bufferView nor uri")
            if data is not None:
                if mime is None and kind == "uri":
                    ext = (img.get("uri") or "").rsplit(".", 1)[-1].lower()
                    mime = { "png": "image/png", "jpg": "image/jpeg", "jpeg": "image/jpeg",
                             "webp": "image/webp", "gif": "image/gif", "bmp": "image/bmp"}.get(ext)
                    if mime:
                        c.agg("warning", "IMAGE_MIMETYPE_MISSING_URI", pth,
                              "uri image without mimeType (inferred from extension)", example=pth)
                ok = image_magic_ok(data, mime) if mime else None
                if ok is False:
                    c.add("error", "IMAGE_MAGIC_MISMATCH", pth,
                          f"image bytes do not match mimeType {mime!r}")
                elif ok is None and mime:
                    c.agg("warning", "IMAGE_MIMETYPE_UNKNOWN", pth,
                          f"unrecognised mimeType {mime!r}; magic check skipped", example=pth)
                dims = image_dimensions(data, mime) if mime else None
                if data and dims is None and mime in ("image/png", "image/jpeg", "image/webp"):
                    c.agg("warning", "IMAGE_DIMENSIONS_UNPARSED", pth,
                          f"could not parse dimensions for {mime} image", example=pth)
            if mime == "image/webp" and not webp_declared:
                c.add("error", "IMAGE_WEBP_WITHOUT_EXTENSION", pth,
                      "image/webp used without EXT_texture_webp in extensionsUsed/Required")
            image_infos.append({"index": ii, "name": img.get("name"), "mimeType": mime,
                                "sourceKind": kind,
                                "uri": img.get("uri"), "bufferView": img.get("bufferView"),
                                "bytes": (len(data) if data is not None else None),
                                "dimensions": (list(dims) if dims else None)})
        stats["imagesDetail"] = image_infos

        for ti, tex in enumerate(textures):
            pth = f"$.textures[{ti}]"
            if not isinstance(tex, dict):
                c.add("error", "TEXTURE_NOT_OBJECT", pth, "texture must be an object")
                continue
            if "sampler" in tex:
                check_index(tex["sampler"], len(samplers), f"{pth}.sampler", "sampler")
            ext_webp = ((tex.get("extensions") or {}).get("EXT_texture_webp") or {})
            core_src = tex.get("source")
            webp_src = ext_webp.get("source") if isinstance(ext_webp, dict) else None
            if core_src is None and webp_src is None:
                c.agg("warning", "TEXTURE_WITHOUT_SOURCE", pth,
                      "texture has neither source nor EXT_texture_webp.source", example=pth)
            if core_src is not None:
                check_index(core_src, len(images), f"{pth}.source", "image")
            if webp_src is not None:
                if check_index(webp_src, len(images), f"{pth}.extensions.EXT_texture_webp.source", "image"):
                    if not webp_declared:
                        c.add("error", "TEXTURE_WEBP_SOURCE_WITHOUT_EXTENSION", pth,
                              "EXT_texture_webp source used but extension not declared")
                    elif 0 <= webp_src < len(image_infos) and image_infos[webp_src].get("mimeType") != "image/webp":
                        c.add("error", "TEXTURE_WEBP_SOURCE_NOT_WEBP", pth,
                              "EXT_texture_webp.source image mimeType is not image/webp")

        for si3, sm in enumerate(samplers):
            if not isinstance(sm, dict):
                c.add("error", "SAMPLER_NOT_OBJECT", f"$.samplers[{si3}]", "sampler must be an object")
                continue
            pth = f"$.samplers[{si3}]"
            for fk in ("magFilter",):
                v = sm.get(fk)
                if v is not None and v not in (9728, 9729):
                    c.agg("error", "SAMPLER_MAG_FILTER", pth, f"invalid magFilter {v!r}", example=pth)
            v = sm.get("minFilter")
            if v is not None and v not in (9728, 9729, 9984, 9985, 9986, 9987):
                c.agg("error", "SAMPLER_MIN_FILTER", pth, f"invalid minFilter {v!r}", example=pth)
            for wk in ("wrapS", "wrapT"):
                v = sm.get(wk)
                if v is not None and v not in (33071, 33648, 10497):
                    c.agg("warning", "SAMPLER_WRAP", pth, f"invalid {wk} {v!r}", example=pth)

        # expected triangle cross-check handled by caller (needs stats)
        c.flush_agg()
        return stats


# ---------------------------------------------------------------- containers
def parse_glb(data, collector):
    info = {"fileBytes": len(data)}
    ok = True
    if len(data) < 12:
        collector.add("error", "GLB_TOO_SHORT", "$",
                      f"file is {len(data)} B, shorter than the 12-byte GLB header")
        return None, None, info, False
    magic, version, length = struct.unpack_from("<III", data, 0)
    info.update({"magic": data[:4].decode("ascii", "replace"), "containerVersion": version,
                 "headerLength": length})
    if magic != 0x46546C67:  # 'glTF'
        collector.add("error", "GLB_MAGIC", "$", f"bad GLB magic {data[:4]!r}, expected b'glTF'")
        ok = False
    if version != 2:
        collector.add("error", "GLB_VERSION", "$", f"GLB container version must be 2, got {version}")
        ok = False
    if length != len(data):
        collector.add("error", "GLB_LENGTH", "$",
                      f"GLB header length {length} != actual file size {len(data)}")
        ok = False
    offset = 12
    doc = None
    bin_data = None
    chunks = []
    first = True
    while offset < len(data):
        if offset + 8 > len(data):
            collector.add("error", "GLB_CHUNK_HEADER_TRUNCATED", "$",
                          f"truncated chunk header at offset {offset}")
            ok = False
            break
        clen, ctype = struct.unpack_from("<II", data, offset)
        cname = {0x4E4F534A: "JSON", 0x004E4942: "BIN\x00"}.get(ctype, hex(ctype))
        chunks.append({"offset": offset, "type": cname, "length": clen})
        if clen % 4 != 0:
            collector.add("warning", "GLB_CHUNK_NOT_ALIGNED", "$chunks",
                          f"chunk {cname} at {offset} has length {clen} not a multiple of 4",
                          examples=[f"offset={offset} type={cname} length={clen}"])
        if offset + 8 + clen > len(data):
            collector.add("error", "GLB_CHUNK_OVERRUNS_FILE", "$",
                          f"chunk {cname} at {offset} length {clen} overruns file")
            ok = False
            break
        payload = data[offset + 8:offset + 8 + clen]
        if first and ctype != 0x4E4F534A:
            collector.add("error", "GLB_FIRST_CHUNK_NOT_JSON", "$",
                          "first GLB chunk MUST be JSON")
            ok = False
        if ctype == 0x4E4F534A:
            if doc is not None:
                collector.add("error", "GLB_MULTIPLE_JSON_CHUNKS", "$", "multiple JSON chunks")
            # trailing padding after the JSON object should be spaces
            stripped = payload.rstrip(b" ")
            if stripped != payload and not stripped.endswith(b"}"):
                collector.add("warning", "GLB_JSON_PADDING", "$",
                              "JSON chunk content does not end with '}' before space padding")
            try:
                doc = json.loads(payload.decode("utf-8"))
            except Exception as e:
                collector.add("error", "GLB_JSON_PARSE", "$", f"JSON chunk does not parse: {e}")
                ok = False
        elif ctype == 0x004E4942:
            if bin_data is not None:
                collector.add("error", "GLB_MULTIPLE_BIN_CHUNKS", "$", "multiple BIN chunks")
            bin_data = payload
        else:
            collector.add("info", "GLB_UNKNOWN_CHUNK", "$chunks",
                          f"unknown chunk type {cname!r} at {offset} (loaders should ignore it)",
                          examples=[f"offset={offset}"])
        first = False
        offset += 8 + clen
    info["chunks"] = chunks
    info["binChunkBytes"] = (len(bin_data) if bin_data is not None else None)
    return doc, bin_data, info, ok


def resolve_gltf_buffers(doc, base_dir, collector):
    buffers = doc.get("buffers") or []
    datas, actuals = [], []
    for i, b in enumerate(buffers):
        if not isinstance(b, dict) or "uri" not in b:
            datas.append(None)
            actuals.append(None)
            continue
        uri = b.get("uri")
        pth = f"$.buffers[{i}]"
        if not isinstance(uri, str) or not uri:
            collector.add("error", "BUFFER_URI", pth, "buffer uri must be a non-empty string")
            datas.append(None); actuals.append(None); continue
        if uri.startswith(("http://", "https://")):
            collector.add("error", "BUFFER_URI_REMOTE_OFFLINE", pth,
                          "remote buffer uri cannot be resolved by this offline validator")
            datas.append(None); actuals.append(None); continue
        if uri.startswith("data:"):
            try:
                head, payload = uri.split(",", 1)
                raw = base64.b64decode(payload) if ";base64" in head else unquote(payload).encode()
                datas.append(raw); actuals.append(len(raw))
            except Exception:
                collector.add("error", "BUFFER_DATA_URI", pth, "data: buffer uri cannot be decoded")
                datas.append(None); actuals.append(None)
            continue
        target = base_dir / unquote(urlparse(uri).path)
        if not target.is_file():
            collector.add("error", "BUFFER_URI_NOT_FOUND", pth, f"external buffer not found: {uri}")
            datas.append(None); actuals.append(None)
            continue
        raw = target.read_bytes()
        datas.append(raw); actuals.append(len(raw))
    # slice to declared byteLength where declared is sane (bounds checks use declared)
    sliced = []
    for i, b in enumerate(buffers):
        raw = datas[i] if i < len(datas) else None
        bl = b.get("byteLength") if isinstance(b, dict) else None
        if raw is not None and is_int(bl) and 0 <= bl <= len(raw):
            sliced.append(raw[:bl])
        else:
            sliced.append(raw)
    return sliced, actuals


def validate_gltf_file(target):
    path = ROOT / target["path"]
    collector = Collector()
    container = {}
    doc = None
    buffers_data, buffers_actual = [], []
    raw = path.read_bytes()
    if target["kind"] == "GLB":
        doc, bin_data, container, _ok = parse_glb(raw, collector)
        container["containerKind"] = "GLB"
        if doc is not None:
            buffers_decl = doc.get("buffers") or []
            if buffers_decl:
                if bin_data is None:
                    collector.add("error", "GLB_BIN_MISSING", "$.buffers",
                                  "GLB declares buffers but has no BIN chunk")
                    buffers_data = [None] * len(buffers_decl)
                    buffers_actual = [None] * len(buffers_decl)
                else:
                    bl0 = buffers_decl[0].get("byteLength") if isinstance(buffers_decl[0], dict) else None
                    buffers_data = [bin_data[:bl0] if is_int(bl0) else bin_data]
                    buffers_actual = [len(bin_data)]
                    for extra in buffers_decl[1:]:
                        buffers_data.append(None)  # further GLB buffers need uri; flagged in core if uri-less
                        buffers_actual.append(None)
                    # resolve any uri buffers beyond the first (allowed in GLB for extras)
                    if len(buffers_decl) > 1:
                        extra_data, extra_actual = resolve_gltf_buffers(
                            {"buffers": buffers_decl[1:]}, path.parent, collector)
                        buffers_data[1:] = extra_data
                        buffers_actual[1:] = extra_actual
            else:
                buffers_data, buffers_actual = [], []
    else:
        container["containerKind"] = "glTF"
        try:
            doc = json.loads(raw.decode("utf-8"))
        except Exception as e:
            collector.add("error", "GLTF_JSON_PARSE", "$", f"glTF JSON does not parse: {e}")
            doc = None
        if doc is not None:
            buffers_data, buffers_actual = resolve_gltf_buffers(doc, path.parent, collector)
            container["externalBuffers"] = buffers_actual
    stats = {}
    if doc is not None:
        gv = GltfValidator(doc, buffers_data, buffers_actual, container["containerKind"], path.parent)
        # merge container collector issues (GLB parse) so ordering/aggregation stays simple:
        stats = gv.run()
        collector.issues.extend(gv.c.issues)
        # buffers_data slices for GLB first buffer must use bin chunk; core already used them.
    return collector, container, stats, doc


# ---------------------------------------------------------------- STL
def validate_stl_file(target):
    path = ROOT / target["path"]
    data = path.read_bytes()
    c = Collector()
    stats = {"fileBytes": len(data)}
    tris = []  # (normal, v0, v1, v2, attr)
    is_binary = False
    if len(data) >= 84:
        count = struct.unpack_from("<I", data, 80)[0]
        if len(data) == 84 + 50 * count:
            is_binary = True
            stats["declaredTriangleCount"] = count
            off = 84
            for k in range(count):
                vals = struct.unpack_from("<12fH", data, off)
                tris.append((vals[0:3], vals[3:6], vals[6:9], vals[9:12], vals[12]))
                off += 50
        else:
            # binary header count mismatch, or ascii file that starts with solid
            if data[:5].lower() == b"solid" and not (len(data) >= 84 and len(data) == 84 + 50 * count):
                pass  # fall through to ascii
            else:
                c.add("error", "STL_SIZE_VS_COUNT", "$",
                      f"header triangle count {count} implies {84 + 50*count} B, file is {len(data)} B")
                is_binary = True  # still try to read what fits
                stats["declaredTriangleCount"] = count
                readable = min(count, (len(data) - 84) // 50) if len(data) >= 84 else 0
                off = 84
                for k in range(readable):
                    vals = struct.unpack_from("<12fH", data, off)
                    tris.append((vals[0:3], vals[3:6], vals[6:9], vals[9:12], vals[12]))
                    off += 50
    if not is_binary:
        # ASCII STL
        try:
            text = data.decode("ascii")
        except Exception:
            c.add("error", "STL_NOT_BINARY_NOT_ASCII", "$", "file is neither a sized binary STL nor ASCII text")
            text = ""
        verts = []
        normal = (0.0, 0.0, 0.0)
        for line in text.splitlines():
            parts = line.split()
            if len(parts) == 4 and parts[0] == "facet" and parts[1] == "normal":
                try:
                    normal = tuple(float(x) for x in parts[2:5])
                except ValueError:
                    c.add("error", "STL_ASCII_NORMAL", "$", f"bad facet normal line: {line.strip()!r}")
                verts = []
            elif len(parts) == 4 and parts[0] == "vertex":
                try:
                    verts.append(tuple(float(x) for x in parts[1:4]))
                except ValueError:
                    c.add("error", "STL_ASCII_VERTEX", "$", f"bad vertex line: {line.strip()!r}")
            elif parts and parts[0] == "endfacet" and len(verts) == 3:
                tris.append((normal, verts[0], verts[1], verts[2], 0))
                verts = []
        stats["declaredTriangleCount"] = None
        c.add("info", "STL_ASCII", "$", "ASCII STL parsed (not used by the target finals, which are binary)")
    stats["format"] = "binary" if is_binary else "ascii"
    stats["triangles"] = len(tris)
    if is_binary and len(data) >= 80:
        stats["header80AsciiPreview"] = data[:80].split(b"\x00")[0].decode("ascii", "replace")
    attr_values = sorted({t[4] for t in tris})
    stats["attributeByteValues"] = attr_values[:20]

    nonfinite_verts = 0
    nonfinite_normals = 0
    zero_normals = 0
    stored_len_bad = 0
    stored_dir_bad = 0
    degenerate = 0
    welded = {}
    edge_count = {}
    directed = {}
    volume6 = 0.0
    mins = [math.inf] * 3
    maxs = [-math.inf] * 3
    tri_vertex_ids = []

    for ti, (n, v0, v1, v2, _a) in enumerate(tris):
        vs = (v0, v1, v2)
        for v in vs:
            for k in range(3):
                if not math.isfinite(v[k]):
                    nonfinite_verts += 1
            for k in range(3):
                mins[k] = min(mins[k], v[k]) if math.isfinite(v[k]) else mins[k]
                maxs[k] = max(maxs[k], v[k]) if math.isfinite(v[k]) else maxs[k]
        if any(not math.isfinite(x) for x in n):
            nonfinite_normals += 1
        else:
            ln = math.sqrt(sum(x * x for x in n))
            if ln == 0.0:
                zero_normals += 1
            elif abs(ln - 1.0) > 1e-3:
                stored_len_bad += 1
        ids = []
        for v in vs:
            key = v  # exact float32 tuple weld
            if key not in welded:
                welded[key] = len(welded)
            ids.append(welded[key])
        tri_vertex_ids.append(tuple(ids))
        # geometry
        if all(math.isfinite(x) for v in vs for x in v):
            ax, ay, az = v0
            ux, uy, uz = (v1[0] - ax, v1[1] - ay, v1[2] - az)
            vx, vy, vz = (v2[0] - ax, v2[1] - ay, v2[2] - az)
            crx = uy * vz - uz * vy
            cry = uz * vx - ux * vz
            crz = ux * vy - uy * vx
            area2 = math.sqrt(crx * crx + cry * cry + crz * crz)
            if crx == 0.0 and cry == 0.0 and crz == 0.0:
                degenerate += 1
            elif not any(not math.isfinite(x) for x in n):
                ln = math.sqrt(sum(x * x for x in n))
                if ln > 0 and area2 > 0:
                    dot = (crx * n[0] + cry * n[1] + crz * n[2]) / (area2 * ln)
                    if dot < 0.999:
                        stored_dir_bad += 1
            # signed volume (tetrahedron with origin)
            cx = v1[1] * v2[2] - v1[2] * v2[1]
            cy = v1[2] * v2[0] - v1[0] * v2[2]
            cz = v1[0] * v2[1] - v1[1] * v2[0]
            volume6 += v0[0] * cx + v0[1] * cy + v0[2] * cz
        for a, b in ((ids[0], ids[1]), (ids[1], ids[2]), (ids[2], ids[0])):
            ek = (a, b) if a <= b else (b, a)
            edge_count[ek] = edge_count.get(ek, 0) + 1
            directed[(a, b)] = directed.get((a, b), 0) + 1
        if ids[0] == ids[1] or ids[1] == ids[2] or ids[2] == ids[0]:
            pass  # counted via degenerate/area path when coords coincide exactly

    boundary = sum(1 for v in edge_count.values() if v == 1)
    nonmanifold = sum(1 for v in edge_count.values() if v > 2)
    directed_bad = 0
    for (a, b), cnt in list(directed.items()):
        if a < b:
            fwd = directed.get((a, b), 0)
            rev = directed.get((b, a), 0)
            if edge_count.get((a, b), 0) == 2 and not (fwd == 1 and rev == 1):
                directed_bad += 1
    # connected components by shared welded edge
    parent = list(range(len(tris)))

    def find(x):
        while parent[x] != x:
            parent[x] = parent[parent[x]]
            x = parent[x]
        return x

    def union(x, y):
        rx, ry = find(x), find(y)
        if rx != ry:
            parent[rx] = ry

    edge_to_tri = {}
    for ti, ids in enumerate(tri_vertex_ids):
        for a, b in ((ids[0], ids[1]), (ids[1], ids[2]), (ids[2], ids[0])):
            ek = (a, b) if a <= b else (b, a)
            if ek in edge_to_tri:
                union(ti, edge_to_tri[ek])
            else:
                edge_to_tri[ek] = ti
    components = len({find(i) for i in range(len(tris))}) if tris else 0

    if nonfinite_verts:
        c.add("error", "STL_NONFINITE_COORDINATES", "$",
              f"{nonfinite_verts} non-finite vertex coordinates", count=nonfinite_verts)
    if nonfinite_normals:
        c.add("error", "STL_NONFINITE_NORMALS", "$",
              f"{nonfinite_normals} triangles have non-finite stored normals", count=nonfinite_normals)
    if zero_normals:
        c.agg("warning", "STL_ZERO_STORED_NORMALS", "$", "triangles with zero stored normal",
              example=f"zeroNormals={zero_normals}")
    if stored_len_bad:
        c.agg("warning", "STL_STORED_NORMAL_LENGTH", "$", "stored normals with |len-1|>1e-3",
              example=f"badLength={stored_len_bad}")
    if stored_dir_bad:
        c.agg("warning", "STL_STORED_NORMAL_DIRECTION", "$",
              "stored normal disagrees with computed face normal (dot<0.999)",
              example=f"badDirection={stored_dir_bad}")
    if degenerate:
        c.agg("warning", "STL_DEGENERATE_TRIANGLES", "$", "exact zero-area triangles",
              example=f"degenerate={degenerate}")
    if boundary:
        c.agg("warning", "STL_BOUNDARY_EDGES", "$", "welded edges used by exactly one triangle (not watertight)",
              example=f"boundaryEdges={boundary}")
    if nonmanifold:
        c.agg("warning", "STL_NONMANIFOLD_EDGES", "$", "welded edges used by >2 triangles",
              example=f"nonManifoldEdges={nonmanifold}")
    if directed_bad:
        c.agg("warning", "STL_DIRECTED_EDGE_INCONSISTENT", "$",
              "manifold edges whose two triangles traverse the edge in the same direction",
              example=f"inconsistentEdges={directed_bad}")
    c.flush_agg()
    stats.update({
        "weldedVertices": len(welded),
        "bounds": ({"min": mins, "max": maxs} if tris and all(math.isfinite(x) for x in mins + maxs) else None),
        "signedVolume": (volume6 / 6.0 if math.isfinite(volume6) else None),
        "watertightByEdgeCount": (boundary == 0 and nonmanifold == 0 and len(tris) > 0),
        "boundaryEdges": boundary,
        "nonManifoldEdges": nonmanifold,
        "directedInconsistentEdges": directed_bad,
        "connectedComponentsBySharedEdge": components,
        "degenerateTriangles": degenerate,
        "zeroStoredNormals": zero_normals,
        "storedNormalLengthDeviations": stored_len_bad,
        "storedNormalDirectionMismatches": stored_dir_bad,
        "nonFiniteVertexCoordinates": nonfinite_verts,
        "nonFiniteStoredNormals": nonfinite_normals,
    })
    return c, {"containerKind": "STL", **stats}, stats


# ---------------------------------------------------------------- report assembly
def file_record(rel, expected_bytes=None, expected_sha=None):
    p = ROOT / rel
    if not p.is_file():
        return {"path": rel, "exists": False, "expectedBytes": expected_bytes,
                "expectedSha256": expected_sha, "hashMatch": False}
    data = p.read_bytes()
    rec = {"path": rel, "exists": True, "bytes": len(data), "sha256": sha256_bytes(data)}
    if expected_bytes is not None:
        rec["expectedBytes"] = expected_bytes
        rec["bytesMatch"] = (len(data) == expected_bytes)
    if expected_sha is not None:
        rec["expectedSha256"] = expected_sha
        rec["hashMatch"] = (rec["sha256"] == expected_sha)
    return rec


def selftest():
    """Negative controls on corrupted copies in a temp dir (never in the repo tree).

    Returns 0 iff every expectation holds. Writes validator-selftest.json.
    """
    import tempfile
    tmp_root = Path("/tmp/opencode") if Path("/tmp/opencode").is_dir() else Path(tempfile.gettempdir())
    tmp = Path(tempfile.mkdtemp(prefix="validator-selftest-", dir=str(tmp_root)))
    results = []

    def check(name, kind, blob, expect_codes):
        p = tmp / f"validator-selftest-{name}.{'glb' if kind == 'GLB' else 'stl'}"
        p.write_bytes(bytes(blob))
        if kind == "GLB":
            col, _c, _s, _d = validate_gltf_file({"kind": "GLB", "path": str(p)})
        else:
            col, _c, _s = validate_stl_file({"path": str(p)})
        codes = sorted({e["code"] for e in col.view("error")})
        ok = all(code in codes for code in expect_codes) if expect_codes else not codes
        results.append({"name": name, "kind": kind, "tempCopy": p.name,
                        "expectedErrorCodes": expect_codes, "observedErrorCodes": codes,
                        "errorCount": len(col.view("error")), "expectationMet": ok})
        return ok

    camel = (ROOT / ".taste-skill/assets/runtime/camel.glb").read_bytes()
    clen = struct.unpack_from("<I", camel, 12)[0]
    doc = json.loads(camel[20:20 + clen].decode("utf-8"))
    bin_off = 12 + 8 + clen + 8
    prim = doc["meshes"][0]["primitives"][0]
    pa = doc["accessors"][prim["attributes"]["POSITION"]]
    pbv = doc["bufferViews"][pa["bufferView"]]
    pos_off = bin_off + pbv.get("byteOffset", 0) + pa.get("byteOffset", 0)
    ia = doc["accessors"][prim["indices"]]
    ibv = doc["bufferViews"][ia["bufferView"]]
    idx_off = bin_off + ibv.get("byteOffset", 0) + ia.get("byteOffset", 0)

    all_ok = True
    all_ok &= check("glb-control", "GLB", camel, [])
    all_ok &= check("glb-truncated", "GLB", camel[:-100], ["GLB_LENGTH"])
    bad = bytearray(camel)
    struct.pack_into("<I", bad, pos_off, 0x7FC00000)  # float32 NaN in first POSITION
    all_ok &= check("glb-nan-position", "GLB", bad, ["ACCESSOR_NONFINITE_FLOAT"])
    bad = bytearray(camel)
    if ia["componentType"] == 5125:
        struct.pack_into("<I", bad, idx_off, 999999)
    elif ia["componentType"] == 5123:
        struct.pack_into("<H", bad, idx_off, 60000)
    else:
        struct.pack_into("<B", bad, idx_off, 255)
    all_ok &= check("glb-bad-index", "GLB", bad, ["PRIMITIVE_INDEX_OUT_OF_RANGE"])
    goat = (ROOT / "openspec/changes/scene-craft/evidence/models/goat-1804830-2000.stl").read_bytes()
    all_ok &= check("stl-control", "STL", goat, [])
    all_ok &= check("stl-truncated", "STL", goat[:-1000], ["STL_SIZE_VS_COUNT"])
    bad = bytearray(goat)
    struct.pack_into("<f", bad, 84 + 12, float("nan"))  # first vertex x of triangle 0
    all_ok &= check("stl-nan-vertex", "STL", bad, ["STL_NONFINITE_COORDINATES"])

    out = {"generatedAt": datetime.now(timezone.utc).astimezone().isoformat(),
           "method": "Corrupted copies of camel-runtime-glb and goat STL written to a "
                     "temp dir (prefix validator-selftest-), validated through the same "
                     "code paths as the real targets; repo files untouched.",
           "allExpectationsMet": bool(all_ok), "results": results}
    (ROOT / "validator-selftest.json").write_text(json.dumps(out, indent=2) + "\n")
    for r in results:
        print(f"{'ok  ' if r['expectationMet'] else 'FAIL'} {r['name']}: "
              f"errors={r['errorCount']} codes={r['observedErrorCodes']}")
    return 0 if all_ok else 1


def main():
    if "--selftest" in sys.argv:
        return selftest()
    generated = datetime.now(timezone.utc).astimezone().isoformat()
    khronos_found = khronos_search()
    units = []
    per_file = {}
    for target in TARGETS:
        main_file = file_record(target["path"], target.get("expectedBytes"), target.get("expectedSha256"))
        companions = [file_record(cf["path"], cf.get("expectedBytes"), cf.get("expectedSha256"))
                      for cf in target.get("companionFiles", [])]
        unit_collector = Collector()
        container = {}
        stats = {}
        if not main_file["exists"]:
            unit_collector.add("error", "TARGET_FILE_MISSING", target["path"],
                               "target file does not exist in the tree")
            verdict_kind = "FAIL"
            container = {"containerKind": target["kind"]}
        elif target["kind"].startswith("STL"):
            unit_collector, container, stats = validate_stl_file(target)
        else:
            unit_collector, container, stats, _doc = validate_gltf_file(target)
        # manifest cross-checks
        if main_file["exists"]:
            if main_file.get("bytesMatch") is False:
                unit_collector.add("error", "MANIFEST_BYTES_MISMATCH", target["path"],
                                   f"actual {main_file['bytes']} B != manifest {target['expectedBytes']} B")
            if main_file.get("hashMatch") is False:
                unit_collector.add("error", "MANIFEST_SHA256_MISMATCH", target["path"],
                                   f"actual sha256 {main_file['sha256']} != manifest {target['expectedSha256']}")
        for cf_rec, cf in zip(companions, target.get("companionFiles", [])):
            if not cf_rec["exists"]:
                unit_collector.add("error", "MANIFEST_COMPANION_MISSING", cf["path"],
                                   "manifest companion file missing from tree")
            else:
                if cf_rec.get("bytesMatch") is False:
                    unit_collector.add("error", "MANIFEST_BYTES_MISMATCH", cf["path"],
                                       f"actual {cf_rec['bytes']} B != manifest {cf['expectedBytes']} B")
                if cf_rec.get("hashMatch") is False:
                    unit_collector.add("error", "MANIFEST_SHA256_MISMATCH", cf["path"],
                                       f"actual sha256 {cf_rec['sha256']} != manifest {cf['expectedSha256']}")
        expected_tris = target.get("expectedTriangles")
        if expected_tris is not None and stats.get("triangles") is not None:
            if stats["triangles"] != expected_tris:
                unit_collector.add("warning", "MANIFEST_TRIANGLE_COUNT_DIFFERS", "$.stats.triangles",
                                   f"computed triangles {stats['triangles']} != manifest {expected_tris} "
                                   f"(counting-method difference possible; hash is authoritative here)")
        errors = unit_collector.view("error")
        warnings = unit_collector.view("warning")
        infos = unit_collector.view("info")
        verdict = "FAIL" if errors else "PASS"
        unit = {
            "id": target["id"],
            "family": target["family"],
            "kind": target["kind"],
            "path": target["path"],
            "manifest": {
                "source": target["manifestSource"],
                "mainFile": main_file,
                "companionFiles": companions,
                "expectedTrianglesFromManifest": expected_tris,
            },
            "rights": target["rights"],
            "ownerAcceptanceClaimed": False,
            "khronosValidatorApplicable": not target["kind"].startswith("STL"),
            "khronosValidatorRun": False,
            "khronosGateSatisfied": False,
            "structuralVerdict": verdict,
            "errorCount": len(errors),
            "warningCount": len(warnings),
            "infoCount": len(infos),
            "errors": errors,
            "warnings": warnings,
            "infos": infos,
            "container": container,
            "stats": stats,
        }
        units.append(unit)
        per_file[target["id"]] = unit

    summary = {
        "generatedAt": generated,
        "validator": {
            "name": "validator-validate.py — custom offline structural validator (Python stdlib only, no downloads)",
            "version": VALIDATOR_VERSION,
            "khronosValidatorSearch": {
                "candidatesChecked": ["gltf_validator", "gltf-validator", "gltf_validator_bin"],
                "found": khronos_found,
                "run": False,
                "note": "No Khronos glTF Validator binary/package was found locally "
                        "(also checked by the operator with `which` and global npm listing). "
                        "Per brief, nothing was downloaded; the documented structural "
                        "validator below was run instead. This does NOT satisfy the "
                        "believable-mounts 1.4 Khronos gate.",
            },
            "stlNote": "Khronos glTF Validator does not apply to STL files; goat/sheep "
                       "received the structural STL checks documented in the script header.",
            "severityPolicy": "error = container/schema/reference/bounds/non-finite/hash "
                              "violation that would break conformance or a loader; "
                              "warning = SHOULD-level, degenerate/redundant geometry, or a "
                              "custom-validator downgrade (noted inline); info = informational. "
                              "PASS means zero errors under THIS custom validator only.",
        },
        "scope": {
            "requests": [
                "believable-mounts task 1.4 (Khronos glTF Validator on each horse/camel source and web export)",
                "scene-craft task 7.1 family evidence (rights/hash inventory, geometry counts) insofar as it concerns palm/acacia/goat/sheep validation",
            ],
            "unitsValidated": len(units),
            "pass": sum(1 for u in units if u["structuralVerdict"] == "PASS"),
            "fail": sum(1 for u in units if u["structuralVerdict"] == "FAIL"),
            "totalErrors": sum(u["errorCount"] for u in units),
            "totalWarnings": sum(u["warningCount"] for u in units),
            "missingSourceOriginals": MISSING_SOURCES,
            "gateConclusion": "NOT SATISFIED for task 1.4: the official Khronos glTF Validator was not run "
                              "(not available locally, no download per brief), and the palm/acacia/goat/sheep "
                              "source originals listed in the scene-craft manifest are absent from the tree, "
                              "so neither they nor a Khronos source-leg pass can be claimed. Structural PASS "
                              "below must not be transcribed as 'Khronos validated' or owner acceptance.",
            "ownerAcceptanceClaimed": False,
        },
        "units": units,
    }

    # per-file reports
    for uid, unit in per_file.items():
        out = ROOT / f"validator-{uid}.json"
        out.write_text(json.dumps({"validator": summary["validator"], "generatedAt": generated,
                                   "unit": unit}, indent=2, ensure_ascii=False) + "\n")

    (ROOT / "validator-report.json").write_text(
        json.dumps(summary, indent=2, ensure_ascii=False) + "\n")

    # markdown summary
    lines = []
    lines.append("# Validator reports — horse / camel / palm / acacia GLB (+ goat/sheep STL)")
    lines.append("")
    lines.append(f"Generated: `{generated}` by `validator-validate.py` v{VALIDATOR_VERSION} "
                 "(custom offline structural validator, Python stdlib only).")
    lines.append("")
    lines.append("> **Not Khronos output.** No Khronos glTF Validator binary/package was found locally "
                 f"(search found: {khronos_found if khronos_found else 'nothing'}); per brief nothing was "
                 "downloaded. Verdicts below are this script's structural PASS/FAIL only and do **not** "
                 "satisfy believable-mounts task 1.4, scene-craft 7.1 ownership gates, or owner acceptance. "
                 "Full per-file JSON: `validator-<id>.json`; combined: `validator-report.json`.")
    lines.append("")
    lines.append("## Per-file verdicts")
    lines.append("")
    lines.append("| Unit | File | Bytes | SHA-256 (actual = manifest?) | Verdict (structural) | Err | Warn | Tris | Vertices/accessor entries | Materials/Textures/Images |")
    lines.append("|---|---|---|---|---|---|---|---|---|---|")
    for u in units:
        mf = u["manifest"]["mainFile"]
        sha = mf.get("sha256", "—")
        match = "yes" if mf.get("hashMatch") else ("NO" if mf.get("exists") else "missing")
        st = u["stats"]
        tris = st.get("triangles", "—")
        verts = st.get("vertexAccessorEntries", st.get("weldedVertices", "—"))
        mats = len(st.get("materials") or []) if u["kind"] != "STL (binary)" else "— (STL)"
        tex = st.get("textures", "—")
        imgs = st.get("images", "—")
        lines.append(f"| {u['id']} | `{u['path']}` | {mf.get('bytes','—')} | `{sha}` ({match}) | "
                     f"**{u['structuralVerdict']}** | {u['errorCount']} | {u['warningCount']} | {tris} | {verts} | "
                     f"{mats} / {tex} / {imgs} |")
    lines.append("")
    lines.append("Companion files (source glTF sets) were hashed too — see each `validator-<id>.json` "
                 "under `manifest.companionFiles`; all present companions matched manifest bytes+SHA-256 "
                 "unless listed as an error below.")
    lines.append("")
    lines.append("## Errors (all units)")
    lines.append("")
    any_err = False
    for u in units:
        for e in u["errors"]:
            any_err = True
            lines.append(f"- `{u['id']}` [{e['code']}] {e['path']}: {e['message']}")
            if e.get("examples"):
                lines.append(f"  - examples: {'; '.join(e['examples'])}")
    if not any_err:
        lines.append("- none")
    lines.append("")
    lines.append("## Warnings (all units)")
    lines.append("")
    any_warn = False
    for u in units:
        for w in u["warnings"]:
            any_warn = True
            cnt = f" ×{w['count']}" if w.get("count") else ""
            lines.append(f"- `{u['id']}` [{w['code']}]{cnt} {w['path']}: {w['message']}")
            if w.get("examples"):
                lines.append(f"  - examples: {'; '.join(w['examples'])}")
    if not any_warn:
        lines.append("- none")
    lines.append("")
    lines.append("## Missing source originals (manifest-listed, absent from tree — NOT validated)")
    lines.append("")
    for m in MISSING_SOURCES:
        lines.append(f"- {m['family']}: `{m['manifestLocalFile']}` — {m['manifestBytes']} B, "
                     f"sha256 `{m['manifestSha256']}` ({m['manifestSource']}) — "
                     f"{m['validatorVerdict']}. Searched the tree by filename/extension; only the "
                     "final derivatives above are present. No download was performed.")
    lines.append("")
    lines.append("## Rights preserved (unchanged from manifests; validator clears nothing)")
    lines.append("")
    for u in units:
        lines.append(f"- `{u['id']}`: {u['rights']}")
    lines.append("")
    lines.append("## Method & limits")
    lines.append("")
    lines.append("- GLB: container magic/version/length/chunks; `asset.version`; extension required⊆used; "
                 "all index references; buffer/bufferView/accessor byte bounds incl. stride+sparse; "
                 "component/type enums; POSITION min/max vs computed data; non-finite float census over "
                 "every float accessor; primitive modes, index<vertex integrity, degenerate triangles, "
                 "NORMAL/TANGENT lengths, WEIGHTS sums, JOINTS vs linked skin size, inverseBindMatrices "
                 "count/type, animation sampler counts + time monotonicity + rotation unit checks, node "
                 "cycles, matrix+TRS exclusion, quaternion norms, material factor ranges, "
                 "texture/sampler/image references, embedded image magic vs mimeType + parsed "
                 "PNG/JPEG/WebP dimensions, EXT_texture_webp source resolution, triangle/vertex counts.")
    lines.append("- glTF source sets: same core checks with external `.bin`/image buffers resolved "
                 "relative to the `.gltf` (offline; remote URIs would be errors).")
    lines.append("- STL: Khronos glTF Validator is not applicable. Binary header count vs file size, "
                 "finite coordinates/normals, stored-normal agreement, exact degenerate count, exact "
                 "welded vertices, boundary/non-manifold/directed-inconsistent edges, shared-edge "
                 "components, bounds, signed volume.")
    lines.append("- Not covered: full official glTF JSON Schema, Khronos registry severities, "
                 "visual/no-face review, rig deformation quality, loader/device performance, licence "
                 "re-verification (goat/sheep listing was HTTP 403 in the manifest pass).")
    lines.append(f"- Script: `validator-validate.py`; combined report: `validator-report.json`. "
                 "No public `app/js`, ledger, route, checkbox or existing review file was edited.")
    lines.append("")
    lines.append("## Gate conclusion")
    lines.append("")
    lines.append(summary["scope"]["gateConclusion"])
    lines.append("")
    (ROOT / "validator-report.md").write_text("\n".join(lines))

    print(f"units={len(units)} pass={summary['scope']['pass']} fail={summary['scope']['fail']} "
          f"errors={summary['scope']['totalErrors']} warnings={summary['scope']['totalWarnings']}")
    for u in units:
        print(f"{u['structuralVerdict']:4} {u['id']:28} errors={u['errorCount']} warnings={u['warningCount']} "
              f"sha256={u['manifest']['mainFile'].get('sha256')}")
    return 0 if summary["scope"]["fail"] == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
