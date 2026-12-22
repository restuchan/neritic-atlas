import { createRenderer, makeCoral } from './coral.js';
import { makeMarine } from './marine-models.js';

const cache=new Map();
export function motionMode(kind) {
  if (['manta','reef-manta'].includes(kind)) return 2;
  if (['green-turtle','hawksbill'].includes(kind)) return 3;
  if (kind==='dugong') return 6;
  if (['whale-shark','humphead-wrasse','clownfish','marine-iguana'].includes(kind)) return 1;
  if (kind==='day-octopus') return 4;
  if (kind==='giant-clam') return 5;
  return 0;
}
export const cameraViews={
  side:[-.18,.08], top:[0,Math.PI/2], front:[Math.PI/2,0], underside:[0,-Math.PI/2]
};
export function mountSpecimen(canvas,kind,onPlayChange=()=>{}) {
  let renderer;
  try { renderer=createRenderer(canvas); } catch { return null; }
  if (!renderer) return null;
  if (!cache.has(kind)) cache.set(kind,typeof kind==='number'?makeCoral(kind):makeMarine(kind));
  renderer.setModel(cache.get(kind));
  const mode=motionMode(kind);
  let yaw=-.18,pitch=.08,zoom=1,drag=false,x=0,y=0,playing=false,frame=0,time=0,last=0;
  function draw() { renderer.draw(yaw,pitch,zoom,time,mode && time>0?mode:0); }
  function tick(now) {
    if (!playing) return;
    if (last) time+=Math.min(50,now-last)/1000;
    last=now; draw(); frame=requestAnimationFrame(tick);
  }
  function play(value) {
    playing=Boolean(value && mode);
    cancelAnimationFrame(frame); last=0;
    if (playing) frame=requestAnimationFrame(tick);
    else draw();
    onPlayChange(playing);
    return playing;
  }
  const visibility=()=>{ if (document.hidden) play(false); };
  document.addEventListener('visibilitychange',visibility);
  const down=e=>{ drag=true; x=e.clientX; y=e.clientY; canvas.setPointerCapture(e.pointerId); };
  const move=e=>{ if (!drag) return; yaw+=(e.clientX-x)*.012; pitch=Math.max(-Math.PI/2,Math.min(Math.PI/2,pitch+(e.clientY-y)*.01)); x=e.clientX; y=e.clientY; draw(); };
  const up=()=>{ drag=false; };
  const key=e=>{
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-'].includes(e.key)) return;
    e.preventDefault();
    yaw+=e.key==='ArrowLeft'?-.15:e.key==='ArrowRight'?.15:0;
    pitch=Math.max(-Math.PI/2,Math.min(Math.PI/2,pitch+(e.key==='ArrowUp'?-.15:e.key==='ArrowDown'?.15:0)));
    zoom=Math.max(.7,Math.min(1.4,zoom+(e.key==='+'?.1:e.key==='-'?-.1:0))); draw();
  };
  canvas.addEventListener('pointerdown',down); canvas.addEventListener('pointermove',move);
  canvas.addEventListener('pointerup',up); canvas.addEventListener('pointercancel',up); canvas.addEventListener('keydown',key);
  const resize=new ResizeObserver(draw); resize.observe(canvas); draw();
  return { motionAvailable:Boolean(mode), play,
    view:name=>{ if (cameraViews[name]) { [yaw,pitch]=cameraViews[name]; draw(); } },
    zoom:d=>{ zoom=Math.max(.7,Math.min(1.4,zoom+d)); draw(); },
    reset:()=>{ yaw=-.18; pitch=.08; zoom=1; draw(); },
    destroy:()=>{ play(false); document.removeEventListener('visibilitychange',visibility); resize.disconnect(); renderer.dispose(); } };
}
