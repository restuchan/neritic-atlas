import { createRenderer, makeCoral } from './coral.js';
import { makeMarine } from './marine-models.js';

const cache=new Map();
export function mountSpecimen(canvas,kind) {
  let renderer;
  try { renderer=createRenderer(canvas); } catch { return null; }
  if (!renderer) return null;
  if (!cache.has(kind)) cache.set(kind,typeof kind==='number'?makeCoral(kind):makeMarine(kind));
  renderer.setModel(cache.get(kind));
  let yaw=-.18,pitch=.08,zoom=1,drag=false,x=0,y=0;
  function draw() { renderer.draw(yaw,pitch,zoom); }
  const down=e=>{ drag=true; x=e.clientX; y=e.clientY; canvas.setPointerCapture(e.pointerId); };
  const move=e=>{ if (!drag) return; yaw+=(e.clientX-x)*.012; pitch=Math.max(-1.2,Math.min(1.2,pitch+(e.clientY-y)*.01)); x=e.clientX; y=e.clientY; draw(); };
  const up=()=>{ drag=false; };
  const key=e=>{
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-'].includes(e.key)) return;
    e.preventDefault();
    yaw+=e.key==='ArrowLeft'?-.15:e.key==='ArrowRight'?.15:0;
    pitch=Math.max(-1.2,Math.min(1.2,pitch+(e.key==='ArrowUp'?-.15:e.key==='ArrowDown'?.15:0)));
    zoom=Math.max(.7,Math.min(1.4,zoom+(e.key==='+'?.1:e.key==='-'?-.1:0))); draw();
  };
  canvas.addEventListener('pointerdown',down); canvas.addEventListener('pointermove',move);
  canvas.addEventListener('pointerup',up); canvas.addEventListener('pointercancel',up); canvas.addEventListener('keydown',key);
  const resize=new ResizeObserver(draw); resize.observe(canvas); draw();
  return { zoom:d=>{ zoom=Math.max(.7,Math.min(1.4,zoom+d)); draw(); },
    reset:()=>{ yaw=-.18; pitch=.08; zoom=1; draw(); },
    destroy:()=>{ resize.disconnect(); renderer.dispose(); } };
}
