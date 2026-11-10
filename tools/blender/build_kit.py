"""Author every kit named in kits.json, from hand-tuned cross-sections.

    ~/opt/blender/blender --background --python tools/blender/build_kit.py

The previous pass spent its triangles on noise: a random radial wobble and a
rotated ring on every station. At maquette distance that reads as a lumpy
potato, not as a carved animal. This pass spends the same triangles on
silhouette and on clean section flow instead:

  * every station list is resampled through a Catmull-Rom spline, so a form is
    a curve rather than a chain of cones;
  * sections are superellipses at low eccentricity (2.0-2.2), enough to keep
    a barrel from looking like a pipe and not enough to facet it;
  * organic parts are smooth-shaded and the exporter splits vertices by corner
    normal, so hard tack and hooves stay hard while hide and cloth stay soft;
  * proportions are the real ones — a 1.75 m withers horse, a 2.1 m camel with
    the hump on the dorsal line, a 1.55 m warrior whose shoulders are wider
    than his chest is deep.

Frame: Blender Z-up, metres, +x forward for the mounts. The champion faces
-y (the engine's +z). Every shell is closed; the head gate requires it.
"""
import math
import os
import sys

import bpy
import bmesh
from mathutils import Vector

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "kit.blend")
TAU = math.pi * 2.0


def h2(x, y):
    """Deterministic hash in [0, 1) — kept for names and seeds only."""
    s = math.sin(x * 127.1 + y * 311.7) * 43758.5453
    return s - math.floor(s)


# ---------------------------------------------------------------- geometry

class Part:
    """One object's shells, in kit metres. Add many, emit one mesh."""

    def __init__(self):
        self.verts = []
        self.faces = []

    def add(self, verts, faces):
        off = len(self.verts)
        self.verts.extend(tuple(v) for v in verts)
        self.faces.extend(tuple(off + i for i in f) for f in faces)

    def object(self, name, collection, origin=(0.0, 0.0, 0.0), smooth=True):
        if not self.faces:
            raise SystemExit("part %s has no faces" % name)
        ox, oy, oz = origin
        local = [(v[0] - ox, v[1] - oy, v[2] - oz) for v in self.verts]
        me = bpy.data.meshes.new(name)
        me.from_pydata(local, [], self.faces)
        me.validate(verbose=False)
        bm = bmesh.new()
        bm.from_mesh(me)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        bm.to_mesh(me)
        bm.free()
        for poly in me.polygons:
            poly.use_smooth = bool(smooth)
        me.update()
        obj = bpy.data.objects.new(name, me)
        obj.location = (ox, oy, oz)
        collection.objects.link(obj)
        return obj


def _tangent(path, i):
    if i == 0:
        t = path[1] - path[0]
    elif i == len(path) - 1:
        t = path[-1] - path[-2]
    else:
        t = path[i + 1] - path[i - 1]
    if t.length < 1e-9:
        return Vector((1.0, 0.0, 0.0))
    return t.normalized()


def _frame(path, i, vert=False):
    """Section axes. vert: cross-sections horizontal (x/y), for upright forms.

    Otherwise y is the width and the second axis is perpendicular to the path,
    which is what a quadruped's body and neck need.
    """
    if vert:
        return Vector((1.0, 0.0, 0.0)), Vector((0.0, 1.0, 0.0))
    t = _tangent(path, i)
    u = Vector((0.0, 1.0, 0.0))
    v = t.cross(u)
    if v.length < 1e-6:
        v = Vector((0.0, 0.0, 1.0))
    return u, v.normalized()


def _sup(ca, sa, n):
    if n == 2.0:
        return ca, sa
    return (math.copysign(abs(ca) ** (2.0 / n), ca),
            math.copysign(abs(sa) ** (2.0 / n), sa))


def _loft(part, rings, sides, caps):
    vs = []
    for ring in rings:
        vs.extend(ring)
    fs = []
    for i in range(len(rings) - 1):
        for j in range(sides):
            j2 = (j + 1) % sides
            a = i * sides + j
            b = i * sides + j2
            c = (i + 1) * sides + j2
            d = (i + 1) * sides + j
            fs.append((a, b, c, d))
    if caps[0]:
        c0 = len(vs)
        vs.append(tuple(sum(p[k] for p in rings[0]) / sides for k in range(3)))
        for j in range(sides):
            fs.append((c0, (j + 1) % sides, j))
    if caps[1]:
        base = (len(rings) - 1) * sides
        c1 = len(vs)
        vs.append(tuple(sum(p[k] for p in rings[-1]) / sides for k in range(3)))
        for j in range(sides):
            fs.append((c1, base + j, base + (j + 1) % sides))
    part.add(vs, fs)


def cr(p0, p1, p2, p3, u):
    """Catmull-Rom, one scalar."""
    u2 = u * u
    u3 = u2 * u
    return 0.5 * ((2.0 * p1) + (-p0 + p2) * u
                  + (2.0 * p0 - 5.0 * p1 + 4.0 * p2 - p3) * u2
                  + (-p0 + 3.0 * p1 - 3.0 * p2 + p3) * u3)


def resample(rows, n):
    """Resample a station table through Catmull-Rom, endpoint to endpoint."""
    m = len(rows)
    if n < 2 or m < 2:
        return [tuple(r) for r in rows]
    out = []
    for k in range(n):
        t = (m - 1) * k / float(n - 1)
        i = min(m - 2, int(math.floor(t)))
        u = t - i
        r0 = rows[max(0, i - 1)]
        r1 = rows[i]
        r2 = rows[min(m - 1, i + 1)]
        r3 = rows[min(m - 1, i + 2)]
        out.append(tuple(cr(r0[j], r1[j], r2[j], r3[j], u)
                         for j in range(len(rows[0]))))
    return out


def tube(part, path, radii, sides=10, low=None, top=None, shape=None,
         caps=(True, True), vert=False, phase=0.0):
    """A closed spline loft. low: belly factor below the section centre.
    top: extra lift on the upper half (withers, hump, crest). shape: the
    superellipse exponent per station."""
    pts = [Vector(p) for p in path]
    n = len(pts)
    lows = low if low is not None else [1.0] * n
    tops = top if top is not None else [0.0] * n
    shapes = shape if shape is not None else [2.0] * n
    rings = []
    for i in range(n):
        u, v = _frame(pts, i, vert)
        ry = max(0.004, radii[i][0])
        rz = max(0.004, radii[i][1])
        lo = max(0.25, min(1.35, lows[i]))
        tp = max(0.0, tops[i])
        ring = []
        for j in range(sides):
            a = TAU * j / sides + phase
            ca, sa = math.cos(a), math.sin(a)
            sx, sy = _sup(ca, sa, shapes[i])
            h = rz * sy * (lo if sy < 0 else 1.0) + tp * max(0.0, sy)
            q = pts[i] + u * (ry * sx) + v * h
            ring.append((q.x, q.y, q.z))
        rings.append(ring)
    _loft(part, rings, sides, caps)


def bar(part, path, half_w, half_h, caps=(True, True), vert=False):
    """A four-sided loft: straps, pads, cloth edges, a mane blade."""
    pts = [Vector(p) for p in path]
    n = len(pts)
    ws = half_w if isinstance(half_w, (list, tuple)) else [half_w] * n
    hs = half_h if isinstance(half_h, (list, tuple)) else [half_h] * n
    rings = []
    for i in range(n):
        u, v = _frame(pts, i, vert)
        ring = [pts[i] - u * ws[i] - v * hs[i], pts[i] + u * ws[i] - v * hs[i],
                pts[i] + u * ws[i] + v * hs[i], pts[i] - u * ws[i] + v * hs[i]]
        rings.append([(q.x, q.y, q.z) for q in ring])
    _loft(part, rings, 4, caps)


def box(part, center, size):
    cx, cy, cz = center
    sx, sy, sz = (s * 0.5 for s in size)
    v = [(cx - sx, cy - sy, cz - sz), (cx + sx, cy - sy, cz - sz),
         (cx + sx, cy + sy, cz - sz), (cx - sx, cy + sy, cz - sz),
         (cx - sx, cy - sy, cz + sz), (cx + sx, cy - sy, cz + sz),
         (cx + sx, cy + sy, cz + sz), (cx - sx, cy + sy, cz + sz)]
    f = [(0, 1, 2, 3), (7, 6, 5, 4), (0, 4, 5, 1), (1, 5, 6, 2),
         (2, 6, 7, 3), (3, 7, 4, 0)]
    part.add(v, f)


def cone(part, base, apex, radius, sides=6, phase=0.0):
    b, a = Vector(base), Vector(apex)
    axis = a - b
    u = Vector((0.0, 1.0, 0.0))
    v = axis.normalized().cross(u)
    if v.length < 1e-6:
        v = Vector((0.0, 0.0, 1.0))
    v.normalize()
    ring = []
    for j in range(sides):
        ang = TAU * j / sides + phase
        q = b + u * (radius * math.cos(ang)) + v * (radius * math.sin(ang))
        ring.append((q.x, q.y, q.z))
    vs = ring + [(a.x, a.y, a.z), (b.x, b.y, b.z)]
    ai, bi = sides, sides + 1
    fs = []
    for j in range(sides):
        fs.append((ai, (j + 1) % sides, j))
        fs.append((bi, j, (j + 1) % sides))
    part.add(vs, fs)


def ring(part, x, cy, cz, ry, rz, r, n=8, m=2):
    """A closed band around a barrel section in the y/z plane: a girth."""
    vs = []
    for i in range(n):
        a = TAU * i / n
        py, pz = cy + ry * math.cos(a), cz + rz * math.sin(a)
        nx, nz = math.cos(a) / max(ry, 1e-6), math.sin(a) / max(rz, 1e-6)
        ln = math.hypot(nx, nz) or 1.0
        nx, nz = nx / ln, nz / ln
        for j in range(m):
            b = TAU * j / m
            cb = r * math.cos(b)
            vs.append((x + r * math.sin(b), py + cb * nx, pz + cb * nz))
    fs = []
    for i in range(n):
        for j in range(m):
            a0 = (i % n) * m + j
            a1 = (i % n) * m + (j + 1) % m
            b0 = ((i + 1) % n) * m + j
            b1 = ((i + 1) % n) * m + (j + 1) % m
            fs.append((a0, a1, b1, b0))
    part.add(vs, fs)


def collection(name):
    c = bpy.data.collections.new(name)
    bpy.context.scene.collection.children.link(c)
    return c


# ---------------------------------------------------------------- horse

# x, z, half-width (y), half-height (z), belly factor, crest lift.
# A 1.75 m withers, 1.07 m belly, 2.07 m poll: the barrel is deep and short,
# the neck rises out of the shoulder rather than standing on the back.
HORSE_STATIONS = [
    (-0.85, 1.545, 0.045, 0.055, 1.00, 0.000),
    (-0.78, 1.475, 0.160, 0.185, 0.92, 0.030),
    (-0.66, 1.435, 0.270, 0.250, 0.90, 0.020),
    (-0.46, 1.415, 0.315, 0.280, 0.945, 0.000),
    (-0.24, 1.375, 0.330, 0.300, 0.925, 0.000),
    (0.02, 1.355, 0.335, 0.315, 0.925, 0.000),
    (0.26, 1.365, 0.330, 0.320, 0.930, 0.005),
    (0.48, 1.400, 0.295, 0.315, 0.950, 0.020),
    (0.60, 1.450, 0.245, 0.300, 0.980, 0.045),
    (0.72, 1.520, 0.195, 0.235, 1.00, 0.010),
    (0.82, 1.600, 0.165, 0.210, 1.00, 0.020),
    (0.92, 1.700, 0.145, 0.175, 1.00, 0.020),
    (1.01, 1.800, 0.125, 0.145, 1.00, 0.015),
    (1.08, 1.890, 0.110, 0.120, 1.00, 0.010),
    (1.13, 1.970, 0.095, 0.100, 1.00, 0.000),
    (1.17, 2.030, 0.080, 0.085, 1.00, 0.000),
]
# poll to lip: a wedge with a jowl, not a box and not the neck dissolving out
HORSE_HEAD = [
    (1.20, 2.04, 0.088, 0.095, 1.02),
    (1.30, 2.02, 0.105, 0.115, 1.10),
    (1.42, 1.97, 0.115, 0.125, 1.22),
    (1.53, 1.91, 0.100, 0.105, 1.18),
    (1.64, 1.86, 0.082, 0.088, 1.10),
    (1.73, 1.83, 0.060, 0.064, 1.00),
    (1.79, 1.80, 0.040, 0.044, 0.95),
]
HORSE_MANE = [(0.62, 0.0, 1.83), (0.76, 0.0, 1.92), (0.90, 0.0, 2.03),
              (1.03, 0.0, 2.11), (1.14, 0.0, 2.16)]
HORSE_TAIL = [(-0.86, 1.55), (-0.94, 1.36), (-0.98, 1.10),
              (-0.94, 0.84), (-0.88, 0.64)]
HORSE_TAIL_R = [(0.060, 0.055), (0.085, 0.080), (0.100, 0.095),
                (0.080, 0.078), (0.035, 0.040)]


def horse_kit(coll, prefix, sides, hero, rings):
    hide = Part()
    st = resample(HORSE_STATIONS, rings)
    tube(hide, [(s[0], 0.0, s[1]) for s in st], [(s[2], s[3]) for s in st],
         sides=sides, low=[s[4] for s in st], top=[s[5] for s in st],
         shape=[2.18] * len(st))
    tube(hide, [(x, 0.0, z) for x, z in HORSE_TAIL], HORSE_TAIL_R,
         sides=6 if hero else 5, vert=True)
    for s in (-1, 1):
        cone(hide, (1.20, s * 0.054, 2.12), (1.17, s * 0.070, 2.24),
             0.030 if hero else 0.026, 5)
    hide.object(prefix + "_body", coll, smooth=True)

    head_st = resample(HORSE_HEAD, 12 if hero else 8)
    head = Part()
    tube(head, [(s[0], 0.0, s[1]) for s in head_st],
         [(s[2], s[3]) for s in head_st],
         sides=10 if hero else 8, low=[s[4] for s in head_st],
         shape=[2.12] * len(head_st))
    head.object(prefix + "_head", coll, smooth=True)

    mane = Part()
    bar(mane, HORSE_MANE, [0.022, 0.030, 0.034, 0.034, 0.028, 0.018],
        [0.050, 0.075, 0.090, 0.090, 0.070, 0.035])
    if hero:
        bar(mane, [(1.17, 0.0, 2.14), (1.22, 0.0, 2.10), (1.25, 0.0, 2.03)],
            [0.032, 0.026, 0.012], [0.045, 0.035, 0.014])
    mane.object(prefix + "_mane", coll, smooth=True)

    tack = Part()
    # saddle pad follows the back into the dip behind the withers
    bar(tack, [(-0.42, 0.0, 1.700), (-0.23, 0.0, 1.698), (-0.02, 0.0, 1.692),
               (0.18, 0.0, 1.700), (0.36, 0.0, 1.726)],
        [0.200, 0.248, 0.255, 0.240, 0.185], 0.016)
    tube(tack, [(-0.29, 0.0, 1.735), (-0.10, 0.0, 1.742), (0.10, 0.0, 1.742),
                (0.22, 0.0, 1.730)],
         [(0.120, 0.034), (0.135, 0.040), (0.130, 0.040), (0.105, 0.032)],
         sides=8, shape=[2.1] * 4)
    ring(tack, 0.06, 0.0, 1.360, 0.340, 0.315, 0.012, n=8, m=2)
    bar(tack, [(0.62, 0.0, 1.48), (0.70, 0.0, 1.38), (0.74, 0.0, 1.28)],
        0.175, 0.012)
    # bridle: noseband, browband, two cheek straps
    box(tack, (1.62, 0.0, 1.875), (0.030, 0.135, 0.020))
    box(tack, (1.30, 0.0, 2.030), (0.030, 0.165, 0.020))
    for s in (-1, 1):
        bar(tack, [(1.31, s * 0.080, 2.025), (1.47, s * 0.075, 1.950),
                   (1.61, s * 0.068, 1.885)], 0.010, 0.014)
    if hero:
        for s in (-1, 1):
            tube(tack, [(-0.33, s * 0.330, 1.620), (-0.35, s * 0.355, 1.520),
                        (-0.33, s * 0.345, 1.430)],
                 [(0.075, 0.060), (0.085, 0.070), (0.065, 0.050)],
                 sides=6, shape=[2.2] * 3)
    tack.object(prefix + "_tack", coll, smooth=False)


def horse_leg_kit(coll, prefix, hero):
    limb = Part()
    if hero:
        tube(limb, [(0.0, 0.0, 0.20), (0.018, 0.0, -0.18), (-0.006, 0.0, -0.50),
                    (0.018, 0.0, -0.72), (-0.010, 0.0, -1.02), (0.010, 0.0, -1.16),
                    (0.014, 0.0, -1.20)],
             [(0.135, 0.145), (0.098, 0.105), (0.070, 0.076), (0.052, 0.058),
              (0.046, 0.052), (0.050, 0.056), (0.058, 0.064)],
             sides=8, shape=[2.1] * 7)
        hoof = Part()
        tube(hoof, [(0.014, 0.0, -1.19), (0.020, 0.0, -1.24), (0.022, 0.0, -1.29)],
             [(0.062, 0.070), (0.078, 0.086), (0.088, 0.096)],
             sides=6, shape=[2.0] * 3)
    else:
        tube(limb, [(0.0, 0.0, 0.18), (0.016, 0.0, -0.40), (-0.006, 0.0, -0.74),
                    (0.012, 0.0, -1.20)],
             [(0.125, 0.135), (0.068, 0.074), (0.050, 0.056), (0.058, 0.064)],
             sides=6, shape=[2.1] * 4)
        hoof = Part()
        tube(hoof, [(0.012, 0.0, -1.18), (0.018, 0.0, -1.24), (0.020, 0.0, -1.29)],
             [(0.060, 0.068), (0.076, 0.084), (0.086, 0.094)],
             sides=4, shape=[2.0] * 3)
    limb.object(prefix + "_limb", coll, smooth=True)
    hoof.object(prefix + "_hoof", coll, smooth=False)


# ---------------------------------------------------------------- camel

# x, z, half-width (y), half-height (z), belly factor, hump lift.
# The hump is the dorsal line: 2.10 m at the crest, a saddle dip at 1.78 m,
# the belly at 1.06 m. The neck is a separate rigged part for the hero.
CAMEL_STATIONS = [
    (-1.05, 1.36, 0.050, 0.070, 1.00, 0.000),
    (-0.98, 1.42, 0.170, 0.190, 1.00, 0.000),
    (-0.86, 1.46, 0.270, 0.250, 0.985, 0.010),
    (-0.70, 1.45, 0.320, 0.290, 0.950, 0.030),
    (-0.52, 1.42, 0.340, 0.330, 0.880, 0.120),
    (-0.34, 1.42, 0.340, 0.380, 0.800, 0.250),
    (-0.18, 1.44, 0.330, 0.380, 0.780, 0.300),
    (-0.02, 1.42, 0.330, 0.370, 0.820, 0.180),
    (0.14, 1.40, 0.330, 0.360, 0.860, 0.020),
    (0.32, 1.41, 0.340, 0.360, 0.900, 0.000),
    (0.52, 1.44, 0.320, 0.340, 0.930, 0.000),
    (0.68, 1.47, 0.270, 0.290, 0.950, 0.000),
    (0.80, 1.50, 0.200, 0.230, 1.000, 0.000),
]
CAMEL_NECK = [
    (0.72, 1.60, 0.200, 0.220),
    (0.86, 1.78, 0.185, 0.200),
    (0.98, 1.97, 0.165, 0.180),
    (1.08, 2.15, 0.145, 0.160),
    (1.15, 2.30, 0.125, 0.135),
    (1.20, 2.42, 0.110, 0.115),
]
CAMEL_HEAD = [
    (1.24, 2.43, 0.105, 0.115, 1.00),
    (1.34, 2.42, 0.120, 0.130, 1.06),
    (1.44, 2.39, 0.115, 0.125, 1.14),
    (1.54, 2.34, 0.100, 0.105, 1.12),
    (1.63, 2.29, 0.085, 0.090, 1.06),
    (1.70, 2.25, 0.065, 0.070, 1.00),
    (1.75, 2.22, 0.045, 0.050, 0.95),
]
CAMEL_TAIL = [(-1.03, 1.42), (-1.10, 1.26), (-1.12, 1.08), (-1.07, 0.96)]
CAMEL_TAIL_R = [(0.050, 0.055), (0.045, 0.048), (0.038, 0.040), (0.020, 0.024)]


def camel_legs(part, sides, hero):
    """Padded two-toe feet; the front knee folds forward, the hock back."""
    for x, rear in ((0.56, False), (-0.56, True)):
        for y in (0.19, -0.19):
            if hero:
                tube(part, [(x, y, 1.38), (x + (0.01 if rear else -0.015), y, 1.10),
                            (x + (0.02 if rear else -0.03), y, 0.82),
                            (x + (0.05 if rear else 0.00), y, 0.44),
                            (x, y, 0.16)],
                     [(0.140, 0.150), (0.105, 0.112), (0.075, 0.080),
                      (0.060, 0.064), (0.075, 0.080)],
                     sides=sides, shape=[2.1] * 5)
                box(part, (x + 0.03, y, 0.075), (0.20, 0.17, 0.10))
            else:
                tube(part, [(x, y, 1.36), (x + (0.015 if rear else -0.02), y, 0.96),
                            (x + (0.04 if rear else 0.00), y, 0.52),
                            (x, y, 0.14)],
                     [(0.125, 0.135), (0.085, 0.090), (0.062, 0.066),
                      (0.072, 0.078)],
                     sides=sides, shape=[2.1] * 4)
                box(part, (x + 0.03, y, 0.070), (0.19, 0.16, 0.09))


def camel_kit(coll, prefix, sides, hero):
    body = Part()
    st = resample(CAMEL_STATIONS, 26 if hero else 15)
    tube(body, [(s[0], 0.0, s[1]) for s in st], [(s[2], s[3]) for s in st],
         sides=sides, low=[s[4] for s in st], top=[s[5] for s in st],
         shape=[2.18] * len(st))
    tube(body, [(x, 0.0, z) for x, z in CAMEL_TAIL], CAMEL_TAIL_R,
         sides=6 if hero else 4, vert=True)
    if not hero:
        camel_legs(body, sides=5, hero=False)

    if hero:
        neck = Part()
        ns = resample(CAMEL_NECK, 16)
        tube(neck, [(s[0], 0.0, s[1]) for s in ns], [(s[2], s[3]) for s in ns],
             sides=sides, shape=[2.15] * len(ns))
        hs = resample(CAMEL_HEAD, 10)
        tube(neck, [(s[0], 0.0, s[1]) for s in hs], [(s[2], s[3]) for s in hs],
             sides=sides, low=[s[4] for s in hs], shape=[2.1] * len(hs))
        # the pendulous upper lip — the shape that says camel at any distance
        tube(neck, [(1.72, 0.0, 2.215), (1.75, 0.0, 2.18), (1.72, 0.0, 2.155)],
             [(0.052, 0.038), (0.060, 0.045), (0.030, 0.024)],
             sides=6, vert=True)
        for s in (-1, 1):
            cone(neck, (1.28, s * 0.060, 2.46), (1.26, s * 0.076, 2.55),
                 0.030, 5)
        neck.object(prefix + "_neck", coll, origin=(0.88, 0.0, 1.72),
                    smooth=True)
    else:
        ns = resample(CAMEL_NECK, 8)
        tube(body, [(s[0], 0.0, s[1]) for s in ns], [(s[2], s[3]) for s in ns],
             sides=7, shape=[2.15] * len(ns))
        hs = resample(CAMEL_HEAD, 6)
        tube(body, [(s[0], 0.0, s[1]) for s in hs], [(s[2], s[3]) for s in hs],
             sides=7, low=[s[4] for s in hs], shape=[2.1] * len(hs))
        tube(body, [(1.72, 0.0, 2.215), (1.75, 0.0, 2.18), (1.72, 0.0, 2.155)],
             [(0.052, 0.038), (0.060, 0.045), (0.030, 0.024)],
             sides=4, vert=True)
        for s in (-1, 1):
            cone(body, (1.28, s * 0.060, 2.46), (1.26, s * 0.076, 2.55),
                 0.026, 4)
    body.object(prefix + "_body", coll, smooth=True)

    packs = Part()
    for s in (-1, 1):
        tube(packs, [(-0.30, s * 0.325, 1.56), (-0.31, s * 0.365, 1.44),
                     (-0.30, s * 0.340, 1.32)],
             [(0.160, 0.110), (0.185, 0.135), (0.150, 0.100)],
             sides=8 if hero else 6, shape=[2.3] * 3)
    packs.object(prefix + "_packs", coll, smooth=True)

    tack = Part()
    if hero:
        bar(tack, [(-0.60, 0.0, 1.86), (-0.40, 0.0, 2.02), (-0.22, 0.0, 2.20),
                   (-0.16, 0.0, 2.22), (0.00, 0.0, 2.04), (0.20, 0.0, 1.82)],
            0.032, 0.020)
        ring(tack, -0.30, 0.0, 1.42, 0.345, 0.380, 0.013, n=8, m=2)
        box(tack, (1.63, 0.0, 2.345), (0.030, 0.135, 0.020))
    else:
        bar(tack, [(-0.55, 0.0, 1.86), (-0.25, 0.0, 2.18), (0.02, 0.0, 2.02),
                   (0.22, 0.0, 1.82)], 0.028, 0.018)
        ring(tack, -0.28, 0.0, 1.42, 0.340, 0.370, 0.012, n=6, m=2)
        box(tack, (1.63, 0.0, 2.345), (0.030, 0.125, 0.020))
    tack.object(prefix + "_tack", coll, smooth=False)


# ---------------------------------------------------------------- champion

# x lean, z, half-width (x), half-depth (y), hem kick. The warrior's column:
# 0.47 m shoulders, 0.33 m waist, a robe that falls to the shin, and a chest
# deeper than the waist but never deeper than it is wide.
CAST_ROBE = [
    (0.000, 0.420, 0.250, 0.180, 0.030),
    (0.000, 0.500, 0.243, 0.174, 0.015),
    (0.001, 0.610, 0.228, 0.162, 0.005),
    (0.003, 0.720, 0.212, 0.150, 0.000),
    (0.005, 0.830, 0.198, 0.140, 0.000),
    (0.007, 0.910, 0.190, 0.136, 0.000),
    (0.009, 0.990, 0.198, 0.142, 0.000),
    (0.010, 1.060, 0.212, 0.150, 0.000),
    (0.012, 1.120, 0.226, 0.157, 0.000),
    (0.013, 1.165, 0.236, 0.160, 0.000),
    (0.013, 1.195, 0.200, 0.146, 0.000),
]
def cast_arm_kit(coll):
    sleeve = Part()
    tube(sleeve, [(0.0, 0.0, 0.045), (0.0, -0.004, -0.075),
                  (0.0, -0.014, -0.195), (0.0, -0.030, -0.300)],
         [(0.082, 0.082), (0.073, 0.073), (0.062, 0.062), (0.055, 0.055)],
         sides=8, shape=[2.05] * 4)
    sleeve.object("cast_arm_sleeve", coll, smooth=True)

    forearm = Part()
    tube(forearm, [(0.0, -0.032, -0.290), (0.0, -0.043, -0.400),
                   (0.0, -0.050, -0.510)],
         [(0.050, 0.050), (0.044, 0.044), (0.038, 0.038)],
         sides=8, shape=[2.0] * 3)
    # a carved mitt: knuckles forward, thumb-side swell, no fingers modelled
    tube(forearm, [(0.0, -0.050, -0.525), (0.0, -0.043, -0.570),
                   (0.0, -0.025, -0.605), (0.0, -0.010, -0.625)],
         [(0.041, 0.045), (0.047, 0.052), (0.044, 0.047), (0.024, 0.028)],
         sides=6, shape=[2.1] * 4)
    forearm.object("cast_arm_forearm", coll, smooth=True)


def cast_body_kit(coll):
    robe_st = resample(CAST_ROBE, 20)
    robe = Part()
    tube(robe, [(s[0], 0.0, s[1]) for s in robe_st],
         [(s[2], s[3]) for s in robe_st], sides=12,
         shape=[2.12] * len(robe_st), vert=True)
    robe.object("cast_robe", coll, smooth=True)

    under = Part()
    # the shins, knee-bent: a forward break the robe hem clears
    for s in (-1, 1):
        tube(under, [(s * 0.088, 0.0, 0.470), (s * 0.094, -0.012, 0.360),
                     (s * 0.098, -0.030, 0.220), (s * 0.100, -0.045, 0.090)],
             [(0.080, 0.084), (0.067, 0.072), (0.056, 0.061), (0.050, 0.058)],
             sides=6, shape=[2.0] * 4, vert=True)
    under.object("cast_underlayer", coll, smooth=True)

    wrap = Part()
    # the hood: the head's whole upper volume — crown, sides, back — falling to
    # the collar, pushed a touch back so the face wedge shows under its front.
    # No egg, no beanie, no neck: a wrapped man's silhouette from every side.
    hood_st = resample([
        (0.000, 0.010, 1.195, 0.112, 0.112),
        (0.000, 0.014, 1.290, 0.122, 0.120),
        (0.000, 0.012, 1.390, 0.117, 0.114),
        (0.000, 0.005, 1.470, 0.092, 0.090),
        (0.000, -0.002, 1.520, 0.050, 0.052),
    ], 8)
    tube(wrap, [(s[0], s[1], s[2]) for s in hood_st],
         [(s[3], s[4]) for s in hood_st], sides=10,
         shape=[2.1] * len(hood_st), vert=True)
    # the brow edge: where the hood opens over the face, not a feature
    tube(wrap, [(0.0, -0.052, 1.315), (0.0, -0.050, 1.335)],
         [(0.114, 0.119), (0.115, 0.120)], sides=10,
         shape=[2.1, 2.1], vert=True)
    # the tail of the wrap falls at the back, over the collar
    bar(wrap, [(0.0, 0.085, 1.370), (0.0, 0.105, 1.310), (0.0, 0.112, 1.235)],
        [0.052, 0.044, 0.016], [0.016, 0.014, 0.008], vert=True)
    wrap.object("cast_headwrap", coll, smooth=True)

    head = Part()
    # the face wedge: a short, wide, rounded form under the front of the hood —
    # the only skin that shows. Nothing tall, nothing that stares.
    face_st = resample([
        (0.000, -0.050, 1.235, 0.062, 0.060),
        (0.000, -0.058, 1.300, 0.080, 0.076),
        (0.000, -0.055, 1.365, 0.078, 0.072),
        (0.000, -0.045, 1.420, 0.056, 0.050),
    ], 8)
    tube(head, [(s[0], s[1], s[2]) for s in face_st],
         [(s[3], s[4]) for s in face_st], sides=8,
         shape=[2.08] * len(face_st), vert=True)
    head.object("cast_head", coll, origin=(0.0, 0.0, 1.34), smooth=True)

    feet = Part()
    # belt: a band, not a box, around the waist
    tube(feet, [(0.0, 0.0, 0.895), (0.0, 0.0, 0.925)],
         [(0.198, 0.144), (0.198, 0.144)], sides=12,
         shape=[2.1, 2.1], vert=True)
    for s in (-1, 1):
        box(feet, (s * 0.092, -0.050, 0.038), (0.115, 0.225, 0.062))
        box(feet, (s * 0.092, -0.128, 0.022), (0.105, 0.070, 0.040))
    feet.object("cast_feet", coll, smooth=False)


# ---------------------------------------------------------------- assembly

def main():
    argv = sys.argv[sys.argv.index("--") + 1:] if "--" in sys.argv else []
    out = OUT
    for i, a in enumerate(argv):
        if a == "--out" and i + 1 < len(argv):
            out = argv[i + 1]

    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 1.0

    horse_kit(collection("horse_squad"), "horse_squad", sides=10, hero=False, rings=17)
    horse_kit(collection("horse_hero"), "horse_hero", sides=12, hero=True, rings=30)
    horse_leg_kit(collection("horse_leg"), "horse_leg", hero=False)
    horse_leg_kit(collection("horse_leg_hero"), "horse_leg_hero", hero=True)
    camel_kit(collection("camel_squad"), "camel_squad", sides=8, hero=False)
    camel_kit(collection("camel_hero"), "camel_hero", sides=12, hero=True)
    cast_body_kit(collection("cast_body"))
    cast_arm_kit(collection("cast_arm"))

    total = 0
    for obj in scene.objects:
        if obj.type != "MESH":
            continue
        me = obj.data
        me.calc_loop_triangles()
        n = len(me.loop_triangles)
        total += n
        print("  %-22s %5d tri  origin %s" % (obj.name, n, tuple(round(v, 3) for v in obj.location)))
    print("%d objects, %d triangles" % (len([o for o in scene.objects if o.type == "MESH"]), total))

    bpy.ops.wm.save_as_mainfile(filepath=out)
    print("wrote", out)


if __name__ == "__main__":
    main()
