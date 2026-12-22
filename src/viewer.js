import { mountSpecimen as mountLegacy, motionMode as legacyMotion, cameraViews } from './legacy-viewer.js';

export { cameraViews };
const coralIds=['staghorn','elkhorn','brain'];
export function motionMode(kind) {
  if (typeof kind==='number' || coralIds.includes(kind)) return 0;
  if (['mud-crab','blue-sea-star'].includes(kind)) return 4;
  return legacyMotion(kind);
}

// Load the PBR renderer and specimen on demand. Retain the original renderer as
// a fallback for devices without WebGL 2 or an unavailable GLB.
export function mountSpecimen(canvas,kind,onPlayChange=()=>{}) {
  const id=typeof kind==='number'?coralIds[kind]:kind;
  let active=null,disposed=false,playing=false;
  const pending=[];
  const call=(method,...args)=>{
    if (disposed) return;
    if (active) active[method](...args);
    else pending.push([method,args]);
  };
  canvas.classList.add('specimen-loading');
  (async()=>{
    try {
      const { mountGLB }=await import('./museum-renderer.js');
      if (disposed) return;
      const handle=await mountGLB(canvas,id,value=>{playing=value;onPlayChange(value);});
      if (disposed) { handle.destroy(); return; }
      active=handle;
    } catch {
      if (disposed) return;
      // A canvas that already acquired WebGL 2 cannot switch context types.
      const replacement=canvas.cloneNode(false);
      canvas.replaceWith(replacement); canvas=replacement;
      active=mountLegacy(canvas,kind,value=>{playing=value;onPlayChange(value);});
      if (!active) {
        canvas.classList.remove('specimen-loading');
        canvas.setAttribute('aria-label','3D view unavailable');
        onPlayChange(false);
        return;
      }
    }
    canvas.classList.remove('specimen-loading');
    for (const [method,args] of pending) active[method](...args);
    pending.length=0;
  })();
  return {
    motionAvailable:Boolean(motionMode(kind)),
    play:value=>{ if (disposed) return false; playing=Boolean(value && motionMode(kind)); call('play',playing); onPlayChange(playing); return playing; },
    view:name=>call('view',name), zoom:d=>call('zoom',d), reset:()=>call('reset'),
    destroy:()=>{ disposed=true; active?.destroy(); pending.length=0; }
  };
}
