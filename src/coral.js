// Procedural, illustrative coral forms. All geometry is generated locally.
const add = (a,b) => a.map((v,i) => v+b[i]);
const sub = (a,b) => a.map((v,i) => v-b[i]);
const mul = (a,s) => a.map(v => v*s);
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const norm = a => mul(a, 1/(Math.hypot(...a)||1));
const mix = (a,b,t) => a.map((v,i) => v+(b[i]-v)*t);

export function makeCoral(kind) {
  let seed = 127 + kind * 917;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed-1)/2147483646; };
  const data = [];
  const vertex = (p,n,c) => data.push(...p,...n,...c);
  const tri = (a,b,c) => { vertex(...a); vertex(...b); vertex(...c); };
  const palette = [
    [[.48,.27,.16],[.87,.59,.36],[.99,.85,.65]],
    [[.43,.24,.17],[.82,.49,.30],[.97,.76,.50]],
    [[.29,.32,.16],[.53,.55,.27],[.78,.73,.40]]
  ][kind];
  function basis(d) {
    const u = norm(cross(d, Math.abs(d[2]) > .85 ? [0,1,0] : [0,0,1]));
    return [u, norm(cross(d,u))];
  }
  function cup(p, n, radius, color) {
    const [u,v] = basis(n);
    const point = (angle,r,h) => add(add(p,mul(n,h)),add(mul(u,Math.cos(angle)*r),mul(v,Math.sin(angle)*r)));
    for (let j=0;j<6;j++) {
      const a=j*Math.PI/3, b=(j+1)*Math.PI/3;
      const na=norm(add(n,mul(add(mul(u,Math.cos(a)),mul(v,Math.sin(a))),.4)));
      const nb=norm(add(n,mul(add(mul(u,Math.cos(b)),mul(v,Math.sin(b))),.4)));
      const x=[point(a,radius,.012),na,color], y=[point(b,radius,.012),nb,color];
      const z=[point(a,radius*.45,0),na,mul(color,.58)], w=[point(b,radius*.45,0),nb,mul(color,.58)];
      tri(x,y,z); tri(y,w,z);
    }
  }
  function tube(start, direction, length, radius, level) {
    const d=norm(direction), [u,v]=basis(d);
    const bend=add(mul(u,(rand()-.5)*length*.30),mul(v,(rand()-.5)*length*.20));
    const centers=[], rings=[];
    const sides=9, steps=5;
    for (let k=0;k<=steps;k++) {
      const t=k/steps;
      const center=add(add(start,mul(d,length*t)),mul(bend,t*t));
      centers.push(center);
      const tangent=norm(add(d,mul(bend,2*t/length)));
      const [a,b]=basis(tangent);
      let r=radius*(1-.43*t);
      if (level===0 && k===steps) r*=.22;
      const ring=[];
      for (let j=0;j<sides;j++) {
        const ang=2*Math.PI*j/sides;
        const n=norm(add(mul(a,Math.cos(ang)),mul(b,Math.sin(ang))));
        const irregular=1+(rand()-.5)*.14;
        const radial=kind===1 ? add(mul(a,Math.cos(ang)*1.5),mul(b,Math.sin(ang)*.65)) : n;
        const pos=add(center,mul(radial,r*irregular));
        const col=mix(palette[0],palette[1],.50+.35*rand());
        const tip=level===0 ? Math.pow(t,5)*.9 : t*.12;
        ring.push([pos,n,mix(col,palette[2],tip)]);
      }
      rings.push(ring);
    }
    for (let k=0;k<steps;k++) for (let j=0;j<sides;j++) {
      const q=(j+1)%sides;
      tri(rings[k][j],rings[k+1][j],rings[k][q]);
      tri(rings[k][q],rings[k+1][j],rings[k+1][q]);
    }
    // Small radial corallites give each branch a textured surface.
    const rows=Math.max(2,Math.floor(length/.085));
    for (let k=0;k<rows;k++) {
      const t=(k+.35)/rows;
      const center=add(add(start,mul(d,length*t)),mul(bend,t*t));
      const r=radius*(1-.43*t);
      const count=kind===1 ? 6 : 5;
      for (let j=0;j<count;j++) {
        const angle=2*Math.PI*(j/count+k*.093);
        const n=norm(add(mul(u,Math.cos(angle)),mul(v,Math.sin(angle))));
        const surface=kind===1 ? add(mul(u,Math.cos(angle)*1.5),mul(v,Math.sin(angle)*.65)) : n;
        cup(add(center,mul(surface,r*.98)),norm(add(n,mul(d,.4))),Math.min(.026,r*.29)*( .8+rand()*.4),palette[1]);
      }
    }
    const end=centers[steps];
    if (level>0) {
      const count=level===4 ? 3 : (rand()>.82 && level>1 ? 3 : 2);
      for (let j=0;j<count;j++) {
        const spread=(j-(count-1)/2);
        const next=norm(add(add(d,[spread*(.62+rand()*.30),.12,(rand()-.5)*(kind===1 ? .18 : 1.12)]),mul(u,(rand()-.5)*.26)));
        tube(end,next,length*(.73+rand()*.13),radius*(.67+rand()*.06),level-1);
      }
    }
  }
  if (kind < 2) {
    // A colony grows from several adjacent stems on a rough substrate.
    const stems=kind===0 ? 9 : 5;
    for (let i=0;i<stems;i++) {
      const angle=i*2.39996;
      const spread=Math.sqrt((i+.5)/stems);
      const x=Math.cos(angle)*spread*.64;
      const z=Math.sin(angle)*spread*(kind===0?.43:.20);
      tube([x,-1.36+rand()*.06,z],
        [x*.66+(rand()-.5)*.22,1,z*.5+(rand()-.5)*.24],
        .72+rand()*.22+(1-spread)*.19,kind===1?.15:.105,3);
    }
    const base=[];
    for (let i=0;i<=18;i++) {
      const lat=-Math.PI/2+Math.PI*i/18, row=[];
      for (let j=0;j<=48;j++) {
        const lon=2*Math.PI*j/48;
        const n=[Math.cos(lat)*Math.cos(lon),Math.sin(lat),Math.cos(lat)*Math.sin(lon)];
        const rough=1+.09*Math.sin(13*n[0]+4*n[2])*Math.cos(12*n[2])+ .035*Math.sin(27*n[0]);
        const p=[n[0]*.91*rough,-1.43+n[1]*.14*rough,n[2]*.62*rough];
        const c=mix([.23,.24,.16],[.47,.43,.27],rand()*.7);
        row.push([p,n,c]);
      }
      base.push(row);
    }
    for (let i=0;i<18;i++) for (let j=0;j<48;j++) {
      tri(base[i][j],base[i+1][j],base[i][j+1]);
      tri(base[i][j+1],base[i+1][j],base[i+1][j+1]);
    }
  } else {
    // A lobed, ridged boulder form with a continuous labyrinth surface.
    const rows=160, cols=256, grid=[];
    function surface(n) {
      const wave=Math.sin(13*n[0]+4*Math.sin(8*n[2])+3*Math.sin(7*n[1]))+
        .72*Math.sin(11*n[2]+3*Math.sin(8*n[1])+2*Math.sin(6*n[0]));
      const ridge=Math.exp(-Math.abs(wave)*3);
      const r=1.20+.055*ridge+.045*Math.sin(7*n[0])*Math.cos(6*n[2]);
      return { p:[n[0]*r,n[1]*r*.8-.15,n[2]*r*.9], ridge };
    }
    for (let i=0;i<=rows;i++) {
      const lat=-Math.PI/2+Math.PI*i/rows;
      const row=[];
      for (let j=0;j<=cols;j++) {
        const lon=2*Math.PI*j/cols;
        const n=[Math.cos(lat)*Math.cos(lon),Math.sin(lat),Math.cos(lat)*Math.sin(lon)];
        const {p,ridge}=surface(n), [u,v]=basis(n), eps=.001;
        const du=sub(surface(norm(add(n,mul(u,eps)))).p,surface(norm(add(n,mul(u,-eps)))).p);
        const dv=sub(surface(norm(add(n,mul(v,eps)))).p,surface(norm(add(n,mul(v,-eps)))).p);
        let normal=norm(cross(du,dv));
        if (normal.reduce((s,x,k)=>s+x*n[k],0)<0) normal=mul(normal,-1);
        row.push([p,normal,mix(palette[0],palette[2],.22+.78*ridge)]);
      }
      grid.push(row);
    }
    for (let i=0;i<rows;i++) for (let j=0;j<cols;j++) {
      tri(grid[i][j],grid[i+1][j],grid[i][j+1]);
      tri(grid[i][j+1],grid[i+1][j],grid[i+1][j+1]);
    }
  }
  // Center the model and fit it to a consistent viewing volume.
  const lo=[Infinity,Infinity,Infinity], hi=[-Infinity,-Infinity,-Infinity];
  for (let i=0;i<data.length;i+=9) for (let k=0;k<3;k++) {
    lo[k]=Math.min(lo[k],data[i+k]); hi[k]=Math.max(hi[k],data[i+k]);
  }
  const center=lo.map((v,i)=>(v+hi[i])/2);
  const scale=3.15/Math.max(...hi.map((v,i)=>v-lo[i]));
  for (let i=0;i<data.length;i+=9) for (let k=0;k<3;k++) data[i+k]=(data[i+k]-center[k])*scale;
  return new Float32Array(data);
}

export function createRenderer(canvas) {
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true});
  if (!gl) return null;
  const vertexSource=`
    attribute vec3 position; attribute vec3 normal; attribute vec3 color;
    uniform vec2 rotation; uniform float aspect; uniform float zoom;
    uniform vec2 motion;
    varying vec3 vNormal; varying vec3 vColor;
    vec3 rotate(vec3 p) {
      float a=rotation.x, b=rotation.y;
      p=vec3(cos(a)*p.x+sin(a)*p.z,p.y,-sin(a)*p.x+cos(a)*p.z);
      return vec3(p.x,cos(b)*p.y-sin(b)*p.z,sin(b)*p.y+cos(b)*p.z);
    }
    void main() {
      vec3 shape=position;
      float t=motion.x, mode=motion.y;
      if (mode>0.5 && mode<1.5) {
        float tail=smoothstep(-0.1,1.4,shape.x);
        shape.z+=sin(t*4.0-shape.x*3.8)*tail*0.16;
      } else if (mode>1.5 && mode<2.5) {
        float wing=smoothstep(0.22,1.4,abs(shape.x));
        shape.y+=sin(t*2.6-abs(shape.x)*0.9)*wing*0.30;
      } else if (mode>2.5 && mode<3.5) {
        float fin=smoothstep(0.55,1.3,abs(shape.x));
        shape.y+=sin(t*2.8+shape.z)*fin*0.20;
      } else if (mode>3.5 && mode<4.5) {
        float arm=smoothstep(0.35,1.25,length(shape.xz));
        shape.y+=sin(t*2.2+shape.x*3.0+shape.z*2.0)*arm*0.09;
      } else if (mode>5.5) {
        float tail=smoothstep(0.15,1.4,shape.x);
        shape.y+=sin(t*2.8-shape.x*2.0)*tail*0.18;
      } else if (mode>4.5) {
        shape.y+=sin(t*1.8+shape.x*3.0+shape.z*2.0)*0.012;
      }
      vec3 p=rotate(shape); vNormal=rotate(normal); vColor=color;
      float w=4.8-p.z;
      gl_Position=vec4(p.x*2.55*zoom/aspect,p.y*2.55*zoom,-p.z*.45,w);
    }`;
  const fragmentSource=`
    precision mediump float;
    varying vec3 vNormal; varying vec3 vColor;
    void main() {
      vec3 n=normalize(vNormal);
      float key=max(dot(n,normalize(vec3(-.65,.85,1.1))),0.0);
      float fill=max(dot(n,normalize(vec3(.8,.1,.45))),0.0);
      float rim=pow(1.0-abs(n.z),2.5);
      vec3 light=vec3(.42,.38,.31)+key*vec3(.85,.79,.65)+fill*vec3(.21,.28,.23);
      gl_FragColor=vec4(vColor*light+rim*vec3(.14,.12,.07),1.0);
    }`;
  function shader(type,source) {
    const s=gl.createShader(type); gl.shaderSource(s,source); gl.compileShader(s);
    if (!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  const program=gl.createProgram();
  gl.attachShader(program,shader(gl.VERTEX_SHADER,vertexSource));
  gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragmentSource));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return null;
  gl.useProgram(program);
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
  for (const [name,offset] of [['position',0],['normal',12],['color',24]]) {
    const loc=gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc,3,gl.FLOAT,false,36,offset);
  }
  const rotation=gl.getUniformLocation(program,'rotation'), aspect=gl.getUniformLocation(program,'aspect'), zoom=gl.getUniformLocation(program,'zoom');
  const motion=gl.getUniformLocation(program,'motion');
  gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0,0,0,0);
  let count=0;
  return {
    setModel(mesh) { gl.bindBuffer(gl.ARRAY_BUFFER,buffer); gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STATIC_DRAW); count=mesh.length/9; },
    dispose() {
      gl.deleteBuffer(buffer); gl.deleteProgram(program);
      gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
    draw(yaw,pitch,scale=1,time=0,mode=0) {
      const dpr=Math.min(devicePixelRatio||1,2);
      const w=Math.max(1,Math.round(canvas.clientWidth*dpr)), h=Math.max(1,Math.round(canvas.clientHeight*dpr));
      if (canvas.width!==w || canvas.height!==h) { canvas.width=w; canvas.height=h; }
      gl.viewport(0,0,w,h); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(rotation,yaw,pitch); gl.uniform1f(aspect,w/h); gl.uniform1f(zoom,scale);
      gl.uniform2f(motion,time,mode);
      gl.drawArrays(gl.TRIANGLES,0,count);
    }
  };
}
