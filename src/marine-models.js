// Interpretive 3D forms. Geometry is generated locally in interleaved renderer format.
export const marineIds=['manta','green-turtle','dugong','marine-iguana','clownfish','whale-shark','reef-manta','humphead-wrasse','hawksbill','giant-clam','day-octopus','blue-sea-star','mud-crab'];
export function makeMarine(id) {
  const out=[];
  const vertex=(p,n,c)=>out.push(...p,...n,...c);
  const tri=(a,b,c)=>{ vertex(...a);vertex(...b);vertex(...c); };
  const norm=v=>{ const m=Math.hypot(...v)||1;return v.map(x=>x/m); };
  function surface(rows,cols,fn,color) {
    const grid=[];
    for(let i=0;i<=rows;i++) { const row=[];for(let j=0;j<=cols;j++) {
      const [p,n]=fn(i/rows,j/cols); row.push([p,n,color]);
    } grid.push(row); }
    for(let i=0;i<rows;i++) for(let j=0;j<cols;j++) {
      tri(grid[i][j],grid[i+1][j],grid[i][j+1]);tri(grid[i][j+1],grid[i+1][j],grid[i+1][j+1]);
    }
  }
  function oval(center,scale,color) {
    const small=Math.max(...scale)<.08;
    surface(small?5:18,small?8:28,(u,v)=>{
      const a=(u-.5)*Math.PI,b=v*2*Math.PI,n=[Math.cos(a)*Math.cos(b),Math.sin(a),Math.cos(a)*Math.sin(b)];
      return [n.map((x,k)=>center[k]+x*scale[k]),norm(n.map((x,k)=>x/scale[k]))];
    },color);
  }
  function tube(points,radii,color) {
    for(let i=0;i<points.length-1;i++) {
      const a=points[i],b=points[i+1],d=norm(b.map((x,k)=>x-a[k]));
      const ref=Math.abs(d[1])>.9?[1,0,0]:[0,1,0];
      const cross=(x,y)=>[x[1]*y[2]-x[2]*y[1],x[2]*y[0]-x[0]*y[2],x[0]*y[1]-x[1]*y[0]];
      const u=norm(cross(d,ref)),v=norm(cross(d,u));
      surface(1,10,(t,s)=>{
        const n=u.map((x,k)=>x*Math.cos(s*2*Math.PI)+v[k]*Math.sin(s*2*Math.PI));
        const r=radii[i]*(1-t)+radii[i+1]*t;
        return [a.map((x,k)=>x+(b[k]-x)*t+n[k]*r),n];
      },color);
    }
  }
  const dark=[.12,.22,.23], light=[.78,.79,.63], blue=[.24,.48,.56], gold=[.72,.46,.22], green=[.36,.52,.30];
  if(['manta','reef-manta'].includes(id)) {
    const c=id==='manta'?dark:blue;
    oval([0,0,0],[.39,.19,.70],c);
    for(const s of [-1,1]) {
      surface(12,12,(u,v)=>{
        const x=s*(.18+u*1.25),z=(v-.5)*1.12*(1-u)-u*.27;
        return [[x,.04-Math.sin(u*Math.PI)*.10,z],[0,1,0]];
      },c);
      tube([[s*.22,0,.54],[s*.30,.02,.82],[s*.25,.03,.94]],[.10,.075,.025],light);
    }
    tube([[0,0,-.53],[0,-.02,-.95],[.06,-.06,-1.47]],[.09,.045,.008],c);
  } else if(['green-turtle','hawksbill'].includes(id)) {
    oval([0,0,0],[.68,.29,.85],id==='hawksbill'?gold:green);
    oval([0,.16,0],[.61,.27,.78],green);
    oval([0,.05,.91],[.23,.20,.34],gold);
    for(const s of [-1,1]) {
      oval([s*.80,-.05,.27],[.53,.10,.24],green);
      oval([s*.56,-.07,-.65],[.30,.09,.18],green);
      oval([s*.15,.12,1.14],[.045,.045,.045],dark);
    }
    for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++)
      oval([i*.28,.39-Math.abs(i)*.05-Math.abs(j)*.05,j*.34],[.15,.025,.19],gold);
  } else if(['whale-shark','humphead-wrasse','clownfish','dugong','marine-iguana'].includes(id)) {
    const shark=id==='whale-shark', dug=id==='dugong', ig=id==='marine-iguana';
    const c=shark?blue:dug?[.56,.53,.45]:ig?dark:id==='clownfish'?[.91,.40,.12]:green;
    const height=shark?.30:dug?.42:ig?.29:.48;
    oval([0,0,0],[.94,height,shark?.30:.35],c);
    if(dug||ig) {
      oval([-.85,-.01,0],[.34,.25,.25],c);
      tube([[.72,0,0],[1.13,-.02,0],[1.47,-.12,0]],[.22,.13,.025],c);
    } else {
      surface(12,12,(u,v)=>[[.78+u*.58,(v-.5)*u*.91,0],[0,0,1]],c);
      surface(8,8,(u,v)=>[[-.4+u*.7,height+Math.sin(u*Math.PI)*v*.30,0],[0,0,1]],c);
    }
    for(const s of [-1,1]) {
      oval([-.27,-.14,s*.32],[.31,.10,.25],c);
      oval([-.74,.09,s*.23],[.055,.055,.045],dark);
    }
    if(id==='humphead-wrasse') oval([-.58,.32,0],[.28,.24,.25],green);
    if(shark) for(let i=0;i<10;i++) for(let j=0;j<3;j++) for(const s of [-1,1]) {
      const x=-.70+i*.145,y=(j-1)*.13,z=s*.29*Math.sqrt(Math.max(.1,1-x*x));
      oval([x,y,z],[.025,.025,.025],light);
    }
    if(id==='clownfish') for(const x of [-.52,.02,.52]) oval([x,0,0],[.065,height*.94,.34],light);
    if(ig) for(let i=0;i<9;i++) {
      const x=-.65+i*.18; tube([[x,.20,0],[x+.04,.43,0]],[.075,.008],dark);
    }
  } else if(id==='day-octopus') {
    oval([0,.38,0],[.37,.52,.34],gold);
    for(let i=0;i<8;i++) {
      const a=i*Math.PI/4, c=Math.cos(a),s=Math.sin(a);
      tube([[c*.18,.08,s*.18],[c*.53,-.16,s*.53],[c*.91,-.24,s*.91],[c*1.18,-.12,s*1.18]],[.15,.12,.075,.015],gold);
    }
    oval([-.19,.20,.28],[.075,.075,.075],dark);oval([.19,.20,.28],[.075,.075,.075],dark);
  } else if(id==='giant-clam') {
    for(let i=-5;i<=5;i++) {
      const x=i*.19;
      oval([x,-.18,0],[.16,.44*(1-Math.abs(i)*.045),.58*(1-Math.abs(i)*.055)],gold);
      oval([x,.12+Math.cos(i*1.7)*.035,0],[.17,.16,.43],blue);
    }
  } else if(id==='blue-sea-star') {
    oval([0,0,0],[.32,.15,.32],blue);
    for(let i=0;i<5;i++) {
      const a=i*2*Math.PI/5,c=Math.cos(a),s=Math.sin(a);
      tube([[c*.15,0,s*.15],[c*.55,.015,s*.55],[c*.95,0,s*.95],[c*1.16,-.04,s*1.16]],[.23,.17,.095,.018],blue);
    }
  } else if(id==='mud-crab') {
    oval([0,.06,0],[.62,.24,.48],green);
    for(const s of [-1,1]) {
      for(let i=0;i<4;i++) {
        const z=-.34+i*.20;
        tube([[s*.42,0,z],[s*.79,-.05,z-.11],[s*1.03,-.22,z-.20]],[.075,.055,.02],green);
      }
      tube([[s*.42,.06,.28],[s*.73,.10,.58],[s*.79,.12,.76]],[.12,.10,.09],gold);
      oval([s*.79,.13,.78],[.17,.12,.22],gold);
    }
  } else throw new Error('Unknown marine model: '+id);
  let max=0;for(let i=0;i<out.length;i+=9) max=Math.max(max,Math.hypot(out[i],out[i+1],out[i+2]));
  const scale=1.5/max;
  for(let i=0;i<out.length;i+=9) for(let k=0;k<3;k++) out[i+k]*=scale;
  return new Float32Array(out);
}
