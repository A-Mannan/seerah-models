/* Figure-based crowd geometry: bakes the decided FIGURE form (long static
   qamīṣ + accepted turban, or mailed kit) into the instanced parts the crowd
   system already drives (body, one leg per side, one arm). No faces, no new
   identities; counts and the crowd update stay untouched.
   Each source mesh is transformed into root space, decimated on its own
   (never welded across meshes), then concatenated — so turban, skin, cloth
   and iron keep their own colours and silhouettes. */
(function () {
  'use strict';
  if (!window.THREE || !window.FIGURE) return;
  var T = THREE;
  var cache = {};

  function decimateOne(geo, cell0, target) {
    var pos = geo.attributes.position, col = geo.attributes.color, idx = geo.index;
    if (!pos || !idx) return geo;
    geo.computeBoundingBox();
    var diag = geo.boundingBox.getSize(new T.Vector3()).length() || 0.1;
    var c = Math.min(cell0, diag / 16);
    var guard = 0;
    while (guard++ < 22) {
      var cells = new Map(), remap = new Uint32Array(pos.count), outPos = [], outCol = col ? [] : null;
      for (var i = 0; i < pos.count; i++) {
        var x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        var key = Math.round(x / c) + ',' + Math.round(y / c) + ',' + Math.round(z / c);
        var slot = cells.get(key);
        if (slot === undefined) {
          slot = outPos.length / 3;
          cells.set(key, slot);
          outPos.push(x, y, z);
          if (outCol) outCol.push(col.getX(i), col.getY(i), col.getZ(i));
        }
        remap[i] = slot;
      }
      var tris = [], seen = new Set();
      for (var t = 0; t < idx.count; t += 3) {
        var a = remap[idx.getX(t)], b = remap[idx.getX(t + 1)], d = remap[idx.getX(t + 2)];
        if (a === b || b === d || a === d) continue;
        var k = a < b ? (b < d ? a + ',' + b + ',' + d : (a < d ? a + ',' + d + ',' + b : d + ',' + a + ',' + b))
          : (a < d ? b + ',' + a + ',' + d : (b < d ? b + ',' + d + ',' + a : d + ',' + b + ',' + a));
        if (seen.has(k)) continue;
        seen.add(k);
        tris.push(a, b, d);
      }
      if (tris.length / 3 <= Math.max(target, 160) || c > 0.4) {
        var g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(outPos, 3));
        if (outCol) g.setAttribute('color', new T.Float32BufferAttribute(outCol, 3));
        g.setIndex(tris);
        g.computeVertexNormals();
        return g;
      }
      c *= 1.25;
    }
    return geo;
  }

  function meshSet(roots, excludeRoots) {
    var out = [], excl = new Set();
    (excludeRoots || []).forEach(function (r) { if (!r) return; r.traverse(function (o) { excl.add(o); }); });
    (roots || []).forEach(function (r) {
      if (!r) return;
      r.traverse(function (o) { if (o.isMesh && !excl.has(o)) out.push(o); });
    });
    return out;
  }

  function bakeMeshes(fig, meshes, budget, cell) {
    fig.root.updateMatrixWorld(true);
    var inv = new T.Matrix4().copy(fig.root.matrixWorld).invert();
    var total = 0;
    meshes.forEach(function (m) { total += m.geometry.index ? m.geometry.index.count / 3 : m.geometry.attributes.position.count / 3; });
    var P = [], C = [], I = [], off = 0, anyColor = false;
    meshes.forEach(function (m) {
      var g = m.geometry.clone();
      var mx = new T.Matrix4().multiplyMatrices(inv, m.matrixWorld);
      g.applyMatrix4(mx);
      if (!g.attributes.color) {
        var colAttr = [], p0 = g.attributes.position;
        var mc = (Array.isArray(m.material) ? m.material[0] : m.material) && m.material.color;
        var cr = mc ? mc.r : 1, cg = mc ? mc.g : 1, cb = mc ? mc.b : 1;
        for (var i = 0; i < p0.count; i++) colAttr.push(cr, cg, cb);
        g.setAttribute('color', new T.Float32BufferAttribute(colAttr, 3));
      }
      anyColor = true;
      /* every soldier is the battle-figure-craft FIGURE at full detail: the
         vertex-cluster decimation was dropped because it ate the turban
         wrap, shamlah and qamīṣ silhouette. Keep every authored vertex. */
      var pa = g.attributes.position, ca = g.attributes.color, ia = g.index;
      for (var j = 0; j < pa.count; j++) { P.push(pa.getX(j), pa.getY(j), pa.getZ(j)); C.push(ca.getX(j), ca.getY(j), ca.getZ(j)); }
      for (var t = 0; t < ia.count; t++) I.push(ia.getX(t) + off);
      off += pa.count;
    });
    var out = new T.BufferGeometry();
    out.setAttribute('position', new T.Float32BufferAttribute(P, 3));
    if (anyColor) out.setAttribute('color', new T.Float32BufferAttribute(C, 3));
    out.setIndex(I);
    out.computeVertexNormals();
    return out;
  }

  function parts(kit, lite) {
    /* lite and full share one exact bake: a soldier is never a cheaper
       stand-in of the crafted figure. */
    var key = kit;
    if (cache[key]) return cache[key];
    var fig = FIGURE.make({ kit: kit });
    FIGURE.pose(fig, { action: 'idle', time: 0, distance: 0, reducedMotion: true, heightAt: function () { return 0; } });
    var limbL = fig.limbs[0], limbR = fig.limbs[1];
    var limbRoots = fig.limbs.flatMap(function (l) { return [l.thigh, l.shin, l.foot, l.shoulder, l.elbow, l.grip]; });
    var hipsY = fig.hips.position.y;
    var shoulderWorld = limbR.shoulder.getWorldPosition(new T.Vector3());
    var hipWorld = fig.hips.getWorldPosition(new T.Vector3());

    var budget = lite ? { torso: 700, leg: 180, arm: 120 } : { torso: 1400, leg: 300, arm: 200 };
    var bw = lite ? 0.013 : 0.008;
    var torso = bakeMeshes(fig, meshSet([fig.hips, fig.torso], limbRoots.concat(fig.equipment ? Object.values(fig.equipment) : [])), budget.torso, bw);
    var legL = bakeMeshes(fig, meshSet([limbL.thigh, limbL.shin, limbL.foot]), budget.leg, bw);
    var legR = bakeMeshes(fig, meshSet([limbR.thigh, limbR.shin, limbR.foot]), budget.leg, bw);
    var arm = bakeMeshes(fig, meshSet([limbR.shoulder, limbR.elbow], fig.equipment ? Object.values(fig.equipment) : []), budget.arm, bw);
    legL.translate(0, -hipsY, 0);
    legR.translate(0, -hipsY, 0);
    arm.translate(-shoulderWorld.x, -shoulderWorld.y, -shoulderWorld.z);

    var out = {
      man: torso, legL: legL, legR: legR, arm: arm,
      hipY: hipsY, shY: shoulderWorld.y, legX: Math.abs(hipWorld.x) + 0.101, armX: shoulderWorld.x,
      triangles: {
        man: torso.index.count / 3, leg: legL.index.count / 3,
        arm: arm.index.count / 3,
        total: torso.index.count / 3 + 2 * (legL.index.count / 3) + 2 * (arm.index.count / 3)
      }
    };
    cache[key] = out;
    return out;
  }

  window.FIGURE_CROWD = { parts: parts, cache: cache };
})();
