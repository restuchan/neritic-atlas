export const plotColors=['#397e70','#b16638','#516f9a'];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function linePlot(series,{min=0,max=100,labels=[],marker=null,description=''}={}) {
  const w=700,h=250,l=43,r=16,t=16,b=35, n=Math.max(1,...series.map(s=>s.values.length));
  const x=i=>l+i*(w-l-r)/Math.max(1,n-1), y=v=>t+(max-v)*(h-t-b)/(max-min);
  const grid=Array.from({length:5},(_,i)=>{
    const v=min+(max-min)*i/4;
    return '<line x1="'+l+'" x2="'+(w-r)+'" y1="'+y(v)+'" y2="'+y(v)+'" class="adv-grid"/>'+
      '<text x="'+(l-8)+'" y="'+(y(v)+4)+'" text-anchor="end">'+Number(v.toFixed(1))+'</text>';
  }).join('');
  const ticks=labels.map((v,i)=>v==null?'':'<text x="'+x(i)+'" y="'+(h-9)+'" text-anchor="middle">'+esc(v)+'</text>').join('');
  const lines=series.map((s,j)=>{
    let paths=[],path='';
    s.values.forEach((v,i)=>{
      if (!Number.isFinite(v)) {if(path) paths.push(path);path='';return;}
      path+=(path?'L':'M')+x(i).toFixed(2)+' '+y(v).toFixed(2);
    });
    if (path) paths.push(path);
    return paths.map(d=>'<path d="'+d+'" fill="none" stroke="'+(s.color||plotColors[j%3])+'" stroke-width="2.8" stroke-linejoin="round" '+(s.dashed?'stroke-dasharray="6 5"':'')+'/>').join('');
  }).join('');
  const cursor=marker===null?'':'<line x1="'+x(marker)+'" x2="'+x(marker)+'" y1="'+t+'" y2="'+(h-b)+'" class="adv-cursor"/>';
  return '<svg class="adv-plot" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+esc(description)+'">'+grid+ticks+lines+cursor+'</svg>';
}
export function plotLegend(items) {
  return '<div class="adv-legend">'+items.map((s,i)=>'<span><i style="--series:'+ (s.color||plotColors[i%3])+'" class="'+(s.dashed?'dashed':'')+'"></i>'+esc(s.name)+'</span>').join('')+'</div>';
}
export function webDiagram(web,active,affected) {
  const pos=[[90,65],[90,170],[330,65],[330,170],[575,115]];
  const lines=web.links.map(([a,b])=>{
    const [x,y]=pos[a],[u,v]=pos[b];
    return '<path d="M'+(x+70)+' '+y+' C'+(x+100)+' '+y+' '+(u-100)+' '+v+' '+(u-74)+' '+v+'" class="adv-web-link" marker-end="url(#adv-arrow)"/>';
  }).join('');
  const nodes=web.nodes.map((name,i)=>{
    const [x,y]=pos[i];
    return '<g class="adv-web-node '+(i===active?'selected':affected.includes(i)?'affected':'')+'"><rect x="'+(x-70)+'" y="'+(y-21)+'" width="140" height="42" rx="8"/>'+
      '<text x="'+x+'" y="'+(y+5)+'" text-anchor="middle">'+esc(name)+'</text></g>';
  }).join('');
  return '<svg class="adv-web" viewBox="0 0 665 225" aria-hidden="true"><defs><marker id="adv-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" fill="#78978a"/></marker></defs>'+lines+nodes+'</svg>';
}
