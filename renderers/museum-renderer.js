import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const loader=new GLTFLoader();
const draco=new DRACOLoader().setDecoderPath('/draco/').setWorkerLimit(2);
loader.setDRACOLoader(draco);
const cache=new Map();
const coral=new Set(['staghorn','elkhorn','brain']);
const rates={'manta':1.6,'reef-manta':1.8,'dugong':1.5,'green-turtle':1.5,'hawksbill':1.5,
  'whale-shark':2.1,'clownfish':3.1,'humphead-wrasse':2.4,'marine-iguana':2.1};

// An original HDR studio environment supplies broad reflections on wet tissue.
function studioEnvironment(renderer) {
  const width=256,height=128,data=new Float32Array(width*height*4);
  const boxes=[
    {dir:new THREE.Vector3(-.55,.78,.45).normalize(),power:5.0,sharp:18,color:[1,.88,.72]},
    {dir:new THREE.Vector3(.55,.55,-.65).normalize(),power:3.5,sharp:24,color:[.55,.82,1]},
    {dir:new THREE.Vector3(.15,.12,.98).normalize(),power:1.4,sharp:12,color:[.78,.89,1]}
  ];
  for (let y=0;y<height;y++) for (let x=0;x<width;x++) {
    const lat=((y+.5)/height-.5)*Math.PI,lon=((x+.5)/width-.5)*Math.PI*2;
    const d=new THREE.Vector3(Math.cos(lat)*Math.cos(lon),Math.sin(lat),Math.cos(lat)*Math.sin(lon));
    const sky=Math.max(0,d.y),i=(y*width+x)*4;
    const c=[.12+.16*sky,.15+.19*sky,.16+.22*sky];
    for (const box of boxes) {
      const amount=box.power*Math.exp((d.dot(box.dir)-1)*box.sharp);
      for (let k=0;k<3;k++) c[k]+=amount*box.color[k];
    }
    data.set([...c,1],i);
  }
  const texture=new THREE.DataTexture(data,width,height,THREE.RGBAFormat,THREE.FloatType);
  texture.mapping=THREE.EquirectangularReflectionMapping;
  texture.colorSpace=THREE.LinearSRGBColorSpace;
  texture.needsUpdate=true;
  const pmrem=new THREE.PMREMGenerator(renderer);
  try { return pmrem.fromEquirectangular(texture); }
  finally { pmrem.dispose(); texture.dispose(); }
}
function perspective(id) {
  if (['manta','reef-manta'].includes(id)) return [-1.2,5.3,4.1];
  if (['green-turtle','hawksbill','day-octopus','blue-sea-star','mud-crab'].includes(id)) return [-2.3,4.1,5];
  return [-2.3,1.8,5.9];
}

function disposeScene(scene) {
  const geometries=new Set(),materials=new Set(),textures=new Set();
  scene.traverse(o=>{
    if (o.geometry) geometries.add(o.geometry);
    for (const m of (Array.isArray(o.material)?o.material:[o.material]).filter(Boolean)) {
      materials.add(m);
      for (const v of Object.values(m)) if (v?.isTexture) textures.add(v);
    }
  });
  geometries.forEach(g=>g.dispose()); materials.forEach(m=>m.dispose()); textures.forEach(t=>t.dispose());
}
function prune() {
  for (const [id,entry] of cache) {
    if (cache.size<=4) break;
    if (!entry.refs && entry.scene) { disposeScene(entry.scene); cache.delete(id); }
  }
}
async function acquire(id,variant) {
  const key=variant==='scan'?'scan/'+id:id;
  let entry=cache.get(key);
  if (!entry) {
    entry={refs:0,scene:null};
    const url=variant==='scan'?'/models/scans/'+id+'.glb':'/models/'+id+'.glb';
    entry.promise=loader.loadAsync(url).then(g=>{
      let model=g.scene;
      if (variant==='scan') {
        // Smithsonian scans use their original units and origins.
        const bounds=new THREE.Box3().setFromObject(model);
        const center=bounds.getCenter(new THREE.Vector3()), size=bounds.getSize(new THREE.Vector3());
        const scale=3.2/Math.max(size.x,size.y,size.z);
        const normalized=new THREE.Group();
        normalized.add(model); normalized.scale.setScalar(scale);
        normalized.position.copy(center).multiplyScalar(-scale);
        model=normalized;
      }
      entry.scene=model; return model;
    }).catch(e=>{cache.delete(key); throw e;});
    cache.set(key,entry);
  }
  entry.refs++;
  try {
    const scene=await entry.promise;
    return {scene:scene.clone(true),release:()=>{entry.refs--; prune();}};
  } catch (e) { entry.refs--; throw e; }
}

export async function mountGLB(canvas,id,onPlayChange,variant='illustration') {
  const asset=await acquire(id,variant);
  let renderer,controls,observer,environment,frame=0,playing=false,time=0,last=0,disposed=false;
  try {
    renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
    renderer.outputColorSpace=THREE.SRGBColorSpace;
    renderer.toneMapping=THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure=1.05;
    const scene=new THREE.Scene();
    try {
      environment=studioEnvironment(renderer);
      scene.environment=environment.texture;
      scene.environmentIntensity=.85;
    } catch { /* Direct studio lights remain available on limited devices. */ }
    const camera=new THREE.PerspectiveCamera(34,1,.1,100);
    camera.position.set(...perspective(id));
    scene.add(new THREE.HemisphereLight(0xd2e5e8,0x52604c,.65));
    function light(color,intensity,x,y,z) {
      const l=new THREE.DirectionalLight(color,intensity);
      l.position.set(x,y,z); scene.add(l);
    }
    light(0xffe4bd,2.2,-3,5,4);
    light(0x9adce7,1.5,2,2,-4);
    light(0xe0efff,.35,4,0,3);
    scene.add(asset.scene);
    const morphs=[];
    asset.scene.traverse(o=>{
      if (o.morphTargetInfluences && o.morphTargetDictionary) morphs.push(o);
    });
    controls=new OrbitControls(camera,canvas);
    controls.enableDamping=false;
    controls.enablePan=false;
    controls.minDistance=3.7; controls.maxDistance=12;
    controls.target.set(0,0,0);
    const render=()=>{ if (!disposed) renderer.render(scene,camera); };
    function resize() {
      if (disposed) return;
      const w=Math.max(1,canvas.clientWidth),h=Math.max(1,canvas.clientHeight);
      camera.aspect=w/h;
      // Preserve the whole specimen in narrow panels.
      camera.fov=camera.aspect<1?THREE.MathUtils.radToDeg(2*Math.atan(Math.tan(34*Math.PI/360)/camera.aspect)):34;
      camera.updateProjectionMatrix(); renderer.setSize(w,h,false); render();
    }
    function pose(t) {
      const v=Math.sin(t*(rates[id]||2));
      for (const o of morphs) {
        const a=o.morphTargetDictionary.StrokeA,b=o.morphTargetDictionary.StrokeB;
        if (a!==undefined) o.morphTargetInfluences[a]=Math.max(0,v);
        if (b!==undefined) o.morphTargetInfluences[b]=Math.max(0,-v);
      }
    }
    function tick(now) {
      if (!playing || disposed) return;
      if (last) time+=Math.min(50,now-last)/1000;
      last=now; pose(time); render(); frame=requestAnimationFrame(tick);
    }
    function play(value) {
      playing=Boolean(value && !coral.has(id) && morphs.length);
      cancelAnimationFrame(frame); last=0;
      if (playing) frame=requestAnimationFrame(tick); else render();
      onPlayChange(playing); return playing;
    }
    function view(name) {
      const d=camera.position.distanceTo(controls.target);
      const directions={side:perspective(id),top:[0,1,.0001],front:[-1,0,0],underside:[0,-1,.0001]};
      if (!directions[name]) return;
      camera.position.copy(new THREE.Vector3(...directions[name]).normalize().multiplyScalar(d).add(controls.target));
      controls.update(); render();
    }
    function zoom(delta) {
      const offset=camera.position.clone().sub(controls.target);
      offset.multiplyScalar(delta>0?.90:1.10).clampLength(controls.minDistance,controls.maxDistance);
      camera.position.copy(controls.target).add(offset); controls.update(); render();
    }
    function reset() {
      time=0; pose(0); camera.position.set(...perspective(id));
      controls.target.set(0,0,0); controls.update(); render();
    }
    function key(e) {
      if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-'].includes(e.key)) return;
      e.preventDefault();
      if (e.key==='+' || e.key==='-') { zoom(e.key==='+'?.1:-.1); return; }
      const offset=camera.position.clone().sub(controls.target);
      const s=new THREE.Spherical().setFromVector3(offset);
      s.theta+=(e.key==='ArrowLeft'?-.15:e.key==='ArrowRight'?.15:0);
      s.phi=THREE.MathUtils.clamp(s.phi+(e.key==='ArrowUp'?-.15:e.key==='ArrowDown'?.15:0),.01,Math.PI-.01);
      camera.position.copy(controls.target).add(new THREE.Vector3().setFromSpherical(s));
      controls.update(); render();
    }
    const visibility=()=>{ if (document.hidden && playing) play(false); };
    controls.addEventListener('change',render);
    canvas.addEventListener('keydown',key);
    document.addEventListener('visibilitychange',visibility);
    observer=new ResizeObserver(resize); observer.observe(canvas); resize();
    return {play,view,zoom,reset,destroy() {
      if (disposed) return;
      disposed=true; playing=false; cancelAnimationFrame(frame);
      observer.disconnect(); controls.removeEventListener('change',render); controls.dispose();
      canvas.removeEventListener('keydown',key); document.removeEventListener('visibilitychange',visibility);
      environment?.dispose(); renderer.dispose(); renderer.forceContextLoss(); asset.release();
    }};
  } catch (e) {
    observer?.disconnect(); controls?.dispose(); environment?.dispose(); renderer?.dispose(); asset.release(); throw e;
  }
}
