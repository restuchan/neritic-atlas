import { habitats, defaultScenario, normalizeScenario, simulateEcosystem, coralExposure, scenarioSummary } from './lab-simulation.js';
import { foodWebs, downstream, challenges, RESEARCH_KEY, normalizeResearch, researchMarkdown } from './lab-research.js';
import { linePlot, plotLegend, webDiagram } from './lab-plots.js';
import { selectSeries, seriesCsv } from './series.js';
import { mountSpecimen } from './viewer.js';

const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const words={
  ecosystem:['Ecosystem studio','Studio ekosistem'],stress:['Coral heat','Panas karang'],
  expedition:['Field expedition','Ekspedisi lapangan'],data:['Ocean data','Data laut'],
  challenges:['Challenges','Tantangan'],research:['Research notebook','Buku riset']
};
const tabs=Object.keys(words);
const button=(attr,value,label,pressed=false)=>'<button type="button" '+attr+'="'+esc(value)+'" aria-pressed="'+pressed+'">'+esc(label)+'</button>';
const option=(value,label,selected)=>'<option value="'+esc(value)+'" '+(selected?'selected':'')+'>'+esc(label)+'</option>';
const panel=(title,body,cls='')=>'<section class="adv-panel '+cls+'"><h2>'+title+'</h2>'+body+'</section>';
const field=(label,control)=>'<label class="adv-field"><span>'+label+'</span>'+control+'</label>';
const note=s=>'<p class="adv-note">'+s+'</p>';
const link=(url,label)=>'<a class="adv-link" href="'+esc(url)+'" '+(url.startsWith('#')?'':'target="_blank" rel="noreferrer"')+'>'+esc(label)+(url.startsWith('#')?' →':' ↗')+'</a>';
function download(content,type,name) {
  const url=URL.createObjectURL(new Blob([content],{type})), a=document.createElement('a');
  a.href=url; a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export function createAdvancedState(storage) {
  let entries=[], persistent=true;
  try { entries=normalizeResearch(JSON.parse(storage.getItem(RESEARCH_KEY)||'null')); } catch { persistent=false; }
  return {tab:'ecosystem',scenario:defaultScenario(),month:12,speed:1,webNode:0,anomaly:1.5,weeks:4,
    region:'raja-ampat',record:0,mission:0,missionAnswer:null,station:'west-papua',compare:'',metric:'dhw',period:24,
    challenge:0,answers:{},entries,persistent,draft:{question:'',prediction:'',notes:''},editing:null};
}
export function expeditionMission(records,mission) {
  const rows=(records||[]).filter(r=>Number.isFinite(r.lat)&&Number.isFinite(r.lon)).slice(0,6);
  if (!rows.length) return {rows,choices:[],answer:null};
  if (mission===0) {
    const choices=[...new Set(rows.map(r=>r.lat))].sort((a,b)=>a-b);
    return {rows,choices,answer:Math.max(...choices)};
  }
  if (mission===1) {
    const choices=[...new Set(rows.map(r=>r.date?.slice(0,10)).filter(Boolean))].sort();
    return {rows,choices,answer:choices[0]??null};
  }
  const count=new Set(rows.map(r=>r.name)).size;
  return {rows,choices:Array.from({length:rows.length},(_,i)=>i+1),answer:count};
}
export function mountAdvancedLab(root,lang,regions,state,loadSamples,loadHeat) {
  const tr=(en,id)=>lang?id:en, p=a=>a[lang], $=s=>root.querySelector(s);
  let viewer=null,timer=null,disposed=false,samples=null,stations=null,sampleError=false,heatError=false;
  const stop=()=>{if(timer!==null) clearInterval(timer);timer=null;};
  const destroyViewer=()=>{viewer?.destroy();viewer=null;};
  const save=()=>{
    try { storage().setItem(RESEARCH_KEY,JSON.stringify(state.entries));state.persistent=true; }
    catch { state.persistent=false; }
  };
  function storage() { return window.localStorage; }
  function range(key,label,value,min,max,step,unit='') {
    return field(label+' <output id="adv-out-'+key+'">'+value+unit+'</output>',
      '<input type="range" data-adv-range="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+value+'"/>');
  }
  function habitatSelect() {
    return field(tr('Habitat','Habitat'),'<select data-adv-select="habitat">'+Object.entries(habitats).map(([k,h])=>option(k,p(h.name),k===state.scenario.habitat)).join('')+'</select>');
  }
  function ecosystem() {
    const h=habitats[state.scenario.habitat];
    return '<div class="adv-workspace"><div>'+panel(tr('Scenario controls','Kontrol skenario'),
      habitatSelect()+range('pressure',tr('Environmental pressure','Tekanan lingkungan'),state.scenario.pressure,0,100,1)+
      range('recovery',tr('Recovery capacity','Kapasitas pemulihan'),state.scenario.recovery,0,100,1)+
      range('food',tr('Food availability','Ketersediaan makanan'),state.scenario.food,0,100,1)+
      '<button type="button" class="adv-action" data-adv-reset>'+tr('Reset scenario','Atur ulang skenario')+'</button>'+
      note(tr('Controls are relative teaching inputs from 0 to 100.','Kontrol adalah masukan relatif untuk pembelajaran dari 0 hingga 100.')),'adv-controls')+
      panel(tr('Specimen reference','Referensi spesimen'),
        '<div class="adv-stage specimen-stage"><canvas tabindex="0" role="img" aria-label="'+esc(p(h.name))+' 3D"></canvas></div>'+
        '<div class="adv-actions">'+button('data-adv-view','side',tr('Perspective','Perspektif'))+
        button('data-adv-view','top',tr('Top','Atas'))+
        '<button type="button" data-adv-zoom="1" aria-label="'+tr('Zoom in','Perbesar')+'">+</button>'+
        '<button type="button" data-adv-zoom="-1" aria-label="'+tr('Zoom out','Perkecil')+'">−</button></div>'+
        note(tr('Illustrative museum specimen. Drag to orbit.','Spesimen ilustratif museum. Seret untuk memutar.'))+
        link('#/museum',tr('Open museum','Buka museum')),'adv-specimen')+'</div><div>'+
      panel(tr('Ecosystem over time','Ekosistem sepanjang waktu'),
        '<div class="adv-plot-head"><span class="adv-kicker">MODEL / 24 '+tr('MONTHS','BULAN')+'</span><span id="adv-month-label"></span></div>'+
        '<div id="adv-plot"></div><div id="adv-readout" class="adv-readout"></div>'+
        range('month',tr('Time step','Langkah waktu'),state.month,0,24,1,tr(' mo',' bln'))+
        '<div class="adv-actions"><button type="button" class="adv-action" data-adv-play></button>'+
        field(tr('Playback speed','Kecepatan putar'),'<select data-adv-select="speed">'+[.5,1,2].map(v=>option(v,v+'×',v===state.speed)).join('')+'</select>')+
        '<button type="button" data-adv-rewind>'+tr('Rewind','Kembali ke awal')+'</button></div>'+
        note(tr('Relative indices from an illustrative model. The rates are teaching assumptions and cannot forecast a real ecosystem.','Indeks relatif dari model ilustratif. Lajunya merupakan asumsi pembelajaran dan tidak dapat meramalkan ekosistem nyata.')),'adv-chart-panel')+
      panel(tr('Food web explorer','Penjelajah jaring makanan'),'<div id="adv-web"></div>'+
        note(tr('Arrows follow energy from food to consumer. Select an organism to trace its downstream links. Real webs contain more connections.','Panah mengikuti energi dari makanan ke konsumen. Pilih organisme untuk menelusuri hubungan lanjutannya. Jaring nyata memiliki lebih banyak hubungan.'))+
        link(h.source,tr('Habitat background','Latar belakang habitat')),'adv-web-panel')+'</div></div>';
  }
  function updateEcosystem(updateWeb=false) {
    if (!$('#adv-plot')) return;
    const rows=simulateEcosystem(state.scenario), base=simulateEcosystem({...defaultScenario(),habitat:state.scenario.habitat});
    const names=habitats[state.scenario.habitat].guilds.map(p), keys=['resource','consumer','predator'];
    const series=keys.map((k,i)=>({name:names[i],values:rows.map(r=>r[k])}));
    const baseline={name:tr('Reference resource','Sumber acuan'),values:base.map(r=>r.resource),color:'#788c84',dashed:true};
    $('#adv-plot').innerHTML=linePlot([...series,baseline],{labels:rows.map((r,i)=>i%6===0?i:null),marker:state.month,
      description:tr('Relative ecosystem indices by month','Indeks relatif ekosistem per bulan')})+plotLegend([...series,baseline]);
    $('#adv-month-label').textContent=tr('Month ','Bulan ')+state.month;
    $('#adv-readout').innerHTML=keys.map((k,i)=>'<div><span>'+esc(names[i])+'</span><strong>'+Math.round(rows[state.month][k])+'</strong></div>').join('');
    $('#adv-out-month').textContent=state.month+tr(' mo',' bln');
    $('[data-adv-range="month"]').value=state.month;
    const play=$('[data-adv-play]');
    play.textContent=timer===null?tr('Play timeline','Putar linimasa'):tr('Pause timeline','Jeda linimasa');
    play.setAttribute('aria-pressed',String(timer!==null));
    if (!updateWeb) return;
    const web=foodWebs[state.scenario.habitat], affected=downstream(web,state.webNode);
    $('#adv-web').innerHTML=webDiagram({nodes:web.nodes.map(p),links:web.links},state.webNode,affected)+
      '<div class="adv-actions adv-node-buttons">'+web.nodes.map((n,i)=>button('data-adv-node',i,p(n),state.webNode===i)).join('')+'</div>'+
      '<p class="adv-result" role="status">'+(affected.length?
        tr('Potential downstream links','Hubungan lanjutan potensial')+' · '+affected.map(i=>esc(p(web.nodes[i]))).join(', '):
        tr('No downstream consumer is shown for this node.','Tidak ada konsumen lanjutan yang ditampilkan untuk simpul ini.'))+'</p>';
  }
  function coral() {
    return '<div class="adv-workspace"><div>'+panel(tr('Heat controls','Kontrol panas'),
      range('anomaly',tr('Temperature anomaly','Anomali suhu'),state.anomaly,0,4,.25,' °C')+
      range('weeks',tr('Exposure duration','Durasi paparan'),state.weeks,0,12,1,tr(' wk',' mgg'))+
      '<button type="button" class="adv-action" data-adv-coral-reset>'+tr('Reset exposure','Atur ulang paparan')+'</button>'+
      note(tr('Change the intensity and duration to explore cumulative exposure.','Ubah intensitas dan durasi untuk menjelajahi paparan kumulatif.')),'adv-controls')+
      '</div><div>'+panel(tr('Coral heat exposure','Paparan panas karang'),
      '<div id="adv-coral-art" class="adv-coral-art"></div><div id="adv-coral-value" class="adv-coral-value"></div>'+
      '<div id="adv-coral-plot"></div>'+
      note(tr('This illustration multiplies positive anomaly by weeks. Color is schematic. It does not calculate NOAA Degree Heating Weeks or predict bleaching.','Ilustrasi mengalikan anomali positif dengan jumlah minggu. Warna bersifat skematis. Ini tidak menghitung Degree Heating Weeks NOAA atau memprediksi pemutihan.'))+
      link('https://oceanservice.noaa.gov/facts/coral_bleach.html',tr('NOAA on coral bleaching','NOAA tentang pemutihan karang')),'adv-chart-panel')+'</div></div>';
  }
  function updateCoral() {
    if (!$('#adv-coral-plot')) return;
    const rows=coralExposure(state.anomaly,state.weeks), value=rows.at(-1).exposure;
    const fade=Math.min(1,value/24), rgb=[178,119,78].map((c,i)=>Math.round(c+([235,226,197][i]-c)*fade));
    $('#adv-coral-art').innerHTML='<svg viewBox="0 0 440 180" role="img" aria-label="'+tr('Schematic branching coral','Skema karang bercabang')+'">'+
      '<defs><linearGradient id="adv-coral-shade" x2="0" y2="1"><stop stop-color="rgb('+rgb.join(',')+')"/><stop offset="1" stop-color="#866344"/></linearGradient></defs>'+
      '<ellipse cx="220" cy="156" rx="103" ry="12" fill="#899786"/>'+
      '<g fill="none" stroke="url(#adv-coral-shade)" stroke-linecap="round" stroke-linejoin="round" stroke-width="12">'+
      ['M220 149 Q216 100 220 32','M216 116 Q181 97 176 54','M191 92 Q160 87 151 65','M220 95 Q250 76 258 41',
       'M237 83 Q267 86 287 64','M211 133 Q171 123 146 101','M178 121 Q151 128 129 115',
       'M222 130 Q265 120 285 96','M263 117 Q289 124 310 108','M199 107 Q188 80 195 63'].map(d=>'<path d="'+d+'"/>').join('')+'</g></svg>';
    $('#adv-coral-value').innerHTML='<span>'+tr('Illustrative exposure','Paparan ilustratif')+'</span><strong>'+value.toFixed(2)+' °C·'+tr('weeks','minggu')+'</strong>';
    const max=Math.max(4,Math.ceil(value/4)*4);
    $('#adv-coral-plot').innerHTML=linePlot([{values:rows.map(r=>r.exposure)}],{max,labels:rows.map((r,i)=>i%3===0?i:null),
      description:tr('Cumulative illustrative exposure by week','Paparan kumulatif ilustratif per minggu')});
    $('#adv-out-anomaly').textContent=state.anomaly+' °C';
    $('#adv-out-weeks').textContent=state.weeks+tr(' wk',' mgg');
  }
  function expedition() {
    const region=regions.find(r=>r.id===state.region)||regions[0];
    const mission=expeditionMission(samples?.[region.id]?.records,state.mission), rows=mission.rows;
    const controls=field(tr('Study region','Wilayah studi'),'<select data-adv-select="region">'+regions.map(r=>option(r.id,r.name,r.id===region.id)).join('')+'</select>');
    const intro=note(tr('Bundled OBIS occurrence samples are rounded to 0.1°. Records reflect observation effort and cannot establish abundance.','Sampel keberadaan OBIS dibulatkan ke 0,1°. Catatan mencerminkan upaya pengamatan dan tidak menunjukkan kelimpahan.'));
    if (!samples) return panel(tr('Field station','Pos lapangan'),controls+note(sampleError?
      tr('Samples could not be loaded.','Sampel tidak dapat dimuat.'):tr('Loading samples…','Memuat sampel…'))+
      (sampleError?'<button type="button" data-adv-retry="samples">'+tr('Try again','Coba lagi')+'</button>':''));
    if (!rows.length) return panel(tr('Field station','Pos lapangan'),controls+note(tr('No bundled records for this region. Select another region.','Tidak ada catatan tersimpan untuk wilayah ini. Pilih wilayah lain.'))+intro);
    const active=Math.min(state.record,rows.length-1), [west,south,east,north]=region.bounds;
    const points=rows.map((r,i)=>{
      const x=35+(r.lon-west)/(east-west)*570,y=15+(north-r.lat)/(north-south)*180;
      if (x<35||x>605||y<15||y>195) return '';
      return '<circle cx="'+x+'" cy="'+y+'" r="'+(i===active?8:5)+'" class="'+(i===active?'active':'')+'"/>';
    }).join('');
    const grid=Array.from({length:5},(_,i)=>'<path d="M'+(35+i*142.5)+' 15v180M35 '+(15+i*45)+'h570"/>').join('');
    const questions=[tr('Which latitude is farthest north?','Lintang mana paling utara?'),tr('Which date is earliest?','Tanggal mana paling awal?'),tr('How many distinct species are shown?','Berapa spesies berbeda yang ditampilkan?')];
    const table='<div class="adv-table-wrap"><table class="adv-table"><thead><tr><th>'+tr('Species','Spesies')+'</th><th>'+tr('Latitude','Lintang')+'</th><th>'+tr('Longitude','Bujur')+'</th><th>'+tr('Date','Tanggal')+'</th></tr></thead><tbody>'+
      rows.map((r,i)=>'<tr class="'+(i===active?'active':'')+'"><td><button type="button" data-adv-record="'+i+'">'+esc(r.name)+'</button></td><td>'+r.lat+'°</td><td>'+r.lon+'°</td><td>'+esc(r.date?.slice(0,10))+'</td></tr>').join('')+'</tbody></table></div>';
    const feedback=state.missionAnswer===null?'':state.missionAnswer===String(mission.answer)?
      tr('Correct. Check the matching rows above.','Benar. Periksa baris yang sesuai di atas.'):tr('Try again using the displayed records.','Coba lagi dengan catatan yang ditampilkan.');
    return '<div class="adv-workspace"><div>'+panel(tr('Field station','Pos lapangan'),controls+
      '<svg class="adv-coordinates" viewBox="0 0 640 220" role="img" aria-label="'+tr('Sample coordinates within the study window','Koordinat sampel dalam area studi')+'"><rect x="35" y="15" width="570" height="180"/><g>'+grid+'</g><g class="adv-points">'+points+'</g>'+
      '<text x="35" y="212">'+west+'°</text><text x="605" y="212" text-anchor="end">'+east+'°</text><text x="31" y="18" text-anchor="end">'+north+'°</text><text x="31" y="195" text-anchor="end">'+south+'°</text></svg>'+
      table+'<p class="adv-result">'+esc(rows[active].dataset)+' · '+link('https://obis.org/dataset/'+encodeURIComponent(rows[active].datasetId),tr('Dataset','Dataset'))+'</p>'+intro,'adv-chart-panel')+
      '</div><div>'+panel(tr('Expedition task','Tugas ekspedisi'),'<span class="adv-kicker">'+tr('TASK ','TUGAS ')+(state.mission+1)+' / 3</span><h3>'+questions[state.mission]+'</h3>'+
      '<div class="adv-actions">'+mission.choices.map(v=>button('data-adv-answer',v,v,state.missionAnswer===String(v))).join('')+'</div>'+
      '<p class="adv-result" role="status">'+feedback+'</p>'+
      '<button type="button" class="adv-action" data-adv-next-mission '+(state.missionAnswer!==String(mission.answer)?'disabled':'')+'>'+tr('Next task','Tugas berikutnya')+'</button>','adv-controls')+'</div></div>';
  }
  function oceanData() {
    if (!stations) return panel(tr('Ocean data','Data laut'),note(heatError?
      tr('The NOAA snapshot could not be loaded.','Snapshot NOAA tidak dapat dimuat.'):tr('Loading NOAA observations…','Memuat pengamatan NOAA…'))+
      (heatError?'<button type="button" data-adv-retry="heat">'+tr('Try again','Coba lagi')+'</button>':''));
    const sel=selectSeries(stations,state.station,state.compare,state.metric,state.period);
    const values=sel.series.flatMap(s=>s.values.filter(Boolean).map(v=>v.value)).filter(Number.isFinite);
    const unit=state.metric==='dhw'?tr('°C·weeks','°C·minggu'):'°C';
    const metricName=state.metric==='dhw'?tr('Heat stress (DHW)','Stres panas (DHW)'):tr('Sea surface temperature','Suhu permukaan laut');
    const controls=field(tr('Primary station','Stasiun utama'),'<select data-adv-select="station">'+stations.map(s=>option(s.id,s.name,s.id===state.station)).join('')+'</select>')+
      field(tr('Compare with','Bandingkan dengan'),'<select data-adv-select="compare">'+option('',tr('None','Tidak ada'),!state.compare)+stations.filter(s=>s.id!==state.station).map(s=>option(s.id,s.name,s.id===state.compare)).join('')+'</select>')+
      field(tr('Measure','Ukuran'),'<select data-adv-select="metric">'+option('dhw',tr('Heat stress (DHW)','Stres panas (DHW)'),state.metric==='dhw')+option('sst',tr('Sea surface temperature','Suhu permukaan laut'),state.metric==='sst')+'</select>')+
      field(tr('Period','Periode'),'<select data-adv-select="period">'+[12,24].map(v=>option(v,v+tr(' months',' bulan'),v===state.period)).join('')+'</select>');
    const series=sel.series.map(s=>({name:s.name,values:s.values.map(v=>v?.value??null)}));
    const min=state.metric==='dhw'?0:Math.floor(Math.min(...values,25)-1);
    const max=Math.max(min+1,Math.ceil(Math.max(...values,0)+1));
    const plot=values.length?linePlot(series,{min,max,labels:sel.months.map((m,i)=>i%6===0||i===sel.months.length-1?m:null),
      description:metricName+' '+unit})+plotLegend(series):note(tr('No observations in this period.','Tidak ada pengamatan pada periode ini.'));
    const table='<details class="adv-details"><summary>'+tr('Inspect monthly values','Periksa nilai bulanan')+'</summary><div class="adv-table-wrap"><table class="adv-table"><thead><tr><th>'+tr('Month','Bulan')+'</th>'+
      sel.series.map(s=>'<th>'+esc(s.name)+'</th>').join('')+'</tr></thead><tbody>'+
      sel.months.map((m,i)=>'<tr><td>'+m+'</td>'+sel.series.map(s=>'<td>'+(s.values[i]?s.values[i].value+' '+unit+' · '+s.values[i].days+tr(' days',' hari'):'—')+'</td>').join('')+'</tr>').reverse().join('')+'</tbody></table></div></details>';
    return '<div class="adv-workspace"><div>'+panel(tr('Data controls','Kontrol data'),controls+
      '<button type="button" class="adv-action" data-adv-csv>'+tr('Download CSV','Unduh CSV')+'</button>','adv-controls')+
      '</div><div>'+panel(metricName,'<div class="adv-plot-head"><span class="adv-kicker">NOAA / '+unit+'</span><span>'+esc(sel.months[0]||'')+' – '+esc(sel.months.at(-1)||'')+'</span></div>'+
      plot+table+note(state.metric==='dhw'?
        tr('Monthly maximum of daily regional Degree Heating Weeks.','Maksimum bulanan Degree Heating Weeks regional harian.'):
        tr('Monthly mean of daily sea surface temperature at the regional 90th-percentile HotSpot.','Rata-rata bulanan suhu permukaan laut harian pada HotSpot persentil ke-90 regional.'))+
      note(tr('Regional satellite values cannot establish bleaching at an individual reef. Missing months are left blank.','Nilai satelit regional tidak memastikan pemutihan di terumbu tertentu. Bulan tanpa data dibiarkan kosong.'))+
      sel.series.map(s=>link(s.source,s.name)).join(' · '),'adv-chart-panel')+'</div></div>';
  }
  function challengePage() {
    const c=challenges[state.challenge], answer=state.answers[state.challenge], done=Object.keys(state.answers).filter(k=>state.answers[k]===challenges[k]?.answer).length;
    const levels=[tr('Foundation','Dasar'),tr('Analysis','Analisis'),tr('Research','Riset')];
    return '<div class="adv-workspace"><div>'+panel(tr('Challenge levels','Tingkat tantangan'),
      '<div class="adv-actions">'+levels.map((v,i)=>button('data-adv-level',i,v,c.level===i)).join('')+'</div>'+
      '<p class="adv-result">'+tr('Completed','Selesai')+' '+done+' / '+challenges.length+'</p>'+
      note(tr('Choose a level and practice interpreting evidence.','Pilih tingkat dan berlatih menafsirkan bukti.')),'adv-controls')+
      '</div><div>'+panel(levels[c.level],'<span class="adv-kicker">'+tr('QUESTION ','PERTANYAAN ')+(state.challenge+1)+' / '+challenges.length+'</span><h3>'+esc(p(c.question))+'</h3>'+
      '<div class="adv-answer-list">'+c.options.map((v,i)=>button('data-adv-challenge-answer',i,p(v),answer===i)).join('')+'</div>'+
      '<p class="adv-result" role="status">'+(answer===undefined?'':
        answer===c.answer?tr('Correct. ','Benar. ')+esc(p(c.reason)):tr('Try another answer.','Coba jawaban lain.'))+'</p>'+
      '<button type="button" class="adv-action" data-adv-next-challenge '+(answer!==c.answer?'disabled':'')+'>'+tr('Next question','Pertanyaan berikutnya')+'</button>','adv-chart-panel')+'</div></div>';
  }
  function researchPage() {
    const s=state.scenario, h=habitats[s.habitat], m=scenarioSummary(s);
    const form='<form data-adv-research-form>'+
      field(tr('Research question','Pertanyaan riset'),'<input name="question" data-adv-draft="question" maxlength="300" required value="'+esc(state.draft.question)+'" placeholder="'+tr('How might pressure affect resources?','Bagaimana tekanan memengaruhi sumber daya?')+'"/>')+
      field(tr('Your prediction','Prediksi Anda'),'<textarea name="prediction" data-adv-draft="prediction" maxlength="500" rows="3" required>'+esc(state.draft.prediction)+'</textarea>')+
      field(tr('Observation notes','Catatan pengamatan'),'<textarea name="notes" data-adv-draft="notes" maxlength="2000" rows="4">'+esc(state.draft.notes)+'</textarea>')+
      '<button class="adv-action" type="submit">'+tr('Save hypothesis','Simpan hipotesis')+'</button></form>';
    const items=state.entries.map(e=>'<article class="adv-entry"><h3>'+esc(e.question)+'</h3><p class="adv-kicker">'+esc(e.created.slice(0,10))+' · '+esc(p(habitats[e.scenario.habitat].name))+'</p>'+
      '<p><strong>'+tr('Prediction','Prediksi')+'</strong> '+esc(e.prediction)+'</p>'+
      '<p>'+tr('Pressure','Tekanan')+' '+e.scenario.pressure+' · '+tr('Recovery','Pemulihan')+' '+e.scenario.recovery+' · '+tr('Food','Makanan')+' '+e.scenario.food+'</p>'+
      '<p>'+tr('Month 24 indices','Indeks bulan 24')+' · '+[e.summary.resource,e.summary.consumer,e.summary.predator].join(' / ')+'</p>'+
      '<button type="button" data-adv-load="'+esc(e.id)+'">'+tr('Open scenario','Buka skenario')+'</button>'+
      '<form data-adv-note-form="'+esc(e.id)+'">'+field(tr('Notes','Catatan'),'<textarea name="notes" maxlength="2000" rows="3">'+esc(e.notes)+'</textarea>')+
      '<div class="adv-actions"><button type="submit">'+tr('Save notes','Simpan catatan')+'</button><button type="button" data-adv-delete="'+esc(e.id)+'">'+tr('Delete','Hapus')+'</button></div></form></article>').join('');
    return '<div class="adv-workspace"><div>'+panel(tr('Hypothesis builder','Penyusun hipotesis'),
      '<p>'+tr('Snapshot of the current ecosystem scenario','Ringkasan skenario ekosistem saat ini')+'</p>'+
      '<div class="adv-snapshot"><strong>'+esc(p(h.name))+'</strong><span>'+tr('Pressure','Tekanan')+' '+s.pressure+' · '+tr('Recovery','Pemulihan')+' '+s.recovery+' · '+tr('Food','Makanan')+' '+s.food+'</span>'+
      '<span>'+tr('Month 24 indices','Indeks bulan 24')+' · '+[m.resource,m.consumer,m.predator].join(' / ')+'</span></div>'+
      '<button type="button" data-adv-tab="ecosystem">'+tr('Edit scenario in ecosystem studio','Ubah skenario di studio ekosistem')+' →</button>'+form,'adv-controls')+
      '</div><div>'+panel(tr('Saved hypotheses','Hipotesis tersimpan'),
      '<div class="adv-actions"><button type="button" data-adv-export '+(!state.entries.length?'disabled':'')+'>'+tr('Export Markdown','Ekspor Markdown')+'</button></div>'+
      note(state.persistent?tr('Saved in this browser on this device.','Tersimpan di browser pada perangkat ini.'):
        tr('Browser storage is unavailable. Entries will last until this page is closed.','Penyimpanan browser tidak tersedia. Entri bertahan hingga halaman ditutup.'))+
      (items||note(tr('No hypotheses saved yet.','Belum ada hipotesis tersimpan.'))),'adv-chart-panel')+'</div></div>';
  }
  function ensureData() {
    if (state.tab==='expedition'&&!samples&&!sampleError&&!samplePending) {
      samplePending=true;
      Promise.resolve().then(loadSamples).then(data=>{samples=data;},()=>{sampleError=true;}).finally(()=>{
        samplePending=false;if (!disposed&&state.tab==='expedition') render();
      });
    }
    if (state.tab==='data'&&!stations&&!heatError&&!heatPending) {
      heatPending=true;
      Promise.resolve().then(loadHeat).then(data=>{stations=data;},()=>{heatError=true;}).finally(()=>{
        heatPending=false;if (!disposed&&state.tab==='data') render();
      });
    }
  }
  let samplePending=false,heatPending=false;
  function render() {
    if (disposed) return;
    destroyViewer();
    const content={ecosystem,stress:coral,expedition,data:oceanData,challenges:challengePage,research:researchPage}[state.tab]();
    root.innerHTML='<section class="wrap inner-page adv-lab"><div class="page-heading"><div><div class="eyebrow"><span class="signal"></span>NERITIC / LAB</div><h1>'+
      tr('Interactive Biology Lab','Lab Biologi Interaktif')+'</h1></div><p>'+
      tr('Explore marine systems, investigate observations and document your own hypotheses.','Jelajahi sistem laut, teliti pengamatan, dan dokumentasikan hipotesis Anda.')+'</p></div>'+
      '<nav class="lab-tabs adv-tabs" aria-label="'+tr('Lab sections','Bagian lab')+'">'+tabs.map(k=>button('data-adv-tab',k,p(words[k]),state.tab===k)).join('')+'</nav>'+
      '<div class="adv-content">'+content+'</div><div class="adv-footer">'+
      link('#/lab-basics',tr('Original guided exercises','Latihan terpandu sebelumnya'))+'</div></section>';
    if (state.tab==='ecosystem') {
      updateEcosystem(true);
      const h=habitats[state.scenario.habitat], canvas=$('.adv-stage canvas');
      if (canvas) viewer=mountSpecimen(canvas,h.specimen);
    }
    if (state.tab==='stress') updateCoral();
    ensureData();
  }
  function focusButton(selector) { $(selector)?.focus({preventScroll:true}); }
  function start() {
    if (state.month>=24) state.month=0;
    timer=setInterval(()=>{
      state.month=Math.min(24,state.month+1);
      if (state.month===24) stop();
      updateEcosystem();
    },800/state.speed);
    updateEcosystem();
  }
  function click(e) {
    const b=e.target.closest('button');
    if (!b||!root.contains(b)) return;
    const d=b.dataset;
    if (d.advTab!==undefined) {
      stop();state.tab=d.advTab;render();focusButton('[data-adv-tab="'+state.tab+'"]');
    } else if (b.hasAttribute('data-adv-reset')) {
      stop();state.scenario=defaultScenario();state.month=12;state.webNode=0;render();
    } else if (b.hasAttribute('data-adv-coral-reset')) {
      state.anomaly=1.5;state.weeks=4;render();
    } else if (b.hasAttribute('data-adv-play')) {
      if (timer===null) start(); else {stop();updateEcosystem();}
    } else if (b.hasAttribute('data-adv-rewind')) {
      stop();state.month=0;updateEcosystem();
    } else if (d.advNode!==undefined) {
      state.webNode=Number(d.advNode);updateEcosystem(true);focusButton('[data-adv-node="'+d.advNode+'"]');
    } else if (d.advView!==undefined) {
      viewer?.view(d.advView);
    } else if (d.advZoom!==undefined) {
      viewer?.zoom(Number(d.advZoom));
    } else if (d.advRecord!==undefined) {
      state.record=Number(d.advRecord);render();focusButton('[data-adv-record="'+d.advRecord+'"]');
    } else if (d.advAnswer!==undefined) {
      state.missionAnswer=d.advAnswer;render();focusButton('[data-adv-answer="'+CSS.escape(d.advAnswer)+'"]');
    } else if (b.hasAttribute('data-adv-next-mission')) {
      state.mission=(state.mission+1)%3;state.missionAnswer=null;render();
    } else if (d.advLevel!==undefined) {
      state.challenge=challenges.findIndex(c=>c.level===Number(d.advLevel));render();focusButton('[data-adv-level="'+d.advLevel+'"]');
    } else if (d.advChallengeAnswer!==undefined) {
      state.answers[state.challenge]=Number(d.advChallengeAnswer);render();focusButton('[data-adv-challenge-answer="'+d.advChallengeAnswer+'"]');
    } else if (b.hasAttribute('data-adv-next-challenge')) {
      state.challenge=(state.challenge+1)%challenges.length;render();
    } else if (d.advRetry!==undefined) {
      if (d.advRetry==='samples') sampleError=false; else heatError=false;
      render();
    } else if (b.hasAttribute('data-adv-csv')&&stations) {
      const selection=selectSeries(stations,state.station,state.compare,state.metric,state.period);
      download(seriesCsv(selection,state.metric),'text/csv;charset=utf-8','neritic-noaa-'+state.metric+'.csv');
    } else if (b.hasAttribute('data-adv-export')) {
      download(researchMarkdown(state.entries,lang),'text/markdown;charset=utf-8','neritic-research.md');
    } else if (d.advLoad!==undefined) {
      const entry=state.entries.find(x=>x.id===d.advLoad);
      if (entry) {
        stop();state.scenario=normalizeScenario(entry.scenario);state.webNode=0;state.tab='ecosystem';render();
        focusButton('[data-adv-tab="ecosystem"]');
      }
    } else if (d.advDelete!==undefined) {
      if (window.confirm(tr('Delete this hypothesis from this browser?','Hapus hipotesis ini dari browser?'))) {
        state.entries=state.entries.filter(x=>x.id!==d.advDelete);save();render();
      }
    }
  }
  function input(e) {
    const d=e.target.dataset;
    if (!d) return;
    if (d.advDraft!==undefined) state.draft[d.advDraft]=e.target.value;
    if (d.advRange===undefined) return;
    const k=d.advRange, value=Number(e.target.value);
    if (['pressure','recovery','food'].includes(k)) {
      state.scenario=normalizeScenario({...state.scenario,[k]:value});
      $('#adv-out-'+k).textContent=value;updateEcosystem();
    } else if (k==='month') {
      stop();state.month=value;updateEcosystem();
    } else if (k==='anomaly'||k==='weeks') {
      state[k]=value;updateCoral();
    }
  }
  function change(e) {
    const k=e.target.dataset?.advSelect;
    if (!k) return;
    const v=e.target.value;
    if (k==='habitat') {
      stop();state.scenario=normalizeScenario({...state.scenario,habitat:v});state.webNode=0;
    } else if (k==='speed') {
      const playing=timer!==null;stop();state.speed=Number(v);if (playing) start();return;
    } else if (k==='region') {
      state.region=v;state.record=0;state.mission=0;state.missionAnswer=null;
    } else if (k==='period') state.period=Number(v);
    else {
      state[k]=v;
      if (k==='station'&&state.compare===v) state.compare='';
    }
    render();focusButton('[data-adv-select="'+k+'"]');
  }
  function submit(e) {
    const form=e.target;
    if (form.hasAttribute('data-adv-research-form')) {
      e.preventDefault();
      const question=state.draft.question.trim(), prediction=state.draft.prediction.trim();
      if (!question||!prediction) return;
      const scenario=normalizeScenario(state.scenario);
      state.entries=normalizeResearch([{id:globalThis.crypto?.randomUUID?.()||String(Date.now())+Math.random(),
        question,prediction,notes:state.draft.notes,created:new Date().toISOString(),scenario},...state.entries]);
      state.draft={question:'',prediction:'',notes:''};save();render();
    } else if (form.hasAttribute('data-adv-note-form')) {
      e.preventDefault();
      const id=form.dataset.advNoteForm, notes=new FormData(form).get('notes');
      state.entries=state.entries.map(x=>x.id===id?{...x,notes:String(notes||'').slice(0,2000)}:x);
      save();render();
    }
  }
  root.addEventListener('click',click);root.addEventListener('input',input);
  root.addEventListener('change',change);root.addEventListener('submit',submit);
  render();
  return {destroy() {
    disposed=true;stop();destroyViewer();
    root.removeEventListener('click',click);root.removeEventListener('input',input);
    root.removeEventListener('change',change);root.removeEventListener('submit',submit);
  }};
}
