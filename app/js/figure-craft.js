(function () {
  'use strict';
  const T = THREE;
  const up = new T.Vector3(0, 1, 0);
  const flat = () => 0;
  const stride = .64, stance = .62, sole = .055;
  const swordTip = .92;
  const clamp = T.MathUtils.clamp;
  const vec = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const smooth = t => t * t * (3 - 2 * t);
  const matte = (color,faceted = true) => new T.MeshStandardMaterial({ color: new T.Color(color).convertSRGBToLinear(), roughness: .96, flatShading: faceted });

  // Custom ring surfaces. No face mesh or face texture is constructed.
  function loft(name, rings, mat, parent, n = 10, folds = 0, caps = 3) {
    const p = [], ix = [];
    rings.forEach(([y, width, depth, z = 0], row) => {
 for (let j = 0; j < n; j++) {
   const a = 2 * Math.PI * j / n;
   const pleat = 1 + folds * Math.sin(a * 3 + row * .39);
   p.push(Math.sin(a) * width * pleat, y, z + Math.cos(a) * depth * pleat);
   if (row) {
     const i = (row - 1) * n + j, k = (row - 1) * n + (j + 1) % n;
     ix.push(i, k, i + n, k, k + n, i + n);
   }
 }
    });
    const last = (rings.length - 1) * n;
    if (caps & 1) for (let j = 1; j < n - 1; j++) ix.push(0, j + 1, j);
    if (caps & 2) for (let j = 1; j < n - 1; j++) ix.push(last, last + j, last + j + 1);
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    geo.setIndex(ix);
    geo.computeVertexNormals();
    const mesh = new T.Mesh(geo, mat);
    mesh.name = name;
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  function bevelLoft(name, sections, mat, parent) {
    const ring=[[-.62,-1],[.62,-1],[1,-.58],[1,.58],[.62,1],[-.62,1],[-1,.58],[-1,-.58]];
    const p=[],idx=[];
    sections.forEach(([y,hx,hz,z=0],row)=>{
 for(const [u,v] of ring)p.push(u*hx,y,z+v*hz);
 if(row)for(let j=0;j<8;j++){
   const a=(row-1)*8+j,b=(row-1)*8+(j+1)%8,c=row*8+j,d=row*8+(j+1)%8;
   idx.push(a,b,c,b,d,c);
 }
    });
    const last=(sections.length-1)*8;
    for(let j=1;j<7;j++)idx.push(0,j+1,j,last,last+j,last+j+1);
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(idx);geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,mat);mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;
    parent.add(mesh);return mesh;
  }

  function joint(name, parent) {
    const node = new T.Bone();
    node.name = name;
    parent.add(node);
    return node;
  }

  // Only rigid siblings are batched; articulated nodes and their attachments
  // remain intact. Vertex colours retain cloth/leather/metal separation.
  function batch(node, material) {
    const meshes = node.children.filter(child => child.isMesh && !child.userData.ownMaterial);
    if (meshes.length < 2) return;
    const positions = [], colors = [], indices = [];
    const v = new T.Vector3();
    for (const mesh of meshes) {
 const offset = positions.length / 3;
 const p = mesh.geometry.attributes.position;
 const c = mesh.material.color;
 mesh.updateMatrix();
 for (let i = 0; i < p.count; i++) {
   v.set(p.getX(i),p.getY(i),p.getZ(i)).applyMatrix4(mesh.matrix);
   positions.push(v.x,v.y,v.z);
   colors.push(c.r, c.g, c.b);
 }
 for (const index of mesh.geometry.index.array) indices.push(index + offset);
 node.remove(mesh);
 mesh.geometry.dispose();
    }
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    geometry.setIndex(indices);
    geometry.computeVertexNormals();
    const mesh = new T.Mesh(geometry, material);
    mesh.name = node.name + ' surfaces';
    mesh.castShadow = mesh.receiveShadow = true;
    node.add(mesh);
  }

  // Slightly convex round shield in local XZ; local +Y is its outward normal.
  function shieldBowl(parent, mat) {
    const n = 16, rs = [.102, .205, .252], dy = [.051, .022, 0];
    const p = [0, .069, 0], ix = [];
    rs.forEach((r, row) => {
 for (let j = 0; j < n; j++) {
   const a = j / n * Math.PI * 2;
   p.push(Math.sin(a) * r, dy[row], Math.cos(a) * r);
   if (row) {
     const a0 = 1 + (row - 1) * n + j, b0 = 1 + (row - 1) * n + (j + 1) % n;
     ix.push(a0, a0 + n, b0, b0, a0 + n, b0 + n);
   }
 }
    });
    for (let j = 0; j < n; j++) ix.push(0, 1 + j, 1 + (j + 1) % n);
    const last = 1 + (rs.length - 1) * n;
    for (let j = 0; j < n; j++) ix.push(last + j, last + (j + 1) % n, last + (j + 1) % n); // sealed rim triangles, no open rim face
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
    g.setIndex(ix);
    g.computeVertexNormals();
    const mesh = new T.Mesh(g, mat);
    mesh.name = 'Shield convex front';
    mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
  }

  function bowStave(parent, name, mat) {
    const curve = new T.CatmullRomCurve3([
 vec(0,-.59,-.04), vec(0,-.43,.075), vec(0,-.23,.19), vec(0,0,0),
 vec(0,.23,.19), vec(0,.43,.075), vec(0,.59,-.04)
    ], false, 'catmullrom', .06);
    const mesh = new T.Mesh(new T.TubeGeometry(curve, 18, .013, 4, false), mat);
    mesh.name = name; mesh.castShadow = mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }

  const turbanProfile=[[.566,.101],[.602,.102],[.640,.095],[.670,.072],[.689,.037],[.691,.004]];
  function turbanRadius(y) {
    if(y<=turbanProfile[0][0])return turbanProfile[0][1];
    for(let i=1;i<turbanProfile.length;i++)if(y<turbanProfile[i][0]) {
 const a=turbanProfile[i-1],b=turbanProfile[i],t=(y-a[0])/(b[0]-a[0]);
 return T.MathUtils.lerp(a[1],b[1],t);
    }
    return turbanProfile[turbanProfile.length-1][1];
  }

  function turbanWrap(parent, mat) {
    // One broad cloth ribbon makes three visibly separated, rising turns.
    // Its two rounded selvedges stand clear of the crown; the next turn does
    // not hide the current one under a same-colour cap surface.
    const n=96,turns=2.40,pos=[],idx=[],width=.046;
    for(let j=0;j<=n;j++) {
 const u=j/n,a=Math.PI*.32+(u-1)*turns*Math.PI*2;
 const tuckIn=smooth(clamp(u/.035,0,1)),tuckOut=smooth(clamp((1-u)/.055,0,1));
 const y=Math.min(.674,.577+.105*u+.014*Math.sin(a-.5));
 const w=width*(.32+.68*tuckIn)*(.22+.78*tuckOut);
 for(const [h,roll] of [[-.5,-.001],[-.35,.0042],[.35,.0042],[.5,-.001]]) {
   const yy=y+h*w;
   const radial=turbanRadius(yy)+.003+.0032*u*turns-.008*(1-tuckIn)-.017*(1-tuckOut)+roll;
   pos.push(Math.sin(a)*radial,yy,Math.cos(a)*(radial*.89)-.009);
 }
 if(j)for(let e=0;e<3;e++) {
   const i=(j-1)*4+e;idx.push(i,i+4,i+1,i+1,i+4,i+5);
 }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setIndex(idx);geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,mat);mesh.name='Continuous wound turban cloth';
    mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);
  }

  function crownFold(parent,mat) {
    // A shallow fold lies on the crown instead of standing above it.
    const p=[],idx=[],n=18;
    for(let i=0;i<=n;i++) {
 const u=i/n,a=-.85+u*Math.PI,y=.642+.039*Math.sin(Math.PI*u);
 for(const v of [-1,-.33,.33,1]) {
   const angle=a+v*.17,radial=turbanRadius(y)+.0038;
   p.push(Math.sin(angle)*radial,y,Math.cos(angle)*radial*.9-.009);
 }
 if(i)for(let e=0;e<3;e++) {
   const a=(i-1)*4+e;
   idx.push(a,a+1,a+4,a+1,a+5,a+4);
 }
    }
    const geo=new T.BufferGeometry();
    for(let k=0;k<idx.length;k+=3) {
 const ia=idx[k]*3,ib=idx[k+1]*3,ic=idx[k+2]*3;
 const a=vec(p[ia],p[ia+1],p[ia+2]),b=vec(p[ib],p[ib+1],p[ib+2]),c=vec(p[ic],p[ic+1],p[ic+2]);
 const normal=b.clone().sub(a).cross(c.clone().sub(a));
 const centre=a.clone().add(b).add(c).multiplyScalar(1/3);
 if(normal.x*centre.x+normal.y*(centre.y-.59)+normal.z*(centre.z+.009)<0) {
   const swap=idx[k+1];idx[k+1]=idx[k+2];idx[k+2]=swap;
 }
    }
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(idx);geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,mat);mesh.name='Shallow winding fold over crown';
    mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);
  }

  function stringMesh(root) {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position', new T.BufferAttribute(new Float32Array(24), 3));
    geometry.setIndex([0,1,2,1,3,2,4,5,6,5,7,6]);
    const mesh = new T.Mesh(geometry, new T.MeshBasicMaterial({color:new T.Color(0xd7ccb0).convertSRGBToLinear(),side:T.DoubleSide}));
    mesh.name = 'Two mutable string spans'; mesh.frustumCulled = false;
    root.add(mesh);
    return mesh;
  }

  function makeEquipment(fig, material) {
    const steel = matte(0x909da0,true), leather = matte(0x3f332b), wood = matte(0x62503c);
    const gripR = fig.limbs[1].grip, gripL = fig.limbs[0].grip;
    const sword = joint('Original sword', gripR);
    loft('Sword hilt', [[-.068,.022,.021],[-.049,.022,.021],[.079,.019,.019]], leather, sword, 8);
    loft('Sword pommel', [[-.091,.015,.015],[-.069,.029,.023],[-.055,.023,.02]], steel, sword, 8);
    loft('Sword guard', [[.091,.089,.018],[.109,.107,.018],[.128,.083,.015]], steel, sword, 8);
    loft('Tapered sword blade', [[.123,.029,.008],[.20,.034,.008],[.65,.025,.007],[.82,.019,.006],[.919,.001,.001]], steel, sword, 4);
    sword.tip = joint('Sword tip', sword); sword.tip.position.y = swordTip;
    batch(sword, material);

    const spear = joint('Original spear grip', gripR);
    const shaft = joint('Sliding spear shaft', spear);
    spear.shaft = shaft;
    loft('Spear shaft', [[-.98,.015,.015],[-.94,.018,.018],[.95,.015,.015],[1.025,.021,.021]], wood, shaft, 7);
    loft('Spear socket', [[.986,.023,.023],[1.075,.025,.019]], steel, shaft, 7);
    loft('Spear leaf head', [[1.044,.017,.011],[1.14,.046,.013],[1.235,.028,.009],[1.34,.001,.001]], steel, shaft, 4);
    spear.tip = joint('Spear tip', shaft); spear.tip.position.y = 1.34;
    spear.support = joint('Spear support point', shaft); spear.support.position.y = -.19;
    spear.butt = joint('Spear butt', shaft); spear.butt.position.y = -.98;
    batch(shaft, material);

    const shield = joint('Original shield', gripL);
    shieldBowl(shield, wood);
    loft('Shield boss', [[.055,.023,.023],[.077,.039,.039],[.098,.014,.014]], steel, shield, 8);
    loft('Inner hand strap', [[-.012,.061,.012],[.014,.061,.012]], leather, shield, 8);
    shield.mount = joint('Shield hand mount', shield);
    batch(shield, material);

    const bow = joint('Original bow grip', gripL);
    bowStave(bow, 'Faceted recurved bow', wood);
    loft('Bound bow handgrip', [[-.022,.025,.022],[.022,.025,.022]], leather, bow, 8);
    bow.upper = joint('Bow upper nock', bow); bow.upper.position.set(0,.59,-.04);
    bow.lower = joint('Bow lower nock', bow); bow.lower.position.set(0,-.59,-.04);
    batch(bow, material);
    const string = stringMesh(fig.root);
    const arrow = joint('Single evaluated arrow', fig.root);
    loft('Arrow shaft', [[0,.005,.005],[.85,.005,.005]], wood, arrow, 5);
    loft('Arrow forged point', [[.85,.012,.004],[.92,.021,.004],[.98,.001,.001]], steel, arrow, 4);
    loft('Arrow binding and fletching', [[.025,.009,.008],[.075,.023,.009],[.18,.012,.006]], leather, arrow, 5);
    arrow.tail = joint('Arrow tail anchor', arrow);
    batch(arrow, material);
    fig.equipment = { sword, spear, shield, bow, string, arrow, gripR, gripL };
    [sword, spear, shield, bow, string, arrow].forEach(o => { o.visible = false; });
  }

  function shamlahCloth(parent,mat) {
    // A broad loose end emerges from the nape, then drapes with uneven
    // lengthwise folds. Its blunt lower edge avoids the old necktie taper.
    const rows=[
 [.589,-.008,.029,-.076],[.563,-.003,.044,-.094],
 [.520,.004,.055,-.112],[.469,.012,.060,-.124],
 [.420,.016,.061,-.130],[.378,.012,.057,-.126],
 [.353,.006,.051,-.116]
    ];
    const cols=7,p=[],ix=[];
    for(const layer of [-1,1]) {
 const start=p.length/3;
 rows.forEach(([y,cx,w,z],row)=>{
   for(let col=0;col<cols;col++) {
     const u=col/(cols-1)*2-1;
     const fold=.006*Math.cos(u*Math.PI*2+row*.46)+.0025*Math.sin(row*1.2+col);
     const hem=row===rows.length-1?.009*(.5+.5*Math.sin(u*2.4+.7)):0;
     p.push(cx+u*w+.003*Math.sin(row*.8),y+hem,z+fold+layer*.0012);
   }
   if(row)for(let col=0;col<cols-1;col++) {
     const a=start+(row-1)*cols+col,b=a+1,c=start+row*cols+col,d=c+1;
     if(layer>0)ix.push(a,b,c,b,d,c);else ix.push(a,c,b,b,c,d);
   }
 });
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(ix);geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,mat);mesh.name='Layered shamlah at nape';
    mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);
  }

  function mailCoat(parent, mat) {
    // A draped, faceted hauberk with shallow two-row courses. The courses
    // alter the silhouette rather than drawing mail rings or a solid cuirass.
    const rows=[[-.112,.196,.126],[-.040,.199,.128],[.032,.202,.130],
 [.104,.204,.132],[.176,.206,.134],[.248,.212,.138],[.300,.222,.134],
 [.344,.230,.124],[.378,.230,.114],[.404,.216,.104],[.424,.186,.094],
 [.440,.156,.086],[.456,.118,.078],[.470,.094,.072]];
    const rings=rows.map(([y,w,d],row)=>{
 const course=Math.floor(row/2)%2*.003;
 return[y,w+course,d+course,0];
    });
    loft('Mailed hauberk', rings, mat, parent, 16, 0, 3);
  }

  function mailSleeve(shoulder, mat) {
    loft('Mailed short sleeve', [[-.030,.052,.052],[.030,.067,.067],
 [.120,.066,.064],[.200,.058,.056],[.242,.050,.048]], mat, shoulder, 10, 0, 0);
  }

  function ironHelmet(parent, mat) {
    // The helmet sits on the crown, with the rim at the brow line. It must
    // never reach below that: the blank head's whole lower face stays skin,
    // so nothing can read as a metal mask.
    loft('Iron helmet', [[.572,.097,.088,-.005],[.606,.100,.092,-.006],
 [.635,.091,.083,-.008],[.660,.075,.068,-.009],[.681,.049,.044,-.010],
 [.697,.015,.014,-.011]], mat, parent, 14, 0, 2);
    loft('Helmet rim', [[.572,.099,.090,-.005],[.583,.100,.091,-.005]], mat, parent, 14, 0, 0);
    bevelLoft('Helmet nasal', [[.565,.006,.004,.087],[.584,.009,.005,.088],
 [.602,.012,.006,.086],[.618,.016,.006,.084]], mat, parent);
    neckCurtain(parent, mat);
  }

  function neckCurtain(parent, mat) {
    // Rear and back-of-ear guard. The broad front arc, jaw and cheeks stay
    // open; it descends behind the head rather than around the face.
    const rows=[[.392,.100,.092],[.436,.094,.086],[.492,.088,.081],[.548,.082,.076],[.572,.080,.074]];
    const cols=7, a0=Math.PI*.66, a1=Math.PI*1.34, p=[], ix=[];
    rows.forEach(([y,r,rz],row)=>{
 for(let j=0;j<cols;j++) {
   const a=a0+(a1-a0)*j/(cols-1);
   p.push(Math.sin(a)*r, y, Math.cos(a)*rz-.004);
 }
 if(row) for(let j=0;j<cols-1;j++) {
   const a=(row-1)*cols+j, b=a+1, c=row*cols+j, d=c+1;
   ix.push(a,b,c,b,d,c);
 }
    });
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
    geo.setIndex(ix);geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,mat);mesh.name='Mail neck curtain';
    mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);
  }

  function make(options) {
    const kit = options && options.kit === 'mailed' ? 'mailed' : 'none';
    const root = new T.Group();
    root.name = 'Anonymous study';
    root.userData.dynamicRoot = root.userData.keep = true;
    const hips = joint('Pelvis', root), torso = joint('Chest', hips);
    const linen = matte(0xb7ad99);
    const trousers = linen;
    const wrap = matte(0xa89b83), binding = matte(0x4a3d32), waistSash = matte(0x938169), skin = matte(0xa98268);
    const footLeather = matte(0x5e4b3a);
    const mail = matte(0x454b4e), iron = matte(0x596165);
    const qamisSections=[-.545,-.475,-.435,-.395,-.355,-.315,-.275,-.235,-.195,-.155,-.115,-.075,-.03,.015,.06].map(y=>[y,.174,.112,0]);
    const hemline = loft('Long tunic lower cloth', qamisSections, linen, hips, 20, 0);
    hemline.userData.ownMaterial=true;hemline.frustumCulled=false;
    hemline.geometry.computeVertexNormals();
    loft('Tunic torso', [[.04,.178,.112],[.103,.182,.119],[.216,.184,.123],[.315,.204,.113,-.006],[.363,.212,.106],[.394,.190,.096],[.438,.125,.077],[.46,.084,.067]], linen, torso, 14, .045);
    if (kit !== 'mailed') loft('Cloth waist sash', [[.012,.181,.128],[.035,.182,.128],[.059,.180,.124],[.075,.179,.120]], waistSash, hips, 20, 0, 0);

    if (kit !== 'mailed') loft('Collar', [[.421,.101,.082],[.477,.073,.067]], wrap, torso);
    loft('Blank head', [[.466,.044,.056,.006],[.514,.078,.069,.005],[.598,.085,.074],[.626,.067,.057],[.650,.04,.038]], skin, torso, 12);
    if (kit === 'mailed') {
 mailCoat(torso, mail);
 ironHelmet(torso, iron);
    } else {
 loft('Cloth crown', [[.566,.101,.090,-.007],[.602,.102,.091,-.008],[.640,.095,.085,-.010],[.670,.072,.064,-.012],[.689,.037,.033,-.012],[.691,.004,.004,-.012]], wrap, torso, 16, .016);
 turbanWrap(torso,wrap);
 const crownMat=wrap.clone();crownMat.color.multiplyScalar(.74);
 crownFold(torso,crownMat);
 shamlahCloth(torso,wrap);
    }
    const limbs = [-1, 1].map(side => {
 const suffix = side < 0 ? '.L' : '.R';
 const thigh = joint('Hip' + suffix, root), shin = joint('Knee' + suffix, root);
 const foot = joint('Ankle' + suffix, root);
 const trouserThigh=loft('Trouser thigh', [[-.035,.074,.075],[.13,.068,.073],[.35,.054,.055],[.431,.052,.052]], trousers, thigh, 8, .035);
 // Every leg surface stays present; the qamis stays static.
 loft('Continuous trouser shin', [[-.054,.052,.050],[.008,.052,.050],[.13,.052,.050],[.24,.052,.050],[.335,.052,.050],[.402,.052,.050]], trousers, shin, 8, .018, 1);
 loft('Leather shoe', [[-sole,.053,.102,.032],[-.025,.053,.101,.032],[-.006,.049,.068,.012],[.026,.041,.048,-.001]], footLeather, foot, 10, 0, 1);
 const heel = joint('Sole heel' + suffix, foot), toe = joint('Sole toe' + suffix, foot);
 heel.position.set(0, -sole, -.070); toe.position.set(0, -sole, .132);
 const shoulder = joint('Shoulder' + suffix, torso);
 shoulder.position.set(side * .188, .36, .005);
 const sleeveTop = kit === 'mailed' ? [-.018,.028,.030] : [-.046,.038,.040];
 loft('Gathered sleeve', [sleeveTop,[-.015,.050,.051],[.053,.054,.052],[.147,.049,.047],[.199,.041,.040],[.247,.035,.038]], linen, shoulder, 10, .055);
 if (kit === 'mailed') mailSleeve(shoulder, mail);
 const elbow = joint('Elbow' + suffix, shoulder); elbow.position.y = .24;
 loft('Forearm sleeve', [[-.010,.037,.039],[.052,.039,.041],[.116,.034,.036],[.169,.026,.028]], linen, elbow, 8, .045);
 const grip = joint('Grip' + suffix, elbow); grip.position.set(0, .244, 0);
 bevelLoft('Single angular fist', [[.153,.018,.017,.002],[.192,.023,.022,.007],
   [.229,.029,.029,.015],[.254,.026,.023,.010],[.263,.014,.013,-.002]], skin, elbow);
 return { side, thigh, shin, foot, heel, toe, shoulder, elbow, grip };
    });
    const sources = [];
    root.traverse(o => { if (o.isMesh) sources.push(o.name); });
    const shared = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: .96 });
    [hips, torso, ...limbs.flatMap(l => [l.shin, l.shoulder, l.elbow, l.foot])].forEach(node => batch(node, shared));
    const fig = { root, hips, torso, limbs, sources, strikeLocal: vec(.06, 1.01, .89), kit };
    makeEquipment(fig, shared);
    fig.cloth={mesh:hemline,rest:hemline.geometry.attributes.position.array.slice()};
    return fig;
  }

  function aim(node, from, to) {
    node.position.copy(from);
    node.quaternion.setFromUnitVectors(up, to.clone().sub(from).normalize());
  }

  function linkPoint(a, b, pole, la, lb) {
    const axis = b.clone().sub(a), d = axis.length();
    const reach = clamp(d, Math.abs(la - lb) + .00001, la + lb - .00001);
    axis.normalize();
    const along = (la * la - lb * lb + reach * reach) / (2 * reach);
    const bend = pole.clone().sub(a).addScaledVector(axis, -pole.clone().sub(a).dot(axis));
    if (bend.lengthSq() < 1e-10) bend.set(0, 0, 1).addScaledVector(axis, -axis.z);
    bend.normalize();
    return { point:a.clone().addScaledVector(axis, along).addScaledVector(bend, Math.sqrt(Math.max(0, la * la - along * along))), overreach:Math.max(0, d - la - lb) };
  }

  function rootPoint(root, p) { return root.worldToLocal(p.clone()); }

  function directionInRoot(fig, node, dirRoot) {
    fig.root.updateMatrixWorld(true);
    const rootQ = fig.root.getWorldQuaternion(new T.Quaternion());
    const worldDir = dirRoot.clone().applyQuaternion(rootQ).normalize();
    const desired = new T.Quaternion().setFromUnitVectors(up, worldDir);
    const parentQ = node.parent.getWorldQuaternion(new T.Quaternion()).invert();
    node.quaternion.copy(parentQ.multiply(desired));
  }

  function arm(fig, limb, target, pole, toolDirection) {
    fig.root.updateMatrixWorld(true);
    const start = rootPoint(fig.root, limb.shoulder.getWorldPosition(vec()));
    const solved = linkPoint(start, target, pole, .24, .244);
    directionInRoot(fig, limb.shoulder, solved.point.clone().sub(start));
    limb.shoulder.updateWorldMatrix(true, true);
    const elbow = rootPoint(fig.root, limb.elbow.getWorldPosition(vec()));
    directionInRoot(fig, limb.elbow, target.clone().sub(elbow));
    if (toolDirection) directionInRoot(fig, limb.grip, toolDirection);
    else limb.grip.quaternion.identity();
    limb.elbow.updateWorldMatrix(true, true);
    return solved.overreach;
  }

  function sampleKeys(p, keys) {
    let j = 0;
    while (j < keys.length - 2 && p > keys[j + 1][0]) j++;
    const a = keys[j], b = keys[j + 1], u = smooth(clamp((p - a[0]) / (b[0] - a[0]), 0, 1));
    const hand = vec(...a[1]).lerp(vec(...b[1]), u);
    const direction = vec(...a[2]).lerp(vec(...b[2]), u).normalize();
    const slide = T.MathUtils.lerp(a[3] || 0, b[3] || 0, u);
    return { hand, direction, slide };
  }

  function poseLowerCloth(fig) {
    let signature=0;
    const rest=fig.cloth.rest;
    for(let i=0;i<rest.length;i++)signature+=rest[i]*(i+1)*.0001;
    fig.clothState={mode:'static aligned long qamis',signature};
  }

  function walkAndLegs(fig, state) {
    const action = state.action;
    const walk = (action === 'walk' || action === 'walkSpear' || action === 'walkSword' || action === 'walkBow') && !state.reducedMotion;
    const combat = action === 'sword' || action === 'spear' || action === 'bow';
    const distance = walk ? state.distance || 0 : 0;
    const ground = state.heightAt || flat;
    const phase = distance / stride;
    const swing = walk ? Math.sin(phase * 2 * Math.PI) : 0;
    const sway = combat ? Math.sin(((state.time || 0) % (state.action === 'bow' ? 2.4 : 1.6)) / (state.action === 'bow' ? 2.4 : 1.6) * Math.PI * 2) : 0;
    fig.root.position.set(0, 0, distance);
    const targets = fig.limbs.map((l,j) => {
 const offset=j*.5,cycle=Math.floor(phase+offset),f=phase+offset-cycle;
 const planted=!walk||f<stance,u=planted?0:(f-stance)/(1-stance);
 const next=(cycle-offset+.31)*stride;
 const z=combat?(j?.20:-.13):walk?next+stride*smooth(u):l.side*.075;
 const x=l.side*(combat?.134:.108),lift=planted?0:.075*Math.sin(Math.PI*u)**2;
 const h0=ground(x,z-.070),h1=ground(x,z+.132);
 const weight=planted?1:u>.78?smooth((u-.78)/.22):0;
 return {l,j,x,z,planted,lift,h0,h1,weight,footY:T.MathUtils.lerp(h0,h1,.070/.202)+sole+lift};
    });
    // The root already travels along the path. Chasing the planted foot here
    // made the pelvis stop, then jump when the support foot changed.
    const pelvisZ=combat ? .04 : 0;
    const pelvisX=walk ? -.022*Math.sin(2*Math.PI*(phase+.04)) : combat ? .016*sway : .012;
    const reachable=.825-(walk ? .005 : .003);
    // Both legs must reach, even just after toe-off on an uphill step.
    const heights=targets.map(t=>{
 const dx=pelvisX+t.l.side*.101-t.x,dz=pelvisZ-(t.z-distance);
 return t.footY+Math.sqrt(Math.max(.025,reachable*reachable-dx*dx-dz*dz));
    });
    fig.hips.position.set(pelvisX,Math.min(...heights)-(combat ? .012 : 0),pelvisZ);
    fig.torso.rotation.set(walk ? .055 : combat ? .065 : 0, -.085 * swing + (combat ? -.055 * sway : 0), -.027 * swing);
    fig.contact = targets.map(entry => {
 const l=entry.l,j=entry.j,x=entry.x,z=entry.z,h0=entry.h0,h1=entry.h1,lift=entry.lift;
 const planted=entry.planted;
 l.foot.rotation.set(-Math.atan2(h1 - h0, .202), 0, 0);
 l.foot.position.set(x, T.MathUtils.lerp(h0, h1, .070 / .202) + sole + lift, z - distance);
 const hip = fig.hips.position.clone().add(vec(l.side * .101, 0, 0));
 const solved = linkPoint(hip, l.foot.position, hip.clone().add(vec(0,-.3,.35)), .425, .400);
 aim(l.thigh, hip, solved.point);
 aim(l.shin, solved.point, l.foot.position);
 const upper=solved.point.clone().sub(hip),lower=l.foot.position.clone().sub(solved.point);
 return { planted, target:[x, z], weight:entry.weight,
   kneeInteriorDeg:180-upper.angleTo(lower)*180/Math.PI, overreach:Math.max(solved.overreach, 0) };
    });
    fig.root.updateMatrixWorld(true);
    fig.limbs.forEach((l, i) => {
 fig.contact[i].soleErrors = [l.heel, l.toe].map(anchor => {
   const p = anchor.getWorldPosition(vec());
   return p.y - ground(p.x, p.z);
 });
    });
    return { walk, combat, swing };
  }

  function combatPose(fig, state, action) {
    const duration = 1.6;
    const t = state.reducedMotion ? duration * .55 : state.time || 0;
    const cycle = Math.floor(t / duration), p = (t / duration - cycle);
    const eq = fig.equipment;
    const swordKeys = [
 [0, [.29,.75,.03], [.05,-1,.06]],
 [.24, [.40,1.28,-.25], [.34,.77,-.54]],
 [.38, [.43,1.38,-.22], [.4,.80,-.44]],
 [.55, vec(.06,1.01,.89).addScaledVector(vec(-.08,-.42,.904).normalize(), -swordTip).toArray(), [-.08,-.42,.904]],
 [.75, [.35,.9,.3], [-.1,-.65,.75]],
 [1, [.29,.75,.03], [.05,-1,.06]]
    ];
    const spearKeys = [
 [0, [.16,1.10,.20], [0,.96,.28], 0],
 [.25, [.16,1.06,.18], [0,-.025,1], .27],
 [.40, [.16,1.06,.14], [0,-.025,1], .32],
 [.55, [.14,1.08,.26], [0,-.035,1], .43],
 [.82, [.16,1.08,.20], [0,.25,.968], .12],
 [1, [.16,1.10,.20], [0,.96,.28], 0]
    ];
    if (action === 'sword') {
 const s = sampleKeys(p, swordKeys);
 eq.sword.visible = eq.shield.visible = true; eq.spear.visible = false;
 /* carry: shield held at the left-front with the elbow down */
 const left = state.carry ? vec(-.28,1.00,.20) : vec(-.18,1.025,.28).add(vec(-.018 * Math.sin(p * Math.PI),0,.035 * Math.sin(p * Math.PI)));
 const leftPole = state.carry ? vec(-.42,.75,.02) : vec(-.45,1.04,.2);
 const leftDir = state.carry ? vec(-.25,.05,.97).normalize() : vec(-.10,.07,1).normalize();
 const report = {
   R:arm(fig, fig.limbs[1], s.hand, vec(.5,1.0,.05), s.direction),
   L:arm(fig, fig.limbs[0], left, leftPole, leftDir)
 };
 fig.root.updateMatrixWorld(true);
 const tip = rootPoint(fig.root, eq.sword.tip.getWorldPosition(vec()));
 fig.weaponContact = {
   primaryGripError:rootPoint(fig.root, eq.sword.getWorldPosition(vec())).distanceTo(rootPoint(fig.root, eq.gripR.getWorldPosition(vec()))),
   shieldMountError:rootPoint(fig.root, eq.shield.mount.getWorldPosition(vec())).distanceTo(rootPoint(fig.root, eq.gripL.getWorldPosition(vec()))),
   strikeError:tip.distanceTo(fig.strikeLocal), cycle, phase:p, armOverreach:report,
   swordTip:tip.toArray(), strikeTarget:fig.strikeLocal.toArray()
 };
    } else {
 if (state.carry) {
   /* carry: spear upright in the right hand, left arm at the side */
   eq.spear.visible = true; eq.sword.visible = eq.shield.visible = false;
   eq.spear.shaft.position.y = 0;
   const hand = vec(.30, 1.02, .12), dir = vec(.02, .98, .20).normalize();
   arm(fig, fig.limbs[1], hand, vec(.42, .80, .02), dir);
   arm(fig, fig.limbs[0], fig.hips.position.clone().add(vec(-.23, -.094, .055)), fig.hips.position.clone().add(vec(-.35, .08, -.13)));
   fig.root.updateMatrixWorld(true);
   fig.weaponContact = null;
   return;
 }
 const s = sampleKeys(p, spearKeys);
 eq.spear.visible = true; eq.sword.visible = eq.shield.visible = false;
 eq.spear.shaft.position.y = s.slide;
 const support = s.hand.clone().addScaledVector(s.direction, s.slide - .19);
 const report = {
   R:arm(fig, fig.limbs[1], s.hand, vec(.48,1.02,.07), s.direction),
   L:arm(fig, fig.limbs[0], support, vec(-.40,1.12,.04))
 };
 fig.root.updateMatrixWorld(true);
 const primary = rootPoint(fig.root, eq.spear.getWorldPosition(vec()));
 const handL = rootPoint(fig.root, eq.gripL.getWorldPosition(vec()));
 fig.weaponContact = {
   primaryGripError:primary.distanceTo(rootPoint(fig.root, eq.gripR.getWorldPosition(vec()))),
   supportGripError:rootPoint(fig.root, eq.spear.support.getWorldPosition(vec())).distanceTo(handL),
   tip:rootPoint(fig.root, eq.spear.tip.getWorldPosition(vec())).toArray(),
   tipError:rootPoint(fig.root, eq.spear.tip.getWorldPosition(vec())).distanceTo(primary.clone().addScaledVector(s.direction, s.slide + 1.34)),
   butt:rootPoint(fig.root, eq.spear.butt.getWorldPosition(vec())).toArray(),
   buttError:rootPoint(fig.root, eq.spear.butt.getWorldPosition(vec())).distanceTo(primary.clone().addScaledVector(s.direction, s.slide - .98)),
   axisError:1 - rootPoint(fig.root, eq.spear.tip.getWorldPosition(vec())).sub(primary).normalize().dot(s.direction),
   intendedDirection:s.direction.toArray(), cycle, phase:p, armOverreach:report
 };
    }
  }

  function scalarKeys(p, keys) {
    let j = 0;
    while (j < keys.length - 2 && p > keys[j+1][0]) j++;
    const a = keys[j], b = keys[j+1];
    return T.MathUtils.lerp(a[1],b[1],smooth(clamp((p-a[0])/(b[0]-a[0]),0,1)));
  }

  function stringPoint(eq, upper, lower, draw) {
    const a = eq.string.geometry.attributes.position;
    const dir = draw.clone().sub(upper).normalize();
    const side = vec(1,0,0).cross(dir).normalize().multiplyScalar(.0017);
    function segment(from, to, offset) {
 [from.clone().sub(side), from.clone().add(side), to.clone().sub(side), to.clone().add(side)].forEach((p,i) => a.setXYZ(offset+i,p.x,p.y,p.z));
    }
    segment(upper,draw,0); segment(lower,draw,4);
    a.needsUpdate = true;
    eq.string.geometry.computeVertexNormals();
  }

  function arrowRotation(forward) {
    return new T.Quaternion().setFromEuler(new T.Euler(
 Math.acos(clamp(forward.y,-1,1)), Math.atan2(forward.x,forward.z), 0, 'YXZ'));
  }

  function bowPose(fig, state) {
    const duration = 2.4, releasePhase = .65, fullDraw = .50;
    const t = state.reducedMotion ? duration * .50 : state.time || 0;
    const cycle = Math.floor(t / duration), p = t / duration - cycle;
    const drawKeys = [[0,.26],[.12,.37],[.32,fullDraw],[.60,fullDraw],[releasePhase,fullDraw],[1,0]];
    const draw = drawnAtPhase => drawnAtPhase >= releasePhase ? 0 : scalarKeys(drawnAtPhase,drawKeys);
    const eq = fig.equipment, ground = state.heightAt || flat;
    eq.sword.visible = eq.spear.visible = eq.shield.visible = false;
    eq.bow.visible = eq.string.visible = eq.arrow.visible = true;
    const bowHand = vec(-.29,1.23,.52);
    const leftReach = arm(fig,fig.limbs[0],bowHand,vec(-.56,1.38,.19),vec(0,1,0));
    fig.root.updateMatrixWorld(true);
    const bowOrigin = rootPoint(fig.root,eq.bow.getWorldPosition(vec()));
    // Both nock and grip vectors live in the same bow basis. This computed
    // vector is shared by the physical string geometry, hand and arrow tail.
    const stringVector=(amount)=>bowOrigin.clone().add(vec(amount*.88,amount*.17,-.04-amount*.70));
    const fullOrigin=stringVector(fullDraw),restPoint=stringVector(0);
    const drawn = p < releasePhase;
    const drawAmount = draw(p);
    const contactPoint = drawn ? stringVector(drawAmount) : restPoint;
    const rightHand = drawn ? contactPoint : fullOrigin.clone().lerp(vec(.15,1.04,.08),smooth(clamp((p-releasePhase)/.18,0,1)));
    const forwardOf=origin=>bowOrigin.clone().add(vec(0,.02,1.0)).sub(origin).normalize();
    const rightReach = arm(fig,fig.limbs[1],rightHand,vec(.48,1.12,-.34),forwardOf(rightHand));
    const upper = rootPoint(fig.root,eq.bow.upper.getWorldPosition(vec()));
    const lower = rootPoint(fig.root,eq.bow.lower.getWorldPosition(vec()));
    stringPoint(eq,upper,lower,contactPoint);
    fig.root.updateMatrixWorld(true);
    let trajectory;
    if (drawn) {
 eq.arrow.position.copy(contactPoint);
 eq.arrow.quaternion.copy(arrowRotation(forwardOf(contactPoint)));
 trajectory = {attached:true,origin:contactPoint.toArray(),direction:forwardOf(contactPoint).toArray(),arrowDirection:vec(0,1,0).applyQuaternion(eq.arrow.getWorldQuaternion(new T.Quaternion())).toArray(),elapsed:0};
    } else {
 const velocity = forwardOf(fullOrigin).multiplyScalar(11.5);
 const rawElapsed = Math.max(0,t - (cycle + releasePhase) * duration);
 const rise = fullOrigin.y - ground(fullOrigin.x,fullOrigin.z);
 const gx = (ground(fullOrigin.x+.01,fullOrigin.z)-ground(fullOrigin.x,fullOrigin.z))/.01;
 const gz = (ground(fullOrigin.x,fullOrigin.z+.01)-ground(fullOrigin.x,fullOrigin.z))/.01;
 const slopeV = velocity.x*gx+velocity.z*gz;
 const hit = (velocity.y-slopeV+Math.sqrt(Math.max(0,(velocity.y-slopeV)**2+2*9.81*rise)))/9.81;
 const elapsed = Math.min(rawElapsed,hit);
 const position = fullOrigin.clone().addScaledVector(velocity,elapsed);
 position.y -= .5*9.81*elapsed*elapsed;
 const velocityNow = velocity.clone(); velocityNow.y -= 9.81*elapsed;
 if(rawElapsed >= hit) position.y = ground(position.x,position.z);
 eq.arrow.position.copy(position);
 eq.arrow.quaternion.copy(arrowRotation(velocityNow.clone().normalize()));
 trajectory = {attached:false,id:cycle,origin:fullOrigin.toArray(),initialVelocity:velocity.toArray(),
   elapsed,hitTime:hit,terminated:rawElapsed>=hit,position:position.toArray(),velocity:velocityNow.toArray(),
   arrowDirection:vec(0,1,0).applyQuaternion(eq.arrow.getWorldQuaternion(new T.Quaternion())).toArray()};
    }
    fig.root.updateMatrixWorld(true);
    const a = eq.string.geometry.attributes.position;
    const mid = (i,j) => vec().addVectors(vec().fromBufferAttribute(a,i),vec().fromBufferAttribute(a,j)).multiplyScalar(.5);
    const actualHand = rootPoint(fig.root,eq.gripR.getWorldPosition(vec()));
    const actualTail = rootPoint(fig.root,eq.arrow.tail.getWorldPosition(vec()));
    fig.weaponContact = {
 drawn, cycle, phase:p, releaseId:cycle, draw:drawAmount,
 primaryGripError:rootPoint(fig.root,eq.bow.getWorldPosition(vec())).distanceTo(rootPoint(fig.root,eq.gripL.getWorldPosition(vec()))),
 drawingHandStringError:drawn ? actualHand.distanceTo(contactPoint) : 0,
 arrowTailStringError:drawn ? actualTail.distanceTo(contactPoint) : 0,
 arrowTailPosition:actualTail.toArray(),drawPoint:contactPoint.toArray(),
 nockUpper:upper.toArray(),nockLower:lower.toArray(),
 upperNockError:mid(0,1).distanceTo(upper),lowerNockError:mid(4,5).distanceTo(lower),
 upperStringError:mid(2,3).distanceTo(contactPoint),lowerStringError:mid(6,7).distanceTo(contactPoint),
 stringSpans:2,triangleSpans:eq.string.geometry.index.count/3,
 armOverreach:{L:leftReach,R:rightReach},trajectory
    };
  }

  function pose(fig, state) {
    if (!fig.root.userData.figureRoot) fig.root.userData.figureRoot = fig.root;
    const eq = fig.equipment;
    [eq.sword,eq.spear,eq.shield,eq.bow,eq.string,eq.arrow].forEach(o => { o.visible = false; });
    // The spear slide and the arrow transform are only written by their own
    // actions. Without neutralising them here, a rapid action change carries
    // the previous action's shaft offset or last arrow pose into the next one.
    eq.spear.shaft.position.set(0,0,0);
    eq.arrow.position.set(0,0,0);
    eq.arrow.quaternion.identity();
    const action = state.action || 'idle';
    const leg = walkAndLegs(fig, state);
    poseLowerCloth(fig,state);
    if (action === 'sword' || action === 'spear') {
 combatPose(fig, state, action);
    } else if (action === 'standSpear' || action === 'standSword') {
 /* standing guard with the weapon carried at the combat rest frame */
 combatPose(fig, { time: action === 'standSpear' ? 0 : 1.2, reducedMotion: false, carry: true }, action === 'standSpear' ? 'spear' : 'sword');
    } else if (action === 'walkSpear' || action === 'walkSword') {
 /* marching with the weapon carried: walk legs from walkAndLegs above,
    arms and equipment from the combat pose held at its rest frame */
 combatPose(fig, { time: action === 'walkSpear' ? 0 : 1.2, reducedMotion: false, carry: true }, action === 'walkSpear' ? 'spear' : 'sword');
    } else if (action === 'bow') {
 bowPose(fig, state);
    } else if (action === 'walkBow') {
 /* marching with the bow drawn and arrow nocked */
 bowPose(fig, { time: 0, reducedMotion: false, heightAt: state.heightAt });
    } else {
 const overreach = fig.limbs.map(l => arm(fig, l,
   fig.hips.position.clone().add(vec(l.side * .23,-.094,.055 + .08 * l.side * leg.swing)),
   fig.hips.position.clone().add(vec(l.side * .35,.08,-.13))));
 fig.weaponContact = null;
 fig.contact.forEach((c, i) => { c.armOverreach = overreach[i]; });
    }
    fig.root.updateMatrixWorld(true);
    const composedTime = action === 'bow' ? 1.2 : .88;
    fig.actionState = { action, time:state.reducedMotion && (action === 'sword' || action === 'spear' || action === 'bow') ? composedTime : state.time || 0,
 distance:leg.walk ? state.distance || 0 : 0, reducedMotion:!!state.reducedMotion };
    fig.root.userData.figAction = action;
  }

  // Seated on a horse: the exact same anonymous body, headcloth and batched
  // materials as make(), with the pelvis as the origin. Equipment stays off.
  // This is a pose variant, not a second artist model.
  function poseSeated(fig, state) {
    state = state || {};
    pose(fig, { action:'idle', time:state.time || 0 });
    fig.root.position.set(0, 0, 0);
    fig.hips.position.set(0, 0, 0);
    fig.torso.rotation.set(.035, 0, 0);
    fig.limbs.forEach(l => {
 const foot = vec(l.side * .39, -.66, .08);
 l.foot.position.copy(foot);
 l.foot.rotation.set(0, 0, l.side * .06);
 const hip = vec(l.side * .101, 0, 0);
 const solved = linkPoint(hip, foot, hip.clone().add(vec(l.side * .46,-.26,.27)), .425, .400);
 aim(l.thigh, hip, solved.point);
 aim(l.shin, solved.point, foot);
 arm(fig, l,
   fig.hips.position.clone().add(vec(l.side * .11, .16, .38)),
   fig.hips.position.clone().add(vec(l.side * .35, .12, .12)));
    });
    fig.root.updateMatrixWorld(true);
    fig.actionState = { action:'seated', time:state.time || 0 };
    return fig;
  }

  // Bake the same evaluated rig, not an unrelated crowd proxy. Colors are
  // already linear material or vertex colors; no textures or facial parts.
  function bakeRig(fig) {
    fig.root.updateMatrixWorld(true);
    const inverse=new T.Matrix4().copy(fig.root.matrixWorld).invert();
    const positions=[],colors=[],indices=[],sources=[];
    const v=vec();
    fig.root.traverse(mesh=>{
 if(!mesh.isMesh) return;
 let visible=true;
 for(let n=mesh;n&&n!==fig.root.parent;n=n.parent) if(!n.visible) visible=false;
 if(!visible) return;
 const matrix=new T.Matrix4().multiplyMatrices(inverse,mesh.matrixWorld);
 const p=mesh.geometry.attributes.position,c=mesh.geometry.attributes.color;
 const offset=positions.length/3;
 for(let i=0;i<p.count;i++) {
   v.fromBufferAttribute(p,i).applyMatrix4(matrix);
   positions.push(v.x,v.y,v.z);
   if(c) colors.push(c.getX(i),c.getY(i),c.getZ(i));
   else colors.push(mesh.material.color.r,mesh.material.color.g,mesh.material.color.b);
 }
 const index=mesh.geometry.index;
 for(let i=0;i<index.count;i++) indices.push(index.getX(i)+offset);
 sources.push(mesh.name);
    });
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geometry.setIndex(indices);geometry.computeVertexNormals();
    return {geometry,triangles:indices.length/3,sources};
  }

  function makeFormation(source,options) {
    const opts=options||{},count=opts.count||6,steps=opts.steps||24;
    const puppet=make(opts),cache=new Map(),clipsBuiltAt={};
    const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.96,flatShading:true,side:T.DoubleSide});
    const duration=action=>action==='walk'?stride/.87:action==='bow'?2.4:action==='idle'?1:1.6;
    const composed=action=>action==='bow'?.5:action==='walk'?.45:.55;
    function bakeClip(action) {
 const frames=[];const n=action==='idle'?1:steps;
 for(let i=0;i<n;i++) {
   const phase=i/steps;
   pose(puppet,{action,time:phase*duration(action),distance:phase*stride,reducedMotion:false,heightAt:flat});
   frames.push(bakeRig(puppet));
 }
 clipsBuiltAt[action]=n;
 cache.set(action,frames);return frames;
    }
    const initial=bakeClip(opts.action||'walk');
    const mesh=new T.InstancedMesh(initial[0].geometry,material,count);
    mesh.name='Baked nonhistorical study formation';
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;
    mesh.userData.keep=mesh.userData.dynamicRoot=true;
    const ids=Array.from({length:count},(_,i)=>(i*7%steps)/steps);
    const root=new T.Group();root.name='Nonhistorical baked formation';root.add(mesh);
    const batches=[mesh];
    let info={}, focusZ=0;
    function formPose(state) {
 const action=state.action||'walk',frames=cache.get(action)||bakeClip(action);
 const t=state.reducedMotion?composed(action)*duration(action):state.time||0;
 focusZ=state.reducedMotion?composed(action)*stride:action==='walk'?state.distance||0:0;
 const groups=new Map(),matrix=new T.Matrix4(),clipIndices=[];
 for(let i=0;i<count;i++) {
   const phase=state.reducedMotion?composed(action):((t/duration(action)+ids[i])%1+1)%1;
   const index=Math.round(phase*steps)%frames.length;clipIndices.push(index);
   if(!groups.has(index)) groups.set(index,[]);
   const members=groups.get(index);
   members.push(i);
   const slot=groups.size-1;
   if(!batches[slot]) {
     batches[slot]=new T.InstancedMesh(frames[index].geometry,material,count);
     batches[slot].instanceMatrix.setUsage(T.DynamicDrawUsage);
     batches[slot].frustumCulled=false;batches[slot].castShadow=batches[slot].receiveShadow=true;
     batches[slot].userData.keep=batches[slot].userData.dynamicRoot=true;
     root.add(batches[slot]);
   }
   matrix.makeTranslation((i%3-1)*.85,0,focusZ-Math.floor(i/3)*.9);
   batches[slot].geometry=frames[index].geometry;
   batches[slot].setMatrixAt(members.length-1,matrix);
   batches[slot].setColorAt(members.length-1,new T.Color(1,1,1));
 }
 const unique=Array.from(groups.keys()),members=Array.from(groups.values());
 batches.forEach((batch,i)=>{batch.count=i<groups.size?members[i].length:0;
   batch.instanceMatrix.needsUpdate=true;
   if(batch.instanceColor)batch.instanceColor.needsUpdate=true;});
 info={action,count,countClaim:'nonhistorical representative squad',batches:groups.size,mixers:0,
   clipSteps:frames.length,clipIndices:unique,perFigureClipIndices:clipIndices,
   triangleCount:unique.reduce((n,i)=>n+frames[i].triangles*groups.get(i).length,0),
   evaluatedBodyTriangles:unique.map(index=>({index,triangles:frames[index].triangles,figures:groups.get(index).length})),
   matrixElements:count*16,instanceMatrixUpdates:groups.size,bakedFromSameActions:true};
 return info;
    }
    function compare(action,phase) {
 const frames=cache.get(action)||bakeClip(action),index=Math.round(phase*steps)%frames.length;
 const clipPhase=index/steps;
 pose(puppet,{action,time:clipPhase*duration(action),distance:clipPhase*stride,reducedMotion:false,heightAt:flat});
 const exact=bakeRig(puppet),reference=frames[index].geometry.attributes.position;
 const expected=exact.geometry.attributes.position;
 let error=0;
 if(reference.count!==expected.count) return Infinity;
 for(let i=0;i<reference.array.length;i++) error=Math.max(error,Math.abs(reference.array[i]-expected.array[i]));
 return error;
    }
    return {mesh:root,pose:formPose,compare,info:()=>info,cache,
 focus:()=>focusZ,clipsBuiltAt};
  }

  window.FIGURE = { make, pose, poseSeated, makeFormation, bakeRig };
})();
