// Original line illustrations for the second collection.
export function fieldArt(id) {
  if (id==='mud-crab') {
    let legs='';
    for (let i=0;i<4;i++) {
      const y=63+i*10;
      legs+='<path d="M82 '+y+'Q57 '+(y-10)+' 43 '+(y+4)+'L25 '+(y+18)+'Q42 '+(y+15)+' 53 '+(y+8)+'L83 '+(y+6)+'Z"/>'+
        '<path d="M158 '+y+'Q183 '+(y-10)+' 197 '+(y+4)+'L215 '+(y+18)+'Q198 '+(y+15)+' 187 '+(y+8)+'L157 '+(y+6)+'Z"/>';
    }
    return legs+'<path d="M81 66Q61 56 58 39L44 29Q36 36 46 48L57 51Q53 34 62 27Q72 37 70 51L91 60Z"/>'+
      '<path d="M159 66Q179 56 182 39L196 29Q204 36 194 48L183 51Q187 34 178 27Q168 37 170 51L149 60Z"/>'+
      '<path d="M75 72Q76 52 98 49Q120 43 142 49Q164 52 165 72L157 97Q120 113 83 97Z"/>'+
      '<path d="M88 64q32-17 64 0m-49-14-4-7m38 7 4-7" fill="none"/><circle cx="99" cy="43" r="3"/><circle cx="141" cy="43" r="3"/>';
  }
  if (id==='whale-shark') {
    let spots='';
    for (let row=0;row<5;row++) for (let col=0;col<12;col++) {
      const x=48+col*9+(row%2)*4, y=61+row*6;
      if (x<150 || row<3) spots+='<circle cx="'+x+'" cy="'+y+'" r="1.25"/>';
    }
    return '<path d="M24 79Q29 58 64 52Q103 44 158 62L185 69Q201 54 216 47Q213 63 201 75Q214 83 218 102Q199 95 185 82L160 87Q112 101 66 96Q30 94 24 79Z"/>'+
      '<path d="M99 51l13-20 20 25M92 94l-9 26 38-23M154 65l10-13 9 16" /><g fill="currentColor" stroke="none" opacity=".8">'+spots+'</g>'+
      '<path d="M43 72q-2 7 1 15m5-17q-2 8 1 16m5-17q-2 8 1 15M25 82q12 3 20 1" fill="none"/><circle cx="36" cy="71" r="2"/>';
  }
  if (id==='reef-manta') return '<path d="M117 37Q105 31 96 45Q62 43 24 80Q59 66 91 82Q105 100 118 93Q123 112 135 132Q130 109 126 93Q146 100 157 79Q187 64 217 79Q181 43 149 44Q137 31 126 37L123 28Z"/>'+
    '<path d="M97 45q10 15 23 38m29-38q-12 16-27 38M109 38l-8-10m32 10 7-10M102 63q8 8 15 12m19-12q-8 8-13 12" fill="none"/>';
  if (id==='humphead-wrasse') {
    let waves='';
    for (let i=0;i<6;i++) waves+='<path d="M'+(69+i*13)+' 61q-7 9 0 17t0 17" fill="none"/>';
    return '<path d="M28 77Q27 63 39 58Q42 38 60 37Q74 38 80 47Q120 37 164 67L193 56Q205 57 212 72Q215 82 207 94L164 85Q123 112 77 104Q45 100 29 86L38 81Z"/>'+
      '<path d="M79 47q43-19 79 13M96 103l19 13 35-23M59 52q-8 18 1 43M68 61q-8 15 0 31" fill="none"/>'+
      waves+'<circle cx="43" cy="65" r="3"/>';
  }
  if (id==='hawksbill') return '<path d="M111 43q-7-16 4-27 13 4 15 18l-7 12M87 53Q53 28 24 42q15 24 62 36M153 53q35-25 62-11-18 25-61 37M92 96q-22 9-31 24 20 0 42-15m44-9q20 10 31 24-21 0-40-15"/>'+
    '<path d="M119 39Q83 40 77 75Q80 106 117 114Q151 107 161 75Q155 43 119 39Z"/>'+
    '<path d="m119 45-17 18 5 20 16 9 18-22-22-25m-12 38-19 8m35 1 22 9m-43-36-19-5m58 10 14-9m-31 36-3 14" fill="none"/>';
  if (id==='giant-clam') {
    let ribs='';
    for (let i=0;i<9;i++) {
      const x=43+i*19;
      ribs+='<path d="M120 110Q'+x+' 96 '+x+' 73" fill="none"/>';
    }
    return '<path d="M35 71Q45 58 58 69Q68 54 82 66Q96 50 110 65Q124 52 139 66Q154 53 166 68Q182 55 194 70Q205 59 212 73Q203 106 162 117Q118 128 76 111Q45 99 35 71Z"/>'+
      ribs+'<path d="M37 70Q50 46 68 61Q78 43 94 58Q108 40 122 57Q140 41 151 59Q166 46 179 61Q196 48 211 71Q188 91 168 81Q150 99 133 83Q112 101 95 82Q77 96 64 81Q48 87 37 70Z"/>'+
      '<path d="M57 68q12-8 25 0t25 0 25 0 25 0 25 0" fill="none"/>';
  }
  if (id==='day-octopus') {
    const arms=['M105 77Q69 70 39 87T27 112','M111 83Q80 93 70 115T42 125','M117 85Q98 105 100 121T84 133',
      'M121 84Q119 109 128 126T143 132','M126 83Q148 105 163 119T189 124','M132 79Q171 85 190 103T219 105',
      'M133 74Q174 66 195 78T217 77','M107 74Q72 61 48 69T24 62'];
    return '<g fill="none" stroke="currentColor" stroke-width="8">'+arms.map(d=>'<path d="'+d+'"/>').join('')+'</g>'+
      '<path d="M99 69Q91 45 105 28Q121 16 137 31Q149 46 138 68Q142 80 130 87Q116 92 103 82Z"/>'+
      '<path d="M104 70q8-7 15 0m5 0q8-7 15 0" fill="none"/><circle cx="111" cy="70" r="2"/><circle cx="132" cy="70" r="2"/>';
  }
  if (id==='blue-sea-star') {
    let dots='';
    for (let arm=0;arm<5;arm++) for (let j=1;j<=5;j++) {
      const a=arm*Math.PI*2/5-Math.PI/2, r=9+j*7;
      dots+='<circle cx="'+(120+Math.cos(a)*r).toFixed(1)+'" cy="'+(72+Math.sin(a)*r).toFixed(1)+'" r="1.5"/>';
    }
    return '<path d="M120 15Q128 22 132 54Q154 51 187 45Q197 47 184 56L148 76Q159 96 167 121Q168 130 157 124L120 91Q102 111 83 125Q72 130 76 119L93 79Q70 68 49 52Q43 43 56 46L105 55Q110 26 120 15Z"/>'+
      '<g fill="currentColor" stroke="none" opacity=".75">'+dots+'</g>';
  }
  return '';
}
