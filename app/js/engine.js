/* seerah-models · shared battle engine.
   Everything a battle scene needs that is not Badr-specific: renderer boot,
   dawn sky and lights, heightfield terrain, prop builders (wells, ridge tents,
   rocks, scrub, palms, animals, arrows), the static merge, the instanced crowd
   with its gait, the label pass, the camera director (shot list, orbit,
   pinch), the phase clock and the particle systems. A battle module (badr.js)
   supplies layout, choreography and copy.
   Standing rules live in AGENTS.md: the Prophet ﷺ is never depicted; no figure
   shows a face; nothing pushes to GitHub without the owner. */
(function () {
  'use strict';
  var __vegRandomState=123456789; window.SCENE_CRAFT_RANDOM=function(){__vegRandomState=(Math.imul(1664525,__vegRandomState)+1013904223)>>>0;return __vegRandomState/4294967296;};
  var ENGINE = window.ENGINE = {};
  if (!window.THREE) return;

  /* ------------------------------ small utils */
  ENGINE.util = {
    easeIO: function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
    /* the derivative of easeIO: the instantaneous speed of a plan move */
    dEaseIO: function (t) { return t < 0.5 ? 12 * t * t : 3 * (2 - 2 * t) * (2 - 2 * t); },
    clamp01: function (t) { return Math.max(0, Math.min(1, t)); },
    hash2: function (x, y) { var s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); },
    smoothN: function (x, a, b) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  };
  var U = ENGINE.util;
  function vnoise(x, y) {
    var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
    var u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    var a = U.hash2(xi, yi), b = U.hash2(xi + 1, yi), c = U.hash2(xi, yi + 1), d = U.hash2(xi + 1, yi + 1);
    return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
  }
  function fbm(x, y, o) {
    var s = 0, a = 0.5, f = 1, i;
    for (i = 0; i < (o || 3); i++) { s += a * vnoise(x * f, y * f); f *= 2; a *= 0.5; }
    return s;
  }
  ENGINE.vnoise = vnoise;
  ENGINE.fbm = fbm;

  /* ------------------------------ renderer boot */
  ENGINE.boot = function (opts) {
    opts = opts || {};
    var canvas = document.getElementById('gl');
    var labelBox = document.getElementById('labels');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function fail() {
      var d = document.createElement('div');
      d.className = 'gl-fail';
      d.textContent = opts.failText || 'The 3D model needs WebGL.';
      var old = document.querySelector('.gl-fail'); if (old) old.remove();
      document.body.appendChild(d);
    }
    if (!window.THREE || !canvas) { fail(); return null; }
    var MOBILE = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) || window.innerWidth < 700;
    ENGINE.mobile = MOBILE;
    var renderer = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: !MOBILE,
      /* ask a dual-GPU machine for the discrete chip; the browser may ignore it */
      powerPreference: MOBILE ? 'default' : 'high-performance'
    });
    var BASE_PR = Math.min(window.devicePixelRatio || 1, MOBILE ? 1.5 : 2);
    renderer.setPixelRatio(BASE_PR);
    renderer.shadowMap.enabled = false; // no real-time shadows: grounding from geometry, grade from the dawn key
    renderer.shadowMap.type = THREE.PCFShadowMap;
    if (opts.grade !== false) {
      renderer.outputEncoding = THREE.sRGBEncoding;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = opts.exposure || 0.92;
    }
    renderer.setClearColor(opts.clear || 0x232936, 1);
    var scene = new THREE.Scene();
    scene.fog = opts.linearFog
      ? new THREE.Fog(opts.fogColor || 0x8a7355, opts.fogNear || 130, opts.fogFar || 460)
      : new THREE.FogExp2(opts.fogColor || 0xc39a6e, opts.fogDensity || (MOBILE ? 0.0046 : 0.0038));
    /* far 1500: the sky dome is r=620 around the origin and the camera can
       sit 300+ out, so the dome's far side used to cross the old 900 far
       plane and get clipped — the clear colour showed as a dark cap in the
       sky (the owner's 'spinning black wheel') */
    var camera = new THREE.PerspectiveCamera(opts.fov || 36, 1, 0.1, opts.far || 1500);
    return { canvas: canvas, labelBox: labelBox, reduce: reduce, MOBILE: MOBILE, renderer: renderer, scene: scene, camera: camera };
  };

  /* ------------------------------ dawn sky + lights */
  ENGINE.dawn = function (ctx, opts) {
    opts = opts || {};
    var scene = ctx.scene;
    var sunDir = new THREE.Vector3(opts.sunX || 64, opts.sunY || 34, opts.sunZ || -46).normalize();
    var skyMat = new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false,
      uniforms: {
        top: { value: new THREE.Color(opts.skyTop || 0x1a2740) },
        mid: { value: new THREE.Color(opts.skyMid || 0x5d6a7d) },
        bot: { value: new THREE.Color(opts.skyBot || 0xdfae7c) },
        sunDir: { value: sunDir.clone() },
        sunCol: { value: new THREE.Color(0xffdda8) }
      },
      vertexShader: 'varying vec3 vW; void main(){ vW = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
      fragmentShader: [
        'uniform vec3 top, mid, bot, sunCol; uniform vec3 sunDir; varying vec3 vW;',
        'void main(){',
        '  float h = clamp(vW.y * 1.05 + 0.09, 0.0, 1.0);',
        '  vec3 c = mix(bot, mid, smoothstep(0.00, 0.26, h));',
        '  c = mix(c, top, smoothstep(0.20, 0.95, h));',
        '  float d = max(dot(vW, sunDir), 0.0);',
        '  c += sunCol * pow(d, 42.0) * 0.8;',
        '  c += sunCol * pow(d, 5.0) * 0.12;',
        '  c = pow(c, vec3(0.4545));',
        '  gl_FragColor = vec4(c, 1.0);',
        '}'
      ].join('\n')
    });
    var skyDome = new THREE.Mesh(new THREE.SphereGeometry(620, 32, 20), skyMat);
    skyDome.castShadow = false; skyDome.receiveShadow = false;
    scene.add(skyDome);

    var starGeo = new THREE.BufferGeometry();
    var starPos = new Float32Array(520 * 3);
    var r1, r2;
    for (var s = 0; s < 520; s++) {
      r1 = SCENE_CRAFT_RANDOM() * Math.PI * 2;
      r2 = SCENE_CRAFT_RANDOM() * Math.PI * 0.42 + 0.16;
      starPos[s * 3] = Math.cos(r1) * Math.sin(r2) * 560;
      starPos[s * 3 + 1] = Math.cos(r2) * 520 + 40;
      starPos[s * 3 + 2] = Math.sin(r1) * Math.sin(r2) * 560;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    var stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xdfe4ee, size: 2.0, sizeAttenuation: false, transparent: true, opacity: 0.13, fog: false }));
    scene.add(stars);

    function softDisc(inner, outer, tint) {
      var c = document.createElement('canvas');
      c.width = c.height = 64;
      var g = c.getContext('2d');
      var gr = g.createRadialGradient(32, 32, 1, 32, 32, 31);
      gr.addColorStop(0, inner);
      gr.addColorStop(0.45, outer);
      gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
      var tex = new THREE.CanvasTexture(c);
      return new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, color: tint || 0xffffff });
    }
    var moonGlow = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), softDisc('rgba(226,232,244,0.16)', 'rgba(160,176,200,0.05)', 0xcfd8e6));
    moonGlow.position.set(-160, 62, -240); moonGlow.lookAt(0, 0, 0);
    scene.add(moonGlow);
    var moonDisk = new THREE.Mesh(new THREE.CircleGeometry(5.4, 26), new THREE.MeshBasicMaterial({ color: 0xe9edf5, transparent: true, opacity: 0.18, fog: false }));
    moonDisk.position.set(-160, 62, -240);
    moonDisk.lookAt(0, 0, 0);
    scene.add(moonDisk);

    var hemi = new THREE.HemisphereLight(0x8fa8c8, 0x4a3826, 0.52);
    scene.add(hemi);
    var sun = new THREE.DirectionalLight(0xffc089, 1.15);
    sun.position.set(opts.sunX || 64, opts.sunY || 34, opts.sunZ || -46);
    sun.castShadow = true;
    sun.shadow.mapSize.set(ctx.MOBILE ? 1024 : 2048, ctx.MOBILE ? 1024 : 2048);
    sun.shadow.camera.left = -72; sun.shadow.camera.right = 72;
    sun.shadow.camera.top = 72; sun.shadow.camera.bottom = -72;
    sun.shadow.camera.near = 5; sun.shadow.camera.far = 240;
    sun.shadow.bias = -0.0006;
    scene.add(sun); scene.add(sun.target);
    var fill = new THREE.DirectionalLight(0x7d8ea8, 0.3);
    fill.position.set(-40, 30, 40);
    scene.add(fill);
    var rim = new THREE.DirectionalLight(0xffd9b0, 0.4);
    rim.position.set(10, 14, 60);
    scene.add(rim);
    return { hemi: hemi, sun: sun, fill: fill, rim: rim, stars: stars, moonGlow: moonGlow, moonDisk: moonDisk };
  };

  /* ------------------------------ the build-q dawn sky.
     A vertex-gradient dome over a bright horizon, a low moon, stars and the
     four-light rig. Each battle passes its own palette; the shape is shared. */
  ENGINE.sky = function (ctx, opts) {
    opts = opts || {};
    var scene = ctx.scene, MOBILE = ctx.MOBILE;
    var R = opts.radius || 620;
    var skyGeo = new THREE.SphereGeometry(R, 32, 20);
    var skyPos = skyGeo.attributes.position;
    var skyCols = new Float32Array(skyPos.count * 3);
    var zen = new THREE.Color(opts.zenith || 0x24304a), hor = new THREE.Color(opts.horizon || 0x9a7850), tmp = new THREE.Color();
    for (var si = 0; si < skyPos.count; si++) {
      var yy = Math.max(0, Math.min(1, skyPos.getY(si) / R));
      tmp.copy(hor).lerp(zen, Math.pow(yy, opts.skyCurve || 0.55));
      skyCols[si * 3] = tmp.r; skyCols[si * 3 + 1] = tmp.g; skyCols[si * 3 + 2] = tmp.b;
    }
    skyGeo.setAttribute('color', new THREE.BufferAttribute(skyCols, 3));
    var dome = new THREE.Mesh(skyGeo, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false }));
    dome.castShadow = false; dome.receiveShadow = false;
    scene.add(dome);

    var stars = null;
    var nStars = opts.stars === undefined ? 520 : opts.stars;
    if (nStars > 0) {
      var starGeo = new THREE.BufferGeometry();
      var starPos = new Float32Array(nStars * 3);
      for (var st = 0; st < nStars; st++) {
        var r1 = SCENE_CRAFT_RANDOM() * Math.PI * 2;
        var r2 = SCENE_CRAFT_RANDOM() * Math.PI * 0.42 + 0.16;
        starPos[st * 3] = Math.cos(r1) * Math.sin(r2) * (R - 60);
        starPos[st * 3 + 1] = Math.cos(r2) * (R - 100) + 40;
        starPos[st * 3 + 2] = Math.sin(r1) * Math.sin(r2) * (R - 60);
      }
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
      stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xdfe4ee, size: 2.0, sizeAttenuation: false, transparent: true, opacity: opts.starOpacity === undefined ? 0.22 : opts.starOpacity, fog: false }));
      scene.add(stars);
    }

    var moonGlow = null, moonDisk = null;
    if (opts.moon !== false) {
      var mp = opts.moonPos || [-160, 62, -240];
      function softDisc(inner, outer, tint) {
        var c = document.createElement('canvas');
        c.width = c.height = 64;
        var g = c.getContext('2d');
        var gr = g.createRadialGradient(32, 32, 1, 32, 32, 31);
        gr.addColorStop(0, inner);
        gr.addColorStop(0.45, outer);
        gr.addColorStop(1, 'rgba(0,0,0,0)');
        g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
        var tex = new THREE.CanvasTexture(c);
        return new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending, color: tint || 0xffffff });
      }
      moonGlow = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), softDisc('rgba(226,232,244,0.25)', 'rgba(160,176,200,0.08)', 0xcfd8e6));
      moonGlow.position.set(mp[0], mp[1], mp[2]); moonGlow.lookAt(0, 0, 0);
      scene.add(moonGlow);
      moonDisk = new THREE.Mesh(new THREE.CircleGeometry(5.4, 26), new THREE.MeshBasicMaterial({ color: 0xe9edf5, transparent: true, opacity: opts.moonOpacity === undefined ? 0.3 : opts.moonOpacity, fog: false }));
      moonDisk.position.set(mp[0], mp[1], mp[2]);
      moonDisk.lookAt(0, 0, 0);
      scene.add(moonDisk);
    }

    var hemi = new THREE.HemisphereLight(opts.hemiSky || 0x8fa0b8, opts.hemiGround || 0x3a2f22, opts.hemi === undefined ? 0.44 : opts.hemi);
    scene.add(hemi);
    var sun = new THREE.DirectionalLight(opts.sunColor || 0xffc27d, opts.sun === undefined ? 0.9 : opts.sun);
    var sp = opts.sunPos || [64, 34, -46];
    sun.position.set(sp[0], sp[1], sp[2]);
    sun.castShadow = opts.shadows !== false;
    var sm = opts.shadowMap || (MOBILE ? 1024 : 2048);
    sun.shadow.mapSize.set(sm, sm);
    var sb = opts.shadowBounds || 72;
    sun.shadow.camera.left = -sb; sun.shadow.camera.right = sb;
    sun.shadow.camera.top = sb; sun.shadow.camera.bottom = -sb;
    sun.shadow.camera.near = 5; sun.shadow.camera.far = opts.shadowFar || 240;
    sun.shadow.bias = -0.0006;
    scene.add(sun); scene.add(sun.target);
    var fill = new THREE.DirectionalLight(opts.fillColor || 0x7d8ea8, opts.fill === undefined ? 0.2 : opts.fill);
    var fp = opts.fillPos || [-40, 30, 40];
    fill.position.set(fp[0], fp[1], fp[2]);
    scene.add(fill);
    var rim = new THREE.DirectionalLight(opts.rimColor || 0xffd9b0, opts.rim === undefined ? 0.3 : opts.rim);
    var rp = opts.rimPos || [10, 14, 60];
    rim.position.set(rp[0], rp[1], rp[2]);
    scene.add(rim);
    return { dome: dome, stars: stars, moonGlow: moonGlow, moonDisk: moonDisk, hemi: hemi, sun: sun, fill: fill, rim: rim };
  };

  /* ------------------------------ heightfield terrain */
  function rippleNormal(renderer, size, repeat) {
    var c = document.createElement('canvas'); c.width = c.height = size;
    var ctx2 = c.getContext('2d');
    var img = ctx2.createImageData(size, size);
    function H(x, y) {
      return Math.sin(x * 0.38 + Math.sin(y * 0.055) * 4.2 + fbm(x * 0.02, y * 0.02, 2) * 5.0) * 0.30 + fbm(x * 0.05, y * 0.05, 3) * 2.2;
    }
    var i, x, y;
    for (y = 0; y < size; y++) {
      for (x = 0; x < size; x++) {
        var nx = H(x - 1, y) - H(x + 1, y);
        var ny = H(x, y - 1) - H(x, y + 1);
        var nz = 2.4, l = Math.hypot(nx, ny, nz);
        i = (y * size + x) * 4;
        img.data[i] = (nx / l * 0.5 + 0.5) * 255;
        img.data[i + 1] = (ny / l * 0.5 + 0.5) * 255;
        img.data[i + 2] = (nz / l * 0.5 + 0.5) * 255;
        img.data[i + 3] = 255;
      }
    }
    ctx2.putImageData(img, 0, 0);
    var t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat, repeat);
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    return t;
  }
  ENGINE.heightfield = function (ctx, heightAt, opts) {
    opts = opts || {};
    /* the director reads this to keep the free camera above the actual sand */
    ctx.heightAt = heightAt;
    var T = opts.size || 420, SEG = opts.seg || 168;
    /* the mesh, not the map: figures and props must seat on the sand as it is
       rendered. The ground is a grid of bilinear faces, so the raw function —
       whose finest noise and shelf steps the grid cannot resolve — diverges
       from the visible surface between vertices, and a man seated on it
       floats (the Uhud archers hung above the hill's shelf edges). This
       sampler rebuilds the mesh's own bilinear answer. */
    var gStep = T / SEG, gHalf = T / 2;
    ctx.groundAt = function (x, z) {
      var gx = Math.min(SEG - 0.0001, Math.max(0, (x + gHalf) / gStep));
      var gz = Math.min(SEG - 0.0001, Math.max(0, (z + gHalf) / gStep));
      var i = Math.floor(gx), k = Math.floor(gz), f = gx - i, g = gz - k;
      var x0 = -gHalf + i * gStep, x1 = x0 + gStep;
      var z0 = -gHalf + k * gStep, z1 = z0 + gStep;
      var y00 = heightAt(x0, z0), y10 = heightAt(x1, z0);
      var y01 = heightAt(x0, z1), y11 = heightAt(x1, z1);
      return (y00 * (1 - f) + y10 * f) * (1 - g) + (y01 * (1 - f) + y11 * f) * g;
    };
    var groundGeo = new THREE.PlaneGeometry(T, T, SEG, SEG);
    groundGeo.rotateX(-Math.PI / 2);
    var pos = groundGeo.attributes.position;
    var colors = new Float32Array(pos.count * 3);
    var cSand = new THREE.Color(opts.sand || 0x8a5c31), cCrest = new THREE.Color(opts.crest || 0xc0905c),
      cTrough = new THREE.Color(opts.trough || 0x46301c), cGrit = new THREE.Color(opts.grit || 0x6f5030);
    var tmp = new THREE.Color();
    /* heights first, so the colour pass can read the built mesh's own slope */
    for (var i = 0; i < pos.count; i++) pos.setY(i, heightAt(pos.getX(i), pos.getZ(i)));
    var row = SEG + 1;
    for (var j = 0; j < pos.count; j++) {
      var x = pos.getX(j), z = pos.getZ(j), y = pos.getY(j);
      var v = fbm(x * 0.07 + 3, z * 0.07 + 5, 3);
      var t = Math.min(1, Math.max(0, y * 0.30 + 0.32 + (v - 0.5) * 0.40));
      tmp.copy(cTrough).lerp(cSand, Math.min(1, t * 1.6)).lerp(cCrest, Math.max(0, t - 0.52) * 1.5);
      tmp.lerp(cGrit, fbm(x * 0.38, z * 0.38, 2) * 0.34);
      /* a battle may recolour by place (rock on the massif, sand on the plain);
         Badr passes nothing and keeps the plain height ramp. The optional
         fifth argument is tan(slope): cliffs read as rock, flats as sand. */
      if (opts.colorAt) {
        var slope = 0;
        if (opts.slopeColor) {
          var ix = j % row, iz = (j - ix) / row;
          var yl = ix > 0 ? pos.getY(j - 1) : y, yr = ix < SEG ? pos.getY(j + 1) : y;
          var yu = iz > 0 ? pos.getY(j - row) : y, yd = iz < SEG ? pos.getY(j + row) : y;
          slope = Math.max(Math.abs(yr - yl), Math.abs(yd - yu)) / (2 * gStep);
        }
        var over = opts.colorAt(x, z, y, tmp, slope);
        if (over) tmp.copy(over);
      }
      colors[j * 3] = tmp.r; colors[j * 3 + 1] = tmp.g; colors[j * 3 + 2] = tmp.b;
    }
    groundGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    groundGeo.computeVertexNormals();
    /* under-floor lid: a square exactly the terrain's footprint, so holes in
       the ground — the trench, the wādī cuts — read dark and the lid can
       never poke past the terrain's silhouette, where a wider disc used to
       hang past the ridgeline like a great dark wheel */
    var lid = new THREE.Mesh(new THREE.PlaneGeometry(T, T), new THREE.MeshBasicMaterial({ color: opts.lidColor || 0x2a251d }));
    lid.rotation.x = -Math.PI / 2;
    lid.position.y = opts.lidY || -6.5;
    lid.userData.terrain = true;
    ctx.scene.add(lid);
    var groundMat = opts.material || new THREE.MeshStandardMaterial({
      vertexColors: true, roughness: 1, metalness: 0,
      normalMap: rippleNormal(ctx.renderer, 256, opts.rippleRepeat || (ctx.MOBILE ? 30 : 42)),
      normalScale: new THREE.Vector2(0.24, 0.24)
    });
    var ground = new THREE.Mesh(groundGeo, groundMat);
    ground.receiveShadow = true;
    ground.userData.terrain = true;
    ctx.scene.add(ground);
    return { ground: ground, lid: lid };
  };

  /* ------------------------------ the painted sand ground.
     Build q's sand: a canvas texture with wind scoring, a bump map and bright
     vertex colours over the heightfield. One texture per scene. */
  ENGINE.ground = function (ctx, heightAt, opts) {
    opts = opts || {};
    var size = opts.texSize || 1024;
    var c = document.createElement('canvas'); c.width = c.height = size;
    var g = c.getContext('2d');
    g.fillStyle = opts.base || '#eee6d4'; g.fillRect(0, 0, size, size);
    var img = g.getImageData(0, 0, size, size), d = img.data;
    var grain = opts.grain === undefined ? 22 : opts.grain;
    for (var i = 0; i < d.length; i += 4) {
      var n = (SCENE_CRAFT_RANDOM() - 0.5) * grain;
      d[i] += n; d[i + 1] += n; d[i + 2] += n;
    }
    g.putImageData(img, 0, 0);
    g.globalAlpha = opts.scoreAlpha === undefined ? 0.07 : opts.scoreAlpha;
    for (var k = 0; k < 160; k++) {
      g.strokeStyle = k % 2 ? (opts.light || '#fff8e8') : (opts.dark || '#6b5f4a');
      g.lineWidth = 1 + SCENE_CRAFT_RANDOM() * 2.4;
      g.beginPath();
      var yy = SCENE_CRAFT_RANDOM() * size;
      g.moveTo(0, yy);
      for (var x = 0; x <= size; x += 32) {
        g.lineTo(x, yy + Math.sin(x * 0.018 + k) * 7 + Math.sin(x * 0.004 + k * 2.3) * 18);
      }
      g.stroke();
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(opts.repeat || 26, opts.repeat || 26);
    tex.anisotropy = ctx.renderer.capabilities.getMaxAnisotropy();
    var mat = opts.material || new THREE.MeshPhongMaterial({
      vertexColors: true, map: tex, bumpMap: tex,
      bumpScale: opts.bumpScale === undefined ? 0.12 : opts.bumpScale, shininess: 0
    });
    var field = ENGINE.heightfield(ctx, heightAt, {
      material: mat,
      size: opts.size, seg: opts.seg,
      sand: opts.sand === undefined ? 0xd3bf9b : opts.sand,
      crest: opts.crest === undefined ? 0xe0cda8 : opts.crest,
      trough: opts.trough === undefined ? 0xb3a284 : opts.trough,
      grit: opts.grit === undefined ? 0xc4b393 : opts.grit,
      colorAt: opts.colorAt, slopeColor: opts.slopeColor,
      lidColor: opts.lidColor, lidY: opts.lidY
    });
    return { tex: tex, material: mat, ground: field.ground, lid: field.lid };
  };

  /* ------------------------------ volcanic ground (Khaybar's harrat).
     Same path as ENGINE.ground — canvas texture riding the heightfield's
     opts.material hook — but dark basalt: angular contraction cracks, pale
     felsic flecks and a near-flat ramp so the black rock stays matte under
     the one dawn key. Fully optional; Badr's plain ground is untouched. */
  ENGINE.groundBasalt = function (ctx, heightAt, opts) {
    opts = opts || {};
    var size = opts.texSize || 1024;
    var c = document.createElement('canvas'); c.width = c.height = size;
    var g = c.getContext('2d');
    g.fillStyle = opts.base || '#37332f'; g.fillRect(0, 0, size, size);
    var img = g.getImageData(0, 0, size, size), d = img.data;
    var grain = opts.grain === undefined ? 30 : opts.grain;
    for (var i = 0; i < d.length; i += 4) {
      var n = (SCENE_CRAFT_RANDOM() - 0.5) * grain;
      d[i] += n; d[i + 1] += n; d[i + 2] += n;
    }
    g.putImageData(img, 0, 0);
    /* felsic flecks: light mineral specks scattered over the dark flow */
    g.fillStyle = opts.fleck || 'rgba(168,160,148,0.16)';
    for (var f = 0; f < 1400; f++) {
      var fx = SCENE_CRAFT_RANDOM() * size, fy = SCENE_CRAFT_RANDOM() * size, fr = 0.6 + SCENE_CRAFT_RANDOM() * 2.2;
      g.fillRect(fx, fy, fr, fr * 0.6);
    }
    /* contraction cracks: jagged angular polylines, darker than the base */
    g.strokeStyle = opts.crack || 'rgba(16,14,12,0.55)';
    g.lineCap = 'round';
    for (var k = 0; k < 90; k++) {
      g.lineWidth = 1 + SCENE_CRAFT_RANDOM() * 2.0;
      g.beginPath();
      var cx = SCENE_CRAFT_RANDOM() * size, cy = SCENE_CRAFT_RANDOM() * size;
      var a = SCENE_CRAFT_RANDOM() * Math.PI * 2;
      g.moveTo(cx, cy);
      var legs = 3 + Math.floor(SCENE_CRAFT_RANDOM() * 5);
      for (var l = 0; l < legs; l++) {
        a += (SCENE_CRAFT_RANDOM() - 0.5) * 1.5;
        var len = 18 + SCENE_CRAFT_RANDOM() * 52;
        cx += Math.cos(a) * len; cy += Math.sin(a) * len;
        g.lineTo(cx, cy);
      }
      g.stroke();
    }
    var tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(opts.repeat || 22, opts.repeat || 22);
    tex.anisotropy = ctx.renderer.capabilities.getMaxAnisotropy();
    var mat = opts.material || new THREE.MeshPhongMaterial({
      vertexColors: true, map: tex, bumpMap: tex,
      bumpScale: opts.bumpScale === undefined ? 0.18 : opts.bumpScale, shininess: 0
    });
    var field = ENGINE.heightfield(ctx, heightAt, {
      material: mat,
      size: opts.size, seg: opts.seg,
      sand: opts.sand === undefined ? 0x4b453e : opts.sand,
      crest: opts.crest === undefined ? 0x5d564e : opts.crest,
      trough: opts.trough === undefined ? 0x2c2823 : opts.trough,
      grit: opts.grit === undefined ? 0x413b34 : opts.grit,
      colorAt: opts.colorAt,
      lidColor: opts.lidColor === undefined ? 0x1a1713 : opts.lidColor, lidY: opts.lidY
    });
    return { tex: tex, material: mat, ground: field.ground, lid: field.lid };
  };

  /* ------------------------------ static merge */
  function isMergeable(o) {
    var mm = o.material;
    if (!mm || Array.isArray(mm) || !mm.isMeshLambertMaterial) return false;
    if (mm.map || mm.transparent || mm.opacity < 1) return false;
    if (!o.geometry || !o.geometry.attributes.position) return false;
    return true;
  }
  function collectMergeable(root) {
    var out = [];
    root.traverse(function (o) {
      if (!o.isMesh || o.isInstancedMesh) return;
      var p = o;
      while (p && p !== root) { if (p.userData && (p.userData.keep || p.userData.dynamicRoot)) return; p = p.parent; }
      if (isMergeable(o)) out.push(o);
    });
    return out;
  }
  function mergeMeshList(items, root, local) {
    if (!items.length) return;
    var inv = new THREE.Matrix4();
    if (local) { root.updateMatrixWorld(true); inv.copy(root.matrixWorld).invert(); }
    var groups = {};
    items.forEach(function (o) {
      var mm = o.material;
      var sig = [mm.emissive ? mm.emissive.getHex() : 0, mm.side, mm.flatShading ? 1 : 0, o.castShadow ? 1 : 0, o.receiveShadow ? 1 : 0].join('|');
      if (!groups[sig]) groups[sig] = { mat: mm, cast: o.castShadow, recv: o.receiveShadow, list: [] };
      groups[sig].list.push(o);
    });
    Object.keys(groups).forEach(function (sig) {
      var G = groups[sig];
      var pos = [], norm = [], col = [], idx = [], off = 0;
      var m = new THREE.Matrix4(), v = new THREE.Vector3(), nv = new THREE.Vector3();
      G.list.forEach(function (o) {
        o.updateMatrixWorld(true);
        if (local) m.multiplyMatrices(inv, o.matrixWorld); else m.copy(o.matrixWorld);
        var g = o.geometry, p = g.attributes.position;
        if (!g.attributes.normal) g.computeVertexNormals();
        var n = g.attributes.normal;
        var c = o.material.color;
        for (var i = 0; i < p.count; i++) {
          v.fromBufferAttribute(p, i).applyMatrix4(m);
          pos.push(v.x, v.y, v.z);
          nv.fromBufferAttribute(n, i).transformDirection(m);
          norm.push(nv.x, nv.y, nv.z);
          col.push(c.r, c.g, c.b);
        }
        if (g.index) {
          for (var j = 0; j < g.index.count; j++) idx.push(g.index.array[j] + off);
        } else {
          for (var j2 = 0; j2 < p.count; j2++) idx.push(j2 + off);
        }
        off += p.count;
      });
      var bg = new THREE.BufferGeometry();
      bg.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      bg.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
      bg.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      bg.setIndex(idx);
      var mat = new THREE.MeshLambertMaterial({
        vertexColors: true,
        emissive: G.mat.emissive ? G.mat.emissive.clone() : new THREE.Color(0x000000),
        side: G.mat.side,
        flatShading: !!G.mat.flatShading
      });
      var mesh = new THREE.Mesh(bg, mat);
      mesh.castShadow = G.cast; mesh.receiveShadow = G.recv;
      mesh.frustumCulled = false;
      root.add(mesh);
      G.list.forEach(function (o) { if (o.parent) o.parent.remove(o); });
    });
  }
  /* mergeParts: bake a list of {geo, p, r, c} into one vertex-coloured geometry */
  function mergeParts(parts) {
    var pos = [], norm = [], col = [], idx = [], off = 0;
    var m = new THREE.Matrix4(), nm = new THREE.Matrix3(), v = new THREE.Vector3();
    parts.forEach(function (part) {
      var g = part.geo;
      m.compose(
        new THREE.Vector3(part.p[0], part.p[1], part.p[2]),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(part.r ? part.r[0] : 0, part.r ? part.r[1] : 0, part.r ? part.r[2] : 0)),
        new THREE.Vector3(1, 1, 1)
      );
      nm.getNormalMatrix(m);
      var p = g.attributes.position, n = g.attributes.normal;
      var ao = part.ao;   /* authored occlusion, 1 = open, 0 = fully occluded */
      for (var i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(m);
        pos.push(v.x, v.y, v.z);
        v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize();
        norm.push(v.x, v.y, v.z);
        if (ao) { var k2 = part.c.r * ao[i], g2 = part.c.g * ao[i], b2 = part.c.b * ao[i];
          col.push(k2, g2, b2); }
        else { col.push(part.c.r, part.c.g, part.c.b); }
      }
      if (g.index) {
        for (var k = 0; k < g.index.count; k++) idx.push(g.index.array[k] + off);
      } else {
        for (var k2 = 0; k2 < p.count; k2++) idx.push(k2 + off);
      }
      off += p.count;
    });
    var out = new THREE.BufferGeometry();
    out.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    out.setAttribute('normal', new THREE.Float32BufferAttribute(norm, 3));
    out.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    out.setIndex(idx);
    return out;
  }
  /* bake a small rigid group into one vertex-coloured mesh (one draw call) */
  function bakeToMesh(root, rough, envInt) {
    root.updateMatrixWorld(true);
    var inv = new THREE.Matrix4().copy(root.matrixWorld).invert();
    var m = new THREE.Matrix4(), v = new THREE.Vector3(), nv = new THREE.Vector3();
    var posA = [], norA = [], colA = [], idx = [], off = 0;
    var grey = new THREE.Color(0x888888);
    root.traverse(function (o) {
      if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return;
      m.multiplyMatrices(inv, o.matrixWorld);
      var g = o.geometry, p = g.attributes.position;
      if (!g.attributes.normal) g.computeVertexNormals();
      var c = (o.material && o.material.color) || grey;
      for (var i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i).applyMatrix4(m);
        posA.push(v.x, v.y, v.z);
        nv.fromBufferAttribute(g.attributes.normal, i).transformDirection(m).normalize();
        norA.push(nv.x, nv.y, nv.z);
        colA.push(c.r, c.g, c.b);
      }
      if (g.index) { for (var k = 0; k < g.index.count; k++) idx.push(g.index.array[k] + off); }
      else { for (var k2 = 0; k2 < p.count; k2++) idx.push(k2 + off); }
      off += p.count;
    });
    var geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(posA, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(norA, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colA, 3));
    geo.setIndex(idx);
    var mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: rough || 0.95, metalness: 0, flatShading: true }));
    /* a scene that sets a generated environment opts each part into it with
       this scalar; the default keeps every field matte exactly as before */
    mesh.material.envMapIntensity = envInt || 0;
    mesh.castShadow = true;
    return mesh;
  }
  ENGINE.merge = { isMergeable: isMergeable, collectMergeable: collectMergeable, mergeMeshList: mergeMeshList, mergeParts: mergeParts, bakeToMesh: bakeToMesh };

  /* ------------------------------ the shared cast.
     A band is a stand of spears under one banner; a champion's standard is the
     pole and the cloth alone; an event standard marks a named act without a
     figure. The faceless fighter is the approved maquette body (no eyes, nose
     or mouth). Every battle uses these builders; none draws a face. */
  ENGINE.cast = function (ctx, opts) {
    opts = opts || {};
    var scene = ctx.scene;
    var poleM = new THREE.MeshLambertMaterial({ color: 0x6b5f4a });
    var poleQ = new THREE.MeshLambertMaterial({ color: 0x2c271f });
    var ironM = new THREE.MeshLambertMaterial({ color: 0x9a9382 });
    var ironQ = new THREE.MeshLambertMaterial({ color: 0x565043 });
    var brassM = new THREE.MeshLambertMaterial({ color: 0x9a7f4a, emissive: 0x0a0803 });
    var clothM = new THREE.MeshLambertMaterial({ color: 0xf2ead8, side: THREE.DoubleSide, emissive: 0x1c1710 });
    var clothQ = new THREE.MeshLambertMaterial({ color: 0x4a3f30, side: THREE.DoubleSide, emissive: 0x070503 });
    var shieldM = new THREE.MeshLambertMaterial({ color: 0xb5a583, side: THREE.DoubleSide });
    var shieldQ = new THREE.MeshLambertMaterial({ color: 0x4a4132, side: THREE.DoubleSide });
    var skinM = new THREE.MeshLambertMaterial({ color: 0x9a7a5c });
    var leatherM = new THREE.MeshLambertMaterial({ color: 0x4a3a28 });
    var steelM = new THREE.MeshLambertMaterial({ color: 0xb9b4a6 });
    var woundM = new THREE.MeshLambertMaterial({ color: 0x5e2b22 });
    var sandalM = new THREE.MeshLambertMaterial({ color: 0xd8c7a4 });
    var woodM = new THREE.MeshLambertMaterial({ color: 0x5c4f3a });
    var WAVERS = [];

    function seedRand(seed) {
      var t = seed + 0x6D2B79F5;
      return function () {
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    function vPart(parent, geo, mat, x, y, z, rx, ry, rz) {
      var m = new THREE.Mesh(geo, mat);
      m.position.set(x, y, z);
      m.rotation.set(rx || 0, ry || 0, rz || 0);
      m.castShadow = true; m.receiveShadow = true;
      parent.add(m);
      return m;
    }
    function vSpear(parent) {
      var w = new THREE.Group();
      var shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 2.0, 5), woodM);
      shaft.position.y = 0.72; w.add(shaft);
      var tip = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.18, 4), brassM);
      tip.position.y = 1.78; w.add(tip);
      var butt = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.1, 4), brassM);
      butt.position.y = -0.32; butt.rotation.x = Math.PI; w.add(butt);
      w.traverse(function (o) { if (o.isMesh) { o.castShadow = true; } });
      parent.add(w); return w;
    }
    function vSword(parent) {
      var w = new THREE.Group();
      var blade = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.72, 0.012), steelM);
      blade.position.y = 0.4; w.add(blade);
      var guard = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.03, 0.045), brassM);
      guard.position.y = 0.05; w.add(guard);
      var hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 0.16, 5), leatherM);
      hilt.position.y = -0.05; w.add(hilt);
      w.traverse(function (o) { if (o.isMesh) { o.castShadow = true; } });
      parent.add(w); return w;
    }
    function vShield(parent) {
      var s = new THREE.Group();
      var disc = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.035, 12), new THREE.MeshLambertMaterial({ color: 0x5a4f3c }));
      disc.rotation.x = Math.PI / 2; s.add(disc);
      var rimT = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.015, 5, 14), leatherM);
      s.add(rimT);
      var boss = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), brassM);
      boss.position.z = 0.03; s.add(boss);
      s.position.set(-0.1, -0.34, 0.06);
      s.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      parent.add(s); return s;
    }

    function makeFighter(o) {
      var g = new THREE.Group();
      var robe = new THREE.MeshLambertMaterial({ color: o.robe });
      var robeDark = new THREE.MeshLambertMaterial({ color: o.robeDark });
      vPart(g, new THREE.CylinderGeometry(0.16, 0.2, 0.55, 7), robe, 0, 0.95, 0);
      vPart(g, new THREE.CylinderGeometry(0.2, 0.27, 0.38, 7), robeDark, 0, 0.6, 0);
      vPart(g, new THREE.CylinderGeometry(0.21, 0.21, 0.06, 7), leatherM, 0, 0.79, 0);
      vPart(g, new THREE.CylinderGeometry(0.05, 0.06, 0.1, 6), skinM, 0, 1.26, 0);
      vPart(g, new THREE.SphereGeometry(0.12, 8, 6), skinM, 0, 1.36, 0);
      if (o.helmet) {
        vPart(g, new THREE.SphereGeometry(0.135, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), steelM, 0, 1.4, 0);
        vPart(g, new THREE.ConeGeometry(0.022, 0.1, 4), steelM, 0, 1.56, 0);
        vPart(g, new THREE.BoxGeometry(0.025, 0.12, 0.02), steelM, 0, 1.35, 0.125);
      } else {
        vPart(g, new THREE.CylinderGeometry(0.14, 0.14, 0.09, 8), robeDark, 0, 1.44, 0);
        vPart(g, new THREE.SphereGeometry(0.135, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), robeDark, 0, 1.39, 0);
      }
      vPart(g, new THREE.SphereGeometry(0.07, 6, 5), robe, 0.18, 1.16, 0);
      vPart(g, new THREE.SphereGeometry(0.07, 6, 5), robe, -0.18, 1.16, 0);
      /* knee-bent legs: thigh and forward-angled shin read as a stance */
      vPart(g, new THREE.CylinderGeometry(0.062, 0.075, 0.34, 5), robeDark, 0.09, 0.40, 0);
      vPart(g, new THREE.CylinderGeometry(0.048, 0.06, 0.30, 5), robeDark, 0.09, 0.14, 0.035, -0.14, 0, 0);
      vPart(g, new THREE.CylinderGeometry(0.062, 0.075, 0.34, 5), robeDark, -0.09, 0.40, 0);
      vPart(g, new THREE.CylinderGeometry(0.048, 0.06, 0.30, 5), robeDark, -0.09, 0.14, 0.035, -0.14, 0, 0);
      vPart(g, new THREE.BoxGeometry(0.11, 0.06, 0.2), leatherM, 0.09, 0.03, 0.04);
      vPart(g, new THREE.BoxGeometry(0.11, 0.06, 0.2), leatherM, -0.09, 0.03, 0.04);
      function arm(sx) {
        var a = new THREE.Group();
        a.position.set(sx * 0.18, 1.16, 0);
        g.add(a);
        vPart(a, new THREE.CylinderGeometry(0.05, 0.055, 0.3, 5), robe, 0, -0.15, 0);
        vPart(a, new THREE.CylinderGeometry(0.045, 0.05, 0.28, 5), skinM, 0, -0.42, 0);
        vPart(a, new THREE.SphereGeometry(0.055, 6, 5), skinM, 0, -0.58, 0.02);
        return a;
      }
      var armR = arm(1), armL = arm(-1);
      vPart(armR, new THREE.CylinderGeometry(0.06, 0.06, 0.05, 6), woundM, 0, -0.02, 0);
      var stump = vPart(g, new THREE.CylinderGeometry(0.06, 0.07, 0.09, 6), woundM, 0.18, 1.11, 0);
      stump.visible = false;
      /* the stepping leg: a shin and foot that swings forward onto the severed arm */
      var stepLeg = new THREE.Group();
      stepLeg.position.set(0.18, 0.62, 0.0);
      g.add(stepLeg);
      vPart(stepLeg, new THREE.CylinderGeometry(0.075, 0.085, 0.3, 5), robeDark, 0, -0.12, 0.08, 0.45, 0, 0);
      vPart(stepLeg, new THREE.CylinderGeometry(0.06, 0.07, 0.32, 5), robeDark, 0, -0.36, 0.22, -0.2, 0, 0);
      vPart(stepLeg, new THREE.BoxGeometry(0.14, 0.07, 0.24), sandalM, 0, -0.55, 0.30);
      vPart(stepLeg, new THREE.BoxGeometry(0.16, 0.025, 0.27), sandalM, 0, -0.59, 0.31);
      stepLeg.visible = false;
      var weaponR = null, weaponL = null;
      if (o.weapon === 'spear') { weaponR = vSpear(armR); weaponR.position.set(0, -0.58, 0.06); }
      if (o.weapon === 'sword') { weaponR = vSword(armR); weaponR.position.set(0, -0.58, 0.06); }
      if (o.leftWeapon === 'spear') { weaponL = vSpear(armL); weaponL.position.set(0, -0.58, 0.06); }
      if (o.leftWeapon === 'sword') { weaponL = vSword(armL); weaponL.position.set(0, -0.58, 0.06); }
      var shield = o.shield ? vShield(armL) : null;
      var sc = o.scale || 1;
      g.scale.setScalar(sc);
      g.position.set(o.x, o.y || 0, o.z);
      g.rotation.y = o.ry || 0;
      scene.add(g);
      return { group: g, armR: armR, armL: armL, weaponR: weaponR, weaponL: weaponL, stump: stump, stepLeg: stepLeg, shield: shield, scale: sc, baseY: o.y || 0 };
    }

    function banner(side, g, champion, rnd, opts) {
      opts = opts || {};
      var pennant = !!(champion && opts.pennant);
      var ph = side ? poleQ : poleM;
      var iron = side ? ironQ : ironM;
      var clothMat = side ? clothQ : clothM;
      var poleH = champion ? (pennant ? 2.95 : 4.15) : 3.45;
      var pole = new THREE.Mesh(new THREE.CylinderGeometry(champion ? (pennant ? 0.055 : 0.09) : 0.06,
        champion ? (pennant ? 0.08 : 0.13) : 0.09, poleH, 7), ph);
      pole.position.y = poleH / 2;
      g.add(pole);
      var shoe = new THREE.Mesh(new THREE.CylinderGeometry(champion ? (pennant ? 0.09 : 0.11) : 0.08,
        champion ? (pennant ? 0.12 : 0.15) : 0.11, champion ? (pennant ? 0.14 : 0.18) : 0.1, 7), brassM);
      shoe.position.y = champion ? 0.07 : 0.05;
      g.add(shoe);
      var fin = new THREE.Mesh(new THREE.SphereGeometry(champion ? (pennant ? 0.07 : 0.09) : 0.055, 8, 6), brassM);
      fin.position.y = poleH + 0.05;
      g.add(fin);
      var tip = new THREE.Mesh(new THREE.ConeGeometry(pennant ? 0.035 : 0.045, pennant ? 0.16 : 0.22, 6), brassM);
      tip.position.y = poleH + (pennant ? 0.15 : 0.2);
      g.add(tip);
      var cw = champion ? (pennant ? 1.02 : 2.05) : 1.65, chh = champion ? (pennant ? 0.58 : 1.2) : 0.95;
      var barLen = cw * 0.62;
      var bar = new THREE.Mesh(new THREE.CylinderGeometry(champion ? 0.052 : 0.04, champion ? 0.052 : 0.04, barLen, 5), ph);
      bar.rotation.z = Math.PI / 2;
      bar.position.set(0.18 + barLen / 2, poleH - 0.1, 0);
      g.add(bar);
      var geo = new THREE.PlaneGeometry(cw, chh, 12, 8);
      var pa = geo.attributes.position;
      for (var vi = 0; vi < pa.count; vi++) {
        var vx = pa.getX(vi), vy = pa.getY(vi);
        var u = (vx + cw / 2) / cw;
        if (vy > 0) pa.setY(vi, vy - u * u * 0.1);
      }
      geo.computeVertexNormals();
      var cloth = new THREE.Mesh(geo, clothMat);
      cloth.position.set(0.16 + cw / 2, poleH - 0.2 - chh / 2, 0);
      cloth.castShadow = true;
      cloth.receiveShadow = false;
      g.add(cloth);
      for (var lp = 0; lp < 3; lp++) {
        var loop = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.011, 5, 8), brassM);
        loop.position.set(0.3 + lp * (barLen - 0.2) / 2, poleH - 0.14, 0);
        g.add(loop);
      }
      [0.18, 0.18 + barLen].forEach(function (tx) {
        var tas = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.2, 5), brassM);
        tas.position.set(tx, poleH - 0.28, 0);
        tas.rotation.x = Math.PI;
        g.add(tas);
      });
      var rose = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.02, 10), brassM);
      rose.rotation.x = Math.PI / 2;
      rose.position.set(0, poleH - 0.62, 0.06);
      g.add(rose);
      WAVERS.push({ mesh: cloth, base: geo.attributes.position.array.slice(0), w: cw, phase: rnd() * 6.28 });
      if (champion) return;
      /* the old primitive spear-stand and shields at the banner foot are gone:
         the FIGURE crowd carries the weapons now, the banner is pole and cloth */
    }

    function band(side, x, z, label, entry) {
      var g = new THREE.Group();
      banner(side, g, false, seedRand(Math.round((x + 100) * 733 + (z + 100) * 191)));
      g.position.set(x, 0, z);
      g.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      scene.add(g);
      return { side: side, group: g, flag: g.children[4], phase: SCENE_CRAFT_RANDOM() * 6.28, home: [x, z], label: label || null, entry: entry || null, isChampion: false };
    }
    function championUnit(side, x, z, label, entry, opts) {
      var g = new THREE.Group();
      /* the standard walks behind the champion: a hero shot must not look
         through a cloth wall at the man the standard names */
      var std = new THREE.Group();
      std.position.z = (opts && opts.standardZ !== undefined) ? opts.standardZ : -1.0;
      g.add(std);
      banner(side, std, true, seedRand(Math.round((x + 200) * 311 + (z + 200) * 97)), opts);
      g.position.set(x, 0, z);
      g.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      scene.add(g);
      return { side: side, group: g, standard: std, flag: std.children[4], phase: SCENE_CRAFT_RANDOM() * 6.28, home: [x, z], label: label || null, entry: entry || null, isChampion: true, hideAfterPhase: 1 };
    }

    /* a named act marked by a standard or a spear, never by a figure */
    function eventStandard(x, z, side, tilt, fallen, parent) {
      var g = new THREE.Group();
      var pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 3.2, 6), poleM);
      pole.position.y = 1.6;
      g.add(pole);
      var cloth = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 0.6),
        new THREE.MeshLambertMaterial({ color: side ? 0x2b2620 : 0xe8e2d2, side: THREE.DoubleSide }));
      cloth.position.set(0.46, 2.72, 0);
      g.add(cloth);
      var tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 4), brassM);
      tip.position.y = 3.3;
      g.add(tip);
      g.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      if (fallen) { g.rotation.z = 1.25; g.position.set(x, 0.18, z); }
      else { g.rotation.z = tilt || 0; g.position.set(x, 0, z); }
      (parent || scene).add(g);
      return g;
    }

    return {
      mats: { poleM: poleM, poleQ: poleQ, ironM: ironM, ironQ: ironQ, brassM: brassM, clothM: clothM, clothQ: clothQ,
        shieldM: shieldM, shieldQ: shieldQ, skinM: skinM, leatherM: leatherM, steelM: steelM, woundM: woundM,
        sandalM: sandalM, woodM: woodM },
      wavers: WAVERS,
      seedRand: seedRand,
      makeFighter: makeFighter,
      vPart: vPart, vSpear: vSpear, vSword: vSword, vShield: vShield,
      banner: banner, band: band, championUnit: championUnit, eventStandard: eventStandard
    };
  };

  /* ------------------------------ props */
  ENGINE.props = function (ctx, heightAt) {
    var scene = ctx.scene;
    var stoneM = new THREE.MeshLambertMaterial({ color: 0x8d8371 });
    var stoneDark = new THREE.MeshLambertMaterial({ color: 0x6b6354 });
    var waterM = new THREE.MeshLambertMaterial({ color: 0x2f3a3d });
    var woodM = new THREE.MeshLambertMaterial({ color: 0x5c4f3a });
    var ropeM = new THREE.MeshLambertMaterial({ color: 0x8a7a5a });
    var H = U.hash2;

    function well(wx, wz, big, radius, opts) {
      opts = opts || {};
      var g = new THREE.Group();
      var R = radius || (big ? 1.12 : 0.94), WH = opts.wallH || (big ? 1.06 : 0.92);
      var waterY = opts.waterY !== undefined ? opts.waterY : (WH - 0.22);
      var per = big ? 16 : 13;
      var bw = (2 * Math.PI * R / per) * 1.02;
      var wall = new THREE.Mesh(new THREE.CylinderGeometry(R, R * 1.03, WH, 20, 1, true), stoneDark);
      wall.position.y = WH / 2; wall.castShadow = true; wall.receiveShadow = true;
      g.add(wall);
      for (var c = 0; c < 3; c++) {
        for (var k = 0; k < per; k++) {
          var a = (k + (c % 2 ? 0.5 : 0)) / per * Math.PI * 2;
          var bh = 0.26 + H(k + 9, c) * 0.05;
          var b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.15), c % 2 ? stoneM : stoneDark);
          b.position.set(Math.cos(a) * (R + 0.04), 0.15 + c * (WH / 3) + H(k, c + 2) * 0.012, Math.sin(a) * (R + 0.04));
          b.rotation.y = -a + Math.PI / 2;
          b.rotation.z = (H(k, c + 5) - 0.5) * 0.03;
          b.castShadow = true; b.receiveShadow = true;
          g.add(b);
        }
      }
      for (var rr = 0; rr < per; rr++) {
        var ra = rr / per * Math.PI * 2;
        var cap = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.1, 0.32), stoneDark);
        cap.position.set(Math.cos(ra) * (R + 0.02), WH + 0.02, Math.sin(ra) * (R + 0.02));
        cap.rotation.y = -ra + Math.PI / 2;
        cap.castShadow = true;
        g.add(cap);
      }
      if (opts.inner) {
        var innerM = new THREE.MeshLambertMaterial({ color: 0x1a1510, side: THREE.BackSide });
        var inner = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.08, R - 0.08, WH, 20, 1, true), innerM);
        inner.position.y = WH / 2; g.add(inner);
        var bottom = new THREE.Mesh(new THREE.CircleGeometry(R - 0.08, 20), new THREE.MeshLambertMaterial({ color: 0x140f0b }));
        bottom.rotation.x = -Math.PI / 2; bottom.position.y = 0.04; g.add(bottom);
      }
      var water = new THREE.Mesh(new THREE.CircleGeometry(R - 0.22, 16), waterM);
      water.rotation.x = -Math.PI / 2; water.position.y = waterY; g.add(water);
      for (var s2 = 0; s2 < 10; s2++) {
        var sa = s2 / 10 * Math.PI * 2 + 0.3;
        var st = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15 + H(s2, 3) * 0.07, 0), stoneDark);
        st.position.set(Math.cos(sa) * (R + 0.32), 0.07, Math.sin(sa) * (R + 0.32));
        st.rotation.set(H(s2, 1) * 3, H(s2, 2) * 3, H(s2, 3) * 3);
        st.scale.y = 0.6;
        st.castShadow = true;
        g.add(st);
      }
      if (big) {
        var wpx = R * 0.73;
        var p1 = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.07, 1.66, 7), woodM);
        p1.position.set(-wpx, 0.83, 0); p1.rotation.z = 0.045; p1.castShadow = true; g.add(p1);
        var p2 = p1.clone(); p2.position.x = wpx; p2.rotation.z = -0.045; g.add(p2);
        var beam = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, wpx * 2 + 0.1, 6), woodM);
        beam.rotation.z = Math.PI / 2; beam.position.y = 1.6; beam.castShadow = true; g.add(beam);
        var rope = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.9, 4), ropeM);
        rope.position.set(0.1, 1.14, 0); g.add(rope);
        var bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.2, 8), woodM);
        bucket.position.set(0.1, 0.62, 0); bucket.castShadow = true; g.add(bucket);
      }
      g.position.set(wx, heightAt(wx, wz), wz);
      g.rotation.y = 0.5;
      scene.add(g); return g;
    }

    function ridgeTent(x, z, dark, w, d, h) {
      w = w || 3.6; d = d || 4.4; h = h || 1.3;
      var g = new THREE.Group();
      var feltM = new THREE.MeshLambertMaterial({ color: dark ? 0x4b4437 : 0xb9ac92, side: THREE.DoubleSide });
      var innerM = new THREE.MeshLambertMaterial({ color: 0x16100b, side: THREE.DoubleSide });
      var wallM = new THREE.MeshLambertMaterial({ color: dark ? 0x322c23 : 0x8f826a, side: THREE.DoubleSide });
      function roof(scale, dy, mat, sagAmt) {
        var nu = 16, nz = 12;
        var geo = new THREE.BufferGeometry();
        var vs = [], idx = [], uvs = [], iz, iu;
        for (iz = 0; iz <= nz; iz++) {
          var t = iz / nz;
          var ridgedip = 1 - 0.16 * Math.pow(Math.abs(t - 0.5) * 2, 4);
          for (iu = 0; iu <= nu; iu++) {
            var u = iu / nu;
            var arch = Math.pow(1 - Math.abs(u * 2 - 1), 1.45);
            var X = (u - 0.5) * w * scale;
            var Y = h * ridgedip * arch + dy;
            Y -= sagAmt * Math.sin(u * Math.PI) * (0.45 + 0.55 * Math.sin(t * Math.PI));
            var Z = (t - 0.5) * d;
            vs.push(X, Math.max(0.02, Y), Z);
            uvs.push(u, t);
          }
        }
        for (iz = 0; iz < nz; iz++) {
          for (iu = 0; iu < nu; iu++) {
            var a = iz * (nu + 1) + iu, b = a + 1, c = a + nu + 1, dd = c + 1;
            idx.push(a, c, b, b, c, dd);
          }
        }
        geo.setAttribute('position', new THREE.Float32BufferAttribute(vs, 3));
        geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
        geo.setIndex(idx);
        geo.computeVertexNormals();
        var m = new THREE.Mesh(geo, mat);
        m.castShadow = true;
        return m;
      }
      g.add(roof(0.90, -0.08, innerM, 0.09));
      g.add(roof(1.0, 0, feltM, 0.12));
      var back = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.98, h * 0.95, 8, 6), wallM);
      var bp = back.geometry.attributes.position;
      for (var bi = 0; bi < bp.count; bi++) {
        var bx = bp.getX(bi), by = bp.getY(bi);
        var arch2 = Math.pow(Math.max(0, 1 - Math.abs(bx / (w * 0.49))), 1.45);
        bp.setY(bi, Math.min(by + h * 0.475, h * arch2 * 0.92));
      }
      back.geometry.computeVertexNormals();
      back.rotation.y = Math.PI;
      back.position.z = -d * 0.49;
      back.castShadow = true;
      g.add(back);
      [-1, 1].forEach(function (f) {
        var p = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, h + 0.26, 6), woodM);
        p.position.set(0, (h + 0.26) / 2, f * d * 0.44);
        p.castShadow = true;
        g.add(p);
        var ex = (f > 0 ? 1 : -1) * w * 0.6, ez = f * d * 0.6;
        var gp = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.7, 3), ropeM);
        var len = Math.hypot(ex, h * 0.5, ez - f * d * 0.44);
        gp.position.set(ex * 0.5, h * 0.45, (f * d * 0.44 + ez) * 0.5);
        gp.lookAt(new THREE.Vector3(ex, 0.02, ez));
        gp.rotateX(Math.PI / 2);
        gp.scale.y = len / 1.7;
        g.add(gp);
        var peg = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.04, 0.13, 5), woodM);
        peg.position.set(ex, 0.04, ez);
        g.add(peg);
      });
      g.position.set(x, heightAt(x, z) - 0.02, z);
      g.rotation.y = (H(Math.round(x * 7 + z * 3), 1) - 0.5) * 0.5;
      scene.add(g);
      return g;
    }

    /* Lambert, not Phong: the static merge only folds Lambert parts, and with
       shininess 0 the faceted look is identical. */
    var rockM = new THREE.MeshLambertMaterial({ color: 0x8f7f68, flatShading: true, side: THREE.DoubleSide });
    var rockDarkM = new THREE.MeshLambertMaterial({ color: 0x5d5342, flatShading: true, side: THREE.DoubleSide });
    function rock(px, pz, s) {
      var g = new THREE.Group();
      function boulder(size, ox, oz, dark, seed) {
        var geo = new THREE.IcosahedronGeometry(size, 2);
        var p = geo.attributes.position;
        var sx = 0.94 + H(seed, 1) * 0.34;
        var sz = 0.94 + H(seed, 2) * 0.34;
        var sy = 0.64 + H(seed, 3) * 0.20;
        for (var vi = 0; vi < p.count; vi++) {
          var x = p.getX(vi), y = p.getY(vi), z = p.getZ(vi);
          /* gentle low-frequency displacement keyed only on position, so
             duplicate corners stay welded and the boulder reads rounded,
             not spiky */
          var n1 = Math.sin(x * 2.1 / size + seed * 1.1) * Math.cos(z * 1.7 / size + seed * 0.7);
          var n2 = Math.sin(y * 2.5 / size + seed * 0.5);
          var f = 1.0 + n1 * 0.07 + n2 * 0.045;
          var nx = x * f * sx, ny = y * f * sy, nz = z * f * sz;
          if (ny < -size * 0.18) ny = -size * 0.18;
          p.setXYZ(vi, nx, ny, nz);
        }
        geo.computeVertexNormals();
        geo.computeBoundingBox();
        var bb = geo.boundingBox;
        geo.translate(0, -bb.min.y - size * 0.06, 0);
        var m = new THREE.Mesh(geo, dark ? rockDarkM : rockM);
        m.position.set(ox, 0, oz);
        m.rotation.set((H(seed, 8) - 0.5) * 0.25, H(seed, 7) * 3, (H(seed, 9) - 0.5) * 0.25);
        m.castShadow = true; m.receiveShadow = true;
        g.add(m);
      }
      var seed = Math.round(Math.abs(px) * 13 + Math.abs(pz) * 7);
      boulder(s, 0, 0, false, seed);
      if (s > 0.9) boulder(s * 0.60, s * 0.72, -s * 0.34, true, seed + 5);
      if (s > 1.3) boulder(s * 0.42, -s * 0.66, s * 0.44, true, seed + 11);
      g.position.set(px, (ctx.groundAt || heightAt)(px, pz), pz);
      scene.add(g);
      return g;
    }

    function scrubField(n, seed) {
      var lumpCol = new THREE.Color(0x6f6547), lumpCol2 = new THREE.Color(0x5c553b);
      var parts = [];
      [[0, 0.12, 0, 0.21, 0.16, 0.21], [0.20, 0.09, 0.06, 0.15, 0.12, 0.15], [-0.17, 0.085, -0.07, 0.14, 0.11, 0.14]].forEach(function (p, pi) {
        var lg = new THREE.IcosahedronGeometry(1, 0);
        lg.scale(p[3], p[4], p[5]);
        parts.push({ geo: lg, p: [p[0], p[1], p[2]], c: pi === 0 ? lumpCol : lumpCol2 });
      });
      var geo = mergeParts(parts);
      var scrub = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }), n);
      var d = new THREE.Object3D();
      for (var i = 0; i < n; i++) {
        var a = H(i + (seed || 0), 1) * Math.PI * 2, r = 5 + Math.pow(H(i + (seed || 0), 2), 0.6) * 52;
        var x = Math.cos(a) * r, z = Math.sin(a) * r - 3;
        d.position.set(x, (ctx.groundAt || heightAt)(x, z) + 0.03, z);
        d.rotation.set(0, H(i, 4) * 3, 0);
        var sc = 0.55 + H(i, 6) * 1.0;
        d.scale.set(sc, sc * (0.55 + H(i, 7) * 0.5), sc);
        d.updateMatrix();
        scrub.setMatrixAt(i, d.matrix);
      }
      scrub.receiveShadow = true;
      scene.add(scrub);
      return scrub;
    }

    function pebbleField(n, x0, z0, spanX, spanZ) {
      var pebbles = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: 0x8b7658 }), n);
      var d = new THREE.Object3D();
      for (var i = 0; i < n; i++) {
        var x = (x0 || -34) + SCENE_CRAFT_RANDOM() * (spanX || 68);
        var z = (z0 || -26) + SCENE_CRAFT_RANDOM() * (spanZ || 56);
        var s = 0.05 + SCENE_CRAFT_RANDOM() * 0.12;
        d.position.set(x, heightAt(x, z) + s * 0.4, z);
        d.rotation.set(SCENE_CRAFT_RANDOM() * 3, SCENE_CRAFT_RANDOM() * 3, SCENE_CRAFT_RANDOM() * 3);
        d.scale.set(s, s * 0.6, s);
        d.updateMatrix();
        pebbles.setMatrixAt(i, d.matrix);
      }
      pebbles.castShadow = true; pebbles.receiveShadow = true;
      scene.add(pebbles);
      return pebbles;
    }

    var PALMS = [];
    function palm(x, z, h, lean, simple) {
      var g = new THREE.Group();
      var trunkMat = new THREE.MeshLambertMaterial({ color: 0x6a5940 });
      var ringMat = new THREE.MeshLambertMaterial({ color: 0x574732 });
      var leanX = lean === undefined ? 0.8 : lean;
      var segs = 6;
      for (var s = 0; s < segs; s++) {
        var t = s / segs;
        var rTop = 0.16 - 0.09 * ((s + 1) / segs);
        var rBot = 0.16 - 0.09 * t;
        var seg = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h / segs * 1.02, 8), trunkMat);
        seg.position.set(leanX * t * t, h / segs * (s + 0.5), 0);
        seg.rotation.z = -0.06;
        seg.castShadow = true; seg.receiveShadow = true;
        g.add(seg);
        if (s > 0) {
          var ring = new THREE.Mesh(new THREE.TorusGeometry(rBot + 0.012, 0.018, 4, 10), ringMat);
          ring.rotation.x = Math.PI / 2;
          ring.position.set(leanX * t * t, h / segs * s, 0);
          g.add(ring);
        }
      }
      var crown = new THREE.Group();
      crown.position.set(leanX, h, 0);
      g.add(crown);
      PALMS.push({ crown: crown, phase: SCENE_CRAFT_RANDOM() * 6.28 });
      var frondMat = new THREE.MeshLambertMaterial({ color: 0x6b7d49 });
      var deadMat = new THREE.MeshLambertMaterial({ color: 0x6b5836 });
      var core = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6), new THREE.MeshLambertMaterial({ color: 0x5b6a3e }));
      core.position.y = 0.05; crown.add(core);
      function frond(a, len, lift, droop, mat, simpleF) {
        var root = new THREE.Group();
        root.rotation.y = -a;
        var node = root;
        for (var k = 0; k < 3; k++) {
          var segLen = len / 3;
          var piv = new THREE.Group();
          piv.rotation.x = k === 0 ? lift : droop;
          node.add(piv);
          var blade = new THREE.Mesh(new THREE.BoxGeometry(0.11 - k * 0.02, 0.022, segLen), mat);
          blade.position.z = segLen / 2;
          blade.castShadow = true;
          piv.add(blade);
          if (!simpleF) {
            [0.34, 0.68].forEach(function (t) {
              var lfL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.012, 0.5), mat);
              lfL.position.set(-0.03, 0, segLen * t);
              lfL.rotation.y = 0.8;
              lfL.rotation.z = 0.14;
              piv.add(lfL);
              var lfR = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.012, 0.5), mat);
              lfR.position.set(0.03, 0, segLen * t);
              lfR.rotation.y = -0.8;
              lfR.rotation.z = -0.14;
              piv.add(lfR);
            });
          }
          var next = new THREE.Group();
          next.position.z = segLen;
          piv.add(next);
          node = next;
        }
        return root;
      }
      for (var f = 0; f < 13; f++) {
        var a = (f / 13) * Math.PI * 2 + 0.2;
        crown.add(frond(a, 2.4 + (f % 3) * 0.22, 0.55, -0.42, frondMat, simple));
      }
      for (var d = 0; d < 4; d++) {
        crown.add(frond((d / 4) * Math.PI * 2 + 0.7, 1.3, -0.15, -0.5, deadMat, true));
      }
      var dates = new THREE.Mesh(new THREE.SphereGeometry(0.16, 7, 5), new THREE.MeshLambertMaterial({ color: 0x9a6f2e }));
      dates.position.set(0.12, -0.12, 0.1);
      crown.add(dates);
      g.position.set(x, heightAt(x, z), z);
      scene.add(g);
      return g;
    }

    function reeds(x, z, n) {
      for (var rd = 0; rd < (n || 26); rd++) {
        var ra = (rd / (n || 26)) * Math.PI * 2 + 0.2;
        var rr = 2.0 + SCENE_CRAFT_RANDOM() * 0.5;
        var reed = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.5 + SCENE_CRAFT_RANDOM() * 0.5, 4), new THREE.MeshLambertMaterial({ color: 0x6f7a4a }));
        reed.position.set(x + Math.cos(ra) * rr, 0.3, z + Math.sin(ra) * rr);
        reed.rotation.z = (SCENE_CRAFT_RANDOM() - 0.5) * 0.3;
        scene.add(reed);
      }
    }

    function campClutter(x, z, parent) {
      var sackM = new THREE.MeshLambertMaterial({ color: 0x9a8462 });
      var sackM2 = new THREE.MeshLambertMaterial({ color: 0x7d6a4e });
      var jarM = new THREE.MeshLambertMaterial({ color: 0x8a7a5a });
      var g = new THREE.Group();
      for (var k = 0; k < 4; k++) {
        var s = new THREE.Mesh(new THREE.SphereGeometry(0.22, 7, 5), k % 2 ? sackM : sackM2);
        s.scale.set(1, 0.7, 1);
        s.position.set(k % 2 ? 0.35 : -0.3, 0.16, Math.floor(k / 2) * 0.4);
        s.castShadow = true; g.add(s);
      }
      var jar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.3, 8), jarM);
      jar.position.set(0.7, 0.15, 0.1); jar.castShadow = true; g.add(jar);
      /* the old primitive camp spears are gone: the FIGURE soldiers carry the
         crafted weapons */
      var pit = new THREE.Mesh(new THREE.CircleGeometry(0.45, 10), new THREE.MeshLambertMaterial({ color: 0x2a241d }));
      pit.rotation.x = -Math.PI / 2; pit.position.set(0.1, 0.02, -0.7); g.add(pit);
      for (var st = 0; st < 7; st++) {
        var a = st / 7 * Math.PI * 2;
        var stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.09, 0), stoneM);
        stone.position.set(0.1 + Math.cos(a) * 0.5, 0.07, -0.7 + Math.sin(a) * 0.5);
        stone.castShadow = true; g.add(stone);
      }
      g.position.set(x, 0, z);
      (parent || scene).add(g);
      return g;
    }

    /* horse: a carved mount with its tack. opts.noLegs builds the body only
       and records the four hip pivots (g.userData.legHips) so a cavalry
       squadron can swing the legs as instances — the gallop without one
       merged rigid slide. */
    function horse(x, z, ry, dark, parent, opts) {
      opts = opts || {};
      /* decided mount: the finalized imported horse + tack; procedural only
         when the import has not loaded (fallback, never a silent swap) */
      if (window.MOUNTS && MOUNTS.ready && MOUNTS.ready('horse') && !opts.noLegs) {
        var gi = new THREE.Group();
        var inst = MOUNTS.make('horse', { source: 'imported', rider: !!opts.rider });
        inst.root.rotation.y = Math.PI / 2; /* procedural faces +x; imported faces +z */
        gi.add(inst.root);
        MOUNTS.pose(inst, { local: true, time: 0, distance: 0, speed: 0, clip: 'idle', heightAt: function () { return 0; } });
        if (opts.coat !== undefined || dark) {
          var coatC = new THREE.Color(opts.coat !== undefined ? opts.coat : 0x4a3a28);
          var lumC = 0.299 * coatC.r + 0.587 * coatC.g + 0.114 * coatC.b;
          inst.root.traverse(function (o) {
            if (!o.isMesh) return;
            if (lumC > 0.45) o.material = new THREE.MeshLambertMaterial({ color: coatC });
            else { var mm = Array.isArray(o.material) ? o.material : [o.material]; o.material = mm.map(function (m2) { if (!m2 || !m2.color) return m2; var c2 = m2.clone(); c2.color.multiply(coatC); if (dark) c2.color.multiplyScalar(0.7); return c2; }); if (!Array.isArray(mats0(o))) o.material = o.material[0]; }
            function mats0(oo) { return oo.material; }
          });
        }
        gi.userData.importedMount = inst;
        /* seat on the terrain at this XZ: camels/horses placed at y=0 sank
           leg-deep where the ground rises (the ʿarīsh knoll, camp slopes) */
        gi.position.set(x, heightAt(x, z), z);
        gi.rotation.y = ry || 0;
        if (opts.scale) gi.scale.setScalar(opts.scale);
        (parent || scene).add(gi);
        return gi;
      }
      var g = new THREE.Group();
      var bm = new THREE.MeshLambertMaterial({ color: opts.coat !== undefined ? opts.coat : (dark ? 0x2a241d : 0x5b4630) });
      var darkM = new THREE.MeshLambertMaterial({ color: opts.coatDark !== undefined ? opts.coatDark : 0x201b15 });
      /* one leather for the whole tack when a scene asks for a tinted set */
      var tackM = opts.tack !== undefined ? new THREE.MeshLambertMaterial({ color: opts.tack }) : null;
      function tackMat(fallback) { return tackM || new THREE.MeshLambertMaterial({ color: fallback }); }
      var body = new THREE.Mesh(new THREE.SphereGeometry(0.8, 14, 10), bm);
      body.scale.set(1.3, 0.36, 0.32);
      body.position.y = 1.55; g.add(body);
      var chest = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 9), bm);
      chest.scale.set(0.95, 0.9, 0.78); chest.position.set(0.78, 1.5, 0); g.add(chest);
      var haunch = new THREE.Mesh(new THREE.SphereGeometry(0.44, 12, 9), bm);
      haunch.scale.set(0.9, 0.88, 0.78); haunch.position.set(-0.74, 1.54, 0); g.add(haunch);
      var neck1 = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.62, 8), bm);
      neck1.position.set(1.0, 1.86, 0); neck1.rotation.z = -0.7; g.add(neck1);
      var neck2 = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.5, 8), bm);
      neck2.position.set(1.28, 2.22, 0); neck2.rotation.z = -0.45; g.add(neck2);
      var head = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.2), bm);
      head.position.set(1.5, 2.42, 0); head.rotation.z = -0.5; g.add(head);
      var muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.15), bm);
      muzzle.position.set(1.68, 2.3, 0); muzzle.rotation.z = -0.5; g.add(muzzle);
      [-0.06, 0.06].forEach(function (zz) {
        /* a mule carries longer ears than a horse and a tufted tail */
        var ear = new THREE.Mesh(new THREE.ConeGeometry(opts.mule ? 0.05 : 0.028, opts.mule ? 0.24 : 0.11, 4), bm);
        ear.position.set(1.42, opts.mule ? 2.62 : 2.55, zz); ear.rotation.z = -0.15; g.add(ear);
      });
      if (opts.mule) {
        var tuft = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 5), darkM);
        tuft.position.set(-1.16, 0.86, 0); g.add(tuft);
      }
      var mane = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.7, 0.1), darkM);
      mane.position.set(1.1, 2.0, 0); mane.rotation.z = -0.62; g.add(mane);
      var tail = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.85, 6), darkM);
      tail.position.set(-1.05, 1.25, 0); tail.rotation.z = 0.25; g.add(tail);
      for (var l = 0; l < 4; l++) {
        var sx = l < 2 ? 0.62 : -0.62;
        var sz = l % 2 ? 0.17 : -0.17;
        if (opts.noLegs) {
          (g.userData.legHips || (g.userData.legHips = [])).push([sx, 1.26, sz]);
          continue;
        }
        var upper = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, 0.62, 7), bm);
        upper.position.set(sx, 0.95, sz); g.add(upper);
        var lower = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.58, 7), bm);
        lower.position.set(sx, 0.36, sz); g.add(lower);
        var hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.075, 0.11, 6), darkM);
        hoof.position.set(sx, 0.055, sz); g.add(hoof);
      }
      var blanket = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.05, 0.5), tackMat(dark ? 0x33291f : 0x8f6b40));
      blanket.position.set(-0.05, 1.83, 0); g.add(blanket);
      var saddle = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 0.38), tackMat(dark ? 0x2a2219 : 0x6b4a2c));
      saddle.position.set(-0.05, 1.92, 0); g.add(saddle);
      var girth = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.55, 0.4), tackMat(0x3a2c1e));
      girth.position.set(0.2, 1.55, 0); g.add(girth);
      var bridle = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 0.03), tackMat(0x3a2c1e));
      bridle.position.set(1.58, 2.36, 0); bridle.rotation.z = -0.5; g.add(bridle);
      if (opts.rein) {
        /* a held rein leaves the bit and hangs in a soft catenary to the ground,
           pooling there. Never a straight rod laid on the sand. */
        var curve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(1.60, 2.30, 0.06),
          new THREE.Vector3(1.74, 1.62, 0.10),
          new THREE.Vector3(1.82, 0.86, 0.12),
          new THREE.Vector3(1.94, 0.24, 0.12),
          new THREE.Vector3(2.10, 0.07, 0.10)
        ]);
        var rein = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.016, 4), tackMat(0x3a2c1e));
        rein.castShadow = true; g.add(rein);
        var loop = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.016, 4, 10), tackMat(0x3a2c1e));
        loop.rotation.x = Math.PI / 2; loop.position.set(2.16, 0.05, 0.10); g.add(loop);
      }
      if (dark) {
        var cap = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.38, 0.5), new THREE.MeshLambertMaterial({ color: 0x3a3126 }));
        cap.position.set(-0.1, 1.62, 0); g.add(cap);
      }
      g.position.set(x, 0, z); g.rotation.y = ry;
      g.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      (parent || scene).add(g);
      return g;
    }

    function camel(x, z, ry, parent, opts) {
      opts = opts || {};
      if (window.MOUNTS && MOUNTS.ready && MOUNTS.ready('camel') && !opts.noLegs) {
        var cg = new THREE.Group();
        var cinst = MOUNTS.make('camel', { source: 'imported', rider: false });
        cinst.root.rotation.y = Math.PI / 2;
        cg.add(cinst.root);
        MOUNTS.pose(cinst, { local: true, time: 0, distance: 0, speed: 0, clip: 'idle', heightAt: function () { return 0; } });
        cg.userData.importedMount = cinst;
        /* seat on the terrain at this XZ (see horse above) */
        cg.position.set(x, heightAt(x, z), z);
        cg.rotation.y = ry || 0;
        if (opts.scale) cg.scale.setScalar(opts.scale);
        (parent || scene).add(cg);
        return cg;
      }
      var g = new THREE.Group();
      var m = new THREE.MeshLambertMaterial({ color: 0xb59a6d });
      var darkM = new THREE.MeshLambertMaterial({ color: 0x7a6446 });
      var body = new THREE.Mesh(new THREE.SphereGeometry(0.9, 12, 8), m);
      body.scale.set(1.15, 0.42, 0.4); body.position.y = 1.62; g.add(body);
      var hump = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), m);
      hump.scale.set(1, 1.35, 0.9);
      hump.position.set(-0.12, 2.02, 0); g.add(hump);
      var neck1 = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.2, 0.7, 7), m);
      neck1.position.set(0.95, 1.95, 0); neck1.rotation.z = -0.35; g.add(neck1);
      var neck2 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.13, 0.7, 7), m);
      neck2.position.set(1.12, 2.45, 0); neck2.rotation.z = 0.15; g.add(neck2);
      var head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.18, 0.18), m);
      head.position.set(1.18, 2.8, 0); g.add(head);
      var muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.14), m);
      muzzle.position.set(1.4, 2.76, 0); g.add(muzzle);
      [-0.06, 0.06].forEach(function (zz) {
        var ear = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.1, 4), m);
        ear.position.set(1.06, 2.92, zz); g.add(ear);
      });
      var halter = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.5, 0.03), new THREE.MeshLambertMaterial({ color: 0x6a4a2a }));
      halter.position.set(1.24, 2.55, 0); halter.rotation.z = 0.2; g.add(halter);
      var pack = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.44, 0.52), darkM);
      pack.position.set(-0.5, 1.9, 0.36); g.add(pack);
      var pack2 = pack.clone(); pack2.position.z = -0.36; g.add(pack2);
      var rope = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.02, 4, 12), new THREE.MeshLambertMaterial({ color: 0x6a4a2a }));
      rope.rotation.x = Math.PI / 2; rope.position.set(-0.5, 1.62, 0); g.add(rope);
      for (var l = 0; l < 4; l++) {
        var sx = l < 2 ? 0.58 : -0.58, sz = l % 2 ? 0.19 : -0.19;
        if (opts.noLegs) {
          (g.userData.legHips || (g.userData.legHips = [])).push([sx, 1.36, sz]);
          continue;
        }
        var upper = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.72, 6), m);
        upper.position.set(sx, 1.0, sz); g.add(upper);
        var lower = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 0.7, 6), m);
        lower.position.set(sx, 0.36, sz); g.add(lower);
        var foot1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.07, 0.1), darkM);
        foot1.position.set(sx, 0.04, sz + 0.05); g.add(foot1);
        var foot2 = foot1.clone(); foot2.position.z = sz - 0.05; g.add(foot2);
      }
      var tail = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.55, 4), m);
      tail.position.set(-1.02, 1.55, 0); tail.rotation.z = 0.4; g.add(tail);
      var tuft = new THREE.Mesh(new THREE.SphereGeometry(0.09, 6, 5), darkM);
      tuft.position.set(-1.14, 1.28, 0); g.add(tuft);
      g.position.set(x, 0, z); g.rotation.y = ry;
      g.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      (parent || scene).add(g);
      return g;
    }

    function makeArrow() {
      var g = new THREE.Group();
      /* yaw then pitch: the default XYZ order pitches around the world axis
         after the yaw, and an arrow mid-arc reads sideways — a quarter turn */
      g.rotation.order = 'YXZ';
      var wood = new THREE.MeshLambertMaterial({ color: 0x8a744f });
      var iron = new THREE.MeshLambertMaterial({ color: 0xb9b4a6 });
      var fletch = new THREE.MeshLambertMaterial({ color: 0xe8e2d2 });
      var shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.25, 4), wood);
      shaft.rotation.x = Math.PI / 2; g.add(shaft);
      var head = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.28, 4), iron);
      head.rotation.x = Math.PI / 2; head.position.z = 0.72; g.add(head);
      for (var f = 0; f < 3; f++) {
        var fe = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.26, 0.22), fletch);
        fe.position.z = -0.52;
        fe.rotation.z = f * Math.PI / 3;
        g.add(fe);
      }
      g.castShadow = true;
      return g;
    }

    /* a carved massif, not a dome: a displaced icosahedron with stepped
       flanks, flat-shaded so it reads as broken rock at maquette distance */
    var RIDGE_GEO = null;
    function ridgeGeo() {
      if (RIDGE_GEO) return RIDGE_GEO;
      var geo = new THREE.IcosahedronGeometry(1, 5);
      var pos = geo.attributes.position;
      var col = new Float32Array(pos.count * 3);
      var v = new THREE.Vector3();
      for (var i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        var n1 = fbm(v.x * 1.9 + 2.1, v.z * 1.9 + 4.4, 4);
        var n2 = fbm(v.y * 2.6 + 9.0, v.x * 2.6 + 1.3, 3);
        var r = 1 + (n1 - 0.5) * 0.62 + (n2 - 0.5) * 0.2;
        /* strata: the flank steps out in shelves rather than swelling smoothly */
        var shelf = 0.12;
        var q = Math.round(r / shelf) * shelf;
        r = q * 0.55 + r * 0.45;
        /* the crest breaks instead of doming */
        var top = Math.max(0, v.y);
        r -= top * top * 0.16 * (fbm(v.x * 3.3 + 5.1, v.z * 3.3 + 2.7, 2) - 0.4);
        pos.setXYZ(i, v.x * r, v.y * r, v.z * r);
        /* light strata: the base sits in shadow, the crest catches the key */
        var yn = Math.max(0, Math.min(1, (v.y + 1) / 2));
        var s = 0.68 + 0.44 * yn + 0.07 * Math.sin(v.y * 15.0 + n1 * 6.0);
        col[i * 3] = s; col[i * 3 + 1] = s; col[i * 3 + 2] = s;
      }
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
      geo.computeVertexNormals();
      RIDGE_GEO = geo;
      return geo;
    }
    function ridge(x, z, sx, sy, color) {
      var ridgeM = new THREE.Mesh(ridgeGeo(), new THREE.MeshStandardMaterial({
        color: color || 0xb0a184, roughness: 1, metalness: 0, flatShading: true, vertexColors: true
      }));
      ridgeM.scale.set(sx, sy, sx * 0.55);
      ridgeM.rotation.y = (Math.abs(Math.sin(x * 12.9898 + z * 78.233)) % 1) * Math.PI;
      ridgeM.position.set(x, heightAt(x, z) - sy * 0.34, z);
      ridgeM.castShadow = true;
      ridgeM.receiveShadow = true;
      /* keep the strata shading: the static merge flattens to one colour */
      ridgeM.userData.keep = true;
      scene.add(ridgeM);
      return ridgeM;
    }

    /* a carved stone fort tower (Khaybar's chain): battered square lifts,
       string-course ledges, crenellated rim, dark door and arrow slits.
       Scale via opts.h / opts.w; opts.tone passes { stone, dark, trim } for
       the basalt country; opts.ruin breaks the rim and drops rubble;
       opts.annex adds a lower attached block. Every part is Lambert so the
       static merge folds the whole fort into one draw call. */
    function fort(x, z, opts) {
      opts = opts || {};
      var h = opts.h || 6.5, w = opts.w || 5.2;
      var seed = opts.seed === undefined ? 0 : opts.seed;
      var ruin = opts.ruin === undefined ? 0 : opts.ruin;
      var tone = opts.tone || {};
      var sM = new THREE.MeshLambertMaterial({ color: tone.stone === undefined ? 0x8d8371 : tone.stone });
      var sdM = new THREE.MeshLambertMaterial({ color: tone.dark === undefined ? 0x6b6354 : tone.dark });
      var trimM = new THREE.MeshLambertMaterial({ color: tone.trim === undefined ? 0x9a917e : tone.trim });
      var holeM = new THREE.MeshLambertMaterial({ color: 0x14100c });
      var g = new THREE.Group();
      var i, k;
      /* two battered lifts with a string course between them */
      var liftA = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.40, w * 0.48, h * 0.58, 4, 1), sM);
      liftA.rotation.y = Math.PI / 4;
      liftA.position.y = h * 0.29;
      var liftB = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.33, w * 0.385, h * 0.42, 4, 1), sM);
      liftB.rotation.y = Math.PI / 4;
      liftB.position.y = h * 0.58 + h * 0.21;
      var ledge = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.43, w * 0.43, h * 0.045, 4, 1), trimM);
      ledge.rotation.y = Math.PI / 4;
      ledge.position.y = h * 0.58;
      [liftA, liftB, ledge].forEach(function (m) { m.castShadow = true; m.receiveShadow = true; g.add(m); });
      /* corner quoins: slim proud blocks running up the four arrises */
      for (k = 0; k < 4; k++) {
        var qa = Math.PI / 4 + k * Math.PI / 2;
        var q = new THREE.Mesh(new THREE.BoxGeometry(w * 0.07, h * 0.56, w * 0.07), sdM);
        q.position.set(Math.cos(qa) * w * 0.365, h * 0.30, Math.sin(qa) * w * 0.365);
        q.rotation.y = -qa;
        q.castShadow = true; g.add(q);
      }
      /* crenellated rim: merlons on the top walk, broken where ruin asks */
      var merlons = opts.merlons === undefined ? 8 : opts.merlons;
      var rimR = w * 0.30;
      for (k = 0; k < merlons; k++) {
        if (U.hash2(k + seed * 7, 3) < ruin) continue;
        var ma = k / merlons * Math.PI * 2;
        var mh = h * 0.075 * (0.8 + U.hash2(k + seed, 5) * 0.5);
        var mer = new THREE.Mesh(new THREE.BoxGeometry(w * 0.14, mh, w * 0.10), sdM);
        mer.position.set(Math.cos(ma) * rimR, h + mh / 2 - 0.02, Math.sin(ma) * rimR);
        mer.rotation.y = -ma;
        mer.castShadow = true; g.add(mer);
      }
      var walk = new THREE.Mesh(new THREE.CylinderGeometry(w * 0.335, w * 0.335, h * 0.03, 4, 1), trimM);
      walk.rotation.y = Math.PI / 4;
      walk.position.y = h - h * 0.015;
      walk.receiveShadow = true; g.add(walk);
      /* door + arrow slits: dark insets read as openings at maquette distance */
      var door = new THREE.Mesh(new THREE.BoxGeometry(w * 0.16, h * 0.16, w * 0.05), holeM);
      door.position.set(0, h * 0.085, w * 0.40);
      door.castShadow = false; g.add(door);
      var lintel = new THREE.Mesh(new THREE.BoxGeometry(w * 0.20, h * 0.035, w * 0.07), trimM);
      lintel.position.set(0, h * 0.175, w * 0.40);
      g.add(lintel);
      for (i = 0; i < 3; i++) {
        var sl = new THREE.Mesh(new THREE.BoxGeometry(w * 0.035, h * 0.07, w * 0.04), holeM);
        var sa2 = U.hash2(i + seed * 3, 9) * Math.PI * 2;
        sl.position.set(Math.cos(sa2) * w * 0.325, h * (0.46 + i * 0.11), Math.sin(sa2) * w * 0.325);
        sl.rotation.y = -sa2;
        g.add(sl);
      }
      /* optional lower annex block with its own rim */
      if (opts.annex) {
        var aw = w * 0.62, ah = h * 0.40;
        var ann = new THREE.Mesh(new THREE.CylinderGeometry(aw * 0.44, aw * 0.5, ah, 4, 1), sM);
        ann.rotation.y = Math.PI / 4;
        ann.position.set(w * 0.62, ah / 2, w * 0.30);
        ann.castShadow = true; ann.receiveShadow = true; g.add(ann);
        for (k = 0; k < 4; k++) {
          var aa = k / 4 * Math.PI * 2 + 0.4;
          if (U.hash2(k + seed, 11) < ruin * 0.7) continue;
          var am = new THREE.Mesh(new THREE.BoxGeometry(aw * 0.15, ah * 0.09, aw * 0.11), sdM);
          am.position.set(w * 0.62 + Math.cos(aa) * aw * 0.32, ah + ah * 0.045, w * 0.30 + Math.sin(aa) * aw * 0.32);
          am.rotation.y = -aa;
          am.castShadow = true; g.add(am);
        }
      }
      /* ruin rubble: fallen blocks ringing the base */
      var rubble = Math.round(ruin * 7);
      for (i = 0; i < rubble; i++) {
        var ra = U.hash2(i + seed * 5, 13) * Math.PI * 2;
        var rr = w * 0.52 + U.hash2(i, 17) * w * 0.3;
        var rb = new THREE.Mesh(new THREE.IcosahedronGeometry(w * 0.06 + U.hash2(i, 19) * w * 0.05, 0), sdM);
        rb.position.set(Math.cos(ra) * rr, w * 0.04, Math.sin(ra) * rr);
        rb.rotation.set(U.hash2(i, 21) * 3, U.hash2(i, 23) * 3, 0);
        rb.castShadow = true; rb.receiveShadow = true;
        g.add(rb);
      }
      g.position.set(x, heightAt(x, z) - 0.08, z);
      g.rotation.y = U.hash2(seed, 31) * Math.PI;
      scene.add(g);
      return g;
    }

    /* an instanced palm grove for the oasis floor: one vertex-coloured palm
       template baked with mergeParts, stamped n times with per-tree lean,
       scale and turn. opts.rows lays a jittered cultivation grid instead of
       scatter; opts.wall adds low stone field walls on the rectangle edges.
       One draw call for the trees; the walls join the static merge. */
    function palmGrove(x0, z0, w, d, n, opts) {
      opts = opts || {};
      var H2 = H;
      var trunkH = 3.3;
      var trunkC = new THREE.Color(0x6a5940), ringC = new THREE.Color(0x574732);
      var frondC = new THREE.Color(0x6b7d49), frondD = new THREE.Color(0x5d6f41);
      var deadC = new THREE.Color(0x6b5836), dateC = new THREE.Color(0x9a6f2e);
      var parts = [{ geo: new THREE.CylinderGeometry(0.085, 0.15, trunkH, 5), p: [0, trunkH / 2, 0], c: trunkC }];
      var nb = 9, bi;
      for (bi = 0; bi < nb; bi++) {
        var ba = bi / nb * Math.PI * 2;
        var bmat = bi % 2 ? frondD : frondC;
        var lift = 0.45 + H2(bi, 2) * 0.35;
        var bl = 1.05 + H2(bi, 4) * 0.35;
        parts.push({ geo: new THREE.BoxGeometry(0.10, 0.024, bl), p: [Math.cos(ba) * bl * 0.42, trunkH + 0.05 - (bl * 0.42) * 0.28, Math.sin(ba) * bl * 0.42], r: [0, -ba, -lift * 0.55], c: bmat });
      }
      for (bi = 0; bi < 3; bi++) {
        var da = bi / 3 * Math.PI * 2 + 0.5;
        parts.push({ geo: new THREE.BoxGeometry(0.07, 0.02, 0.7), p: [Math.cos(da) * 0.30, trunkH - 0.16, Math.sin(da) * 0.30], r: [0, -da, -0.95], c: deadC });
        parts.push({ geo: new THREE.TorusGeometry(0.13 - bi * 0.012, 0.02, 4, 8), p: [0, trunkH * (0.3 + bi * 0.22), 0], r: [Math.PI / 2, 0, 0], c: ringC });
      }
      parts.push({ geo: new THREE.SphereGeometry(0.14, 7, 5), p: [0.09, trunkH - 0.10, 0.06], c: dateC });
      var palmGeo = mergeParts(parts);
      var grove = new THREE.InstancedMesh(palmGeo, new THREE.MeshLambertMaterial({ vertexColors: true }), n);
      var dmy = new THREE.Object3D();
      var cols = opts.rows ? Math.ceil(Math.sqrt(n * w / Math.max(1, d))) : 0;
      var rowN = opts.rows ? Math.ceil(n / cols) : 0;
      for (var i2 = 0; i2 < n; i2++) {
        var px, pz;
        if (opts.rows) {
          var ci = i2 % cols, ri = Math.floor(i2 / cols);
          px = x0 + (ci + 0.5) / cols * w + (H2(i2, 41) - 0.5) * (w / cols) * 0.5;
          pz = z0 + (ri + 0.5) / rowN * d + (H2(i2, 43) - 0.5) * (d / rowN) * 0.5;
        } else {
          px = x0 + H2(i2, 41) * w;
          pz = z0 + H2(i2, 43) * d;
        }
        var s = 0.72 + H2(i2, 45) * 0.5;
        dmy.position.set(px, heightAt(px, pz) - 0.04, pz);
        dmy.rotation.set(0, H2(i2, 47) * Math.PI * 2, 0);
        dmy.scale.set(s, s * (0.85 + H2(i2, 49) * 0.45), s);
        dmy.updateMatrix();
        grove.setMatrixAt(i2, dmy.matrix);
      }
      grove.castShadow = true; grove.receiveShadow = true;
      scene.add(grove);
      var walls = null;
      if (opts.wall) {
        walls = new THREE.Group();
        var wallM = new THREE.MeshLambertMaterial({ color: 0x6b6354 });
        var pad = 0.9;
        [[w / 2 + pad, 0, 0, d + pad * 2], [-w / 2 - pad, 0, 0, d + pad * 2], [0, d / 2 + pad, w + pad * 2, 0], [0, -d / 2 - pad, w + pad * 2, 0]].forEach(function (e, ei) {
          var wx = x0 + w / 2 + e[0], wz = z0 + d / 2 + e[1];
          var seg = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.3, e[2]), 0.34 + H2(ei, 51) * 0.14, Math.max(0.3, e[3])), wallM);
          seg.position.set(wx, heightAt(wx, wz) + 0.12, wz);
          seg.castShadow = true; seg.receiveShadow = true;
          walls.add(seg);
        });
        scene.add(walls);
      }
      return { grove: grove, walls: walls };
    }

    return {
      mats: { stoneM: stoneM, stoneDark: stoneDark, waterM: waterM, woodM: woodM, ropeM: ropeM },
      well: well, ridgeTent: ridgeTent, rock: rock, scrubField: function (n, seed) { return window.VEG2C_PLANTS.scrubField(ctx, heightAt, n, seed); }, pebbleField: pebbleField,
      palm: palm, palms: PALMS, reeds: function (x, z, n) { return window.VEG2C_PLANTS.reeds(ctx, heightAt, x, z, n); }, campClutter: campClutter,
      horse: horse, camel: camel, makeArrow: makeArrow, ridge: ridge,
      fort: fort, palmGrove: palmGrove
    };
  };

  /* ------------------------------ instanced crowd with a leg gait */
  var MASS = [];
  function writeTRxRyS(arr, o, tx, ty, tz, ax, cy, sy, hs) {
    writeTRxRySsc(arr, o, tx, ty, tz, Math.sin(ax), Math.cos(ax), cy, sy, hs);
  }
  /* the hot path: sin and cos are shared, not recomputed — one man's five
     matrices all hang off the same two or three angles */
  function writeTRxRySsc(arr, o, tx, ty, tz, sa, ca, cy, sy, hs) {
    arr[o] = cy; arr[o + 1] = sa * sy; arr[o + 2] = -ca * sy; arr[o + 3] = 0;
    arr[o + 4] = 0; arr[o + 5] = ca * hs; arr[o + 6] = sa * hs; arr[o + 7] = 0;
    arr[o + 8] = sy; arr[o + 9] = -sa * cy; arr[o + 10] = ca * cy; arr[o + 11] = 0;
    arr[o + 12] = tx; arr[o + 13] = ty; arr[o + 14] = tz; arr[o + 15] = 1;
  }
  var LOD_FLIP = 0;
  var CROWD_DM = new THREE.Object3D();
  /* The crowd IS the battle-figure-craft FIGURE: every soldier is the exact
     FIGURE.make rig posed by FIGURE.pose and baked by FIGURE.bakeRig — the
     same code and model as the 3v3 champions and the ʿarīsh guard. Frames are
     baked once per kit and instanced (one InstancedMesh per frame). */
  var FIG_FRAME_CACHE = {};
  function figureFrames(kit, unarmed) {
    var cacheKey = kit + (unarmed ? ':idle' : '');
    if (FIG_FRAME_CACHE[cacheKey]) return FIG_FRAME_CACHE[cacheKey];
    if (!window.FIGURE || !FIGURE.make || !FIGURE.pose || !FIGURE.bakeRig) return null;
    var fig = FIGURE.make({ kit: kit });
    var flat = function () { return 0; };
    function bake(action, time, distance) {
      FIGURE.pose(fig, { action: action, time: time, distance: distance, reducedMotion: false, heightAt: flat });
      var b = FIGURE.bakeRig(fig);
      var g = b.geometry || b;
      g.computeVertexNormals();
      return g;
    }
    if (unarmed) {
      /* the peaceful crowds (Qubāʾ, Madīnah's welcome) are the same crafted
         FIGURE with no equipment: one idle frame, not a soldier's pose */
      var idle = { idle: [bake('idle', 0, 0)], N: 1, BOW_N: 1, unarmed: true };
      FIG_FRAME_CACHE[cacheKey] = idle;
      return idle;
    }
    var N = 6, BOW_N = 8;
    /* every frame carries the weapon: stand frames are the combat rest pose
       (spear upright / sword low with shield / bow drawn with arrow), walk
       frames are the same carry on the walk gait, and the fight frames are
       the full swing/thrust/bow cycle */
    var out = {
      standSword: [bake('standSword', 0, 0)], standSpear: [bake('standSpear', 0, 0)], standBow: [bake('bow', 0, 0)],
      walkSword: [], walkSpear: [], walkBow: [], sword: [], spear: [], bow: []
    };
    for (var i = 0; i < N; i++) {
      var ph = i / N;
      out.walkSword.push(bake('walkSword', 0, ph * 0.64));
      out.walkSpear.push(bake('walkSpear', 0, ph * 0.64));
      out.walkBow.push(bake('walkBow', 0, ph * 0.64));
      out.sword.push(bake('sword', ph * 1.6, 0));
      out.spear.push(bake('spear', ph * 1.6, 0));
    }
    for (var bi2 = 0; bi2 < BOW_N; bi2++) out.bow.push(bake('bow', (bi2 / BOW_N) * 2.4, 0));
    out.N = N;
    out.BOW_N = BOW_N;
    FIG_FRAME_CACHE[cacheKey] = out;
    return out;
  }
  function updateFigureCrowd(M, env, anchorX, anchorZ, now, gaitPh, march, fight, disp, enemyFront) {
    var B = M.figBatches, N = B.N, BOW_N = B.BOW_N || 8;
    var acts = M.unarmed ? ['idle'] : ['standSword', 'standSpear', 'standBow', 'walkSword', 'walkSpear', 'walkBow', 'sword', 'spear', 'bow'];
    var a, k;
    for (a = 0; a < acts.length; a++) {
      var list = B[acts[a]];
      for (k = 0; k < list.length; k++) list[k].userData._cur = 0;
    }
    var yawBase = M.side ? 0 : Math.PI;
    var dm = CROWD_DM;
    var groundAt = M.heightAt;
    /* walk phase is driven by the distance each band actually travels, not a
       fixed clock: the stride is the FIGURE's 0.64 m, so planted feet stay
       planted through the advance. The rout is capped so the 6-frame walk
       does not strobe at flight speed. */
    var phIdx = env.ph || 0;
    var phT = env.phT || 0;
    var maxHz = env.gaitMaxHz || 4.0;
    var useTravelYaw = (march > 0.01 && fight < 0.5) || phIdx === 5;
    for (var bi = 0; bi < M.blocks.length; bi++) {
      var bu = M.blocks[bi];
      if (!bu.plan) { bu._gaitPhase = 0; bu._gaitYaw = null; continue; }
      var bStart = phIdx === 0 ? bu.plan[0] : bu.plan[phIdx - 1];
      var bEnd = bu.plan[phIdx] || bu.plan[bu.plan.length - 1];
      if (!bStart || !bEnd) { bu._gaitPhase = 0; bu._gaitYaw = null; continue; }
      var bgp = bu.group.position;
      var bAlong = Math.hypot(bgp.x - bStart.x, bgp.z - bStart.z);
      var bdx = bEnd.x - bStart.x, bdz = bEnd.z - bStart.z;
      bu._gaitPhase = Math.min(bAlong / 0.64, phT * maxHz);
      bu._gaitYaw = (bdx * bdx + bdz * bdz > 0.01) ? Math.atan2(bdx, bdz) : null;
    }
    var sqYaw = M._sqYaw || (M._sqYaw = new Float32Array(M.sq.length));
    var sqPhase = M._sqPhase || (M._sqPhase = new Float32Array(M.sq.length));
    for (var sqi = 0; sqi < M.sq.length; sqi++) {
      var squ = M.blocks[M.sq[sqi].block];
      sqYaw[sqi] = (useTravelYaw && squ && squ._gaitYaw !== null && squ._gaitYaw !== undefined) ? squ._gaitYaw : yawBase;
      sqPhase[sqi] = squ && squ._gaitPhase !== undefined ? squ._gaitPhase : 0;
    }
    var melee = env.melee || 0;
    var dispersing = melee > 0.01 && melee < 0.999;
    var fwd = M.side ? 1 : -1;
    var avoid = env.avoid || null;
    var avoidRects = env.avoidRects || null;
    for (var i = 0; i < M.recs.length; i++) {
      var rec = M.recs[i];
      var basePx = anchorX[rec.s] + rec.ox * (1 + 0.45 * disp);
      var baseZ = anchorZ[rec.s] + rec.oz;
      /* melee dispersion: the formation breaks, the front rows push in and
         the rear rows press forward and spread sideways; wings with no enemy
         in front wheel inward toward the shorter line */
      var scatX = (rec.mx || 0) * melee;
      var scatZ = (rec.mz || 0) * melee * fwd;
      if (rec.bow) { scatX *= 0.22; scatZ *= 0.12; }
      var pullX = 0;
      if (melee > 0 && enemyFront) {
        if (basePx < enemyFront.xMin - 1.5) pullX = (enemyFront.xMin - basePx) * 0.70 * melee;
        else if (basePx > enemyFront.xMax + 1.5) pullX = (enemyFront.xMax - basePx) * 0.70 * melee;
      }
      var px = basePx + scatX + pullX;
      var pz = baseZ + scatZ;
      /* no positional drift or swirl: a man's place is a function of the
         story clock (formation + deterministic melee scatter) only, so a
         paused seek is exact and the rout/reckoning stand still */
      if (avoid) {
        var backZ = -fwd;
        for (var pass2 = 0; pass2 < 2; pass2++) {
          for (var av = 0; av < avoid.length; av++) {
            var ao = avoid[av];
            if (Math.hypot(px - ao.x, pz - ao.z) >= ao.r) continue;
            if (Math.hypot(basePx - ao.x, baseZ - ao.z) >= ao.r) {
              /* stop on the base side of the obstacle instead of piling up
                 on its rim: no ring of soldiers around a well or basin */
              var lo = 0, hi = 1;
              for (var kk = 0; kk < 7; kk++) {
                var mid = (lo + hi) * 0.5;
                var mx = basePx + (px - basePx) * mid, mz = baseZ + (pz - baseZ) * mid;
                if (Math.hypot(mx - ao.x, mz - ao.z) >= ao.r) lo = mid; else hi = mid;
              }
              px = basePx + (px - basePx) * lo;
              pz = baseZ + (pz - baseZ) * lo;
            } else {
              /* the base formation itself overlaps the obstacle: step back
                 into the ranks behind, away from the enemy */
              var step = 0.18;
              for (var ss = 0; ss < 40; ss++) {
                px = basePx; pz = baseZ + backZ * step;
                if (Math.hypot(px - ao.x, pz - ao.z) >= ao.r) break;
                step += 0.18;
              }
            }
          }
        }
        for (var av2 = 0; av2 < avoid.length; av2++) {
          var ao2 = avoid[av2];
          if (Math.hypot(px - ao2.x, pz - ao2.z) < ao2.r) {
            var ang2 = Math.atan2(pz - ao2.z, px - ao2.x);
            px = ao2.x + Math.cos(ang2) * ao2.r;
            pz = ao2.z + Math.sin(ang2) * ao2.r;
          }
        }
      }
      if (avoidRects) {
        for (var ari = 0; ari < avoidRects.length; ari++) {
          var ar = avoidRects[ari];
          if (px > ar.x0 && px < ar.x1 && pz > ar.z0 && pz < ar.z1) {
            var dl = px - ar.x0, dr = ar.x1 - px, dn = pz - ar.z0, df = ar.z1 - pz;
            var mn = Math.min(dl, dr, dn, df);
            if (mn === dl) px = ar.x0 - 0.05;
            else if (mn === dr) px = ar.x1 + 0.05;
            else if (mn === dn) pz = ar.z0 - 0.05;
            else pz = ar.z1 + 0.05;
          }
        }
      }
      var manX = px, manZ = pz;
      var act, fi;
      if (M.unarmed) {
        act = 'idle'; fi = 0;
      } else if (march > 0.01 && fight < 0.5) {
        /* advancing / routing: the men walk with their weapons carried */
        act = rec.bow ? 'walkBow' : (rec.sw ? 'walkSword' : 'walkSpear');
        var wp = (sqPhase[rec.s] + rec.fp / (Math.PI * 2)) % 1;
        if (wp < 0) wp += 1;
        fi = Math.floor(wp * N) % N;
      } else if (fight > 0.012) {
        var gapToEnemy = enemyFront ? (M.side ? (enemyFront.zMin - manZ) : (manZ - enemyFront.zMax)) : 0;
        var inMelee = gapToEnemy <= 4.0 && gapToEnemy >= -2.0 &&
          (!enemyFront || (manX >= enemyFront.xMin - 1.5 && manX <= enemyFront.xMax + 1.5));
        if (rec.bow) {
          /* bows are ranged: archers shoot from the rear ranks */
          act = 'bow';
          var bp = (now * 0.55 + rec.fp * 0.13) % 1;
          fi = Math.floor(bp * BOW_N) % BOW_N;
        } else if (inMelee) {
          act = rec.sw ? 'sword' : 'spear';
          var ph = rec.sw ? ((now * 0.59 + rec.fp * 0.11) % 1) : ((now * 0.42 + rec.fp * 0.16) % 1);
          fi = Math.floor(ph * N) % N;
        } else if (dispersing) {
          act = rec.sw ? 'walkSword' : 'walkSpear';
          var dispDist = Math.hypot((rec.mz || 0) * melee, pullX);
          var dp = (dispDist / 0.64 + rec.fp / (Math.PI * 2)) % 1;
          if (dp < 0) dp += 1;
          fi = Math.floor(dp * N) % N;
        } else {
          act = rec.sw ? 'standSword' : 'standSpear'; fi = 0;
        }
      } else {
        act = rec.bow ? 'standBow' : (rec.sw ? 'standSword' : 'standSpear'); fi = 0;
      }
      var mesh = B[act][fi];
      var idx = mesh.userData._cur++;
      dm.position.set(px, groundAt ? groundAt(px, pz) : 0, pz);
      dm.rotation.set(0, sqYaw[rec.s] + rec.ry, 0);
      dm.scale.setScalar(rec.hs);
      dm.updateMatrix();
      mesh.setMatrixAt(idx, dm.matrix);
    }
    for (a = 0; a < acts.length; a++) {
      var l2 = B[acts[a]];
      for (k = 0; k < l2.length; k++) {
        l2[k].count = l2[k].userData._cur;
        l2[k].instanceMatrix.needsUpdate = true;
      }
    }
  }
  ENGINE.crowd = {
    all: function () { return MASS; },
    /* current bowmen positions, for the arrow volley particles */
    archers: function () {
      var out = [];
      for (var m = 0; m < MASS.length; m++) {
        var M = MASS[m];
        if (!M.figBatches || !M._anchorX || !M._anchorZ) continue;
        for (var i = 0; i < M.recs.length; i++) {
          var r = M.recs[i];
          if (!r.bow) continue;
          var x = M._anchorX[r.s] + r.ox, z = M._anchorZ[r.s] + r.oz;
          out.push({ side: M.side, x: x, y: M.heightAt ? M.heightAt(x, z) : 0, z: z });
        }
      }
      return out;
    },
    /* how fast a battle's bands are actually moving right now, 0..1: the gait
       scales with this, so a holding line plants its feet instead of marching
       in place, and a column's stride settles as it arrives. Handles both plan
       shapes (P objects and [x, z] arrays). */
    marchK: function (bands, i, t, dur, wBase, moveEnd) {
      var s = 0;
      var w0 = wBase === undefined ? 0.1 : wBase;
      var mEnd = moveEnd === undefined ? 0.86 : moveEnd;
      for (var k = 0; k < bands.length; k++) {
        var u = bands[k];
        var a = i === 0 ? u.plan[0] : u.plan[i - 1];
        var b = u.plan[i] || u.plan[u.plan.length - 1];
        if (!a || !b) continue;
        var ax = a.x !== undefined ? a.x : a[0], az = a.z !== undefined ? a.z : a[1];
        var bx = b.x !== undefined ? b.x : b[0], bz = b.z !== undefined ? b.z : b[1];
        var dist = Math.hypot(bx - ax, bz - az);
        if (dist < 0.01) continue;
        var w = w0 + (u._stag || 0);
        var tt = U.clamp01((t - w) / (mEnd - w));
        var sp = dist * U.dEaseIO(tt) / ((mEnd - w) * (dur || 10));
        if (sp > s) s = sp;
      }
      return U.clamp01(s / 0.9);
    },
    build: function (opts) {
      var side = opts.side, count = opts.count, cols = opts.cols;
      var dxS = opts.dxS, dzS = opts.dzS, z0 = opts.z0, h = opts.h;
      var blocks = opts.blocks, scene = opts.scene;
      var squadSize = 8;
      var squads = Math.ceil(count / squadSize);
      var bodyGeo = new THREE.CylinderGeometry(0.175, 0.155, 0.62, 6);
      var skirtGeo = new THREE.CylinderGeometry(0.19, 0.27, 0.32, 6);
      var beltGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.05, 6);
      var headGeo = new THREE.SphereGeometry(0.13, 6, 5);
      var neckGeo = new THREE.CylinderGeometry(0.05, 0.06, 0.09, 5);
      var yokeGeo = new THREE.BoxGeometry(0.44, 0.075, 0.15);
      var tailGeo = new THREE.BoxGeometry(0.09, 0.05, 0.14);
      var thighGeo = new THREE.CylinderGeometry(0.06, 0.075, 0.32, 5);
      var shinGeo = new THREE.CylinderGeometry(0.045, 0.058, 0.30, 5);
      var footGeo = new THREE.BoxGeometry(0.1, 0.055, 0.19);
      var armUpGeo = new THREE.CylinderGeometry(0.045, 0.05, 0.26, 5);
      var armLoGeo = new THREE.CylinderGeometry(0.038, 0.045, 0.26, 5);
      var handGeo = new THREE.SphereGeometry(0.05, 5, 4);
      var helmGeo = new THREE.SphereGeometry(0.145, 6, 4, 0, Math.PI * 2, 0, Math.PI / 2);
      var turbanGeo = new THREE.CylinderGeometry(0.15, 0.15, 0.08, 6);
      var shaftGeo = new THREE.CylinderGeometry(0.02, 0.028, h, 5);
      var tipGeo = new THREE.BoxGeometry(0.035, 0.2, 0.014);
      var buttGeo = new THREE.ConeGeometry(0.03, 0.1, 4);
      /* The depth pass redraws the whole mass: 4.2M triangles a frame on
         Khandaq, and the crowd's contact underfoot is the one thing the wide
         phone framing can lose without a read; desktop keeps the cast. A
         scene can force either way with opts.castShadow. */
      var castCrowd = opts.castShadow === undefined ? !ENGINE.mobile : !!opts.castShadow;
      var bodyC = new THREE.Color(side ? 0x5f5544 : 0xcfc6b2);
      var legC = new THREE.Color(side ? 0x4a4135 : 0xa89a80);
      var headC = new THREE.Color(side ? 0x463d32 : 0xbfb49d);
      var beltC = new THREE.Color(side ? 0x3a3126 : 0x8a7a60);
      var clothC = new THREE.Color(side ? 0x6b5f4c : 0xd8cfba);
      var ironC = new THREE.Color(side ? 0x565043 : 0x9a9382);
      var woodC = new THREE.Color(0x6b5c42);
      /* upper body only: the legs and the arms are their own instances so the
         march has a gait and the fight has swings.
         figLite drops the close-up dress (yoke, turban tail, two-segment arms)
         for the mega crowds — at their viewing distance only the gait reads */
      var lite = !!opts.figLite || (ENGINE.mobile && count > 400);
      var armSoloGeo = lite ? new THREE.CylinderGeometry(0.045, 0.05, 0.5, 5) : null;
      var manParts = [
        { geo: bodyGeo, p: [0, 0.88, 0], c: bodyC },
        { geo: skirtGeo, p: [0, 0.60, 0], c: bodyC },
        (opts.belt === false ? null : { geo: beltGeo, p: [0, 0.79, 0], c: beltC }),
        { geo: neckGeo, p: [0, 1.225, 0], c: headC },
        { geo: headGeo, p: [0, 1.34, 0], c: headC },
        lite ? null : { geo: yokeGeo, p: [0, 1.115, 0], c: bodyC },
        side
          ? { geo: helmGeo, p: [0, 1.38, 0], c: ironC }
          : { geo: turbanGeo, p: [0, 1.42, 0], c: clothC },
        (side || lite) ? null : { geo: tailGeo, p: [0, 1.325, -0.13], c: clothC },
        /* the off arm stays baked on the lite crowds; the weapon arm is always
           an instance so the march swings and the fight poses */
        lite ? { geo: armSoloGeo, p: [-0.185, 0.9, 0.02], r: [0, 0, 0.22], c: bodyC } : null
      ];
      var manGeo = mergeParts(manParts.filter(Boolean));
      var FIGC = null;
      try { FIGC = window.FIGURE_CROWD ? FIGURE_CROWD.parts(side ? 'mailed' : 'none', lite) : null; } catch (e) { FIGC = null; }
      if (FIGC) manGeo = FIGC.man;
      var men = new THREE.InstancedMesh(manGeo, new THREE.MeshLambertMaterial({ vertexColors: true }), count);
      men.castShadow = castCrowd;
      /* each leg pivots at the hip: the maquette keeps y 0.56; the decided
         figure reports its own hip height from the baked leg */
      var hipY = FIGC ? FIGC.hipY : 0.56;
      var legLGeo = FIGC ? FIGC.legL : mergeParts([
        { geo: thighGeo, p: [-0.08, -0.16, 0], r: [0, 0, 0.04], c: legC },
        { geo: shinGeo, p: [-0.08, -0.44, 0.03], r: [-0.14, 0, 0.04], c: legC },
        { geo: footGeo, p: [-0.08, -0.53, 0.05], c: legC }
      ]);
      var legRGeo = FIGC ? FIGC.legR : mergeParts([
        { geo: thighGeo, p: [0.08, -0.16, 0], r: [0, 0, -0.04], c: legC },
        { geo: shinGeo, p: [0.08, -0.44, 0.03], r: [-0.14, 0, -0.04], c: legC },
        { geo: footGeo, p: [0.08, -0.53, 0.05], c: legC }
      ]);
      var legsL = new THREE.InstancedMesh(legLGeo, new THREE.MeshLambertMaterial({ vertexColors: true }), count);
      var legsR = new THREE.InstancedMesh(legRGeo, new THREE.MeshLambertMaterial({ vertexColors: true }), count);
      legsL.castShadow = castCrowd; legsR.castShadow = castCrowd;
      /* the spear is its own instance so the whole hedge can level and thrust */
      var spearGeo = mergeParts([
        { geo: shaftGeo, p: [0, -0.05, 0], c: woodC },
        { geo: tipGeo, p: [0, -0.05 + h / 2 + 0.1, 0], c: ironC },
        { geo: buttGeo, p: [0, -0.05 - h / 2 - 0.04, 0], r: [Math.PI, 0, 0], c: ironC }
      ]);
      var spears = new THREE.InstancedMesh(spearGeo, new THREE.MeshLambertMaterial({ vertexColors: true }), count);
      spears.castShadow = castCrowd;
      /* the weapon arm, one instance per man (pivot at the shoulder): it swings
         with the march and carries the fight — the chop, the thrust, the guard */
      var armGeo = FIGC ? FIGC.arm : (lite
        ? mergeParts([{ geo: armSoloGeo, p: [0, -0.25, 0.02], r: [-0.18, 0, 0], c: bodyC }])
        : mergeParts([
            { geo: armUpGeo, p: [0, -0.13, 0], c: bodyC },
            { geo: armLoGeo, p: [0, -0.39, 0.045], r: [-0.3, 0, 0], c: bodyC },
            { geo: handGeo, p: [0, -0.54, 0.07], c: bodyC }
          ]));
      var armCount = lite ? count : count * 2;
      var arms = new THREE.InstancedMesh(armGeo, new THREE.MeshLambertMaterial({ vertexColors: true }), armCount);
      arms.castShadow = castCrowd;
      /* the sword, one per man who draws it, point-down at the hip when calm
         and only in the hand during the fight: blade, guard and grip in one
         instanced piece. The slots exist only for the sword men. */
      var swordC = new THREE.Color(0xc9c4b6);
      var sGuardC = new THREE.Color(side ? 0x565043 : 0xc39a33);
      var gripC = new THREE.Color(0x4a3a28);
      var swordGeo = mergeParts([
        { geo: new THREE.BoxGeometry(0.042, 0.6, 0.013), p: [0, -0.4, 0], c: swordC },
        { geo: new THREE.BoxGeometry(0.15, 0.03, 0.05), p: [0, -0.07, 0], c: sGuardC },
        { geo: new THREE.CylinderGeometry(0.022, 0.026, 0.14, 5), p: [0, 0.02, 0], c: gripC }
      ]);
      var shieldsPer = side ? 3 : 2;
      var shields = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.34, 0.34, 0.04, 12), new THREE.MeshLambertMaterial({ color: 0xffffff }), squads * shieldsPer);
      if (shields.setColorAt) {
        var palette = side ? [0x5a4f3c, 0x4b3f31, 0x5c3a2f] : [0xb5a583, 0xa8977a];
        for (var ci = 0; ci < squads * shieldsPer; ci++) {
          var hh = Math.abs(Math.sin(ci * 9.7) * 43758.5453) % 1;
          shields.setColorAt(ci, new THREE.Color(palette[Math.floor(hh * palette.length)]));
        }
        shields.instanceColor.needsUpdate = true;
      }
      var rims = new THREE.InstancedMesh(new THREE.TorusGeometry(0.345, 0.02, 5, 14), new THREE.MeshLambertMaterial({ color: side ? 0x565043 : 0xc39a33 }), opts.rims === false ? 1 : squads * shieldsPer);
      rims.visible = opts.rims !== false;
      var helms = new THREE.InstancedMesh(new THREE.SphereGeometry(0.145, 8, 6, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshLambertMaterial({ color: side ? 0x565043 : 0x9a9382 }), squads);
      shields.castShadow = castCrowd;
      var sq = [], recs = [], idx = 0, swIdx = 0;
      var maxRow = Math.floor((squads - 1) / cols);
      for (var s = 0; s < squads; s++) {
        var rk = Math.floor(s / cols), cl = s % cols;
        var hsh = Math.abs(Math.sin(s * 12.9898) * 43758.5453) % 1;
        var cx;
        var divFiles = opts.divFiles || 0;
        if (side && cols === 21) {
          /* three divisions of seven files: 1,000 men read as one army */
          var seg = cl < 7 ? -1 : (cl < 14 ? 0 : 1);
          cx = seg * 18 + ((cl % 7) - 3) * 2.0 + (rk % 2 ? 1.0 : 0);
        } else if (divFiles > 0) {
          /* the same division rhythm at any scale: colFiles per block with a
             gap between blocks (Uhud fields 3,000 in three wings, not one slab) */
          var ndiv = Math.max(1, Math.ceil(cols / divFiles));
          var dseg = Math.floor(cl / divFiles);
          var inDiv = cl % divFiles;
          var pitch = opts.divPitch || 36;
          cx = (dseg - (ndiv - 1) / 2) * pitch
            + (inDiv - (divFiles - 1) / 2) * dxS
            + (rk % 2 ? dxS * 0.5 : 0);
        } else {
          cx = (cl - (cols - 1) / 2) * dxS + (rk % 2 ? dxS * 0.5 : 0);
        }
        var cz = z0 + rk * dzS;
        var best = 0, bd = 1e9;
        for (var b = 0; b < blocks.length; b++) {
          var bp = blocks[b].group.position;
          var d = (bp.x - cx) * (bp.x - cx) + (bp.z - cz) * (bp.z - cz);
          if (d < bd) { bd = d; best = b; }
        }
        var an = blocks[best].group.position;
        /* permanent raggedness: no real formation holds a printed grid — each
           squad sits a beat off its printed place, so the mass edges and ranks
           read as men, not as a stamped rectangle */
        var ragX = (U.hash2(s * 3.17 + 11, 17) - 0.5) * 0.9;
        var ragZ = (U.hash2(s * 7.71 + 5, 23) - 0.5) * 0.6;
        sq.push({ lx: cx - an.x + ragX, lz: cz - an.z + ragZ, block: best, hsh: hsh });
        for (var m = 0; m < squadSize && idx < count; m++, idx++) {
          var recRy = (Math.abs(Math.sin(idx * 1.7) * 537) % 1) * 0.3 - 0.15;
          var recOz = (Math.floor(m / 4) - 0.5) * 0.5;
          /* the front rank is the row nearest the enemy, front half of each
             squad; used for the enemy front-line bounds */
          var recFront = side ? (rk === maxRow && recOz > 0) : (rk === 0 && recOz < 0);
          var hb = Math.abs(Math.sin(idx * 11.3 + 2.1) * 2713) % 1;
          var isBow = hb < 0.05 ? 1 : 0;
          var hs2 = Math.abs(Math.sin(idx * 9.37) * 4517) % 1;
          var isSword = (!isBow && hs2 < 0.30) ? 1 : 0;
          var depth = side ? (maxRow - rk) : rk;
          var mh1 = Math.abs(Math.sin(idx * 4.13 + 1.7) * 3571) % 1;
          var mh2 = Math.abs(Math.sin(idx * 6.71 + 3.1) * 1933) % 1;
          var mx = (mh1 - 0.5) * 12.0;
          var mz = isBow ? (depth * 0.4 + mh2 * 0.8) : (depth * 1.0 + mh2 * 5.0);
          recs.push({
            s: s,
            row: rk,
            ox: (m % 4 - 1.5) * 0.42 + (Math.abs(Math.sin(idx * 7.31) * 9123) % 1 - 0.5) * 0.1,
            oz: recOz,
            front: recFront,
            depth: depth,
            mx: mx,
            mz: mz,
            hs: 1.0,
            ry: recRy,
            cy: Math.cos(recRy),
            sy: Math.sin(recRy),
            tilt: (Math.abs(Math.sin(idx * 2.3) * 719) % 1 - 0.5) * 0.05,
            fp: (Math.abs(Math.sin(idx * 5.28) * 1931) % 1) * 6.283,
            /* the mêlée mix: ~15% bows, ~25% swords, ~60% spears per man */
            sw: isSword,
            bow: isBow,
            si: -1
          });
          if (recs[recs.length - 1].sw) recs[recs.length - 1].si = swIdx++;
        }
      }
      /* the sword slots: exactly the men who draw one — nothing more */
      var swords = new THREE.InstancedMesh(swordGeo, new THREE.MeshLambertMaterial({ vertexColors: true }), swIdx);
      swords.castShadow = castCrowd;
      var unarmed = !!opts.unarmed;
      var figBatches = null;
      try { figBatches = window.FIGURE ? figureFrames(side ? 'mailed' : 'none', unarmed) : null; } catch (e) { figBatches = null; }
      if (figBatches) {
        var figMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96, metalness: 0, flatShading: true, side: THREE.DoubleSide });
        var acts = unarmed ? ['idle'] : ['standSword', 'standSpear', 'standBow', 'walkSword', 'walkSpear', 'walkBow', 'sword', 'spear', 'bow'];
        var batches = { N: figBatches.N, BOW_N: figBatches.BOW_N };
        acts.forEach(function (act) { batches[act] = []; });
        acts.forEach(function (act) {
          figBatches[act].forEach(function (geo, fi) {
            var im = new THREE.InstancedMesh(geo, figMat, count);
            im.frustumCulled = false;
            im.castShadow = castCrowd;
            im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
            im.count = 0;
            im.userData._cur = 0;
            im.userData.figureCrowd = true;
            im.userData.figAct = act;
            im.userData.figFrame = fi;
            scene.add(im);
            batches[act].push(im);
          });
        });
      } else {
        scene.add(men); scene.add(legsL); scene.add(legsR); scene.add(spears); scene.add(arms); scene.add(swords); scene.add(shields); scene.add(rims); scene.add(helms);
      }
      /* these matrices are rewritten every frame: tell the driver to expect it */
      [men, legsL, legsR, spears, arms, swords, shields, rims, helms].forEach(function (mesh) {
        if (mesh.instanceMatrix && mesh.instanceMatrix.setUsage) mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      });
      /* flipFront: the kit offsets (front shields, helm rack, sword) were
         authored on Badr's axis, enemy at -z. A scene whose enemy stands on
         +z flips the front so the shield wall faces its actual enemy. */
      var M = { men: men, legsL: legsL, legsR: legsR, spears: spears, arms: arms, swords: swords, shields: shields, rims: rims, helms: helms, shieldsPer: shieldsPer, sq: sq, recs: recs, blocks: blocks, h: h, side: side, lite: lite, flipFront: !!opts.flipFront, full: false, /* sheathe on the first calm pass: fresh instances sit at identity */ swordsDrawn: true, figBatches: batches, unarmed: unarmed, heightAt: opts.heightAt || null,
        hipY: FIGC ? FIGC.hipY : 0.56, shY: FIGC ? FIGC.shY : 1.16, legX: FIGC ? FIGC.legX : 0.08, armX: FIGC ? FIGC.armX : 0.185, figCrowd: !!FIGC };
      if (FIGC) helms.visible = false; /* helm rack balls read as eggs at the front rank */
      MASS.push(M);
      return M;
    },
    /* env: { ph, frac, total, fight, disp, marching, gaitHz, gaitAmp, marchK }.
       marchK (0..1, from ENGINE.crowd.marchK) is the honest gait driver: the
       legs swing, the body bobs and the spears lean only as fast as the mass
       is actually moving, so a holding line plants its feet. */
    update: function (env) {
      var dm = CROWD_DM;
      var ph = env.ph;
      var fight = env.fight, disp = env.disp, marching = env.marching;
      var march = env.marchK !== undefined ? Math.max(0, Math.min(1, env.marchK)) : (marching ? 1 : 0);
      var lod = !!env.lod;
      var parity = lod ? (LOD_FLIP ^= 1) : 0;
      var now = performance.now() / 1000;
      var gaitPh = env.frac * env.total * env.gaitHz * 6.283;
      var gaitAmp = env.gaitAmp * march;
      /* pre-pass: anchors and front-rank bounds for every mass, so each side
         knows the enemy's actual front line before deciding who can fight */
      for (var pm = 0; pm < MASS.length; pm++) {
        var PM = MASS[pm];
        var pAX = PM._anchorX || (PM._anchorX = new Float32Array(PM.sq.length));
        var pAZ = PM._anchorZ || (PM._anchorZ = new Float32Array(PM.sq.length));
        for (var ps = 0; ps < PM.sq.length; ps++) {
          var PS = PM.sq[ps], pu = PM.blocks[PS.block];
          pAX[ps] = pu.group.position.x + PS.lx + (PS.hsh - 0.5) * 1.0 * disp;
          pAZ[ps] = pu.group.position.z + PS.lz + (PS.hsh - 0.5) * 0.6 * disp;
        }
        var fxMin = Infinity, fxMax = -Infinity, fzMin = Infinity, fzMax = -Infinity;
        for (var pr = 0; pr < PM.recs.length; pr++) {
          var prec = PM.recs[pr];
          if (!prec.front) continue;
          var ppx = pAX[prec.s] + prec.ox * (1 + 0.45 * disp);
          var ppz = pAZ[prec.s] + prec.oz;
          if (ppx < fxMin) fxMin = ppx;
          if (ppx > fxMax) fxMax = ppx;
          if (ppz < fzMin) fzMin = ppz;
          if (ppz > fzMax) fzMax = ppz;
        }
        PM._frontBounds = { xMin: fxMin, xMax: fxMax, zMin: fzMin, zMax: fzMax };
      }
      for (var m = 0; m < MASS.length; m++) {
        var M = MASS[m];
        var front = M.flipFront ? -1 : 1;
        var dir = (M.side ? 1 : -1) * front;
        /* two flat anchor buffers, reused every frame: the old array-of-pairs
           allocated one small array per squad per frame and fed the GC */
        var anchorX = M._anchorX, anchorZ = M._anchorZ;
        if (M.figBatches) {
          var enemyFront = null;
          for (var em = 0; em < MASS.length; em++) {
            if (MASS[em] !== M && MASS[em].side !== M.side) { enemyFront = MASS[em]._frontBounds; break; }
          }
          var massMarch = M.side ? (env.marchK1 !== undefined ? env.marchK1 : march) : (env.marchK0 !== undefined ? env.marchK0 : march);
          updateFigureCrowd(M, env, anchorX, anchorZ, now, gaitPh, massMarch, fight, disp, enemyFront);
          continue;
        }
        var menArr = M.men.instanceMatrix.array;
        var legLArr = M.legsL.instanceMatrix.array;
        var legRArr = M.legsR.instanceMatrix.array;
        var spArr = M.spears.instanceMatrix.array;
        var armArr = M.arms.instanceMatrix.array;
        var swArr = M.swords.instanceMatrix.array;
        /* on a phone the crowd updates half its men each frame: the motion is
           still 30 Hz, the frame keeps its budget, and the first pass fills all */
        var full = !M.full;
        M.full = true;
        /* the fight reads only while there is a fight: the per-man swords draw
           once the line closes and are written away (zero scale) once it ends */
        var drawSwords = fight > 0.012;
        /* per-mass constants: the spear's lean and the guard raise are the same
           for every man, so their trig is hoisted out of the march */
        var spA = dir * (0.15 + fight * 0.5) + 0.18 * march;
        var spS = Math.sin(spA), spC = Math.cos(spA);
        var spBS = Math.sin(dir * 0.12), spBC = Math.cos(dir * 0.12);
        var gL = -dir * 0.32, gLS = Math.sin(gL), gLC = Math.cos(gL);
        var C03 = Math.cos(0.3), S03 = Math.sin(0.3);
        for (var i = 0; i < M.recs.length; i++) {
          if (lod && !full && (i & 1) !== parity) continue;
          var rec = M.recs[i];
          var px = anchorX[rec.s] + rec.ox * (1 + 0.45 * disp);
          var pz = anchorZ[rec.s] + rec.oz;
          /* the thrust is a shaped pulse, not a vibration: draw the spear back,
             lunge through, hold the reach, withdraw — each man on his own beat */
          var tk = 0;
          if (fight > 0.012) {
            var tp = (now * 0.42 + rec.fp * 0.16) % 1;
            if (tp < 0.3) { var td = tp / 0.3; tk = -0.25 * td * (2 - td); }
            else if (tp < 0.42) { var ts = (tp - 0.3) / 0.12; tk = -0.25 + 0.9 * (1 - (1 - ts) * (1 - ts)); }
            else if (tp < 0.8) { var tw = (tp - 0.42) / 0.38; tk = 0.65 * (1 - tw * (3 - 2 * tw)); }
          }
          var lunge = fight * dir * (tk > 0 ? tk * 0.3 : 0);
          /* the hit ripple: a stagger wave travelling back through the ranks */
          var ripple = fight > 0.004 ? fight * Math.sin(now * 9 - rec.row * 1.05) : 0;
          var lean = fight * 0.1 * Math.max(0, tk) * dir + ripple * 0.09 + (env.leanRun || 0) * march;
          var gait = Math.sin(gaitPh + rec.fp);
          var bob = march * Math.abs(Math.cos(gaitPh + rec.fp)) * 0.05 * (gaitAmp / 0.5)
            + fight * Math.abs(Math.sin(now * 6 + rec.fp)) * 0.045;
          var cy = rec.cy, sy = rec.sy;
          var o = i * 16;
          var hipY = M.hipY * rec.hs;
          var swL = gait * gaitAmp;
          /* one man, three angles: the body's lean, the stride, the arm — the
             legs are lean ± stride, so their trig is two multiplies, not four */
          var sl = Math.sin(lean), cl = Math.cos(lean);
          var sw = Math.sin(swL), cw = Math.cos(swL);
          writeTRxRySsc(menArr, o, px, bob, pz + lunge, sl, cl, cy, sy, rec.hs);
          var saL2 = sl * cw + cl * sw, caL2 = cl * cw - sl * sw;
          var saR2 = sl * cw - cl * sw, caR2 = cl * cw + sl * sw;
          writeTRxRySsc(legLArr, o, px - M.legX * cy, bob + hipY, pz + lunge + M.legX * sy, saL2, caL2, cy, sy, rec.hs);
          writeTRxRySsc(legRArr, o, px + M.legX * cy, bob + hipY, pz + lunge - M.legX * sy, saR2, caR2, cy, sy, rec.hs);
          /* the arms: the off arm swings against the legs; the weapon arm either
             thrusts the spear on the man's own beat or chops the sword */
          var shY = bob + M.shY * rec.hs;
          var aR = 0.55 * swL, aS = 0.55 * sw, aC = 1 - 0.151 * swL * swL;
          var aLs = -aS, aLc = aC;
          var spS2 = spS, spC2 = spC;
          var spSlide = 0;
          var swingSword = drawSwords && rec.sw;
          if (swingSword) {
            /* the sword arc: guard, windup over the shoulder, the chop through,
               a beat of follow-through, back to guard; the spear stands braced */
            var wq = (now * 0.59 + rec.fp * 0.11) % 1;
            if (wq < 0.34) { var wu = wq / 0.34; aR = -0.35 - 1.85 * wu * (3 - 2 * wu) / 2; }
            else if (wq < 0.55) { var st = (wq - 0.34) / 0.21; var so = 1 - (1 - st) * (1 - st); aR = -2.2 + 2.6 * so; }
            else aR = -0.35;
            aS = Math.sin(aR); aC = Math.cos(aR);
            aLs = gLS; aLc = gLC;
            spS2 = spBS; spC2 = spBC;
          } else if (drawSwords) {
            aR = -dir * (0.18 + 0.95 * Math.max(0, tk) * fight);
            aS = Math.sin(aR); aC = Math.cos(aR);
            aLs = gLS; aLc = gLC;
            spSlide = dir * tk * 0.52 * fight;
          }
          if (M.lite) {
            /* a lite crowd instances only the weapon arm: the off arm is baked */
            writeTRxRySsc(armArr, i * 16, px + M.armX * cy, shY, pz + lunge - M.armX * sy, aS, aC, cy, sy, rec.hs);
          } else {
            var ol = i * 32, orr = ol + 16;
            writeTRxRySsc(armArr, ol, px - M.armX * cy, shY, pz + lunge + M.armX * sy, aLs, aLc, cy, sy, rec.hs);
            writeTRxRySsc(armArr, orr, px + M.armX * cy, shY, pz + lunge - M.armX * sy, aS, aC, cy, sy, rec.hs);
          }
          writeTRxRySsc(spArr, o,
            px + 0.22 * cy + 0.06 * sy, bob + 1.0 * rec.hs, pz + lunge - 0.22 * sy + 0.06 * cy + spSlide,
            spS2, spC2, cy, sy, 1);
          if (swingSword) {
            /* the sword rides the hand: grip at the fist, blade along the arm;
               the wrist cock is aR + 0.3, so its trig comes from the arm's */
            var hy = (-0.54 * aC - 0.07 * aS) * rec.hs;
            var hz = (-0.54 * aS + 0.07 * aC) * rec.hs * dir;
            var bladeS = -dir * (aS * C03 + aC * S03);
            var bladeC = aC * C03 - aS * S03;
            writeTRxRySsc(swArr, rec.si * 16, px + 0.185 * cy + hz * sy, shY + hy, pz + lunge - 0.185 * sy + hz * cy, bladeS, bladeC, cy, sy, 1);
          }
        }
        if (!drawSwords && M.swordsDrawn) {
          /* the line has parted: sheathe every drawn sword in one pass */
          var swTotal = M.swords.count;
          for (var zi = 0; zi < swTotal * 16; zi += 16) {
            for (var zj = 0; zj < 15; zj++) swArr[zi + zj] = 0;
            swArr[zi + 15] = 1;
          }
        }
        M.swordsDrawn = drawSwords;
        for (var s2 = 0; s2 < M.sq.length; s2++) {
          if (lod && !full && (s2 & 1) !== parity) continue;
          var ax2 = anchorX[s2], az2 = anchorZ[s2];
          var sqv = M.sq[s2], sv = 0.9 + sqv.hsh * 0.18;
          var si = s2 * M.shieldsPer;
          for (var k = 0; k < M.shieldsPer; k++) {
            var off = (k - (M.shieldsPer - 1) / 2) * 0.62;
            var face = (M.side ? 0.58 : -0.58) * front;
            var shieldLift = fight * (0.06 + 0.06 * Math.sin(now * 6 + sqv.hsh * 6));
            dm.position.set(ax2 + off, 0.62 * sv + shieldLift, az2 + face);
            dm.rotation.set(Math.PI / 2 - 0.08 - fight * 0.12, 0.03, 0);
            if (M.side) dm.rotation.y = Math.PI;
            dm.scale.set(sv, 1, sv);
            dm.updateMatrix();
            M.shields.setMatrixAt(si + k, dm.matrix);
            if (M.rims.visible) {
              dm.rotation.x = 0;
              dm.updateMatrix();
              M.rims.setMatrixAt(si + k, dm.matrix);
            }
          }
          /* the squad's helm-rack behind the shields */
          dm.position.set(ax2 - (M.side ? 0.8 : -0.8) * front, 0.14, az2 - (M.side ? 0.5 : -0.5) * front);
          dm.rotation.set(0, 0.3 * sqv.hsh, 0);
          dm.scale.set(sv, 1, sv);
          dm.updateMatrix();
          M.helms.setMatrixAt(s2, dm.matrix);
        }
        M.men.instanceMatrix.needsUpdate = true;
        M.legsL.instanceMatrix.needsUpdate = true;
        M.legsR.instanceMatrix.needsUpdate = true;
        M.spears.instanceMatrix.needsUpdate = true;
        M.arms.instanceMatrix.needsUpdate = true;
        M.shields.instanceMatrix.needsUpdate = true;
        if (M.rims.visible) M.rims.instanceMatrix.needsUpdate = true;
        M.swords.instanceMatrix.needsUpdate = true;
        M.helms.instanceMatrix.needsUpdate = true;
      }
    },
    bench: function (env, n) {
      var t0 = performance.now();
      for (var i = 0; i < (n || 10); i++) ENGINE.crowd.update(env);
      return (performance.now() - t0) / (n || 10);
    },
    /* the walk-weight of a plan move at time t: 0 standing, 1 at full stride.
       Scenes feed it to a unit's lean and bob so banners carry weight instead
       of gliding. planA/planB take either shape (P object or [x, z] pair). */
    walkK: function (planA, planB, t, dur, w0, end) {
      w0 = w0 === undefined ? 0.1 : w0;
      var ax = planA.x !== undefined ? planA.x : planA[0], az = planA.z !== undefined ? planA.z : planA[1];
      var bx = planB.x !== undefined ? planB.x : planB[0], bz = planB.z !== undefined ? planB.z : planB[1];
      var dist = Math.hypot(bx - ax, bz - az);
      if (dist < 0.01) return 0;
      var e = end === undefined ? 0.86 : end;
      var tt = U.clamp01((t - w0) / (e - w0));
      return U.clamp01(dist * U.dEaseIO(tt) / ((e - w0) * (dur || 10)) / 2.2);
    }
  };

  /* ------------------------------ cavalry.
     A squadron used to be one merged rigid blob: the riders sat a quarter-turn
     off the horse's spine and the whole mass slid sideways along its path.
     The shared builder seats every rider along the spine (horse geometry faces
     +x), bakes bodies and tack into one draw per squad, and swings the legs as
     one instanced mesh pivoted at the hip — a gallop, not a slide. update()
     is deterministic: the scene supplies the anchor, the heading of travel
     (atan2(-dz, dx)), a speed 0..1 and a clock phase. */
  var CAVALRY = [];
  ENGINE.cavalry = {
    all: function () { return CAVALRY; },
    build: function (props, cast, opts) {
      if (window.MOUNTS && MOUNTS.ready && MOUNTS.ready('horse')) {
        var n0 = opts.n, cols0 = opts.cols || Math.ceil(Math.sqrt(n0));
        var dx0 = opts.dx || 2.0, dz0 = opts.dz || 2.8;
        var g0 = new THREE.Group();
        var mounts0 = [];
        var k0 = 0;
        for (var r0 = 0; r0 < Math.ceil(n0 / cols0); r0++) {
          for (var c0 = 0; c0 < cols0 && k0 < n0; c0++, k0++) {
            var jr0 = (Math.abs(Math.sin(k0 * 5.3) * 911) % 1 - 0.5) * 0.2;
            var hs0 = 0.92 + (Math.abs(Math.sin(k0 * 5.7) * 917) % 1) * 0.14;
            var hx0 = (c0 - (cols0 - 1) / 2) * dx0 + (Math.abs(Math.sin(k0 * 7.7)) % 1 - 0.5) * 0.5;
            var hz0 = r0 * dz0 + (c0 % 2) * 0.5 + (Math.abs(Math.sin(k0 * 3.1)) % 1 - 0.5) * 0.5;
            var inst0 = MOUNTS.make('horse', { source: 'imported', rider: false });
            if (MOUNTS.rider) MOUNTS.rider(inst0, {});
            inst0.root.position.set(hx0, 0, hz0);
            inst0.root.rotation.y = jr0 + Math.PI / 2;
            inst0.root.scale.setScalar(hs0);
            g0.add(inst0.root);
            mounts0.push({ inst: inst0, hx: hx0, hz: hz0, yaw: jr0, s: hs0, fp: (k0 * 0.618) % 1 });
          }
        }
        var legs0 = new THREE.InstancedMesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial(), 1);
        legs0.visible = false;
        g0.add(legs0);
        g0.userData.dynamicRoot = true;
        opts.scene.add(g0);
        var rec0 = { group: g0, legs: legs0, mounts: mounts0, _mounts: true };
        CAVALRY.push(rec0);
        return rec0;
      }
      var n = opts.n, cols = opts.cols || Math.ceil(Math.sqrt(n));
      var dx = opts.dx || 2.0, dz = opts.dz || 2.8, dark = !!opts.dark;
      var g = new THREE.Group();
      var mounts = [];
      var k = 0;
      for (var r = 0; r < Math.ceil(n / cols); r++) {
        for (var c = 0; c < cols && k < n; c++, k++) {
          var jr = (Math.abs(Math.sin(k * 5.3) * 911) % 1 - 0.5) * 0.2;
          var hs = 0.92 + (Math.abs(Math.sin(k * 5.7) * 917) % 1) * 0.14;
          var hx = (c - (cols - 1) / 2) * dx + (Math.abs(Math.sin(k * 7.7)) % 1 - 0.5) * 0.5;
          var hz = r * dz + (c % 2) * 0.5 + (Math.abs(Math.sin(k * 3.1)) % 1 - 0.5) * 0.5;
          var body = props.horse(0, 0, 0, dark, null, { noLegs: true });
          opts.scene.remove(body);
          body.position.set(hx, 0, hz);
          body.rotation.y = jr;
          body.scale.setScalar(hs);
          g.add(body);
          var rider = cast.makeFighter({
            x: 0, y: 0, z: 0, ry: 0,
            robe: dark ? 0x3d362b : 0xcfc6b2, robeDark: dark ? 0x251f18 : 0x8a7a60,
            weapon: 'spear', shield: true, helmet: dark, scale: 0.9
          });
          opts.scene.remove(rider.group);
          /* seated on the saddle, facing the head: the spine is the seat's axis */
          rider.group.remove(rider.stump); rider.group.remove(rider.stepLeg);
          rider.group.position.set(hx - 0.05 * hs, 1.42 * hs, hz);
          rider.group.rotation.y = jr + Math.PI / 2;
          g.add(rider.group);
          var cy = Math.cos(jr), sy = Math.sin(jr);
          var hips = [];
          for (var l = 0; l < 4; l++) {
            var sx = l < 2 ? 0.62 : -0.62, sz = l % 2 ? 0.17 : -0.17;
            hips.push([
              hx + hs * (sx * cy + sz * sy),
              1.26 * hs,
              hz + hs * (-sx * sy + sz * cy)
            ]);
          }
          mounts.push({ hips: hips, yaw: jr, s: hs, fp: (k * 0.618) % 1 });
        }
      }
      g.traverse(function (o) { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      ENGINE.merge.mergeMeshList(ENGINE.merge.collectMergeable(g), g, true);
      /* the legs: thigh, knee-bent shin and hoof, hip at the origin */
      var legC = new THREE.Color(dark ? 0x2a241d : 0x5b4630);
      var hoofC = new THREE.Color(0x201b15);
      var legGeo = ENGINE.merge.mergeParts([
        { geo: new THREE.CylinderGeometry(0.07, 0.09, 0.62, 6), p: [0, -0.31, 0], c: legC },
        { geo: new THREE.CylinderGeometry(0.045, 0.06, 0.58, 6), p: [0, -0.9096, 0.029], r: [-0.1, 0, 0], c: legC },
        { geo: new THREE.CylinderGeometry(0.065, 0.075, 0.11, 6), p: [0, -1.254, 0.063], r: [-0.1, 0, 0], c: hoofC }
      ]);
      var legs = new THREE.InstancedMesh(legGeo, new THREE.MeshLambertMaterial({ vertexColors: true }), mounts.length * 4);
      legs.castShadow = true;
      if (legs.instanceMatrix.setUsage) legs.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      g.add(legs);
      g.userData.dynamicRoot = true;
      opts.scene.add(g);
      var rec = { group: g, legs: legs, mounts: mounts };
      CAVALRY.push(rec);
      return rec;
    },
    /* x,z anchor; heading atan2(-dz, dx); speed 0..1; phase radians (clock);
       dt eases the yaw onto the heading — a riding turn lags its tangent the
       way a mounted turn does, and a phase cut does not snap the column round.
       The gait is a transverse gallop, not a trot: hind-left, hind-right, then
       fore-left, fore-right inside one stride, with the bob and the pitch rock
       locked to the same cycle and the whole gait scaling with speed. */
    update: function (rec, x, z, heading, speed, phase, heightAt, dt) {
      if (rec._mounts && window.MOUNTS) {
        var sp0 = Math.max(0, Math.min(1, speed || 0));
        if (rec._yaw === undefined) rec._yaw = heading;
        if (dt) {
          var dA0 = Math.atan2(Math.sin(heading - rec._yaw), Math.cos(heading - rec._yaw));
          rec._yaw += dA0 * Math.min(1, dt * 4.5);
          if (Math.abs(dA0) < 0.004) rec._yaw = heading;
        } else rec._yaw = heading;
        var cyc0 = phase * 2;
        var bob0 = Math.abs(Math.cos(cyc0 + 0.5)) * (0.012 + 0.075 * sp0);
        rec.group.position.set(x, heightAt(x, z) + bob0, z);
        rec.group.rotation.set(Math.sin(cyc0 + 2.4) * (0.012 + 0.042 * sp0), rec._yaw, Math.sin(cyc0) * 0.016 * sp0);
        for (var mi0 = 0; mi0 < rec.mounts.length; mi0++) {
          var mm0 = rec.mounts[mi0];
          MOUNTS.pose(mm0.inst, { local: true, time: phase / 7, distance: phase * sp0 * 0.55, speed: sp0 > 0.5 ? 2.4 : (sp0 > 0.05 ? 1.25 : 0), heightAt: heightAt });
          /* poseImported resets the root to the origin: restore formation offset */
          mm0.inst.root.position.set(mm0.hx || 0, 0, mm0.hz || 0);
          mm0.inst.root.rotation.set(0, (mm0.yaw || 0) + Math.PI / 2, 0);
        }
        return;
      }
      var g = rec.group;
      var sp = Math.max(0, Math.min(1, speed || 0));
      if (rec._yaw === undefined) rec._yaw = heading;
      if (dt) {
        var dA = Math.atan2(Math.sin(heading - rec._yaw), Math.cos(heading - rec._yaw));
        rec._yaw += dA * Math.min(1, dt * 4.5);
        if (Math.abs(dA) < 0.004) rec._yaw = heading;
      } else {
        rec._yaw = heading;
      }
      var cyc = phase * 2; /* one stride per cycle */
      var bob = Math.abs(Math.cos(cyc + 0.5)) * (0.012 + 0.075 * sp);
      g.position.set(x, heightAt(x, z) + bob, z);
      g.rotation.set(Math.sin(cyc + 2.4) * (0.012 + 0.042 * sp), rec._yaw, Math.sin(cyc) * 0.016 * sp);
      var arr = rec.legs.instanceMatrix.array;
      var mounts = rec.mounts;
      /* footfalls as fractions of the stride: hind pair fires first, the lead
         foreleg lands last — l 0,1 are the forelegs, l 2,3 the hinds */
      var GAIT_OFF = [0.52, 0.66, 0.0, 0.14];
      var amp = 0.07 + 0.3 * sp;
      for (var i = 0; i < mounts.length; i++) {
        var mt = mounts[i];
        var cy = Math.cos(mt.yaw), sy = Math.sin(mt.yaw), s = mt.s;
        for (var l = 0; l < 4; l++) {
          var a = Math.sin(cyc + GAIT_OFF[l] * 6.283 + mt.fp * 6.283) * amp;
          var sa = Math.sin(a), ca = Math.cos(a);
          var o = (i * 4 + l) * 16;
          /* T · Ry(yaw) · Rx(swing) · S */
          arr[o] = cy * s; arr[o + 1] = 0; arr[o + 2] = -sy * s; arr[o + 3] = 0;
          arr[o + 4] = sy * sa * s; arr[o + 5] = ca * s; arr[o + 6] = cy * sa * s; arr[o + 7] = 0;
          arr[o + 8] = sy * ca * s; arr[o + 9] = -sa * s; arr[o + 10] = cy * ca * s; arr[o + 11] = 0;
          arr[o + 12] = mt.hips[l][0]; arr[o + 13] = mt.hips[l][1]; arr[o + 14] = mt.hips[l][2]; arr[o + 15] = 1;
        }
      }
      rec.legs.instanceMatrix.needsUpdate = true;
    }
  };

  /* ------------------------------ labels */
  /* label widths only change with the text, the viewport or a font load, so
     measure them then, not every frame: a read after a style write forces layout */
  var LABEL_FONT_V = 0;
  if (document.fonts && document.fonts.addEventListener) {
    document.fonts.addEventListener('loadingdone', function () { LABEL_FONT_V++; });
  }
  ENGINE.labels = {
    /* screen areas the HUD owns (the legend, the deck): labels stay out of them */
    reserved: [],
    mkLabel: function (labelBox, txt, cls) {
      var d = document.createElement('span');
      d.className = 'hud-label' + (cls ? ' ' + cls : '');
      d.textContent = txt;
      labelBox.appendChild(d);
      return d;
    },
    /* one placement pass; env: { camera, phaseIdx, phaseT, w, h, MOBILE, reduce } */
    place: function (list, isUnit, env, placedRects) {
      var camera = env.camera, w = env.w, h = env.h;
      var measV = w + ':' + LABEL_FONT_V;
      for (var q = 0; q < list.length; q++) {
        var it = list[q];
        /* a scene may gate a label on a mode (the mosque's plan labels exist
           only while the building is taken apart); an ungated label is untouched */
        if (it.when && !it.when(env)) { it.el.style.visibility = 'hidden'; it.visState = false; it.sx = undefined; continue; }
        /* a name that belongs to one beat hides after it; the field keeps the standards.
           a gated label forgets its screen spot, so it reappears at its anchor */
        if (isUnit && it.u.hideAfterPhase !== undefined && env.phaseIdx > it.u.hideAfterPhase) { it.el.style.visibility = 'hidden'; it.visState = false; it.sx = undefined; continue; }
        if (isUnit && it.u.hideBeforePhase !== undefined && env.phaseIdx < it.u.hideBeforePhase) { it.el.style.visibility = 'hidden'; it.visState = false; it.sx = undefined; continue; }
        if (isUnit && it.u.ph && it.u.ph.indexOf(env.phaseIdx) < 0) { it.el.style.visibility = 'hidden'; it.visState = false; it.sx = undefined; continue; }
        if (isUnit && it.u.tRange && (env.phaseT < it.u.tRange[0] || env.phaseT > it.u.tRange[1])) { it.el.style.visibility = 'hidden'; it.visState = false; it.sx = undefined; continue; }
        if (!isUnit && it.ph && it.ph.indexOf(env.phaseIdx) < 0) { it.el.style.visibility = 'hidden'; it.visState = false; it.sx = undefined; continue; }
        if (!isUnit && it.tRange && !env.holdAll && (env.phaseT < it.tRange[0] || env.phaseT > it.tRange[1])) { it.el.style.visibility = 'hidden'; it.visState = false; it.sx = undefined; continue; }
        var txt = it.el.textContent;
        if (it.lw === undefined || it.lwV !== measV || it.lwTxt !== txt) {
          it.lw = it.el.offsetWidth || 60;
          it.lh = it.el.offsetHeight || 20;
          it.lwV = measV; it.lwTxt = txt;
        }
        var lY = isUnit ? (it.u.labelY !== undefined ? it.u.labelY : (it.u.isChampion ? 3.9 : 4.0)) : 0;
        if (env.MOBILE && isUnit && it.u.mobileDY) lY += it.u.mobileDY;
        /* a rigged champion's label follows the walking figure, not the standard */
        var base = isUnit ? (it.u.labelAnchor || it.u.group.position) : null;
        var v = (isUnit ? base.clone().add(new THREE.Vector3(0, lY, 0)) : it.v.clone());
        v = v.project ? v.project(camera) : v;
        var sx = (v.x * 0.5 + 0.5) * w, sy = (-v.y * 0.5 + 0.5) * h;
        /* smoothed screen positions keep the labels from vibrating; a label
           coming back from hidden snaps to its anchor instead of gliding in */
        if (it.sx === undefined || it.visState === false) { it.sx = sx; it.sy = sy; }
        else if (Math.abs(sx - it.sx) > 180 || Math.abs(sy - it.sy) > 180) { it.sx = sx; it.sy = sy; }
        else {
          it.sx += (sx - it.sx) * 0.3;
          it.sy += (sy - it.sy) * 0.3;
        }
        sx = it.sx; sy = it.sy;
        /* landmarks near the edge keep their label on screen, but only while
           their anchor is actually in view: a fort wholly off-frame must not
           leave its name clamped to the gutter over bare sand */
        var inX = v.x > -1.12 && v.x < 1.12;
        /* a dot-anchored label (the Kaaba's hotspot pins) puts its gold dot on
           the anchor and its pill to the right (left in RTL); other labels
           stay centred above their anchor */
        var dotA = !isUnit && it.anchor === 'dot';
        var rtlA = dotA && (document.body.classList.contains('is-ur') || document.documentElement.dir === 'rtl');
        if (!isUnit) {
          var lw0 = it.lw;
          if (dotA) {
            if (rtlA) sx = Math.max(lw0 + 4.5, Math.min(w - 23.5, sx));
            else sx = Math.max(23.5, Math.min(w - lw0 - 4.5, sx));
          } else {
            sx = Math.max(lw0 / 2 + 26, Math.min(w - lw0 / 2 - 26, sx));
          }
        }
        /* far camera: unit labels fade out, landmarks stay */
        var vis = v.z > -1 && v.z < 1 && sy > 56 && sy < h - 170 && (isUnit || inX);
        var dist = isUnit ? camera.position.distanceTo(base) : 0;
        var far = env.MOBILE ? 58 : 95, fade = env.MOBILE ? 40 : 62, span = env.MOBILE ? 18 : 33;
        if (isUnit && dist > far && !it.u.labelAlways) vis = false;
        var op = isUnit ? (it.u.labelAlways ? 1 : (dist > fade ? Math.max(0, 1 - (dist - fade) / span) : 1)) : 1;
        if (op < 0.08) vis = false;
        it.el.style.opacity = op === 1 ? '' : op.toFixed(2);
        if (vis) {
          var lw = it.lw, lh = it.lh;
          var l, r, t, b;
          if (dotA) {
            if (rtlA) { l = sx - lw + 9.5; r = sx + 9.5; } else { l = sx - 9.5; r = sx + lw - 9.5; }
            t = sy - lh / 2 - 2; b = sy + lh / 2 + 2;
            if (l < 4 || r > w - 4) vis = false;
          } else {
            l = sx - lw / 2 - 3; r = sx + lw / 2 + 3; t = sy - lh - 8; b = sy + 2;
            if (l < 20 || r > w - 20) vis = false;
          }
          for (var pj = 0; vis && pj < placedRects.length; pj++) {
            var pr = placedRects[pj];
            if (l < pr[2] && r > pr[0] && t < pr[3] && b > pr[1]) { vis = false; break; }
          }
          if (vis) placedRects.push([l, t, r, b]);
        }
        it.el.style.left = sx.toFixed(1) + 'px';
        it.el.style.top = sy.toFixed(1) + 'px';
        if (it.visState !== vis) { it.visState = vis; it.el.style.visibility = vis ? 'visible' : 'hidden'; }
      }
    }
  };

  /* ------------------------------ built space.
     The engine was written for battlefields: a camera that could pass through
     a wall, a shadow box sized to an action zone, and one outdoor key. These
     three additions are declarable and default-off, so a scene that declares
     nothing renders exactly as it did before.

     A keep-out volume is an axis-aligned box { x0, x1, z0, z1, y0, y1 }. The
     camera never comes to rest inside one and never crosses one in a frame:
     an interior point is pushed out through its nearest face, and a swept
     test stops a fast drag at the wall it would have tunnelled through. */
  ENGINE.built = {
    inside: function (p, b) {
      return p.x > b.x0 && p.x < b.x1 && p.z > b.z0 && p.z < b.z1 &&
        p.y > (b.y0 === undefined ? -1e9 : b.y0) && p.y < (b.y1 === undefined ? 1e9 : b.y1);
    },
    /* push an interior point out through its nearest face; the axis is sticky
       so a diagonal crossing cannot flip faces frame to frame */
    pushOut: function (p, b, margin) {
      if (!ENGINE.built.inside(p, b)) return false;
      var m = margin === undefined ? 0.14 : margin;
      var y0 = b.y0 === undefined ? -1e9 : b.y0;
      var y1 = b.y1 === undefined ? 1e9 : b.y1;
      var d = [
        { k: 'x', v: p.x - b.x0 + m, at: b.x0 - m, axis: 0 },
        { k: 'x', v: b.x1 - p.x + m, at: b.x1 + m, axis: 0 },
        { k: 'z', v: p.z - b.z0 + m, at: b.z0 - m, axis: 2 },
        { k: 'z', v: b.z1 - p.z + m, at: b.z1 + m, axis: 2 },
        { k: 'y', v: y1 - p.y + m, at: y1 + m, axis: 1 }
      ];
      var best = d[0], i;
      for (i = 1; i < d.length; i++) if (d[i].v < best.v) best = d[i];
      if (b._ax !== undefined) {
        for (i = 0; i < d.length; i++) {
          if (d[i].k === b._ax && d[i].v <= best.v * 1.35) { best = d[i]; break; }
        }
      }
      b._ax = best.k;
      if (best.axis === 0) p.x = best.at;
      else if (best.axis === 1) p.y = best.at;
      else p.z = best.at;
      return true;
    },
    /* slab test: parametric entry of the segment a->b into the box, or null */
    hit: function (a, b, box) {
      var tmin = 0, tmax = 1;
      var axes = [['x', 0], ['y', 1], ['z', 2]];
      for (var i = 0; i < 3; i++) {
        var k = axes[i][0], d, lo, hi, av;
        if (k === 'x') { d = b.x - a.x; lo = box.x0; hi = box.x1; av = a.x; }
        else if (k === 'y') {
          d = b.y - a.y; av = a.y;
          lo = box.y0 === undefined ? -1e9 : box.y0;
          hi = box.y1 === undefined ? 1e9 : box.y1;
        } else { d = b.z - a.z; lo = box.z0; hi = box.z1; av = a.z; }
        if (Math.abs(d) < 1e-9) {
          if (av < lo || av > hi) return null;
        } else {
          var t1 = (lo - av) / d, t2 = (hi - av) / d, s;
          if (t1 > t2) { s = t1; t1 = t2; t2 = s; }
          if (t1 > tmin) tmin = t1;
          if (t2 < tmax) tmax = t2;
          if (tmin > tmax) return null;
        }
      }
      return tmin;
    },
    /* resolve a camera point: push-out plus a swept stop against tunnelling */
    resolve: function (prev, next, vols) {
      if (!vols || !vols.length) return next;
      var p = new THREE.Vector3(next.x, next.y, next.z);
      for (var pass = 0; pass < 3; pass++) {
        var moved = false;
        for (var i = 0; i < vols.length; i++) {
          var b = vols[i];
          if (ENGINE.built.pushOut(p, b)) { moved = true; continue; }
          if (!prev) continue;
          var t = ENGINE.built.hit(prev, p, b);
          if (t !== null && t > 0.0001) {
            var dx = p.x - prev.x, dy = p.y - prev.y, dz = p.z - prev.z;
            var len = Math.sqrt(dx * dx + dy * dy + dz * dz);
            var back = Math.max(0.02, t - (len > 0.001 ? Math.min(0.5, 1.6 / len) : 0));
            p.set(prev.x + dx * back, prev.y + dy * back, prev.z + dz * back);
            moved = true;
          }
        }
        if (!moved) break;
      }
      return p;
    },
  };

  /* ------------------------------ ground walking.
     A viewer state, not a character: the visitor stands 1.62 m above the
     represented ground and moves a 0.24 m footprint through the scene's
     registered volumes. The phase director never writes the camera while
     this is active; the runner calls update() and apply() instead. */
  ENGINE.walk = function (ctx, cfg) {
    cfg = cfg || {};
    var T = THREE;
    var eye = cfg.eye || 1.62;
    var radius = cfg.radius || 0.15;
    var walkSpeed = cfg.walkSpeed || 2.4;
    var fastSpeed = cfg.fastSpeed || 5.4;
    var canvas = ctx.canvas;
    var ground = cfg.ground || function () { return 0; };
    var vols = cfg.volumes || function () { return []; };
    var yaw = 0, pitch = -0.04, pos = null, active = false;
    var keys = {}, look = null, prev = new T.Vector3();
    var pad = { x: 0, y: 0 }, padId = null;
    var last = 0, steps = 0;
    /* movement is integrated on a fixed step so a slow frame still walks the
       same distance, and the body carries momentum instead of snapping */
    var FIXED = 1 / 60, acc = 0;
    var vel = { x: 0, z: 0 }, bobT = 0, bobY = 0, roll = 0, blocked = 0, stuck = 0;
    /* which way round an obstacle the body is committed to: flipping sides
       every frame made it shuttle on the spot instead of walking past */
    var slideSign = 0, slideHold = 0, escapes = 0;
    /* Progress is measured as the best ground gained ALONG the direction the
       player is asking for: a high-water mark, the way a death-run counter
       in a shooter works. Distance moved is the wrong test: a body wedged
       between two jambs shuffles three centimetres back and forth at a
       walking pace, which any "did it move?" check reads as success, so the
       escape never armed and the walker ground in place forever. Sideways
       shuffle never raises the mark; only real forward ground does. */
    var progOX = 0, progOZ = 0, progBest = 0, progT = 0, progDirX = 0, progDirZ = 0;

    var footY = 0;
    var scene = ctx.scene;
    var solid = new Map(), solidHi = new Map();
    var solidCache = {};
    var extCache = {};
    var CELL = 0.22;
    var buildMs = 0;
    var v = new T.Vector3(), a = new T.Vector3(), b = new T.Vector3(), c = new T.Vector3();

    function cellKey(x, z) { return Math.floor(x / CELL) + ',' + Math.floor(z / CELL); }
    /* a cell remembers both where its lowest obstacle starts and where its
       highest ends. One number was wrong both ways: a paving slab and a wall
       are identical in plan, and an arch overhead made every cell beneath it
       read as solid. A cell blocks only when its obstacle stands at foot
       height and rises past the step. */
    /* One number for "a step, not a wall". It used to be 0.36 here and 0.45 in
       the ground-rise test, so a 40 cm paving lip that the ground test
       happily accepted read as a wall in the cell grid and stopped the walker
       dead in open sand. The two must agree, and they must agree on the more
       generous of the two: a person steps 45 cm. */
    var STEP_UP = 0.45;
    function cellRange(x, z) {
      var k = cellKey(x, z);
      return [solid.get(k), solidHi.get(k)];
    }

    /* A one-time coarse occupancy scan for walking. Only triangles crossing
       body height become cells: roofs, floors and ground are ignored, walls,
       trunks, tents and standing masses block. Huge terrain triangles are
       skipped; the height function owns the ground. */
    /* a signature of what is actually shown: era swaps and teardown move or
       hide geometry without changing the bounds, so the cache key has to carry
       the visible set or a rebuilt walk keeps the last era's walls */
    function visibleSig() {
      var sig = 0, n = 0;
      if (!scene) return '0:0';
      scene.traverse(function (o) {
        if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh) return;
        for (var anc = o; anc; anc = anc.parent) if (anc.visible === false) return;
        n++;
        sig = (sig * 31 + o.id + Math.round(o.position.y * 10)) | 0;
      });
      return n + ':' + sig;
    }
    function buildColliders(lim) {
      var started = performance.now();
      var cacheKey = [lim.x0, lim.x1, lim.z0, lim.z1].map(function (n) { return Math.round(n / 4); }).join(':') + '|' + visibleSig();
      if (solidCache[cacheKey]) {
        solid = solidCache[cacheKey].lo; solidHi = solidCache[cacheKey].hi;
        extCache[cacheKey] = extCache[cacheKey] || null;
        buildMs = 0;
        return solid.size;
      }
      solid = new Map(); solidHi = new Map();
      if (!scene) return 0;
      var minX = lim.x0, maxX = lim.x1, minZ = lim.z0, maxZ = lim.z1;
      scene.updateMatrixWorld(true);
      scene.traverse(function (o) {
        if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh) return;
        if (o.userData && (o.userData.dynamicRoot || o.userData.keep || o.userData.terrain)) return;
        /* Visible as the eye sees it, not as the mesh alone reports it. A scene
           may hide a whole era by switching its group: the meshes inside keep
           visible === true, so testing the mesh alone built walls from every
           era at once. That is a solid hall of invisible masonry and the exact
           "I cannot get past this point" a player hits. */
        for (var anc = o; anc; anc = anc.parent) if (anc.visible === false) return;
        var g = o.geometry;
        if (!g || !g.attributes || !g.attributes.position) return;
        var pos = g.attributes.position, idx = g.index;
        var count = idx ? idx.count : pos.count;
        var tri = Math.ceil(count / 3);
        if (tri > 400000) return;
        for (var t = 0; t < tri; t++) {
          var i0 = idx ? idx.getX(t * 3) : t * 3;
          var i1 = idx ? idx.getX(t * 3 + 1) : t * 3 + 1;
          var i2 = idx ? idx.getX(t * 3 + 2) : t * 3 + 2;
          a.fromBufferAttribute(pos, i0).applyMatrix4(o.matrixWorld);
          b.fromBufferAttribute(pos, i1).applyMatrix4(o.matrixWorld);
          c.fromBufferAttribute(pos, i2).applyMatrix4(o.matrixWorld);
          var ymin = Math.min(a.y, b.y, c.y), ymax = Math.max(a.y, b.y, c.y);
          var cx = (a.x + b.x + c.x) / 3, cz = (a.z + b.z + c.z) / 3;
          if (cx < minX - 2 || cx > maxX + 2 || cz < minZ - 2 || cz > maxZ + 2) continue;
          var gy = ground(cx, cz);
          if (ymax < gy + .22 || ymin > gy + 2.25) continue;
          /* a walkable surface is horizontal-ish: floors, decks, slopes. The
             heightfield already owns those, and marking them solid walled the
             walker into the terrain on every incline. */
          var e1x = b.x - a.x, e1y = b.y - a.y, e1z = b.z - a.z;
          var e2x = c.x - a.x, e2y = c.y - a.y, e2z = c.z - a.z;
          var nx = e1y * e2z - e1z * e2y;
          var ny = e1z * e2x - e1x * e2z;
          var nz = e1x * e2y - e1y * e2x;
          var nl = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
          if (Math.abs(ny / nl) > 0.72) continue;
          var x0 = Math.min(a.x, b.x, c.x), x1 = Math.max(a.x, b.x, c.x);
          var z0 = Math.min(a.z, b.z, c.z), z1 = Math.max(a.z, b.z, c.z);
          if (x1 - x0 > 8 || z1 - z0 > 8) continue;
          var ix0 = Math.floor(x0 / CELL), ix1 = Math.floor(x1 / CELL);
          var iz0 = Math.floor(z0 / CELL), iz1 = Math.floor(z1 / CELL);
          if ((ix1 - ix0 + 1) * (iz1 - iz0 + 1) > 400) continue;
          for (var ix = ix0; ix <= ix1; ix++) for (var iz = iz0; iz <= iz1; iz++) {
            var ck = ix + ',' + iz;
            var was = solid.get(ck);
            if (was === undefined || ymin < was) solid.set(ck, ymin);
            var hi = solidHi.get(ck);
            if (hi === undefined || ymax > hi) solidHi.set(ck, ymax);
          }
        }
      });
      buildMs = +(performance.now() - started).toFixed(1);
      /* the walkable area is where the field's masses are, not an arbitrary
         box around one station: read the extents back off the grid */
      var e = { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 };
      solid.forEach(function (v, k) {
        var parts = k.split(',');
        var x = (+parts[0] + 0.5) * CELL, z = (+parts[1] + 0.5) * CELL;
        if (x < e.x0) e.x0 = x; if (x > e.x1) e.x1 = x;
        if (z < e.z0) e.z0 = z; if (z > e.z1) e.z1 = z;
      });
      extCache[cacheKey] = solid.size ? e : null;
      solidCache[cacheKey] = { lo: solid, hi: solidHi };
      return solid.size;
    }
    function solidAt(x, z, feet) {
      var r = cellRange(x, z), lo = r[0], hi = r[1];
      if (lo === undefined) return false;
      var f = (feet === undefined ? -1e9 : feet) + STEP_UP;
      return lo <= f && hi > f;
    }
    function blockedAt(x, z, feet) {
      if (solidAt(x, z, feet)) return true;
      for (var i = 0; i < 6; i++) {
        var an = i * Math.PI / 3;
        if (solidAt(x + Math.cos(an) * radius, z + Math.sin(an) * radius, feet)) return true;
      }
      return false;
    }
    /* a body needs a bubble, not a point: an arrival that clears only the
       centre still reads as standing inside the tent */
    /* a spot is only clear if it is clear of the scene AND of the wall volumes
       (the mosque's arcade is boxes: an arrival inside one is boxed in) */
    function inVolume(x, z, feet) {
      var list = vols() || [];
      for (var i = 0; i < list.length; i++) {
        var b = expanded(list[i], radius);
        if (feet + 1.7 < b.y0 || feet > b.y1) continue;
        if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) return true;
      }
      return false;
    }
    function depenetrate(v) {
      var list = vols() || [];
      if (!list.length) return v;
      for (var pass = 0; pass < 6; pass++) {
        var moved = false;
        for (var i = 0; i < list.length; i++) {
          var b = expanded(list[i], radius);
          if (v.y < b.y0 || v.y > b.y1) continue;
          if (ENGINE.built.pushOut(v, b, 0.02)) moved = true;
        }
        if (!moved) break;
      }
      /* Dense instanced-house clusters can push a body from one neighbour into
         another. Fall back to the nearest clear ground point on expanding rings. */
      if (inVolume(v.x, v.z, v.y - eye)) {
        for (var r = 0.3; r <= 12; r += 0.3) {
          for (var a = 0; a < 16; a++) {
            var an = a / 16 * Math.PI * 2;
            var px = v.x + Math.cos(an) * r, pz = v.z + Math.sin(an) * r;
            var py = ground(px, pz) + eye;
            if (!inVolume(px, pz, py - eye)) { v.x = px; v.z = pz; v.y = py; return v; }
          }
        }
      }
      return v;
    }
    function clearBubble(x, z, feet) {
      if (blockedAt(x, z, feet) || inVolume(x, z, feet)) return false;
      for (var i = 0; i < 8; i++) {
        var an = i * Math.PI / 4;
        for (var r = 0.3; r <= 1.15; r += 0.28) {
          if (blockedAt(x + Math.cos(an) * r, z + Math.sin(an) * r, feet)) return false;
        }
      }
      return true;
    }
    /* how far can you walk out of this spot, not just stand in it? a distance,
       not a yes/no: in a colonnade the least-bad direction still beats a
       corner, and a hard 6.5 m test would reject every interior spot */
    function clearRun(x, z, dx, dz, feet) {
      var d = 0.5;
      for (; d <= 8; d += 0.55) {
        if (blockedAt(x + dx * d, z + dz * d, feet)) break;
      }
      return d;
    }
    function freeSpot(x, z, lim, feet) {
      if (clearBubble(x, z, feet)) return { x:x, z:z };
      for (var r = 1; r <= 40; r++) {
        for (var k = 0; k < r * 8; k++) {
          var an = k / (r * 8) * Math.PI * 2;
          var px = x + Math.cos(an) * r * CELL, pz = z + Math.sin(an) * r * CELL;
          if (px < lim.x0 || px > lim.x1 || pz < lim.z0 || pz > lim.z1) continue;
          if (clearBubble(px, pz, feet)) return { x:px, z:pz };
        }
      }
      return { x:x, z:z };
    }

    function spawnPoint() {
      var s = cfg.spawn ? cfg.spawn() : null;
      if (!s) s = { x: 0, z: 0 };
      return new T.Vector3(s.x, ground(s.x, s.z) + eye, s.z);
    }
    function expanded(b, m) {
      return { x0:b.x0 - m, x1:b.x1 + m, z0:b.z0 - m, z1:b.z1 + m,
        y0:b.y0 === undefined ? -1e9 : b.y0, y1:b.y1 === undefined ? 1e9 : b.y1 };
    }
    /* push the footprint out, then stop the swept segment at the wall it would
       have crossed: an eye-height walker cannot tunnel through a thin wall */
    function collide(a, b) {
      var list = vols() || [];
      var p = b.clone();
      /* the local occupancy scan: try the full move, then each axis alone, so
         a wall stops the walker instead of dragging him through it */
      var ft = p.y - eye;
      if (blockedAt(p.x, p.z, ft)) {
        if (!blockedAt(p.x, a.z, ft)) p.z = a.z;
        else if (!blockedAt(a.x, p.z, ft)) p.x = a.x;
        else { p.x = a.x; p.z = a.z; }
      }
      var moved = false;
      for (var pass = 0; pass < 3; pass++) {
        moved = false;
        for (var i = 0; i < list.length; i++) {
          var box = expanded(list[i], radius);
          var y0 = box.y0, y1 = box.y1;
          if (p.y < y0 || p.y > y1) continue;
          /* push out, never truncate: a step is 4 cm, so nothing can tunnel a
             1.2 m wall, and pushing keeps the tangential part of the move: the
             ray-truncation collapsed every step to millimetres whenever the
             body was already touching the wall's inflated surface. */
          if (ENGINE.built.pushOut(p, box, 0)) { moved = true; }
        }
        if (!moved) break;
      }
      /* push-out can oscillate between two overlapping boxes and end inside
         one of them; a move that finishes inside a wall is not a move */
      if (blockedAt(p.x, p.z, p.y - eye) || inVolume(p.x, p.z, p.y - eye)) return a.clone();
      return p;
    }
    /* How far the body could keep walking if it set off this way. Used both to
       rank escape directions and to tell a wall the player can steer around
       from a pocket that has closed on them. */
    function localRun(x, z, dx, dz, feet) {
      var run = 0;
      for (var d = 0.35; d <= 2.6; d += 0.35) {
        if (blockedAt(x + dx * d, z + dz * d, feet) || inVolume(x + dx * d, z + dz * d, feet)) break;
        run = d;
      }
      return run;
    }
    /* How much walking room a body has, summed round the compass. This is the
       discriminator between the two situations that look alike from the
       inside: pressed against a wall in the open (plenty of room to the sides,
       the player can steer, and stopping is exactly what a game does) and
       actually wedged in a pocket of geometry (room on no side, and the only
       way out is a step the player cannot aim). */
    function openTotal(x, z, feet, maxR) {
      var R = maxR || 1.6, total = 0, open = 0;
      for (var k = 0; k < 32; k++) {
        var an = k / 32 * Math.PI * 2;
        var cx = Math.cos(an), cz = Math.sin(an), run = 0;
        for (var d = 0.22; d <= R; d += 0.22) {
          if (blockedAt(x + cx * d, z + cz * d, feet) || inVolume(x + cx * d, z + cz * d, feet)) break;
          run = d;
        }
        if (run >= 0.44) open++;
        total += run;
      }
      return { run: total, open: open };
    }
    /* Held a direction and gained no ground: leave the pocket. Directions are
       scored, never points: a far, tidy-looking cell is useless when the
       straight line to it crosses a jamb, and the old code picked exactly
       such a cell, found its first stride blocked, and failed forever, which
       is the stall a player feels walking out of a doorway. Heading still
       counts, so a sidestep that keeps the player facing their goal wins over
       one that reverses them. The camera is never touched. */
    function unstick(dx, dz, feet) {
      var bnd = bounds();
      /* pressed against a wall with room either side is not a trap: the player
         steers. Escape only from geometry that has closed around the body. */
      var room = openTotal(pos.x, pos.z, feet);
      if (room.open > 5 || room.run > 7.5) return false;
      /* Score directions, not distant points. A far "best" cell is useless if
         the straight line to it crosses a jamb: the old code picked it, found
         its first stride blocked, and returned failure forever, which is
         exactly the stall a player feels walking out of a doorway. */
      var bestA = null, bestScore = -1e9;
      for (var k = 0; k < 32; k++) {
        var an = k / 32 * Math.PI * 2;
        var cx = Math.cos(an), cz = Math.sin(an);
        /* the direction must be open at arm's length… */
        if (blockedAt(pos.x + cx * 0.42, pos.z + cz * 0.42, feet)) continue;
        if (blockedAt(pos.x + cx * 0.7, pos.z + cz * 0.7, feet)) continue;
        /* …and it must lead somewhere: room ahead scores, heading is a tiebreak */
        var run = localRun(pos.x, pos.z, cx, cz, feet);
        var sc = Math.min(run, 4) * 1.15 + (cx * dx + cz * dz) * 0.6;
        if (sc > bestScore) { bestScore = sc; bestA = an; }
      }
      if (bestA === null) return false;
      var ux = Math.cos(bestA), uz = Math.sin(bestA);
      /* one clear stride in that direction, as far as it goes: a step out of
         the pocket, never a teleport. Capped at a single walking step: a
         0.6 m jump in one frame is a visible pop, and the call repeats while
         the stick is held, so several small steps still clear a niche. */
      var step = 0;
      for (var d = 0.06; d <= 0.24; d += 0.03) {
        var tx = pos.x + ux * d, tz = pos.z + uz * d;
        if (tx < bnd.x0 || tx > bnd.x1 || tz < bnd.z0 || tz > bnd.z1) break;
        if (blockedAt(tx, tz, feet) || inVolume(tx, tz, feet)) break;
        step = d;
      }
      if (step < 0.05) return false;
      pos.x += ux * step; pos.z += uz * step;
      pos.y = ground(pos.x, pos.z) + eye;
      prev.copy(pos); vel.x = vel.z = 0;
      return true;
    }
    /* last-resort de-trap: if anything ever leaves the body inside geometry
       (a spawn, a slope, a scene edit, a push-out that oscillated), lift it to
       the nearest clear spot at once. The camera is not touched, so this reads
       as a small step, never as a turn. */
    function detrap(feet) {
      if (!blockedAt(pos.x, pos.z, feet) && !inVolume(pos.x, pos.z, feet)) return false;
      /* the nearest merely-unobstructed spot, not the nearest roomy one: a guard
         that hunts for a 1.15 m bubble can throw the body across an arcade, and
         a correction the player can see as a jump is worse than the overlap it
         was fixing. Outward rings, ~2 m at most, first clear cell wins. */
      for (var r = 1; r <= 9; r++) {
        var n = r * 6;
        for (var k = 0; k < n; k++) {
          var an = k / n * Math.PI * 2;
          var x = pos.x + Math.cos(an) * r * CELL;
          var z = pos.z + Math.sin(an) * r * CELL;
          var b = bounds();
          if (x < b.x0 || x > b.x1 || z < b.z0 || z > b.z1) continue;
          if (blockedAt(x, z, feet) || inVolume(x, z, feet)) continue;
          pos.x = x; pos.z = z;
          pos.y = ground(x, z) + eye;
          prev.copy(pos); vel.x = vel.z = 0;
          return true;
        }
      }
      return false;
    }
    var boundCache = null, spawnAt = null;
    function bounds() {
      if (cfg.bounds) {
        var given = cfg.bounds();
        if (given) return given;
      }
      if (boundCache) return boundCache;
      /* the field is a landscape, not a list of props: walk to the edge of the
         scanned sand rather than to the nearest tent. 70 m each way. */
      var c = spawnAt || { x: 0, z: 0 };
      var REACH = 190;
      boundCache = { x0: c.x - REACH, x1: c.x + REACH, z0: c.z - REACH, z1: c.z + REACH };
      return boundCache;
    }
    function apply(camera) {
      if (!active || !pos) return;
      var cp = Math.cos(pitch), sp = Math.sin(pitch);
      /* the bob and the roll are the body's, not the model's: they ride on
         the eye, so the field itself never moves */
      camera.position.set(pos.x, pos.y + bobY, pos.z);
      camera.lookAt(new T.Vector3(
        pos.x + Math.sin(yaw) * cp,
        pos.y + bobY + sp,
        pos.z + Math.cos(yaw) * cp
      ));
      if (roll) camera.rotateZ(roll);
    }
    function step(dt) {
      if (!active) return;
      if (detrap(pos.y - eye)) stuck = 0;
      /* The arrows are the second name for the same four directions, not a
         different control scheme: ArrowUp is W, ArrowLeft is A. Games bind
         them together, and a player switching between them must not get a
         strafe from one and a turn from the other. */
      var f = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0);
      var r = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0);

      /* touch pad: x strafes, -y walks forward */
      f += -pad.y; r += pad.x;
      var mag = Math.hypot(f, r);
      if (mag > 1) { f /= mag; r /= mag; }
      var speed = keys.ShiftLeft || keys.ShiftRight ? fastSpeed : walkSpeed;
      var wantX = 0, wantZ = 0;
      if (f || r) {
        var sy = Math.sin(yaw), cy = Math.cos(yaw);
        /* yaw 0 faces +z, where screen-right is -x */
        wantX = (sy * f - cy * r) * speed;
        wantZ = (cy * f + sy * r) * speed;
      }
      /* carry momentum in, settle out of it: a body, not a slider */
      var k = 1 - Math.exp(-12 * dt);
      vel.x += (wantX - vel.x) * k;
      vel.z += (wantZ - vel.z) * k;
      var sp = Math.hypot(vel.x, vel.z);
      if (!f && !r && sp < 0.03) { vel.x = 0; vel.z = 0; sp = 0; }
      if (sp > 0.0001) {
        var lim = bounds();
        var nx = Math.max(lim.x0, Math.min(lim.x1, prev.x + vel.x * dt));
        var nz = Math.max(lim.z0, Math.min(lim.z1, prev.z + vel.z * dt));
        var feet = prev.y - eye;
        /* a rise of 0.45 m is a step; more than that is a wall. Probe the
           footprint, never the centre alone, and slide along what blocks */
        var okStep = function (x, z) { return !blockedAt(x, z, feet) && ground(x, z) - feet <= 0.45; };
        var next = prev.clone();
        var moved = false;
        /* a candidate only counts if the volume solver leaves you somewhere:
           a wall in front cancels the whole move, and accepting that silently
           was standing still while the step counter ran */
        /* accept a fraction of the step being taken, not a fixed 4 mm: as the
           body decelerates every step is legitimately short, and a fixed floor
           read that as "blocked" and fired the escape on every key release */
        var sp0 = Math.hypot(vel.x, vel.z);
        var need = Math.max(0.0008, sp0 * dt * 0.3);
        var attempt = function (tx, tz) {
          if (!okStep(tx, tz)) return null;
          var c = collide(prev, new T.Vector3(tx, prev.y, tz));
          var m = Math.hypot(c.x - prev.x, c.z - prev.z);
          return m > need ? c : null;
        };
        var straight = attempt(nx, nz);
        if (straight) { next = straight; moved = true; slideHold = Math.max(0, slideHold - dt); }
        else {
          /* A person steps around a tent, not into it: feel the way at widening
             angles, keeping the pace and the side already chosen. */
          var want = (f || r) ? Math.atan2(wantX, wantZ) : Math.atan2(vel.x, vel.z);
          var tries = [0.42, -0.42, 0.85, -0.85, 1.3, -1.3, 1.9, -1.9];
          if (slideSign < 0) tries = tries.map(function (n) { return -n; });
          if (!slideHold) slideSign = 1;
          for (var wi = 0; wi < tries.length && !moved; wi++) {
            var ang = want + tries[wi];
            var cand = attempt(prev.x + Math.sin(ang) * sp0 * dt, prev.z + Math.cos(ang) * sp0 * dt);
            if (cand) {
              next = cand; moved = true;
              vel.x = (cand.x - prev.x) / dt; vel.z = (cand.z - prev.z) / dt;
            }
          }
          if (!moved) {
            var ax = attempt(nx, prev.z);
            if (ax) { next = ax; vel.z = 0; moved = true; }
            else {
              var az = attempt(prev.x, nz);
              if (az) { next = az; vel.x = 0; moved = true; }
            }
          }
          if (moved) {
            /* turn the body with the deflection, but only while the line ahead
               is shut: re-arming it every step spun the walker in circles */
            /* the camera belongs to the player: collision never turns the
               view. A deflection assist here was fighting the mouse at
               0.95 rad/s, which is why the mouse looked dead whenever the
               body was pressed against something. */
            slideHold = 0.4; stuck = 0;
          } else {
            /* nothing at all accepted this step. The pocket exit is unstick's
               job: it runs on net progress a third of a second later and
               picks the direction with the most room, which is a better
               choice than the nearest free cell this branch used to jump to */
            vel.x = 0; vel.z = 0; blocked++; stuck++;
          }
        }
        next.x = Math.max(lim.x0, Math.min(lim.x1, next.x));
        next.z = Math.max(lim.z0, Math.min(lim.z1, next.z));
        if (moved) steps++;
        var gy = ground(next.x, next.z);
        next.y = pos.y + (gy + eye - pos.y) * Math.min(1, dt * 16);
        pos.copy(next);
        prev.copy(next);
      }
      /* Pushing and gaining no ground is a pocket, not a wall. */
      if (f || r) {
        var wl = Math.hypot(wantX, wantZ) || 1;
        var idnX = wantX / wl, idnZ = wantZ / wl;
        if (idnX * progDirX + idnZ * progDirZ < 0.86) {
          /* the player turned: a new run starts here */
          progOX = pos.x; progOZ = pos.z; progBest = 0; progT = 0;
          progDirX = idnX; progDirZ = idnZ;
        }
        var proj = (pos.x - progOX) * idnX + (pos.z - progOZ) * idnZ;
        progT += dt;
        if (proj > progBest + 0.12) { progBest = proj; progT = 0; }
        else if (progT > 0.4) {
          if (unstick(idnX, idnZ, pos.y - eye)) escapes++;
          progOX = pos.x; progOZ = pos.z; progBest = 0; progT = 0;
        }
      } else {
        progT = 0; progBest = 0;
        progOX = pos.x; progOZ = pos.z;
        progDirX = 0; progDirZ = 0;
      }
      /* the gait follows the real speed, so a body stopped by a wall stops
         bobbing too */
      /* Walking with a capture that has never delivered a single motion: the
         device cannot drive the locked pointer (an absolute-position touchpad
         goes silent rather than reporting zero deltas). Give the lock back so
         the other look paths can work. Judged only while a key is held, so a
         click followed by a pause never loses a good capture. */
      bobT += sp * dt * 2.9;
      var gait = Math.min(1, sp / walkSpeed);
      bobY = Math.sin(bobT) * 0.022 * gait;
      roll = Math.sin(bobT * 0.5) * 0.006 * gait;
      last = dt;
    }
    function key(e, down) {
      if (!active) return false;
      var stop = ['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight',
        'ShiftLeft','ShiftRight','Space','Escape'];
      if (stop.indexOf(e.code) < 0) return false;
      if (e.code === 'Escape') {
        /* Escape frees the captured cursor first and only ends the walk when
           the cursor is already free. Otherwise a player reaching for the
           interface is thrown out of the field instead of getting their
           pointer back. */
        if (down) {
          if (document.pointerLockElement === canvas) {
            try { document.exitPointerLock(); } catch (err) {}
          } else {
            api.exit();
          }
        }
        return true;
      }
      /* the walker owns movement and space; the shell must not toggle play */
      if (e.code === 'Space') return true;
      keys[e.code] = down;
      /* A keypress is a user gesture, and Chrome accepts it for pointer lock.
         Capturing on the first movement key means look works with no click at
         all — which is what a player expects after choosing "walk", and what
         removes the "each input works alone" failure: hover look is spent at
         the screen edge, but a captured pointer is not. */

      return true;
    }
    var locked = false;
    var lastCX = null, lastCY = null;
    /* Mouse look, as Three.js PointerLockControls (r128) does it: the pointer
       is captured, then relative motion from mousemove turns the head. The
       prefixed movement properties are not decoration; Firefox has shipped
       builds that expose only mozMovementX. */
    function lock() {
      if (!active || locked || !canvas || !canvas.requestPointerLock) return;
      /* touch-only devices cannot capture a mouse; a touch laptop with a mouse
         attached can, so coarse alone is not a reason to refuse */
      var mm = window.matchMedia;
      if (mm && mm('(pointer: coarse)').matches && !(mm('(any-pointer: fine)') && mm('(any-pointer: fine)').matches)) return;
      try {
        var r = canvas.requestPointerLock();
        if (r && r.catch) r.catch(function () {
          if (cfg.onLock) cfg.onLock(false);
        });
      } catch (err) {
        if (cfg.onLock) cfg.onLock(false);
      }
    }
    function bind() {
      if (!canvas) return;
      /* a click anywhere in the field captures the pointer, as a game does;
         controls keep their own clicks */
      var CONTROL = '.bar, .deck, .walk-pad, .walk-hint, .atlas-sheet, .map-stage, dialog';
      document.addEventListener('pointerdown', function (e) {
        if (!active) return;
        var t = e.target;
        if (t && t.closest && t.closest(CONTROL)) return;
        e.preventDefault();
        lock();
        /* a finger has no relative motion, so a touch drag is always the drag
           path: without this the field looks dead on a phone while the hint
           tells the player to drag it */
        look = { id:e.pointerId, x:e.clientX, y:e.clientY };
      }, true);
      /* Captured: relative motion. Not captured: the pointer still turns the
         head when the browser refuses the capture, because a walk whose look
         silently dies is worse than one with a visible cursor. */
      document.addEventListener('mousemove', function (e) {
        if (!active) return;
        if (!locked) {
          var tn = e.target;
          if (tn && tn.closest && tn.closest(CONTROL)) return;
          if (look && !e.buttons) look = null;
          if (look) return;
        }
        var mx = e.movementX || e.mozMovementX || e.webkitMovementX || 0;
        var my = e.movementY || e.mozMovementY || e.webkitMovementY || 0;
        /* Some drivers report movementX as 0 while the cursor is moving; the
           change in clientX is the same information. */
        if (!mx && !my) {
          if (locked) return;
          if (lastCX === null) { lastCX = e.clientX; lastCY = e.clientY; return; }
          mx = e.clientX - lastCX; my = e.clientY - lastCY;
          if (!mx && !my) { lastCX = e.clientX; lastCY = e.clientY; return; }
        }
        lastCX = e.clientX; lastCY = e.clientY;
        var k = locked ? 0.0022 : 0.0034;
        yaw -= mx * k;
        pitch = Math.max(-1.18, Math.min(1.05, pitch - my * k));
      }, true);
      /* a touchpad's two-finger move arrives as wheel, not motion */
      document.addEventListener('wheel', function (e) {
        if (!active) return;
        var t = e.target;
        if (t && t.closest && t.closest(CONTROL)) return;
        var dx = e.deltaX || 0, dy = e.deltaY || 0;
        if (!dx && !dy) return;
        e.preventDefault();
        var unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 400 : 1;
        yaw -= dx * unit * 0.0022;
        pitch = Math.max(-1.18, Math.min(1.05, pitch - dy * unit * 0.0022));
      }, { passive: false, capture: true });
      /* not captured: a held button drags */
      document.addEventListener('pointermove', function (e) {
        if (!active || locked || !look || e.pointerId !== look.id) return;
        var mx = e.clientX - look.x, my = e.clientY - look.y;
        look.x = e.clientX; look.y = e.clientY;
        if (!mx && !my) return;
        yaw -= mx * 0.0062;
        pitch = Math.max(-1.18, Math.min(1.05, pitch - my * 0.0044));
      }, true);
      document.addEventListener('pointerlockchange', function () {
        locked = document.pointerLockElement === canvas;
        document.body.classList.toggle('is-locked', locked);
        look = null;
        lastCX = null; lastCY = null;
        if (cfg.onLock) cfg.onLock(locked);
      });
      document.addEventListener('pointerlockerror', function () {
        if (cfg.onLock) cfg.onLock(false);
      });
      ['pointerup','pointercancel'].forEach(function (n) {
        document.addEventListener(n, function (e) {
          if (look && e.pointerId === look.id) look = null;
        }, true);
      });
      document.addEventListener('keydown', function (e) {
        if (key(e, true)) { e.preventDefault(); e.stopImmediatePropagation(); }
      }, true);
      document.addEventListener('keyup', function (e) {
        if (key(e, false)) { e.preventDefault(); e.stopImmediatePropagation(); }
      }, true);
    }
    bind();

    var api = {
      isActive: function () { return active; },
      prepare: function (lim) { return { cells:buildColliders(lim || bounds()), ms:buildMs }; },
      enter: function (opts) {
        opts = opts || {};
        /* No capture on entry. A touchpad that cannot drive a locked pointer
           freezes the cursor the moment the walk starts, and the player has no
           way to know why. The capture is available from a deliberate click on
           the field and from nowhere else. */
        /* scan a generous box round the arrival point first: the walkable
           bounds are read from what the scan finds, not assumed */
        var s0 = (cfg.spawn ? cfg.spawn() : null) || { x: 0, z: 0 };
        spawnAt = { x: s0.x, z: s0.z };
        boundCache = null;
        buildColliders({ x0: spawnAt.x - 55, x1: spawnAt.x + 55, z0: spawnAt.z - 55, z1: spawnAt.z + 55 });
        var lim = bounds();
        pos = spawnPoint();
        /* retreat along the way the camera came until there is room to stand
           and to turn: the arrival still faces the subject, but from open
           ground rather than from inside its props */
        var back = opts.back || [0, 0];
        var fwd = opts.yaw === undefined ? [0, 1] : [Math.sin(opts.yaw), Math.cos(opts.yaw)];
        var spot = null, bestRun = -1;
        for (var bi = 0; bi <= 20; bi++) {
          var bx = pos.x + back[0] * bi, bz = pos.z + back[1] * bi;
          if (bx < lim.x0 || bx > lim.x1 || bz < lim.z0 || bz > lim.z1) break;
          var bft = ground(bx, bz);
          if (!clearBubble(bx, bz, bft)) continue;
          /* the most open spot along the retreat wins: room to stand and room
             to walk, facing the subject */
          var run = clearRun(bx, bz, fwd[0], fwd[1], bft) + bi * 0.35;
          if (run > bestRun) { bestRun = run; spot = { x: bx, z: bz }; }
          if (clearRun(bx, bz, fwd[0], fwd[1], bft) >= 7.5) break;
        }
        var free = spot || freeSpot(pos.x, pos.z, lim, ground(pos.x, pos.z));
        pos.x = free.x; pos.z = free.z;
        depenetrate(pos);
        pos.y = ground(pos.x, pos.z) + eye;
        prev.copy(pos);
        progOX = pos.x; progOZ = pos.z; progBest = 0; progT = 0;
        progDirX = 0; progDirZ = 0;
        yaw = opts.yaw === undefined ? 0 : opts.yaw;
        pitch = -.04;
        keys = {}; pad.x = pad.y = 0; look = null;
        steps = 0; slideSign = 0; slideHold = 0;
        vel.x = vel.z = 0; acc = 0; bobT = 0; bobY = 0; roll = 0;
        active = true; this._enters = (this._enters || 0) + 1;
        ENGINE._walking = true;
        /* capture the pointer as the walk begins: entering the mode is itself
           a deliberate click, and a walk you cannot look in is not a walk */
        lock();
        return { p: pos.toArray(), ground: +(pos.y - eye).toFixed(3) };
      },
      exit: function () {
        if (!active) return false;
        if (document.pointerLockElement === canvas) { try { document.exitPointerLock(); } catch (err) {} }
        active = false;
        ENGINE._walking = false;
        keys = {}; look = null; pad.x = pad.y = 0;
        document.body.classList.remove('is-locked');
        if (cfg.exit) cfg.exit();
        return true;
      },
      update: function (dt) {
        /* consume real time in fixed sub-steps: a slow frame still covers the
           distance, and a resumed tab cannot cross the field in one jump */
        if (!active) return;
        acc = Math.min(0.45, acc + Math.max(0, dt || 0));
        var n = 0;
        while (acc >= FIXED && n++ < 32) { step(FIXED); acc -= FIXED; }
      },
      apply: apply,
      setPad: function (x, y) { pad.x = Math.max(-1, Math.min(1, x)); pad.y = Math.max(-1, Math.min(1, y)); },
      enters: function () { return api._enters || 0; },
      locked: function () { return locked; },
      info: function () {
        return { active:active, p:pos ? pos.toArray().map(function (n) { return +n.toFixed(3); }) : null,
          ground:pos ? +(ground(pos.x, pos.z)).toFixed(3) : null, clearance:pos ? +(pos.y - ground(pos.x, pos.z)).toFixed(3) : null,
          yaw:+yaw.toFixed(4), pitch:+pitch.toFixed(4), steps:steps, radius:radius, eye:eye,
          vel:+Math.hypot(vel.x, vel.z).toFixed(3), blocked:blocked,
          bounds:bounds(), collisions:(vols() || []).length, cells:solid.size, buildMs:buildMs };
      },
      probeVolume: function (x, y, z) { return inVolume(x, z, y); },
      debugPlace: function (x, z) {
        pos.set(x, ground(x, z) + eye, z);
        depenetrate(pos);
        prev.copy(pos);
        return pos.toArray();
      },
      /* private probe helpers: place a known start and face it, without
         changing movement, collision or camera behaviour */
      debugPose: function (x, z, yw) {
        spawnAt = { x: x, z: z };
        boundCache = null;
        buildColliders({ x0: x - 60, x1: x + 60, z0: z - 60, z1: z + 60 });
        pos.set(x, ground(x, z) + eye, z);
        depenetrate(pos);
        prev.copy(pos);
        yaw = yw || 0;
        pitch = -0.04;
        vel.x = vel.z = 0; acc = 0; bobT = 0; bobY = 0; roll = 0;
        keys = {}; pad.x = pad.y = 0;
        return { p: pos.toArray(), ground: +(ground(pos.x, pos.z)).toFixed(3), yaw: +yaw.toFixed(4) };
      },
      setYaw: function (yw) { yaw = yw || 0; }
    };
    return api;
  };

  /* shadow coverage from a declared structure extent, with its own far plane.
     Called per era, so the early mosques stay cheap and only the modern hall
     pays for a box large enough to hold it. */
  ENGINE.shadowFor = function (sky, extent, opts) {
    opts = opts || {};
    if (!sky || !sky.sun || !sky.sun.shadow) return sky;
    var b = Math.max(12, extent || 72);
    var cam = sky.sun.shadow.camera;
    cam.left = -b; cam.right = b; cam.top = b; cam.bottom = -b;
    cam.near = opts.near || 1;
    cam.far = opts.far || Math.max(240, b * 3.4);
    cam.updateProjectionMatrix();
    if (opts.target && sky.sun.target) {
      sky.sun.target.position.set(opts.target[0], opts.target[1] || 0, opts.target[2] || 0);
      sky.sun.target.updateMatrixWorld();
    }
    if (opts.map) {
      var ms = sky.sun.shadow.mapSize;
      if (ms.x !== opts.map) {
        ms.set(opts.map, opts.map);
        if (sky.sun.shadow.map) { sky.sun.shadow.map.dispose(); sky.sun.shadow.map = null; }
      }
    }
    sky.sun.shadow.bias = opts.bias === undefined ? -0.0006 : opts.bias;
    return sky;
  };

  /* an interior key: the surfaces under a declared roof read as a change of
     key, not a different world. The exterior lights are untouched; the
     interior adds its own ambient and fill and fades them with the camera. */
  ENGINE.interior = function (ctx, opts) {
    opts = opts || {};
    var ambient = new THREE.AmbientLight(opts.color || 0xffe2c0, 0);
    var key = new THREE.DirectionalLight(opts.keyColor || 0xffd6a0, 0);
    var from = opts.from || [0, 26, 0];
    key.position.set(from[0], from[1], from[2]);
    key.castShadow = false;
    ctx.scene.add(ambient);
    ctx.scene.add(key);
    var k = 0, target = 0;
    return {
      lights: { ambient: ambient, key: key },
      set: function (on, amount) { target = on ? (amount === undefined ? 1 : amount) : 0; },
      step: function (dt) {
        k += (target - k) * Math.min(1, (dt || 0.016) * 5);
        ambient.intensity = (opts.ambient === undefined ? 0.34 : opts.ambient) * k;
        key.intensity = (opts.key === undefined ? 0.42 : opts.key) * k;
        if (opts.fog && ctx.scene.fog) {
          ctx.scene.fog.near = opts.fog.near0 + (opts.fog.near - opts.fog.near0) * k;
          ctx.scene.fog.far = opts.fog.far0 + (opts.fog.far - opts.fog.far0) * k;
        }
      },
      amount: function () { return k; }
    };
  };

  /* ------------------------------ director: clock, shots, orbit */
  ENGINE.director = function (ctx) {
    var camera = ctx.camera, canvas = ctx.canvas, reduce = ctx.reduce, MOBILE = ctx.MOBILE;
    var easeIO = U.easeIO;
    var clock = { playing: false, speed: 1, frac: 0, last: performance.now(), dt: 0.016 };
    var PHASES = [], SHOTS = {}, IMPACTS = [], PRESETS = {};
    var PORTRAIT = { cap: 2.1 };
    /* the free camera's envelope. The old clamps (polar 0.1–1.45, radius
       9–240, pan ±48) held the viewer on a narrow shelf above the sand; these
       let them drop to the ground's own height, rise to a plan view and walk
       out to the field's edge. A scene may pass tighter limits. */
    var LIMITS = { polMin: 0.04, polMax: 1.545, rMin: 4.5, rMax: 300, pan: 120, yClear: 0.8 };
    var KEEPOUT = [];
    function terrainY(x, z) {
      if (!ctx.heightAt) return 0;
      var y = ctx.heightAt(x, z);
      return isFinite(y) ? y : 0;
    }
    var camState = { mode: 'phase', preset: null };
    var driftOn = true;
    var orbit = { az: 0, pol: 0.42, r: 66, target: new THREE.Vector3(0, 0, 0) };
    var curCam = { p: new THREE.Vector3(0, 40, 58), l: new THREE.Vector3(0, 0.8, 0) };
    var camSm = { p: new THREE.Vector3(0, 40, 58), l: new THREE.Vector3(0, 0.8, 0) };
    camera.position.copy(curCam.p);
    camera.lookAt(curCam.l);
    var lastShotKey = '';

    function phaseInfo(frac) {
      var total = 0; PHASES.forEach(function (p) { total += p.dur; });
      var e = frac * total, acc = 0;
      for (var i = 0; i < PHASES.length; i++) {
        var d = PHASES[i].dur;
        if (e < acc + d || i === PHASES.length - 1) return { i: i, t: U.clamp01((e - acc) / d) };
        acc += d;
      }
      return { i: PHASES.length - 1, t: 1 };
    }
    function fracOf(i, t) {
      var total = 0, acc = 0;
      PHASES.forEach(function (p) { total += p.dur; });
      for (var k = 0; k < i; k++) acc += PHASES[k].dur;
      return (acc + t * PHASES[i].dur) / total;
    }
    function phaseTotal() { var t = 0; PHASES.forEach(function (p) { t += p.dur; }); return t; }

    function shotShake(i, t) {
      var sh = { x: 0, y: 0 };
      if (reduce) return sh;
      for (var k = 0; k < IMPACTS.length; k++) {
        var im = IMPACTS[k];
        if (im.ph !== i || t < im.t) continue;
        var age = (t - im.t) * PHASES[i].dur;
        if (age > 1.2) continue;
        var amp = im.amp * Math.exp(-age * 4.2);
        sh.x += Math.sin(age * 57 + k * 3) * amp;
        sh.y += Math.cos(age * 47) * amp * 0.7;
      }
      return sh;
    }
    function lerpCam(tgt, k) {
      /* frame-rate independent: a slow phone must still reach the phase camera */
      var f = Math.min(6, (clock.dt || 0.016) * 60);
      var kk = 1 - Math.pow(1 - k, f);
      curCam.p.x += (tgt.p[0] - curCam.p.x) * kk;
      curCam.p.y += (tgt.p[1] - curCam.p.y) * kk;
      curCam.p.z += (tgt.p[2] - curCam.p.z) * kk;
      curCam.l.x += (tgt.l[0] - curCam.l.x) * kk;
      curCam.l.y += (tgt.l[1] - curCam.l.y) * kk;
      curCam.l.z += (tgt.l[2] - curCam.l.z) * kk;
      camera.position.copy(curCam.p);
      camera.lookAt(curCam.l);
    }
    function applyCamera(i, t, snap) {
      if (camState.mode === 'preset') {
        if (KEEPOUT.length) {
          var kp = ENGINE.built.resolve(null,
            new THREE.Vector3(camState.preset.p[0], camState.preset.p[1], camState.preset.p[2]), KEEPOUT);
          camState.preset.p = [kp.x, kp.y, kp.z];
        }
        lerpCam(camState.preset, snap ? 1 : (reduce ? 0.22 : 0.09));
        return;
      }
      var shots = SHOTS[PHASES[i].id];
      if (!shots) return;
      var kShot = shots.length - 1;
      for (var k = 0; k < shots.length; k++) {
        if (t >= shots[k].t0 && t < shots[k].t1) { kShot = k; break; }
      }
      var shot = shots[kShot];
      var u = U.clamp01((t - shot.t0) / (shot.t1 - shot.t0));
      var key = PHASES[i].id + ':' + kShot;
      var shotChanged = key !== lastShotKey;
      var cut = shotChanged;
      lastShotKey = key;
      var tgt = {
        p: [
          shot.p0[0] + (shot.p1[0] - shot.p0[0]) * u,
          shot.p0[1] + (shot.p1[1] - shot.p0[1]) * u,
          shot.p0[2] + (shot.p1[2] - shot.p0[2]) * u
        ],
        l: [
          shot.l0[0] + (shot.l1[0] - shot.l0[0]) * u,
          shot.l0[1] + (shot.l1[1] - shot.l0[1]) * u,
          shot.l0[2] + (shot.l1[2] - shot.l0[2]) * u
        ]
      };
      var sh = shotShake(i, t);
      /* portrait phones see a narrow horizontal slice: back the camera off and
         lift it so the field stays in frame (the pushed build's rule). A shot
         may carry its own portrait framing, and a scene may cap the pull where
         the generic rule would leave the valley. */
      var pr = camera.aspect < 1 ? shot.portrait : null;
      if (pr) {
        tgt.p = [
          pr.p0[0] + (pr.p1[0] - pr.p0[0]) * u,
          pr.p0[1] + (pr.p1[1] - pr.p0[1]) * u,
          pr.p0[2] + (pr.p1[2] - pr.p0[2]) * u
        ];
        tgt.l = [
          pr.l0[0] + (pr.l1[0] - pr.l0[0]) * u,
          pr.l0[1] + (pr.l1[1] - pr.l0[1]) * u,
          pr.l0[2] + (pr.l1[2] - pr.l0[2]) * u
        ];
      }
      tgt.p[0] += sh.x; tgt.p[1] += sh.y;
      if (KEEPOUT.length) {
        var keep = ENGINE.built.resolve((cut || snap) ? null : curCam.p,
          new THREE.Vector3(tgt.p[0], tgt.p[1], tgt.p[2]), KEEPOUT);
        tgt.p[0] = keep.x; tgt.p[1] = keep.y; tgt.p[2] = keep.z;
      }
      if (camera.aspect < 1 && !pr) {
        var k2 = Math.min(PORTRAIT.cap, Math.pow(1 / camera.aspect, 0.9));
        tgt.p = [
          tgt.l[0] + (tgt.p[0] - tgt.l[0]) * k2,
          tgt.l[1] + (tgt.p[1] - tgt.l[1]) * k2 * 1.12,
          tgt.l[2] + (tgt.p[2] - tgt.l[2]) * k2
        ];
      }
      /* paused and handed to the turntable: a scrub must still carry the view
         to the new shot, so gliding the orbit onto it is the shot's job here;
         an unchanged shot leaves the viewer's own framing alone */
      if (camState.mode === 'orbit') {
        if (shotChanged && !dragging && !clock.playing) shotGoal = { p: tgt.p.slice(), l: tgt.l.slice() };
        return;
      }
      if (cut || snap) {
        /* a cut is a cut: land on the shot's opening frame with no smear */
        curCam.p.set(tgt.p[0], tgt.p[1], tgt.p[2]);
        curCam.l.set(tgt.l[0], tgt.l[1], tgt.l[2]);
        camera.position.copy(curCam.p);
        camera.lookAt(curCam.l);
        return;
      }
      lerpCam(tgt, reduce ? 0.22 : 0.085);
    }

    /* orbit: available whenever the reel is paused; idle drifts slowly */
    var dragging = false, lx = 0, ly = 0;
    var shotGoal = null;
    var lastInteract = performance.now();
    var dragBaseAz = 0, dragBasePol = 0, dragDownX = 0, dragDownY = 0;
    var dragLastX = 0, dragLastT = 0, flingV = 0;
    var tapT = 0, tapX = 0, tapY = 0, tapMoved = 0, lastTap = 0;
    function orbitFromCam() {
      var o = camera.position.clone().sub(curCam.l);
      orbit.r = Math.max(LIMITS.rMin, o.length());
      orbit.pol = Math.acos(Math.max(-1, Math.min(1, o.y / orbit.r)));
      orbit.az = Math.atan2(o.z, o.x);
      /* hand over without a jump: the turntable starts exactly where the shot left off */
      orbit.target.copy(curCam.l);
      camSm.p.copy(camera.position);
      camSm.l.copy(curCam.l);
    }
    function takeCamera() {
      if (camState.mode !== 'orbit') { camState.mode = 'orbit'; orbitFromCam(); }
    }
    /* pinch zoom: two pointers, spread/pinch maps to radius */
    var pointers = {};
    var pinchBase = 0, pinchR0 = 0, pinchR = 0;
    function pinchDist() {
      var ids = Object.keys(pointers);
      if (ids.length < 2) return 0;
      var a = pointers[ids[0]], b = pointers[ids[1]];
      return Math.hypot(a.x - b.x, a.y - b.y);
    }
    function pinchMid() {
      var ids = Object.keys(pointers);
      if (ids.length < 2) return null;
      var a = pointers[ids[0]], b = pointers[ids[1]];
      return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    }
    /* two-finger twist: turning the hand spins the field, the way a map turns */
    var prevTwist = 0;
    function twistAngle() {
      var ids = Object.keys(pointers);
      if (ids.length < 2) return prevTwist;
      var a = pointers[ids[0]], b = pointers[ids[1]];
      return Math.atan2(b.y - a.y, b.x - a.x);
    }
    /* aim the orbit at the ground under a screen point; two passes settle the
       ray on the terrain's own height instead of the y=0 plane */
    function focusAt(cx, cy, k) {
      var rect = canvas.getBoundingClientRect();
      var ndc = new THREE.Vector2(
        ((cx - rect.left) / rect.width) * 2 - 1,
        -((cy - rect.top) / rect.height) * 2 + 1
      );
      var ray = new THREE.Raycaster();
      ray.setFromCamera(ndc, camera);
      var plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      var hit = new THREE.Vector3();
      if (!ray.ray.intersectPlane(plane, hit)) return null;
      for (var pass = 0; pass < 2; pass++) {
        plane.constant = -terrainY(hit.x, hit.z);
        if (!ray.ray.intersectPlane(plane, hit)) return null;
      }
      /* a grazing ray meets the plain very far away: that is the horizon, not
         the thing under the cursor — never yank the pivot out to it */
      var hx = hit.x - camera.position.x, hy = hit.y - camera.position.y, hz = hit.z - camera.position.z;
      if (Math.sqrt(hx * hx + hy * hy + hz * hz) > orbit.r * 2.2) return null;
      orbit.target.x += (hit.x - orbit.target.x) * k;
      orbit.target.z += (hit.z - orbit.target.z) * k;
      orbit.target.x = Math.max(-LIMITS.pan, Math.min(LIMITS.pan, orbit.target.x));
      orbit.target.z = Math.max(-LIMITS.pan, Math.min(LIMITS.pan, orbit.target.z));
      return hit;
    }
    canvas.addEventListener('pointerdown', function (e) {
      if (ENGINE._walking) return;
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (Object.keys(pointers).length === 2) {
        /* second finger: switch to pinch mode, freeze orbit drag */
        dragging = false;
        takeCamera();
        pinchBase = pinchDist();
        pinchR0 = orbit.r;
        pinchR = orbit.r;
        prevTwist = twistAngle();
        canvas.classList.remove('is-dragging');
      } else if (Object.keys(pointers).length === 1) {
        /* the viewer may take the camera at any time, even mid-film */
        takeCamera();
        dragging = true;
        canvas.classList.add('is-dragging');
        dragDownX = e.clientX; dragDownY = e.clientY;
        dragBaseAz = orbit.az; dragBasePol = orbit.pol;
        dragLastX = e.clientX; dragLastT = performance.now();
        flingV = 0;
        tapT = performance.now(); tapX = e.clientX; tapY = e.clientY; tapMoved = 0;
      }
      lastInteract = performance.now();
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* inactive pointer: drag still tracks via window listeners */ }
    });
    canvas.addEventListener('pointermove', function (e) {
      if (ENGINE._walking) return;
      if (pointers[e.pointerId] !== undefined) pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (Object.keys(pointers).length >= 2) {
        var d = pinchDist();
        if (pinchBase > 0 && d > 0) {
          /* the twist: turning two fingers spins the azimuth, like a map */
          var ta = twistAngle();
          var tD = Math.atan2(Math.sin(ta - prevTwist), Math.cos(ta - prevTwist));
          prevTwist = ta;
          if (tD) {
            orbit.az -= tD;
            lastInteract = performance.now();
          }
          var nr = Math.max(LIMITS.rMin, Math.min(LIMITS.rMax, pinchR0 * (pinchBase / d)));
          /* spreading the fingers zooms toward the point between them */
          if (nr < pinchR) {
            var mid = pinchMid();
            if (mid) focusAt(mid.x, mid.y, (pinchR - nr) / pinchR);
          }
          pinchR = nr;
          orbit.r = nr;
          lastInteract = performance.now();
        }
        return;
      }
      if (!dragging) return;
      var dx = e.clientX - dragDownX, dy = e.clientY - dragDownY;
      tapMoved = Math.max(tapMoved, Math.abs(e.clientX - tapX) + Math.abs(e.clientY - tapY));
      orbit.az = dragBaseAz + dx * 0.011; /* 1:1 with the hand */
      orbit.pol = Math.max(LIMITS.polMin, Math.min(LIMITS.polMax, dragBasePol - dy * 0.005));
      var tnow = performance.now();
      var vx = (e.clientX - dragLastX) / Math.max(1, tnow - dragLastT);
      flingV = Math.max(-0.12, Math.min(0.12, vx * 0.011));
      dragLastX = e.clientX; dragLastT = tnow;
      lastInteract = tnow;
    });
    /* a double click/tap hands the framing back to the current shot */
    function recentre() {
      dragging = false;
      canvas.classList.remove('is-dragging');
      if (clock.playing) { camState.mode = 'phase'; shotGoal = null; return; }
      var info = phaseInfo(clock.frac);
      camState.mode = 'orbit';
      shotGoal = null;
      lastShotKey = '';
      applyCamera(info.i, info.t);
    }
    function dropPointer(e) {
      var wasSingle = Object.keys(pointers).length === 1;
      delete pointers[e.pointerId];
      if (wasSingle && dragging && tapMoved < 12 && performance.now() - tapT < 320) {
        if (performance.now() - lastTap < 380) { recentre(); lastTap = 0; }
        else lastTap = performance.now();
      }
      if (Object.keys(pointers).length === 0) {
        dragging = false;
        canvas.classList.remove('is-dragging');
        lastInteract = performance.now();
      } else if (Object.keys(pointers).length === 1) {
        /* back to one finger: rebase the drag so there is no jump */
        var id = Object.keys(pointers)[0], p = pointers[id];
        dragging = true;
        dragDownX = p.x; dragDownY = p.y;
        dragBaseAz = orbit.az; dragBasePol = orbit.pol;
        dragLastX = p.x; dragLastT = performance.now();
        flingV = 0;
      }
    }
    ['pointerup', 'pointercancel'].forEach(function (ev) {
      canvas.addEventListener(ev, dropPointer);
    });
    /* zoom toward the point under the cursor; pivot follows when you zoom deep */
    var pendingFocus = null;
    canvas.addEventListener('wheel', function (e) {
      if (ENGINE._walking) return;
      e.preventDefault();
      takeCamera();
      var dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 100 : 1);
      var f = Math.pow(1.09, Math.sign(dy) || 1);
      var nr = Math.max(LIMITS.rMin, Math.min(LIMITS.rMax, orbit.r * f));
      if (nr < orbit.r) {
        var hit = focusAt(e.clientX, e.clientY, 1 - nr / orbit.r);
        if (hit && nr < 30) pendingFocus = { x: hit.x, y: terrainY(hit.x, hit.z), z: hit.z };
      }
      orbit.r = nr;
      lastInteract = performance.now();
    }, { passive: false });
    canvas.addEventListener('dblclick', function () { recentre(); });

    /* adaptive quality: hold the frame rate by stepping the pixel ratio down,
       never up. The first window waits out shader compile; a stall (tab switch,
       resize) restarts the window instead of counting as slow frames. */
    var perfT0 = 0, perfN = 0, perfLast = 0, perfSkipUntil = 0, perfStage = 0, perfDone = false;
    function perfTick(now, renderer) {
      if (perfDone || document.hidden) { perfT0 = 0; perfN = 0; return; }
      if (!perfT0) {
        perfT0 = now; perfN = 0; perfLast = now; perfSkipUntil = now + 1400;
        return;
      }
      if (now - perfLast > 1200) { perfT0 = 0; perfN = 0; perfLast = now; return; }
      perfLast = now;
      if (now < perfSkipUntil) return;
      perfN++;
      var el = now - perfT0;
      if (el < 2200) return;
      var fps = perfN / (el / 1000);
      var pr = renderer.getPixelRatio();
      var target = MOBILE ? 26 : 45;
      var next = pr;
      if (fps < target) {
        if (MOBILE) next = pr > 1.26 ? 1.25 : 1;
        else next = pr > 1.51 ? 1.5 : (pr > 1.26 ? 1.25 : pr);
      }
      if (next >= pr - 0.001 || pr <= 1.001) { perfDone = true; return; }
      renderer.setPixelRatio(next);
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      perfStage++;
      if (perfStage >= 3) perfDone = true;
      perfT0 = 0; perfN = 0;
      if (/[?&]debug=1/.test(location.search)) {
        console.log('[seerah] adaptive quality: fps ' + fps.toFixed(1) + ', pixel ratio -> ' + next);
      }
    }

    function size() {
      var w = window.innerWidth, h = window.innerHeight;
      ctx.renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = w / h < 0.8 ? 52 : 36; /* portrait keeps the whole field in frame */
      camera.updateProjectionMatrix();
    }
    window.addEventListener('resize', size);
    size();

    return {
      clock: clock,
      phaseInfo: phaseInfo,
      fracOf: fracOf,
      total: phaseTotal,
      setup: function (opts) {
        PHASES = opts.phases; SHOTS = opts.shots; IMPACTS = opts.impacts || []; PRESETS = opts.presets || {};
        PORTRAIT.cap = (opts.portrait && opts.portrait.cap) || 2.1;
        if (opts.keepOut) KEEPOUT = opts.keepOut;
        if (opts.limits) for (var lk in opts.limits) {
          if (opts.limits[lk] !== undefined) LIMITS[lk] = opts.limits[lk];
        }
      },
      applyCamera: applyCamera,
      lerpCam: lerpCam,
      orbitFromCam: orbitFromCam,
      mode: function () { return camState.mode; },
      setMode: function (m) { camState.mode = m; shotGoal = null; },
      /* a survey holds its frame: the idle turntable is a film behaviour */
      setDrift: function (on) { driftOn = !!on; },
      /* a scene declares the solid volumes of its era; the eye resolves */
      setKeepOut: function (list) { KEEPOUT = list || []; },
      keepOut: function () { return KEEPOUT; },
      /* a scene may widen the camera's envelope for a survey, then restore it */
      setLimits: function (l) {
        if (!l) return;
        for (var k in l) if (l[k] !== undefined) LIMITS[k] = l[k];
        orbit.pol = Math.max(LIMITS.polMin, Math.min(LIMITS.polMax, orbit.pol));
        orbit.r = Math.max(LIMITS.rMin, Math.min(LIMITS.rMax, orbit.r));
      },
      preset: function (name) {
        camState.mode = 'preset';
        camState.preset = PRESETS[name] || PRESETS.ground;
        shotGoal = null;
        return camState.preset;
      },
      curPreset: function () { return camState.preset; },
      setPresetRaw: function (p) { camState.mode = 'preset'; camState.preset = p; shotGoal = null; },
      orbit: orbit,
      curCam: curCam,
      camSm: camSm,
      keepOut: function () { return KEEPOUT; },
      camInfo: function () {
        return { fov: camera.fov, aspect: +camera.aspect.toFixed(3), p: camera.position.toArray().map(function (n) { return +n.toFixed(1); }), l: curCam.l.toArray().map(function (n) { return +n.toFixed(1); }), mode: camState.mode, tgt: orbit.target.toArray().map(function (n) { return +n.toFixed(1); }), r: +orbit.r.toFixed(1), az: +orbit.az.toFixed(2), pol: +orbit.pol.toFixed(2), goal: shotGoal ? shotGoal.p.map(function (n) { return +n.toFixed(1); }) : null, playing: clock.playing, limits: LIMITS };
      },
      isExplore: function () { return camState.mode === 'orbit'; },
      isInteracting: function () { return dragging || (performance.now() - lastInteract < 500); },
      perfTick: perfTick,
      /* paused: hand the camera to the turntable unless the user is dragging */
      autoOrbit: function (playing) {
        if (playing || dragging || camState.mode === 'orbit') return;
        camState.mode = 'orbit';
        orbitFromCam();
      },
      /* orbit camera: smoothed, with fling inertia and a focus pivot */
      orbitStep: function (dt, playing) {
        if (camState.mode !== 'orbit') return;
        var steps = Math.min(6, (dt || 0.016) * 60);
        var kSm = 1 - Math.pow(0.9, steps);
        if (playing) shotGoal = null;
        if (shotGoal && dragging) shotGoal = null;
        if (pendingFocus && !dragging) {
          var pf = new THREE.Vector3(pendingFocus.x, pendingFocus.y || 0, pendingFocus.z);
          orbit.target.lerp(pf, 1 - Math.pow(0.96, steps));
          if (orbit.target.distanceTo(pf) < 0.2) pendingFocus = null;
        }
        if (!dragging && !reduce && Math.abs(flingV) > 0.0002) {
          orbit.az += flingV * dt * 60;
          flingV *= Math.pow(0.06, dt);
        }
        if (!dragging && !playing && !reduce && !shotGoal && driftOn) orbit.az += dt * 0.05;
        /* a paused scrub: glide the turntable onto the shot, then drift again */
        if (shotGoal) {
          var g = shotGoal;
          var kG = 1 - Math.pow(0.88, steps);
          orbit.target.x += (g.l[0] - orbit.target.x) * kG;
          orbit.target.y += (g.l[1] - orbit.target.y) * kG;
          orbit.target.z += (g.l[2] - orbit.target.z) * kG;
          var gx = g.p[0] - orbit.target.x, gy = g.p[1] - orbit.target.y, gz = g.p[2] - orbit.target.z;
          var gr = Math.max(12, Math.sqrt(gx * gx + gy * gy + gz * gz));
          var gPol = Math.acos(Math.max(-1, Math.min(1, gy / gr)));
          var gAz = Math.atan2(gz, gx);
          var dAz = Math.atan2(Math.sin(gAz - orbit.az), Math.cos(gAz - orbit.az));
          orbit.az += dAz * kG;
          orbit.pol += (gPol - orbit.pol) * kG;
          orbit.r += (gr - orbit.r) * kG;
          if (Math.abs(dAz) < 0.012 && Math.abs(gPol - orbit.pol) < 0.012 && Math.abs(gr - orbit.r) < 0.5 &&
            Math.abs(g.l[0] - orbit.target.x) < 0.5 && Math.abs(g.l[1] - orbit.target.y) < 0.5 && Math.abs(g.l[2] - orbit.target.z) < 0.5) {
            shotGoal = null;
          }
        }
        orbit.pol = Math.max(LIMITS.polMin, Math.min(LIMITS.polMax, orbit.pol));
        orbit.r = Math.max(LIMITS.rMin, Math.min(LIMITS.rMax, orbit.r));
        var sp = new THREE.Vector3(
          orbit.target.x + orbit.r * Math.sin(orbit.pol) * Math.cos(orbit.az),
          orbit.target.y + orbit.r * Math.cos(orbit.pol),
          orbit.target.z + orbit.r * Math.sin(orbit.pol) * Math.sin(orbit.az)
        );
        if (KEEPOUT.length) sp = ENGINE.built.resolve(camSm.p, sp, KEEPOUT);
        camSm.p.lerp(sp, kSm);
        camSm.l.lerp(orbit.target, kSm);
        /* the sand is the floor: grazing angles follow the actual terrain */
        var floorY = terrainY(camSm.p.x, camSm.p.z) + LIMITS.yClear;
        if (camSm.p.y < floorY) camSm.p.y = floorY;
        curCam.p.copy(camSm.p);
        curCam.l.copy(camSm.l);
        camera.position.copy(camSm.p);
        camera.lookAt(camSm.l);
      }
    };
  };

  /* ------------------------------ the battle runner.
     One lifecycle for every battle: the clock, RAF, seek/play, the label pass,
     the paused turntable, the throttled-RAF fallback, the visibility pause and
     the debug API. A battle module supplies phases, shots, applyFrac and the
     per-frame extras; it never owns a render loop of its own. */
  ENGINE.runner = function (ctx, o) {
    o = o || {};
    var renderer = ctx.renderer, scene = ctx.scene, camera = ctx.camera, canvas = ctx.canvas;
    var MOBILE = ctx.MOBILE, reduce = ctx.reduce;
    var director = o.director || ENGINE.director(ctx);
    director.setup({ phases: o.phases, shots: o.shots, impacts: o.impacts || [], presets: o.presets || {}, portrait: o.portrait, limits: o.limits });
    var clock = director.clock;
    var TOTAL = o.total || director.total();
    /* tick listeners: the shell registers several (scrub, caption, clock,
       walker respawn) and every one of them must run */
    var tickFns = [];
    function fireTick() {
      var info = director.phaseInfo(clock.frac);
      for (var ti = 0; ti < tickFns.length; ti++) {
        try { tickFns[ti](clock.frac, info); }
        catch (err) { console.error('[battle] tick', err); }
      }
    }
    var placedRects = [];
    var curPhaseIdx = 0, curPhaseT = 0;
    var walker = null;
    var shadowDirty = true;

    function apply(frac) {
      var info = director.phaseInfo(frac);
      curPhaseIdx = info.i;
      curPhaseT = info.t;
      o.applyFrac(frac, info);
      shadowDirty = true;
    }
    function placeLabels() {
      if (!o.labels) return;
      var w = window.innerWidth, h = window.innerHeight;
      placedRects.length = 0;
      var res = ENGINE.labels.reserved;
      for (var ri = 0; ri < res.length; ri++) placedRects.push(res[ri]);
      var env = { camera: camera, phaseIdx: curPhaseIdx, phaseT: curPhaseT, w: w, h: h, MOBILE: MOBILE, reduce: reduce, holdAll: !!(o.labels && o.labels.allWhenPaused && !clock.playing) };
      var units = o.labels.units ? o.labels.units.slice().sort(function (a, b) {
        return (b.u.priority || 0) - (a.u.priority || 0);
      }) : [];
      if (o.labels.landmarks) ENGINE.labels.place(o.labels.landmarks, false, env, placedRects);
      ENGINE.labels.place(units, true, env, placedRects);
    }
    function extras(now) {
      if (o.frame) o.frame({ dt: clock.dt || 0.016, now: now, playing: clock.playing });
    }
    function advance(dt) {
      clock.frac += dt * clock.speed / TOTAL;
      if (clock.frac >= 1) { clock.frac = 1; clock.playing = false; }
      apply(clock.frac);
      if (o.updateMass) o.updateMass();
      fireTick();
    }
    var lastRaf = 0, lastPaint = 0, idleSince = 0;
    function frame(now) {
      requestAnimationFrame(frame);
      /* paused and untouched: the turntable is a slow drift, so 30 fps is
         visually identical and leaves the machine cool. Keep full rate for
         the first seconds, during a drag, and while playing. */
      /* walking is live input: never drop it to the idle rate */
      var idle = !clock.playing && !director.isInteracting() && !(walker && walker.isActive());
      if (idle) {
        if (!idleSince) idleSince = now;
      } else {
        idleSince = 0;
      }
      var idleCap = idleSince && now - idleSince > (MOBILE ? 3000 : 8000);
      if (idleCap && now - lastPaint < 1000 / 31) return;
      /* follow wall-clock time even on slow devices: a capped dt made playback
         crawl at phone frame rates */
      var dt = Math.min(0.5, (now - clock.last) / 1000);
      clock.last = now;
      clock.dt = dt || 0.016;
      lastRaf = now;
      if (!idleCap) director.perfTick(now, renderer);
      if (clock.playing) advance(dt);
      if (walker && walker.isActive()) {
        walker.update(dt);
        walker.apply(camera);
      } else {
        /* paused: turntable drift happens inside the orbit step */
        if (!clock.playing) director.autoOrbit();
        director.orbitStep(dt, clock.playing);
      }
      placeLabels();
      extras(now);
      /* shadows are lit by a fixed sun: while paused they only need one pass
         after a seek or a pause, not a full shadow render every frame */
      if (clock.playing) {
        renderer.shadowMap.autoUpdate = true;
      } else {
        renderer.shadowMap.autoUpdate = false;
        if (shadowDirty) { renderer.shadowMap.needsUpdate = true; shadowDirty = false; }
      }
      renderer.render(scene, camera);
      lastPaint = now;
    }
    /* let the shell paint before the first 3D frame: the first render compiles
       shaders and can block for a beat on a cold GPU */
    requestAnimationFrame(function () { requestAnimationFrame(frame); });
    apply(clock.frac);
    /* seed the crowd before the first paint: the instanced men are placed by
       updateMass, so a paused boot would otherwise show standards without men */
    if (o.updateMass) o.updateMass();
    director.applyCamera(curPhaseIdx, curPhaseT, true);
    placeLabels();

    /* fallback ticker: if the device throttles RAF, keep the clock and render alive */
    setInterval(function () {
      if (!clock.playing) return;
      if (performance.now() - lastRaf < 120) return; /* RAF healthy */
      var now = performance.now();
      var dt = Math.min(0.5, (now - clock.last) / 1000);
      clock.last = now;
      clock.dt = dt;
      advance(dt);
      placeLabels();
      extras(now);
      renderer.render(scene, camera);
    }, 33);

    /* pause when the tab is hidden, and never fast-forward on return */
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (clock.playing) {
          clock.playing = false;
          fireTick();
        }
      } else {
        clock.last = performance.now();
      }
    });

    function sceneStats() {
      var meshes = 0, inst = 0, points = 0, mats = {}, geos = {};
      scene.traverse(function (obj) {
        if (obj.isMesh) {
          if (obj.isInstancedMesh) { inst++; return; }
          meshes++;
          var mm = obj.material;
          var key = mm ? (mm.type + ' · #' + (mm.color ? mm.color.getHexString() : '----') + (mm.map ? ' · map' : '')) : 'none';
          mats[key] = (mats[key] || 0) + 1;
          var gk = obj.geometry ? obj.geometry.type : 'none';
          geos[gk] = (geos[gk] || 0) + 1;
        } else if (obj.isPoints) points++;
      });
      return {
        meshes: meshes, instanced: inst, points: points,
        topMats: Object.keys(mats).map(function (k) { return [k, mats[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 12),
        topGeos: Object.keys(geos).map(function (k) { return [k, geos[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, 10)
      };
    }

    var api = {
      total: TOTAL,
      phases: o.phases,
      phaseInfo: director.phaseInfo,
      frac: function () { return clock.frac; },
      seek: function (f) {
        var resumeDt = clock.dt;
        clock.dt = 0;
        clock.frac = U.clamp01(f);
        apply(clock.frac);
        if (o.updateMass) o.updateMass();
        fireTick();
        clock.dt = resumeDt;
      },
      play: function () {
        clock.playing = true;
        clock.last = performance.now();
        renderer.shadowMap.autoUpdate = true;
        shadowDirty = true;
        director.setMode('phase');
        canvas.classList.remove('is-dragging');
        apply(clock.frac);
        if (o.updateMass) o.updateMass();
      },
      pause: function () { clock.playing = false; shadowDirty = true; },
      isPlaying: function () { return clock.playing; },
      setSpeed: function (x) { clock.speed = x; },
      onTick: function (fn) { if (fn) tickFns.push(fn); },
      cam: function (name) {
        if (!name || name === 'ground') { director.setMode('phase'); return; }
        director.preset(name);
      },
      explore: function (on) {
        if (on) { director.setMode('orbit'); director.orbitFromCam(); }
        else { director.setMode('phase'); }
      },
      setLang: o.setLang || function () {},
      info: function () { return { calls: renderer.info.render.calls, tris: renderer.info.render.triangles, geoms: renderer.info.memory.geometries }; },
      sceneStats: sceneStats,
      scene: scene,
      benchMass: o.crowdEnv ? function (n) { return ENGINE.crowd.bench(o.crowdEnv(), n); } : function () { return 0; },
      isExplore: function () { return director.isExplore(); },
      /* an opt-in ground viewer: created by the shell, owned by the runner */
      createWalk: function (opts) {
        if (walker) return walker;
        var cfg = Object.assign({}, opts || {});
        cfg.ground = function (x, z) { return ctx.heightAt ? ctx.heightAt(x, z) : 0; };
        /* the camera's keep-out volumes are inflated by up to 1.8 m and run
           straight across door openings. They are not walk collision: the
           mesh grid is the visible truth, openings included. */
        cfg.volumes = typeof o.walkVolumes === 'function'
          ? function () { return o.walkVolumes() || []; }
          : function () { return []; };
        cfg.exit = function () {
          director.setMode('phase');
          director.applyCamera(curPhaseIdx, curPhaseT, true);
          if (opts && opts.onExit) opts.onExit();
        };
        walker = ENGINE.walk(ctx, cfg);
        return walker;
      },
      walk: function () { return walker; },
      setCam: function (p, l) {
        director.setPresetRaw({ p: p, l: l });
        director.applyCamera(curPhaseIdx, curPhaseT, true);
      },
      snapCam: function (name) {
        if (name) { director.preset(name); }
        else { director.setMode('phase'); }
        var ph = director.phaseInfo(clock.frac);
        director.applyCamera(ph.i, ph.t, true);
      },
      camInfo: function () { return director.camInfo(); },
      groundAt: function (x, z) { return ctx.heightAt ? ctx.heightAt(x, z) : 0; },
      ray: function (nx, ny) {
        var ray = new THREE.Raycaster();
        ray.setFromCamera(new THREE.Vector2(nx, ny), camera);
        var hits = ray.intersectObjects(scene.children, true);
        return hits.slice(0, 5).map(function (h) {
          return { d: +h.distance.toFixed(2), geo: h.object.geometry && h.object.geometry.type, col: h.object.material && h.object.material.color ? h.object.material.color.getHexString() : null, p: h.point.toArray().map(function (v) { return +v.toFixed(1); }) };
        });
      },
      director: director
    };
    if (o.api) Object.keys(o.api).forEach(function (k) { api[k] = o.api[k]; });
    window.BATTLE = api;
    try { document.dispatchEvent(new CustomEvent('battle:ready', { detail: api })); } catch (e) { /* old browser */ }
    return api;
  };

  /* ------------------------------ particles */
  ENGINE.particles = function (ctx, heightAt, opts) {
    opts = opts || {};
    var scene = ctx.scene, MOBILE = ctx.MOBILE;
    function softDot() {
      var c = document.createElement('canvas');
      c.width = c.height = 32;
      var g = c.getContext('2d');
      var gr = g.createRadialGradient(16, 16, 1, 16, 16, 15);
      gr.addColorStop(0, 'rgba(255,255,255,0.9)');
      gr.addColorStop(0.5, 'rgba(255,255,255,0.35)');
      gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
      return new THREE.CanvasTexture(c);
    }
    var dot = softDot();

    /* drifting dust of the field */
    var DN = MOBILE ? 700 : 1400;
    var dustGeo = new THREE.BufferGeometry();
    var dustP = new Float32Array(DN * 3), dustS = new Float32Array(DN), dustB = new Float32Array(DN * 3);
    function resetDust(i, bounds) {
      dustP[i * 3] = bounds.x0 + SCENE_CRAFT_RANDOM() * bounds.xs;
      dustP[i * 3 + 1] = 0.15 + SCENE_CRAFT_RANDOM() * 2.6;
      dustP[i * 3 + 2] = bounds.z0 + SCENE_CRAFT_RANDOM() * bounds.zs;
      dustB[i * 3] = dustP[i * 3];
      dustB[i * 3 + 1] = dustP[i * 3 + 1];
      dustB[i * 3 + 2] = dustP[i * 3 + 2];
    }
    var dustBounds = opts.dustBounds || { x0: -6, xs: 18, z0: -9, zs: 12 };
    for (var di = 0; di < DN; di++) { dustS[di] = SCENE_CRAFT_RANDOM(); resetDust(di, dustBounds); }
    dustGeo.setAttribute('position', new THREE.BufferAttribute(dustP, 3));
    var dust = new THREE.Points(dustGeo, new THREE.PointsMaterial({ color: opts.dustColor || 0xd0bd99, size: opts.dustSize || 2.6, map: dot, transparent: true, opacity: 0, depthWrite: false }));
    scene.add(dust);
    var dustGain = opts.dustGain === undefined ? 0.3 : opts.dustGain;
    function updateDust(amount) {
      dust.material.opacity = amount * dustGain;
      if (amount > 0.02 && !ctx.reduce) {
        var dp = dust.geometry.attributes.position;
        var nowMs = performance.now();
        for (var dj = 0; dj < DN; dj++) {
          var sw = nowMs / 1600 + dustS[dj] * 6.28;
          dp.setX(dj, dustB[dj * 3] + Math.sin(sw) * 0.6);
          dp.setZ(dj, dustB[dj * 3 + 2] + Math.cos(sw * 0.8) * 0.5);
          dp.setY(dj, dustB[dj * 3 + 1] + (Math.sin(sw * 0.6) + 1) * 0.35);
        }
        dp.needsUpdate = true;
      }
    }

    /* a gold shimmer, never a figure (the help of 8:9 in the Badr ledger):
       low over the Muslim line only, brief and quiet */
    var AN = MOBILE ? 110 : 220;
    var angelGeo = new THREE.BufferGeometry();
    var angelP = new Float32Array(AN * 3), angelS = new Float32Array(AN);
    for (var ag = 0; ag < AN; ag++) {
      angelP[ag * 3] = -10 + SCENE_CRAFT_RANDOM() * 20;
      angelP[ag * 3 + 1] = 2.2 + SCENE_CRAFT_RANDOM() * 5.0;
      angelP[ag * 3 + 2] = -3 + SCENE_CRAFT_RANDOM() * 9;
      angelS[ag] = SCENE_CRAFT_RANDOM();
    }
    angelGeo.setAttribute('position', new THREE.BufferAttribute(angelP, 3));
    var angels = new THREE.Points(angelGeo, new THREE.PointsMaterial({
      color: 0xffe2a8, size: 1.0, map: dot, transparent: true, opacity: 0,
      depthWrite: false, blending: THREE.AdditiveBlending
    }));
    scene.add(angels);
    function updateAngels(amount) {
      angels.material.opacity = amount * 0.4;
      if (amount > 0.02) {
        var ap = angels.geometry.attributes.position;
        var nowA = performance.now();
        for (var aj = 0; aj < AN; aj++) {
          var swA = nowA / 2200 + angelS[aj] * 6.28;
          ap.setX(aj, angelP[aj * 3] + Math.sin(swA) * 0.5);
          ap.setY(aj, angelP[aj * 3 + 1] + Math.cos(swA * 0.7) * 0.4);
          ap.setZ(aj, angelP[aj * 3 + 2] + Math.cos(swA * 0.5) * 0.4);
        }
        ap.needsUpdate = true;
      }
    }

    /* campfire smoke */
    var SMOKE = [];
    function smoke(x, z) {
      var n = MOBILE ? 10 : 22;
      var geo = new THREE.BufferGeometry();
      var pos = new Float32Array(n * 3);
      for (var i = 0; i < n; i++) {
        pos[i * 3] = x + (SCENE_CRAFT_RANDOM() - 0.5) * 0.5;
        pos[i * 3 + 1] = 0.3 + SCENE_CRAFT_RANDOM() * 2.2;
        pos[i * 3 + 2] = z + (SCENE_CRAFT_RANDOM() - 0.5) * 0.5;
      }
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      var mat = new THREE.PointsMaterial({ color: 0xcbbca6, size: 0.8, map: dot, transparent: true, opacity: 0.13, depthWrite: false });
      var pts = new THREE.Points(geo, mat);
      scene.add(pts);
      SMOKE.push({ pts: pts, x: x, z: z });
    }
    function updateSmoke(dt, now) {
      for (var sk = 0; sk < SMOKE.length; sk++) {
        var sm = SMOKE[sk];
        var sp2 = sm.pts.geometry.attributes.position;
        for (var si2 = 0; si2 < sp2.count; si2++) {
          var ny = sp2.getY(si2) + dt * 0.18;
          if (ny > 3.6) { ny = 0.3; sp2.setX(si2, sm.x + (SCENE_CRAFT_RANDOM() - 0.5) * 0.5); sp2.setZ(si2, sm.z + (SCENE_CRAFT_RANDOM() - 0.5) * 0.5); }
          sp2.setY(si2, ny);
          sp2.setX(si2, sp2.getX(si2) + Math.sin(now / 1800 + si2) * 0.002);
        }
        sp2.needsUpdate = true;
      }
    }

    /* arrows: a pooled volley */
    var arrows = [];
    var acc = { arr: 0 };
    function makeArrowPool(makeArrow, n) {
      for (var ai = 0; ai < n; ai++) {
        var am = makeArrow();
        am.visible = false;
        /* these are flight props, not scenery: a scene's static merge would
           otherwise swallow their meshes and leave the pool an empty husk */
        am.userData.keep = true;
        scene.add(am);
        arrows.push({ m: am, live: false, t: 0, from: new THREE.Vector3(), to: new THREE.Vector3(), dir: new THREE.Vector3(), len: 0 });
      }
    }
    function spawnArrows(dt, speed, makeFrom, rate) {
      acc.arr += dt * (speed || 1) * (rate || 14);
      while (acc.arr > 1) {
        acc.arr -= 1;
        var ar = arrows.find(function (a) { return !a.live; });
        if (!ar) return;
        makeFrom(ar);
        ar.t = 0; ar.live = true;
        ar.dir.copy(ar.to).sub(ar.from);
        var len = ar.dir.length(); ar.dir.normalize();
        ar.len = len;
      }
    }
    function updateArrows(dt) {
      for (var q = 0; q < arrows.length; q++) {
        var ar = arrows[q];
        if (!ar.live) continue;
        ar.t += dt * 1.25;
        if (ar.t > 1) { ar.live = false; continue; }
        var v = ar.from.clone().addScaledVector(ar.dir, ar.t * ar.len);
        v.y += Math.sin(U.clamp01(ar.t) * Math.PI) * 2.2;
        ar.m.position.copy(v);
        ar.m.rotation.y = Math.atan2(ar.dir.x, ar.dir.z);
        ar.m.rotation.x = 0.35 - Math.cos(ar.t * Math.PI) * 0.6;
      }
    }

    return {
      dust: { update: updateDust, material: dust.material },
      angels: { update: updateAngels, material: angels.material },
      smoke: { add: smoke, update: updateSmoke, list: SMOKE },
      arrows: {
        pool: arrows,
        makePool: makeArrowPool,
        spawn: spawnArrows,
        update: updateArrows,
        setAllVisible: function (v) { arrows.forEach(function (ar) { ar.m.visible = ar.live && v !== false ? ar.live : false; if (v === false) ar.m.visible = false; }); }
      },
      softDot: softDot
    };
  };
})();
