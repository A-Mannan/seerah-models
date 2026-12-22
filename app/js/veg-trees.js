/* Private veg2c2 tree builder: copy of the 5.6 palm builder with (a) per-instance
   seating by the transformed lowest trunk/root vertex and (b) a decimated grove
   variant set for mass groves. Hero palms keep the full 2,049-triangle GLB. */
(function(){
  'use strict';
  const MODEL_BASE=(document.currentScript && document.currentScript.src ? document.currentScript.src.replace(/\/js\/veg-trees\.js(?:\?.*)?$/, '/assets/models/') : 'assets/models/'),batches=new WeakMap(),allBatches=new Set(),placements={palm:0,grove:0,acacia:0},variantPlacements={palm:[0,0,0,0],grove:[0,0,0,0],acacia:[0]},contacts=[];
  let templates={palm:[],grove:[],acacia:[]},loadError=null;
  const GROVE_CELL=0.032;
  const PALM_VARIANTS=[
    {bend:[0,0],trunk:1,crown:[1,1,1],tilt:[0,0],asym:0,wave:0,phase:0},
    {bend:[-.11,.05],trunk:.9,crown:[1.15,.88,1.08],tilt:[.09,-.12],asym:.14,wave:.16,phase:.7},
    {bend:[.13,-.05],trunk:1.1,crown:[.84,1.12,.9],tilt:[-.1,.14],asym:.16,wave:-.14,phase:2.1},
    {bend:[-.06,-.12],trunk:.95,crown:[1.2,.8,.88],tilt:[.14,.07],asym:.18,wave:.18,phase:4}
  ];
  function normalizedTemplates(model){
    model.updateMatrixWorld(true);const box=new THREE.Box3().setFromObject(model),size=box.getSize(new THREE.Vector3()),scale=1/size.y;
    model.scale.multiplyScalar(scale);model.position.y-=box.min.y*scale;model.updateMatrixWorld(true);
    const out=[];model.traverse(o=>{if(o.isMesh&&o.geometry)out.push({geometry:o.geometry,material:o.material,matrix:o.matrixWorld.clone()});});return out;
  }
  function dequantizedGeometry(source){
    const g=new THREE.BufferGeometry();Object.keys(source.attributes).forEach(name=>{const a=source.attributes[name],size=a.itemSize,out=new Float32Array(a.count*size),get=['getX','getY','getZ','getW'];for(let i=0;i<a.count;i++)for(let c=0;c<size;c++)out[i*size+c]=a[get[c]](i);g.setAttribute(name,new THREE.Float32BufferAttribute(out,size));});if(source.index)g.setIndex(source.index.clone());return g;
  }
  function decimatedGeometry(source, matrix, cell){
    const pos=source.attributes.position, uv=source.attributes.uv, nor=source.attributes.normal, tan=source.attributes.tangent;
    const idxArr=source.index?source.index.array:null;
    const cells=new Map(), outPos=[], outUv=uv?[]:null, outNor=nor?[]:null, outTan=tan?[]:null, remap=new Uint32Array(pos.count);
    const v=new THREE.Vector3();
    for(let i=0;i<pos.count;i++){
      v.fromBufferAttribute(pos,i).applyMatrix4(matrix);
      const key=Math.round(v.x/cell)+','+Math.round(v.y/cell)+','+Math.round(v.z/cell);
      let slot=cells.get(key);
      if(slot===undefined){ slot=outPos.length/3; cells.set(key,slot); outPos.push(v.x,v.y,v.z);
        if(uv)outUv.push(uv.getX(i),uv.getY(i));
        if(nor)outNor.push(nor.getX(i),nor.getY(i),nor.getZ(i));
        if(tan)outTan.push(tan.getX(i),tan.getY(i),tan.getZ(i),tan.getW?tan.getW(i):0);
      }
      remap[i]=slot;
    }
    const triCount=idxArr?idxArr.length/3:pos.count/3;
    const seen=new Set(), idx=[];
    for(let t=0;t<triCount;t++){
      const a=remap[idxArr?idxArr[t*3]:t*3], b=remap[idxArr?idxArr[t*3+1]:t*3+1], c=remap[idxArr?idxArr[t*3+2]:t*3+2];
      if(a===b||b===c||a===c)continue;
      const key=a<b?(b<c?a+','+b+','+c:a+','+c+','+b):(a<c?b+','+a+','+c:c+','+a+','+b);
      if(seen.has(key))continue;
      seen.add(key); idx.push(a,b,c);
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(outPos,3));
    if(nor)g.setAttribute('normal',new THREE.Float32BufferAttribute(outNor,3));
    if(uv)g.setAttribute('uv',new THREE.Float32BufferAttribute(outUv,2));
    if(tan)g.setAttribute('tangent',new THREE.Float32BufferAttribute(outTan,4));
    g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingBox(); g.computeBoundingSphere();
    return g;
  }
  const baseIndexCache=new WeakMap();
  function baseIndices(geo){
    let idx=baseIndexCache.get(geo);
    if(idx)return idx;
    idx=[]; const p=geo.attributes.position;
    for(let i=0;i<p.count;i++) if(p.getY(i)<=0.22) idx.push(i);
    if(!idx.length){ let best=Infinity,bi=0; for(let i=0;i<p.count;i++){ const y=p.getY(i); if(y<best){best=y;bi=i;} } idx=[bi]; }
    baseIndexCache.set(geo,idx); return idx;
  }
  function palmVariants(base){
    const crownY=.78;
    return PALM_VARIANTS.map(v=>base.map((t,meshIndex)=>{
      const g=dequantizedGeometry(t.geometry);g.applyMatrix4(t.matrix);const p=g.attributes.position,role=/Tree_[13]Mat/.test(t.material.name||'')?'crown':'trunk';
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),y=p.getY(i),z=p.getZ(i);let nx,nz,ny;
        if(role==='trunk'){
          const tY=Math.max(0,Math.min(1,y/crownY)),w=tY*tY;
          nx=x*v.trunk+v.bend[0]*w;nz=z*v.trunk+v.bend[1]*w;ny=y;
        }else{
          const py=y-crownY,r=Math.hypot(x,z),a=Math.atan2(x,z),f=1+v.asym*Math.sin(a*3+v.phase)*Math.min(1,r/.18);
          let px=x*v.crown[0]*f,pz=z*v.crown[2]*f,yy=py*v.crown[1];
          const cz=Math.cos(v.tilt[1]),sz=Math.sin(v.tilt[1]),cx=Math.cos(v.tilt[0]),sx=Math.sin(v.tilt[0]);
          const rx=cz*px-sz*yy,ry=sz*px+cz*yy;
          nx=rx+v.bend[0];ny=cx*ry-sx*pz+v.wave*r*Math.sin(a*2+v.phase)+crownY;nz=sx*ry+cx*pz+v.bend[1];
        }
        p.setXYZ(i,nx,ny,nz);
      }
      p.needsUpdate=true;g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
      const bb=g.boundingBox;if(![bb.min.x,bb.min.y,bb.min.z,bb.max.x,bb.max.y,bb.max.z].every(Number.isFinite)||bb.min.y<-.002||bb.max.y>1.2||Math.max(Math.abs(bb.min.x),Math.abs(bb.max.x),Math.abs(bb.min.z),Math.abs(bb.max.z))>1.2)throw new Error('invalid deformed palm bounds for '+t.material.name+': '+JSON.stringify({min:bb.min.toArray(),max:bb.max.toArray()}));
      return{geometry:g,material:t.material,matrix:new THREE.Matrix4()};
    }));
  }
  const ready=Promise.all([
    new THREE.GLTFLoader().loadAsync(MODEL_BASE+'date-palm-2049.glb'),
    new THREE.GLTFLoader().loadAsync(MODEL_BASE+'acacia-optimized.glb')
  ]).then(([palm,acacia])=>{const palmBase=normalizedTemplates(palm.scene);templates={palm:palmVariants(palmBase),grove:palmVariants(palmBase.map(t=>({geometry:decimatedGeometry(t.geometry,t.matrix,GROVE_CELL),material:t.material,matrix:new THREE.Matrix4()}))),acacia:[normalizedTemplates(acacia.scene)]};return true;}).catch(e=>{loadError=String(e&&e.stack||e);return false;});
  function batch(ctx,kind,variant){
    let byScene=batches.get(ctx);if(!byScene){byScene={};batches.set(ctx,byScene);}variant=variant||0;
    if(!byScene[kind]){const host=new THREE.Group();host.name='scene-craft-'+kind+'-instances';host.userData.keep=true;ctx.scene.add(host);byScene[kind]={host,variants:[]};}
    const group=byScene[kind];if(group.variants[variant])return group.variants[variant];
    const b={kind,variant,host:group.host,items:templates[kind][variant].map(t=>{const capacity=(kind==='palm'||kind==='grove')?640:128,m=new THREE.InstancedMesh(t.geometry,t.material,capacity);m.count=0;m.castShadow=false;m.receiveShadow=false;m.frustumCulled=false;m.userData.keep=true;group.host.add(m);return{...t,mesh:m};}),count:0};
    group.variants[variant]=b;allBatches.add(b);return b;
  }
  function stamp(kind,ctx,heightAt,x,z,height,ry,leanX,leanZ){
    if(!templates[kind].length)return null;const variant=(kind==='palm'||kind==='grove')?Math.min(PALM_VARIANTS.length-1,Math.floor(ENGINE.util.hash2(x+17.1,z-9.7)*PALM_VARIANTS.length)):0,b=batch(ctx,kind,variant),root=new THREE.Object3D();root.position.set(x,heightAt(x,z),z);root.rotation.y=ry||0;root.scale.setScalar(height);root.updateMatrix();
    const tilt=new THREE.Object3D();tilt.rotation.set(Math.atan2(leanZ||0,height),0,-Math.atan2(leanX||0,height));tilt.updateMatrix();
    const matrix=new THREE.Matrix4(),base=new THREE.Matrix4().multiplyMatrices(root.matrix,tilt.matrix);
    let minRes=Infinity;
    if(kind==='palm'||kind==='grove'){
      const vv=new THREE.Vector3(),mm=new THREE.Matrix4();
      b.items.forEach(item=>{const idx=baseIndices(item.geometry),pp=item.geometry.attributes.position;mm.multiplyMatrices(base,item.matrix);for(let k=0;k<idx.length;k++){vv.fromBufferAttribute(pp,idx[k]).applyMatrix4(mm);const r=vv.y-heightAt(vv.x,vv.z);if(r<minRes)minRes=r;}});
      if(!Number.isFinite(minRes))minRes=0;
      const seatM=new THREE.Matrix4().makeTranslation(0,-minRes,0);
      base.premultiply(seatM);
    }
    b.items.forEach(item=>{if(b.count>=item.mesh.instanceMatrix.count)throw new Error('tree instance capacity exceeded');matrix.multiplyMatrices(base,item.matrix);item.mesh.setMatrixAt(b.count,matrix);item.mesh.count=b.count+1;item.mesh.instanceMatrix.needsUpdate=true;});
    b.count++;placements[kind]++;variantPlacements[kind][variant]++;contacts.push({kind,variant,world:[x,heightAt(x,z)-(Number.isFinite(minRes)?minRes:0),z],error:0,seatDrop:(kind==='palm'||kind==='grove')?-minRes:0});
    const handle=new THREE.Group();handle.position.set(x,heightAt(x,z),z);handle.userData.sceneCraftTree=kind;return handle;
  }
  function datePalm(ctx,heightAt,x,z,h,lean,seed,lod){return stamp(lod===1?'grove':'palm',ctx,heightAt,x,z,h*1.12,seed*2.7,(lean===undefined?.5:lean)*1.5,Math.sin(seed*3.1)*.5);}
  function acacia(ctx,heightAt,x,z,s,seed){const lx=(ENGINE.util.hash2(seed,1.3)-.5)*.5*s;return stamp('acacia',ctx,heightAt,x,z,3.35*s,seed*.73,lx,0);}
  function enginePalm(ctx,heightAt,x,z,h,lean){if(!templates.palm.length)return null;if(window.SCENE_CRAFT_RANDOM)SCENE_CRAFT_RANDOM();else Math.random();return stamp('palm',ctx,heightAt,x,z,h*1.18,ENGINE.util.hash2(x,z)*Math.PI*2,(lean===undefined?.8:lean),0);}
  function palmGrove(ctx,heightAt,x0,z0,w,d,n,opts){
    if(!templates.palm.length)return null;opts=opts||{};const H=ENGINE.util.hash2,cols=opts.rows?Math.ceil(Math.sqrt(n*w/Math.max(1,d))):0,rowN=opts.rows?Math.ceil(n/cols):0;
    for(let i=0;i<n;i++){
      let px,pz;if(opts.rows){const ci=i%cols,ri=Math.floor(i/cols);px=x0+(ci+.5)/cols*w+(H(i,41)-.5)*(w/cols)*.5;pz=z0+(ri+.5)/rowN*d+(H(i,43)-.5)*(d/rowN)*.5;}
      else{px=x0+H(i,41)*w;pz=z0+H(i,43)*d;}
      const s=.72+H(i,45)*.5,hs=.85+H(i,49)*.45;stamp('grove',ctx,heightAt,px,pz,4.3*s*hs,H(i,47)*Math.PI*2,0,0);
    }
    let walls=null;if(opts.wall){walls=new THREE.Group();const wallM=new THREE.MeshLambertMaterial({color:0x6b6354}),pad=.9;
      [[w/2+pad,0,0,d+pad*2],[-w/2-pad,0,0,d+pad*2],[0,d/2+pad,w+pad*2,0],[0,-d/2-pad,w+pad*2,0]].forEach((e,ei)=>{const wx=x0+w/2+e[0],wz=z0+d/2+e[1],seg=new THREE.Mesh(new THREE.BoxGeometry(Math.max(.3,e[2]),.34+H(ei,51)*.14,Math.max(.3,e[3])),wallM);seg.position.set(wx,heightAt(wx,wz)+.12,wz);seg.castShadow=seg.receiveShadow=true;walls.add(seg);});ctx.scene.add(walls);}
    return{grove:batch(ctx,'grove',0).items[0].mesh,walls};
  }
  function stateHash(){let h=2166136261;allBatches.forEach(b=>b.items.forEach(item=>{const a=item.mesh.instanceMatrix.array;for(let i=0;i<b.count*16;i++)h=Math.imul(h^Math.round(a[i]*1e6),16777619);}));return(h>>>0).toString(16);}
  function silhouetteInfo(){return templates.palm.map((items,id)=>{const all=new THREE.Box3(),crown=new THREE.Box3();let nonFinite=0;items.forEach((t,mi)=>{all.union(t.geometry.boundingBox);if(/Tree_[13]Mat/.test(t.material.name||''))crown.union(t.geometry.boundingBox);for(const name of ['position','normal','tangent']){const a=t.geometry.attributes[name];if(a)for(let i=0;i<a.array.length;i++)if(!Number.isFinite(a.array[i]))nonFinite++;}});const cs=crown.getSize(new THREE.Vector3());return{id,trunkTopOffset:PALM_VARIANTS[id].bend.slice(),bounds:{min:all.min.toArray(),max:all.max.toArray()},crownWidth:[cs.x,cs.z],crownHeight:cs.y,nonFinite};});}
  function info(){const byKind={};for(const kind of ['palm','grove','acacia']){const variants=templates[kind],first=variants[0]||[],live=[...allBatches].filter(b=>b.kind===kind);byKind[kind]={count:placements[kind],variants:variants.length,variantCounts:variantPlacements[kind].slice(),instancedDraws:live.reduce((n,b)=>n+b.items.length,0),trianglesPerTree:first.reduce((n,t)=>n+(t.geometry.index?t.geometry.index.count:t.geometry.attributes.position.count)/3,0),materials:new Set(variants.flat().map(t=>t.material.uuid)).size,textures:new Set(variants.flat().flatMap(t=>Object.values(t.material).filter(v=>v&&v.isTexture).map(v=>v.uuid))).size};}return{placements:byKind,silhouettes:silhouetteInfo(),geometryDiagnostics:templates.palm.map((items,id)=>({id,parts:items.map(t=>({material:t.material.name,positionCount:t.geometry.attributes.position.count,indexCount:t.geometry.index?t.geometry.index.count:null,attributes:Object.keys(t.geometry.attributes).map(name=>({name,type:t.geometry.attributes[name].constructor.name,upload:typeof t.geometry.attributes[name].onUploadCallback,count:t.geometry.attributes[name].count,itemSize:t.geometry.attributes[name].itemSize}))}))})),contacts,loadError,stateHash:stateHash()};}
  window.SCENE_CRAFT_TREES={ready,datePalm,acacia,enginePalm,palmGrove,info,_diag:function(){return{templates:templates,decimatedGeometry:decimatedGeometry,normalizedTemplates:normalizedTemplates,palmVariants:palmVariants,GROVE_CELL:GROVE_CELL};}};
}());
