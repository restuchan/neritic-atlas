import { fieldArt } from './field-art.js';

export const icon = name => {
  const paths={
    arrow:'<path d="M5 12h14m-6-6 6 6-6 6"/>',
    diagonal:'<path d="M6 18 18 6M8 6h10v10"/>',
    plus:'<path d="M12 5v14M5 12h14"/>',
    minus:'<path d="M5 12h14"/>',
    reset:'<path d="M5 9a8 8 0 1 1 0 6M5 4v5h5"/>',
    move:'<path d="M3 12h18M7 8l-4 4 4 4m10-8 4 4-4 4"/>',
    pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.3"/>',
    chevron:'<path d="m9 5 7 7-7 7"/>',
    left:'<path d="m15 5-7 7 7 7"/>'
  };
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[name]+'</svg>';
};

export function contours(index) {
  let lines='';
  for (let k=0;k<19;k++) {
    let d='';
    for (let j=0;j<=100;j++) {
      const a=j/100*Math.PI*2;
      const r=5+k*3.9+Math.sin(a*3+index*.9)*5+Math.cos(a*5-k*.14)*3;
      const x=75+Math.cos(a)*r*1.12, y=48+Math.sin(a)*r*.71;
      d+=(j?'L':'M')+x.toFixed(1)+' '+y.toFixed(1);
    }
    lines+='<path d="'+d+'Z"/>';
  }
  return '<svg class="contours" viewBox="0 0 150 96" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width=".8">'+lines+'</g></svg>';
}

// Original schematic illustrations used for catalog browsing.
export function organismArt(s) {
  let shape=fieldArt(s.id);
  if (shape) {
    // The field collection supplies its own silhouettes.
  } else if (s.group==='corals') {
    if (s.model===2) {
      shape='<ellipse cx="120" cy="77" rx="59" ry="39"/>';
      for (let i=0;i<9;i++) {
        const y=48+i*7;
        shape+='<path d="M67 '+y+'q12 -12 24 0t24 0t24 0t24 0t17 0" fill="none" clip-path="url(#art-clip)"/>';
      }
    } else {
      function branch(x,y,a,len,n) {
        const nx=x+Math.sin(a)*len, ny=y-Math.cos(a)*len;
        shape+='<path d="M'+x+' '+y+' Q'+(x+(nx-x)*.3)+' '+ny+' '+nx+' '+ny+'" fill="none" stroke-width="'+(n+1)*(s.model===1?4:2.5)+'"/>';
        if (n) { branch(nx,ny,a-.48,len*.75,n-1); branch(nx,ny,a+.48,len*.75,n-1); }
      }
      branch(120,117,0,27,4);
    }
  } else if (s.id==='manta') {
    shape='<path d="M120 37 Q100 31 89 46 Q56 43 23 77 Q58 65 92 81 Q104 100 119 94 Q124 111 128 128 Q128 106 126 94 Q146 101 155 79 Q187 63 217 76 Q185 43 151 45 Q139 32 120 37Z"/><path d="M90 47q18 13 30 37m31-39q-18 13-31 39M107 38l-5-9m28 8 5-9" fill="none"/>';
  } else if (s.id==='green-turtle') {
    shape='<path d="M116 41q-5-18 5-24q12 3 10 23M88 54Q53 30 27 45q16 22 59 32M153 54q36-24 60-9-15 22-57 32M91 94q-20 10-25 26 22-2 41-17m41-9q20 10 25 26-22-2-41-17"/><ellipse cx="120" cy="73" rx="40" ry="36"/><path d="m120 42-18 19 5 22 23 5 15-22-25-24m-13 41-17 10m40-5 15 14m-43-41-19-7m62 12 14-5" fill="none"/>';
  } else if (s.id==='dugong') {
    shape='<path d="M36 77q6-25 37-34 42-13 86 14 20 12 34 8 13-12 26-12-4 14-17 24 12 10 15 19-17 0-28-13-18-1-40 12-44 21-88 10-23-5-25-20Z"/><path d="M108 84q-4 23-21 31 18 2 32-21M43 70q14-5 22 3" fill="none"/><circle cx="56" cy="58" r="2"/>';
  } else if (s.id==='marine-iguana') {
    shape='<path d="M29 83q8-18 26-21l11-10 11 4 12-11 9 8 14-6 12 10q22 1 36 17 21 19 56 5-18 24-53 13l-26-7q-19 17-51 9l-13 14-14 1 9-16-20 1-10-8Z"/><path d="M57 61l7-13 7 6 9-15 8 9 11-15 9 14 13-8 9 15M87 94l-10 15 14-2 15-13" fill="none"/><circle cx="44" cy="75" r="2"/>';
  } else {
    shape='<path d="M34 73q31-39 79-32 37 4 62 27l36-22-9 29 9 27-36-21q-28 27-68 29-46 0-73-31Z"/><path d="M98 44q-7 33 1 63m24-64q-6 32 0 63m-57-51q-7 22 0 43M110 42l15-17 19 21" fill="none"/><circle cx="51" cy="69" r="3"/>';
  }
  return '<svg class="organism-art" viewBox="0 0 240 140" aria-hidden="true"><defs><clipPath id="art-clip"><ellipse cx="120" cy="77" rx="59" ry="39"/></clipPath></defs><g fill="currentColor" fill-opacity=".16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+shape+'</g></svg>';
}
