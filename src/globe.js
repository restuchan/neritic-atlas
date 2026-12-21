const rad = Math.PI / 180;
const clamp = (n,a,b) => Math.max(a,Math.min(b,n));
const wrap = n => ((n+180)%360+360)%360-180;
let landPromise;

function landTexture() {
  if (!landPromise) landPromise = fetch('/data/land.geojson').then(r => {
    if (!r.ok) throw new Error('Map data unavailable');
    return r.json();
  }).then(data => {
    const canvas=document.createElement('canvas');
    canvas.width=2048; canvas.height=1024;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#000'; ctx.fillRect(0,0,2048,1024);
    ctx.fillStyle='#fff';
    for (const feature of data.features) {
      const g=feature.geometry;
      const polygons=g.type==='Polygon'?[g.coordinates]:g.type==='MultiPolygon'?g.coordinates:[];
      for (const polygon of polygons) {
        ctx.beginPath();
        for (const ring of polygon) {
          ring.forEach(([lon,lat],i) => {
            const x=(lon+180)/360*2048, y=(90-lat)/180*1024;
            if (i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
          });
          ctx.closePath();
        }
        ctx.fill('evenodd');
      }
    }
    return canvas;
  }).catch(error => { landPromise=null; throw error; });
  return landPromise;
}

function makeGL(canvas, texture) {
  const gl=canvas.getContext('webgl',{alpha:true,antialias:true});
  if (!gl) return null;
  const vs=`
    attribute vec3 pos; attribute vec2 uv;
    uniform vec2 center; uniform vec2 scale;
    varying vec2 vUv; varying vec3 normal;
    void main(){
      float a=center.x, b=center.y;
      vec3 p=vec3(cos(a)*pos.x-sin(a)*pos.z,pos.y,sin(a)*pos.x+cos(a)*pos.z);
      p=vec3(p.x,cos(b)*p.y-sin(b)*p.z,sin(b)*p.y+cos(b)*p.z);
      normal=p; vUv=uv;
      gl_Position=vec4(p.x*scale.x,p.y*scale.y,-p.z*.5,1.0);
    }`;
  const fs=`
    precision mediump float;
    uniform sampler2D land; varying vec2 vUv; varying vec3 normal;
    void main(){
      float l=texture2D(land,vUv).r;
      vec3 n=normalize(normal);
      float light=max(dot(n,normalize(vec3(-.55,.65,1.0))),0.0);
      float grain=sin(vUv.x*1800.0+sin(vUv.y*480.0))*sin(vUv.y*1300.0)*.025;
      float contours=pow(.5+.5*sin(vUv.y*490.0+4.0*sin(vUv.x*95.0)+2.0*sin(vUv.x*180.0)),12.0);
      vec3 ocean=vec3(.035,.27,.32)+contours*vec3(.018,.047,.045);
      vec3 ground=vec3(.49,.67,.57)+grain+contours*.045;
      vec3 col=mix(ocean,ground,l);
      vec2 grid=abs(fract(vUv*vec2(24.0,12.0)+.5)-.5);
      float line=1.0-smoothstep(.0,.012,min(grid.x,grid.y));
      col+=line*vec3(.08,.12,.10);
      col*=.48+.65*light;
      float rim=pow(1.0-max(n.z,0.0),3.0);
      col+=rim*vec3(.10,.30,.31);
      gl_FragColor=vec4(col,1.0);
    }`;
  const program=gl.createProgram();
  for (const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]) {
    const s=gl.createShader(type); gl.shaderSource(s,src); gl.compileShader(s);
    if (!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw new Error('Globe shader unavailable');
    gl.attachShader(program,s);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error('Globe renderer unavailable');
  gl.useProgram(program);
  const vertices=[];
  function point(lon,lat) {
    const c=Math.cos(lat*rad);
    return [c*Math.sin(lon*rad),Math.sin(lat*rad),c*Math.cos(lon*rad),(lon+180)/360,(90-lat)/180];
  }
  for (let lat=-90;lat<90;lat+=3) for (let lon=-180;lon<180;lon+=3) {
    const a=point(lon,lat), b=point(lon+3,lat), c=point(lon,lat+3), d=point(lon+3,lat+3);
    vertices.push(...a,...b,...c,...b,...d,...c);
  }
  const buffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,buffer); gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
  for (const [name,size,offset] of [['pos',3,0],['uv',2,12]]) {
    const loc=gl.getAttribLocation(program,name);
    gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc,size,gl.FLOAT,false,20,offset);
  }
  const tex=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  const center=gl.getUniformLocation(program,'center'), scale=gl.getUniformLocation(program,'scale');
  gl.enable(gl.DEPTH_TEST); gl.clearColor(0,0,0,0);
  return {
    draw(lon,lat,radius,w,h) {
      gl.viewport(0,0,w,h); gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(center,lon*rad,lat*rad);
      gl.uniform2f(scale,radius*2/w,radius*2/h);
      gl.drawArrays(gl.TRIANGLES,0,vertices.length/5);
    },
    dispose() { gl.deleteBuffer(buffer); gl.deleteTexture(tex); gl.deleteProgram(program); }
  };
}

function project(lon,lat,centerLon,centerLat) {
  const d=(lon-centerLon)*rad, a=lat*rad, b=centerLat*rad;
  return {
    x:Math.cos(a)*Math.sin(d),
    y:Math.sin(a)*Math.cos(b)-Math.cos(a)*Math.cos(d)*Math.sin(b),
    z:Math.sin(a)*Math.sin(b)+Math.cos(a)*Math.cos(d)*Math.cos(b)
  };
}

// A pixel projection keeps the map usable on devices without WebGL.
function makeFlat(canvas, texture) {
  const ctx=canvas.getContext('2d');
  const pixels=texture.getContext('2d').getImageData(0,0,2048,1024).data;
  return { draw(lon,lat,radius,w,h) {
    ctx.clearRect(0,0,w,h);
    const size=Math.ceil(radius*2), image=ctx.createImageData(size,size);
    const b=lat*rad, cb=Math.cos(b), sb=Math.sin(b);
    for (let y=0;y<size;y++) for (let x=0;x<size;x++) {
      const nx=(x-size/2)/radius, ny=(size/2-y)/radius, q=nx*nx+ny*ny;
      if (q>1) continue;
      const nz=Math.sqrt(1-q), sy=ny*cb+nz*sb, sz=nz*cb-ny*sb;
      const ll=wrap(lon+Math.atan2(nx,sz)/rad), la=Math.asin(clamp(sy,-1,1))/rad;
      const p=(clamp(Math.floor((90-la)/180*1024),0,1023)*2048+clamp(Math.floor((ll+180)/360*2048),0,2047))*4;
      const land=pixels[p]>120, light=.55+.48*Math.max(0,(-nx*.5+ny*.6+nz)/1.25);
      const color=land?[125,170,145]:[14,69,82], i=(y*size+x)*4;
      for (let k=0;k<3;k++) image.data[i+k]=color[k]*light+(1-nz)*[20,48,48][k];
      image.data[i+3]=255;
    }
    ctx.putImageData(image,Math.round((w-size)/2),Math.round((h-size)/2));
  }, dispose() {} };
}

export function mountGlobe(container, regions, initial, onSelect) {
  let canvas=container.querySelector('canvas');
  const pins=container.querySelector('.globe-pins');
  let lon=initial.lon, lat=initial.lat, targetLon=lon, targetLat=lat, zoom=1;
  let selected=initial.id, renderer=null, disposed=false, dragging=false, frame=0;
  let startX=0,startY=0,lastX=0,lastY=0;
  const buttons=regions.map(region => {
    const b=document.createElement('button');
    b.type='button'; b.className='globe-pin'; b.setAttribute('aria-label',region.name);
    const dot=document.createElement('span'); dot.className='pin-dot';
    const label=document.createElement('span'); label.className='pin-label'; label.textContent=region.name;
    b.append(dot,label); pins.append(b);
    b.addEventListener('click',() => { select(region); onSelect(region); });
    return b;
  });
  function render() {
    frame=0;
    if (disposed || !renderer) return;
    const w=canvas.clientWidth, h=canvas.clientHeight;
    if (!w || !h) return;
    const dpr=Math.min(devicePixelRatio||1,1.5);
    if (canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)) {
      canvas.width=Math.round(w*dpr); canvas.height=Math.round(h*dpr);
    }
    const radius=Math.min(w,h)*.405*zoom;
    renderer.draw(lon,lat,radius*dpr,canvas.width,canvas.height);
    regions.forEach((r,i) => {
      const p=project(r.lon,r.lat,lon,lat), b=buttons[i];
      b.hidden=p.z<.06; b.classList.toggle('chosen',r.id===selected);
      b.style.left=(w/2+p.x*radius)+'px'; b.style.top=(h/2-p.y*radius)+'px';
      b.setAttribute('aria-pressed',String(r.id===selected));
    });
    const dx=wrap(targetLon-lon), dy=targetLat-lat;
    if (Math.abs(dx)+Math.abs(dy)>.02) {
      lon=wrap(lon+dx*.18); lat+=dy*.18; frame=requestAnimationFrame(render);
    }
  }
  function schedule() { if (!frame && !disposed) frame=requestAnimationFrame(render); }
  function select(r) {
    selected=r.id;
    targetLon=r.lon; targetLat=r.lat;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { lon=targetLon; lat=targetLat; }
    schedule();
  }
  const down=e => {
    dragging=true; startX=lastX=e.clientX; startY=lastY=e.clientY;
    canvas.setPointerCapture(e.pointerId);
  };
  const move=e => {
    if (!dragging) return;
    lon=targetLon=wrap(lon-(e.clientX-lastX)*.32/zoom);
    lat=targetLat=clamp(lat+(e.clientY-lastY)*.32/zoom,-85,85);
    lastX=e.clientX; lastY=e.clientY; schedule();
  };
  const up=() => { dragging=false; };
  const key=e => {
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','-','Home'].includes(e.key)) return;
    e.preventDefault();
    if (e.key==='Home') { const r=regions.find(x=>x.id===selected)||initial; select(r); }
    else if (e.key==='+'||e.key==='-') setZoom(zoom+(e.key==='+'?.15:-.15));
    else {
      lon=targetLon=wrap(lon+(e.key==='ArrowRight'?12:e.key==='ArrowLeft'?-12:0));
      lat=targetLat=clamp(lat+(e.key==='ArrowUp'?12:e.key==='ArrowDown'?-12:0),-85,85); schedule();
    }
  };
  function setZoom(z) { zoom=clamp(z,.75,1.18); schedule(); }
  canvas.addEventListener('pointerdown',down); canvas.addEventListener('pointermove',move);
  canvas.addEventListener('pointerup',up); canvas.addEventListener('pointercancel',up);
  canvas.addEventListener('lostpointercapture',up); canvas.addEventListener('keydown',key);
  const observer=new ResizeObserver(schedule); observer.observe(container);
  landTexture().then(texture => {
    if (disposed) return;
    // Probe on a separate canvas so the fallback can still acquire a 2D context.
    const probe=document.createElement('canvas');
    const canGL=!!probe.getContext('webgl');
    if (canGL) {
      try { renderer=makeGL(canvas,texture); } catch { renderer=null; }
    }
    if (!renderer) {
      const replacement=canvas.cloneNode(false);
      canvas.replaceWith(replacement); canvas=replacement;
      replacement.addEventListener('pointerdown',down);
      replacement.addEventListener('pointermove',move);
      replacement.addEventListener('pointerup',up);
      replacement.addEventListener('pointercancel',up);
      replacement.addEventListener('lostpointercapture',up);
      replacement.addEventListener('keydown',key);
      renderer=makeFlat(replacement,texture);
    }
    container.classList.add('loaded'); schedule();
  }).catch(() => container.classList.add('map-error'));
  return {
    select, zoom:delta=>setZoom(zoom+delta),
    reset:()=>{ setZoom(1); select(regions.find(r=>r.id===selected)||initial); },
    destroy() { disposed=true; if (frame) cancelAnimationFrame(frame); observer.disconnect(); renderer?.dispose(); pins.replaceChildren(); }
  };
}
