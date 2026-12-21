const esc = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

const guides = {
  0:[
    {point:[156,38],label:['Branch tip','Ujung cabang'],text:['The axial corallite sits at the end of an Acropora branch.','Korallit aksial berada di ujung cabang Acropora.']},
    {point:[123,104],label:['Radial corallites','Korallit radial'],text:['Smaller corallites occur along the sides of the branch.','Korallit yang lebih kecil berada di sisi cabang.']},
    {point:[145,168],label:['Branching colony','Koloni bercabang'],text:['The branches form a three-dimensional framework with spaces between them.','Cabang membentuk struktur tiga dimensi dengan ruang di antaranya.']}
  ],
  1:[
    {point:[170,69],label:['Flattened branch','Cabang pipih'],text:['Elkhorn coral has broad, flattened branches that resemble antlers.','Karang tanduk elk memiliki cabang lebar dan pipih menyerupai tanduk.']},
    {point:[118,102],label:['Branch surface','Permukaan cabang'],text:['Small corallites cover the living branch surface.','Korallit kecil menutupi permukaan cabang yang hidup.']},
    {point:[151,172],label:['Colony base','Pangkal koloni'],text:['The colony attaches to the reef substrate at its base.','Koloni melekat pada substrat terumbu di bagian pangkal.']}
  ],
  2:[
    {point:[146,78],label:['Ridges','Punggung'],text:['Raised skeletal ridges wind across the colony surface.','Punggung kerangka yang menonjol berkelok di permukaan koloni.']},
    {point:[171,103],label:['Valleys','Lembah'],text:['Connected valleys run between the ridges, forming a maze-like pattern.','Lembah yang saling terhubung berada di antara punggung dan membentuk pola berliku.']},
    {point:[86,142],label:['Boulder form','Bentuk bongkah'],text:['The colony often forms a rounded mass on the reef.','Koloni sering membentuk massa membulat di terumbu.']}
  ]
};
const sources={
  0:'https://irma.nps.gov/DataStore/FileSource/Get/2256937?filename=Field+guide+corals+AS+Verson+2.3.pdf',
  1:'https://www.fisheries.noaa.gov/species/elkhorn-coral',
  2:'https://www.coralsoftheworld.org/species_factsheets/species_factsheet_summary/diploria-labyrinthiformis/'
};

function drawing(kind) {
  if (kind===2) {
    let lines='';
    for (let i=0;i<10;i++) {
      const y=52+i*14;
      lines+='<path d="M56 '+y+' C83 '+(y-23)+' 92 '+(y+21)+' 117 '+y+' S151 '+(y-18)+' 169 '+y+' S202 '+(y+21)+' 237 '+(y-5)+'"/>';
    }
    return '<defs><clipPath id="guide-clip"><ellipse cx="150" cy="113" rx="91" ry="65"/></clipPath></defs>'+
      '<ellipse cx="150" cy="113" rx="91" ry="65" fill="#b3c4a0" stroke="#476a58" stroke-width="2"/>'+
      '<g clip-path="url(#guide-clip)" fill="none" stroke="#52775f" stroke-width="5" stroke-linecap="round">'+lines+'</g>';
  }
  const branches=kind===0
    ? ['M143 175 Q144 120 156 38','M145 137 Q119 118 106 70','M153 108 Q180 91 196 55','M123 110 Q98 103 85 87','M165 130 Q196 119 216 93','M140 147 Q109 148 94 127']
    : ['M146 176 Q148 122 170 69','M143 140 Q111 118 99 79','M158 118 Q190 104 208 70','M127 117 Q99 112 82 97','M162 145 Q194 132 217 107'];
  const stroke=kind===0?10:24;
  return '<ellipse cx="150" cy="181" rx="64" ry="10" fill="#9dae94" stroke="#59745f"/>'+
    '<g fill="none" stroke="#52775f" stroke-linecap="round" stroke-width="'+(stroke+3)+'">'+branches.map(d=>'<path d="'+d+'"/>').join('')+'</g>'+
    '<g fill="none" stroke="#a8c19b" stroke-linecap="round" stroke-width="'+stroke+'">'+branches.map(d=>'<path d="'+d+'"/>').join('')+'</g>';
}

export function specimenGuide(kind,lang,active=0) {
  const items=guides[kind];
  if (!items) return '';
  const title=lang?'Panduan bentuk koloni':'Colony form guide';
  const note=lang?'Diagram skematis, tidak berskala. Pilih penanda untuk membaca keterangannya.':'Schematic diagram, not to scale. Select a marker to read its description.';
  const markers=items.map((item,i)=>{
    const [x,y]=item.point;
    return '<g class="guide-marker '+(i===active?'active':'')+'"><circle cx="'+x+'" cy="'+y+'" r="10"/><text x="'+x+'" y="'+(y+4)+'" text-anchor="middle">'+(i+1)+'</text></g>';
  }).join('');
  return '<section class="guide-section"><div class="section-title"><span class="section-number">FIELD /</span><h2>'+title+'</h2></div>'+
    '<div class="guide-layout paper-panel"><svg class="guide-diagram" viewBox="0 0 300 205" role="img" aria-label="'+esc(title)+'">'+drawing(kind)+markers+'</svg>'+
    '<div><p>'+note+'</p><div class="guide-options" role="group" aria-label="'+esc(title)+'">'+items.map((item,i)=>
      '<button type="button" data-guide="'+i+'" aria-pressed="'+(i===active)+'">'+(i+1)+' · '+esc(item.label[lang])+'</button>').join('')+'</div>'+
    '<div class="guide-description" aria-live="polite"><h3>'+esc(items[active].label[lang])+'</h3><p>'+esc(items[active].text[lang])+'</p></div>'+
    '<a class="text-link" href="'+sources[kind]+'" target="_blank" rel="noreferrer">'+(lang?'Sumber morfologi':'Morphology source')+' ↗</a></div></div></section>';
}
