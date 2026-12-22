// Conceptual classroom exercises. These are not ecological forecasts.
const l=(en,id)=>[en,id];
const pick=(pair,lang)=>pair[lang];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const labModules={
  heat:l('Heat exposure','Paparan panas'),
  food:l('Food connections','Jaring makanan'),
  habitat:l('Habitat choices','Pilihan habitat'),
  field:l('Field records','Catatan lapangan')
};
export const chains={
  plankton:{
    label:l('Open water','Laut terbuka'),
    source:'https://oceanservice.noaa.gov/facts/plankton.html',
    nodes:[l('Phytoplankton','Fitoplankton'),l('Zooplankton','Zooplankton'),l('Manta ray','Pari manta')],
    note:l('Some zooplankton eat phytoplankton, and manta rays filter small animals from the water.','Sebagian zooplankton memakan fitoplankton, dan pari manta menyaring hewan kecil dari air.')
  },
  seagrass:{
    label:l('Seagrass meadow','Padang lamun'),
    source:'https://www.worldwildlife.org/species/dugong/',
    nodes:[l('Seagrass','Lamun'),l('Dugong','Dugong')],
    note:l('Dugongs graze on seagrass. A change in the meadow can alter the food available to them.','Dugong merumput pada lamun. Perubahan padang lamun dapat memengaruhi makanan yang tersedia.'),
  },
  reef:{
    label:l('Coral reef','Terumbu karang'),
    source:'https://www.fisheries.noaa.gov/species/hawksbill-turtle',
    nodes:[l('Reef sponges','Spons terumbu'),l('Hawksbill turtle','Penyu sisik')],
    note:l('Hawksbill turtles often forage on sponges. This is one feeding link within a larger reef web.','Penyu sisik sering mencari makan pada spons. Ini salah satu hubungan makan dalam jaring terumbu yang lebih luas.')
  }
};
export const habitatExercises={
  reef:{
    label:l('Coral reef','Terumbu karang'),
    question:l('Which feature creates shelter for many small reef animals?','Struktur apa yang menjadi tempat berlindung banyak hewan kecil di terumbu?'),
    options:[l('Branching coral','Karang bercabang'),l('Open sand','Pasir terbuka'),l('Surface waves','Ombak permukaan')], answer:0,
    reason:l('Branches create spaces that small animals can occupy.','Cabang membentuk ruang yang dapat ditempati hewan kecil.')
  },
  mangrove:{
    label:l('Mangrove','Mangrove'),
    question:l('What can provide shelter for young animals along mangrove shores?','Apa yang dapat melindungi hewan muda di pesisir mangrove?'),
    options:[l('Deep open water','Laut dalam terbuka'),l('Mangrove roots','Akar mangrove'),l('Bare rock','Batu tanpa celah')], answer:1,
    reason:l('The tangled roots create protected spaces along the shore.','Akar yang rapat membentuk ruang terlindung di sepanjang pesisir.')
  },
  seagrass:{
    label:l('Seagrass','Lamun'),
    question:l('Which animal in the atlas grazes on seagrass?','Hewan mana dalam atlas yang merumput pada lamun?'),
    options:[l('Manta ray','Pari manta'),l('Marine iguana','Iguana laut'),l('Dugong','Dugong')], answer:2,
    reason:l('Dugongs feed on seagrass growing in shallow water.','Dugong memakan lamun yang tumbuh di perairan dangkal.')
  }
};
export function newLabState() {
  return {module:'heat',anomaly:1.5,weeks:4,chain:'plankton',removed:null,habitat:'reef',answer:null,region:'raja-ampat',fieldAnswer:null};
}
export function heatExposure(anomaly,weeks) {
  return Math.max(0,Math.min(4,Number(anomaly)||0))*Math.max(0,Math.min(12,Number(weeks)||0));
}
export function fieldExercise(records) {
  const rows=(records||[]).filter(r=>Number.isFinite(r.lat)&&Number.isFinite(r.lon)).slice(0,4);
  if (!rows.length) return {rows,choices:[],answer:null};
  const choices=[...new Set(rows.map(r=>r.lat))].sort((a,b)=>a-b);
  return {rows,choices,answer:Math.max(...choices)};
}
const text={
  title:l('Interactive Biology Lab','Lab Biologi Interaktif'),
  intro:l('Explore marine ecology with small, guided thought experiments and real occurrence records.','Jelajahi ekologi laut melalui eksperimen pikiran terpandu dan catatan pengamatan nyata.'),
  temp:l('Temperature anomaly','Anomali suhu'), duration:l('Duration','Durasi'), weeks:l('weeks','minggu'),
  exposure:l('Illustrative heat exposure','Paparan panas ilustratif'),
  heatNote:l('This simple exercise multiplies positive temperature anomaly by weeks. It is not NOAA Degree Heating Weeks or a prediction of bleaching. Coral responses also depend on local conditions.','Latihan sederhana ini mengalikan anomali suhu positif dengan jumlah minggu. Hasilnya bukan Degree Heating Weeks NOAA atau prediksi pemutihan. Respons karang juga bergantung pada kondisi setempat.'),
  heatExplain:l('Heat stress can disrupt the relationship between corals and their symbiotic algae. Recovery depends on the severity and duration of stress and other conditions.','Stres panas dapat mengganggu hubungan karang dengan alga simbionnya. Pemulihan bergantung pada tingkat dan durasi stres serta kondisi lain.'),
  foodNote:l('Select a link to consider what happens when food becomes less available. Arrows follow the direction of food energy.','Pilih organisme untuk memikirkan dampak ketika makanan berkurang. Panah mengikuti arah aliran energi makanan.'),
  selected:l('Selected organism','Organisme terpilih'),
  foodFeedback:l('A reduction can affect organisms that depend on this food source. Real food webs include alternative pathways.','Penurunan dapat memengaruhi organisme yang bergantung pada sumber makanan ini. Jaring makanan nyata memiliki jalur alternatif.'),
  endFeedback:l('A decline in a consumer may change pressure on its food sources. The outcome depends on the wider web.','Penurunan konsumen dapat mengubah tekanan pada sumber makanannya. Hasilnya bergantung pada jaring yang lebih luas.'),
  right:l('Correct.','Benar.'), wrong:l('Try another answer.','Coba jawaban lain.'),
  region:l('Study region','Wilayah studi'), fieldQ:l('Which displayed latitude is farthest north?','Lintang mana yang paling utara pada tabel?'),
  fieldNote:l('These are rounded OBIS sample coordinates. Positive latitude is north; negative latitude is south. Records reflect sampling effort and cannot establish abundance.','Koordinat sampel OBIS ini dibulatkan. Lintang positif berada di utara dan lintang negatif di selatan. Catatan mencerminkan upaya pengamatan dan tidak menunjukkan kelimpahan.'),
  empty:l('No bundled records are available for this region. Choose another region.','Tidak ada catatan tersimpan untuk wilayah ini. Pilih wilayah lain.'),
  source:l('Source','Sumber'), latitude:l('Latitude','Lintang'), longitude:l('Longitude','Bujur'), species:l('Species','Spesies')
};
const tr=(key,lang)=>pick(text[key],lang);
export function heatResult(state,lang) {
  const value=heatExposure(state.anomaly,state.weeks);
  const fade=Math.min(1,value/24);
  const color=[185,143,102].map((v,i)=>Math.round(v+([235,229,206][i]-v)*fade));
  const branches=['M150 171 Q147 107 153 40','M150 133 Q115 115 105 70','M153 110 Q183 90 194 55','M116 104 Q95 101 83 84','M161 137 Q191 125 218 94','M143 149 Q111 147 94 127'];
  return '<div class="heat-exercise-result"><svg viewBox="0 0 300 205" role="img" aria-label="'+tr('exposure',lang)+'">'+
    '<ellipse cx="150" cy="180" rx="72" ry="12" fill="#776d50"/>'+
    '<g fill="none" stroke="rgb('+color.join(',')+')" stroke-width="12" stroke-linecap="round">'+branches.map(d=>'<path d="'+d+'"/>').join('')+'</g></svg>'+
    '<div><span class="eyebrow">'+tr('exposure',lang)+'</span><strong>'+value.toFixed(1)+' °C·'+tr('weeks',lang)+'</strong><p>'+tr('heatExplain',lang)+'</p></div></div>'+
    '<p class="subtle">'+tr('heatNote',lang)+'</p>'+
    '<a class="text-link" href="https://oceanservice.noaa.gov/facts/coral_bleach.html" target="_blank" rel="noreferrer">'+tr('source',lang)+' ↗</a>';
}
export function labPage(state,lang,regions) {
  return '<section class="wrap inner-page"><div class="page-heading"><div><div class="eyebrow"><span class="signal"></span>LAB / ECOLOGY</div><h1>'+tr('title',lang)+'</h1></div><p>'+tr('intro',lang)+'</p></div>'+
    '<div class="lab-tabs" role="group" aria-label="'+tr('title',lang)+'">'+Object.entries(labModules).map(([k,v])=>
      '<button type="button" data-lab-module="'+k+'" aria-pressed="'+(state.module===k)+'">'+pick(v,lang)+'</button>').join('')+'</div>'+
    '<div id="lab-content">'+labContent(state,lang,regions)+'</div></section>';
}
export function labContent(state,lang,regions,samples=null) {
  if (state.module==='heat') return '<section class="paper-panel lab-panel"><div class="lab-layout"><div>'+
    '<label class="lab-range"><span>'+tr('temp',lang)+' <output id="lab-temp-value">'+Number(state.anomaly).toFixed(1)+' °C</output></span>'+
    '<input type="range" id="lab-temp" min="-1" max="4" step="0.5" value="'+state.anomaly+'"></label>'+
    '<label class="lab-range"><span>'+tr('duration',lang)+' <output id="lab-weeks-value">'+state.weeks+' '+tr('weeks',lang)+'</output></span>'+
    '<input type="range" id="lab-weeks" min="0" max="12" step="1" value="'+state.weeks+'"></label>'+
    '</div><div id="heat-result" aria-live="polite">'+heatResult(state,lang)+'</div></div></section>';
  if (state.module==='food') {
    const chain=chains[state.chain]||chains.plankton;
    return '<section class="paper-panel lab-panel"><div class="guide-options">'+Object.entries(chains).map(([k,v])=>
      '<button type="button" data-lab-chain="'+k+'" aria-pressed="'+(state.chain===k)+'">'+pick(v.label,lang)+'</button>').join('')+'</div>'+
      '<p>'+tr('foodNote',lang)+'</p><div class="food-chain">'+chain.nodes.map((n,i)=>
        (i?'<span aria-hidden="true">→</span>':'')+'<button type="button" data-lab-node="'+i+'" aria-pressed="'+(state.removed===i)+'">'+pick(n,lang)+'</button>').join('')+'</div>'+
      '<p>'+pick(chain.note,lang)+'</p><div class="guide-description" aria-live="polite">'+
      (state.removed===null?'': '<strong>'+tr('selected',lang)+' · '+pick(chain.nodes[state.removed],lang)+'</strong><p>'+tr(state.removed===chain.nodes.length-1?'endFeedback':'foodFeedback',lang)+'</p>')+'</div>'+
      '<a class="text-link" href="'+chain.source+'" target="_blank" rel="noreferrer">'+tr('source',lang)+' ↗</a></section>';
  }
  if (state.module==='habitat') {
    const h=habitatExercises[state.habitat]||habitatExercises.reef;
    return '<section class="paper-panel lab-panel"><div class="guide-options">'+Object.entries(habitatExercises).map(([k,v])=>
      '<button type="button" data-lab-habitat="'+k+'" aria-pressed="'+(state.habitat===k)+'">'+pick(v.label,lang)+'</button>').join('')+'</div>'+
      '<h2>'+pick(h.question,lang)+'</h2><div class="lab-answers">'+h.options.map((o,i)=>
        '<button type="button" data-lab-answer="'+i+'" aria-pressed="'+(state.answer===i)+'">'+pick(o,lang)+'</button>').join('')+'</div>'+
      '<p role="status">'+(state.answer===null?'':state.answer===h.answer?tr('right',lang)+' '+pick(h.reason,lang):tr('wrong',lang))+'</p></section>';
  }
  return fieldContent(state,lang,regions,samples);
}
export function fieldContent(state,lang,regions,samples) {
  const exercise=fieldExercise(samples?.[state.region]?.records);
  return '<section class="paper-panel lab-panel"><label class="search-label"><span>'+tr('region',lang)+'</span>'+
    '<select id="lab-region">'+regions.map(r=>'<option value="'+r.id+'" '+(state.region===r.id?'selected':'')+'>'+esc(r.name)+'</option>').join('')+'</select></label>'+
    '<p class="subtle">'+tr('fieldNote',lang)+'</p>'+
    (!samples?'<p role="status">'+(lang?'Memuat catatan…':'Loading records…')+'</p>':!exercise.rows.length?'<p>'+tr('empty',lang)+'</p>':
      '<div class="table-scroll"><table class="lab-table"><thead><tr><th>'+tr('species',lang)+'</th><th>'+tr('latitude',lang)+'</th><th>'+tr('longitude',lang)+'</th></tr></thead><tbody>'+
      exercise.rows.map(r=>'<tr><td><a href="https://api.obis.org/v3/occurrence/'+encodeURIComponent(r.id)+'" target="_blank" rel="noreferrer"><i>'+esc(r.name)+'</i> ↗</a></td><td>'+r.lat+'</td><td>'+r.lon+'</td></tr>').join('')+'</tbody></table></div>'+
      '<h2>'+tr('fieldQ',lang)+'</h2><div class="lab-answers">'+exercise.choices.map(n=>
        '<button type="button" data-lab-field="'+n+'" aria-pressed="'+(state.fieldAnswer===n)+'">'+n+'°</button>').join('')+'</div>'+
      '<p role="status">'+(state.fieldAnswer===null?'':tr(state.fieldAnswer===exercise.answer?'right':'wrong',lang))+'</p>')+'</section>';
}
