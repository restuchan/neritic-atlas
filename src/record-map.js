import { esc } from './views.js';

const frame={x:44,y:16,w:580,h:242,width:640,height:294};
export function projectRecord(lon,lat,bounds) {
  const [west,south,east,north]=bounds;
  return [frame.x+(lon-west)/(east-west)*frame.w,frame.y+(north-lat)/(north-south)*frame.h];
}

export function groupLocations(records) {
  const groups=new Map();
  records.forEach((r,i)=>{
    if (!Number.isFinite(r.lon)||!Number.isFinite(r.lat)) return;
    const key=r.lon+','+r.lat;
    if (!groups.has(key)) groups.set(key,{lon:r.lon,lat:r.lat,indices:[]});
    groups.get(key).indices.push(i);
  });
  return [...groups.values()];
}

function landPaths(land,bounds) {
  if (!land?.features) return '';
  const [w,s,e,n]=bounds;
  return land.features.filter(f=>{
    const b=f.bbox;
    return !b || (b[0]<=e&&b[2]>=w&&b[1]<=n&&b[3]>=s);
  }).map(f=>{
    const g=f.geometry;
    const polygons=g?.type==='Polygon'?[g.coordinates]:g?.type==='MultiPolygon'?g.coordinates:[];
    return polygons.map(p=>{
      const d=p.map(ring=>ring.map(([lon,lat],i)=>{
        const [x,y]=projectRecord(lon,lat,bounds);
        return (i?'L':'M')+x.toFixed(1)+' '+y.toFixed(1);
      }).join('')+'Z').join('');
      return '<path d="'+d+'"/>';
    }).join('');
  }).join('');
}

export function recordMap(records,region,land,lang,active=0) {
  if (!records.length) return '';
  const labels=lang?
    ['Peta catatan','Titik dibulatkan ke 0,1°. Beberapa catatan dapat berbagi titik. Pilih catatan di daftar untuk melihatnya.','Sumber peta']:
    ['Record map','Points are rounded to 0.1°. Several records may share a point. Select a record in the list to locate it.','Map source'];
  const [w,s,e,n]=region.bounds;
  let grid='';
  for (let i=0;i<=4;i++) {
    const lon=w+(e-w)*i/4, lat=s+(n-s)*i/4;
    const [x]=projectRecord(lon,lat,region.bounds), [,y]=projectRecord(lon,lat,region.bounds);
    grid+='<path d="M'+x+' '+frame.y+'v'+frame.h+'M'+frame.x+' '+y+'h'+frame.w+'" class="record-grid-line"/>'+
      '<text x="'+x+'" y="278" text-anchor="middle">'+Number(lon.toFixed(1))+'°</text>'+
      '<text x="38" y="'+(y+4)+'" text-anchor="end">'+Number(lat.toFixed(1))+'°</text>';
  }
  const points=groupLocations(records).map(g=>{
    const [x,y]=projectRecord(g.lon,g.lat,region.bounds);
    if (x<frame.x||x>frame.x+frame.w||y<frame.y||y>frame.y+frame.h) return '';
    const selected=g.indices.includes(active), index=selected?active:g.indices[0];
    return '<button type="button" class="record-point '+(selected?'active':'')+'" data-record-point="'+index+'" '+
      'style="left:'+(x/frame.width*100)+'%;top:'+(y/frame.height*100)+'%" aria-label="'+esc(records[index].name)+'" aria-pressed="'+selected+'">'+
      (g.indices.length>1?g.indices.length:'')+'</button>';
  }).join('');
  return '<section class="record-map-panel"><div class="section-title"><span class="section-number">MAP /</span><h3>'+labels[0]+'</h3></div>'+
    '<div class="record-map-canvas"><svg viewBox="0 0 '+frame.width+' '+frame.height+'" aria-hidden="true">'+
    '<defs><clipPath id="record-map-clip"><rect x="'+frame.x+'" y="'+frame.y+'" width="'+frame.w+'" height="'+frame.h+'"/></clipPath></defs>'+
    '<rect x="'+frame.x+'" y="'+frame.y+'" width="'+frame.w+'" height="'+frame.h+'" class="record-water"/>'+
    '<g clip-path="url(#record-map-clip)" class="record-land" fill-rule="evenodd">'+landPaths(land,region.bounds)+'</g>'+
    '<g class="record-grid">'+grid+'</g></svg>'+points+'</div><p class="subtle">'+labels[1]+'</p>'+
    '<a class="text-link" href="https://www.naturalearthdata.com/about/terms-of-use/" target="_blank" rel="noreferrer">'+labels[2]+'</a></section>';
}
