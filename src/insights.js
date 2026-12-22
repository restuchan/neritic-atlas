import { heading, esc } from './views.js';
import { icon } from './art.js';
import { selectSeries } from './series.js';

const labels = [
  {
    title:'Ocean insights', intro:'Explore regional satellite observations from NOAA Coral Reef Watch.',
    station:'Virtual station', metric:'Measure', heat:'Heat stress (DHW)', temp:'Sea surface temperature',
    latest:'Latest daily value', history:'Monthly series', data:'View data table', month:'Month',
    days:'Days', unitHeat:'°C-weeks', unitTemp:'°C', source:'Source data', method:'Methodology',
    heatNote:'Monthly maximum of daily Degree Heating Weeks derived from the regional 90th-percentile HotSpot.',
    tempNote:'Monthly mean of daily sea surface temperature at the regional 90th-percentile HotSpot.',
    scope:'Virtual stations cover broad NOAA regions. Values describe satellite-derived conditions and do not establish bleaching at a particular reef.',
    loading:'Loading NOAA series…', error:'The bundled NOAA series could not be loaded.',
    count:'observed days', axis:'Month', table:'Monthly values', compare:'Compare with',
    none:'No comparison', period:'Period', months:'months', export:'Download CSV', missing:'No data'
  },
  {
    title:'Wawasan laut', intro:'Jelajahi pengamatan satelit regional dari NOAA Coral Reef Watch.',
    station:'Stasiun virtual', metric:'Ukuran', heat:'Stres panas (DHW)', temp:'Suhu permukaan laut',
    latest:'Nilai harian terbaru', history:'Deret bulanan', data:'Lihat tabel data', month:'Bulan',
    days:'Hari', unitHeat:'°C-minggu', unitTemp:'°C', source:'Data sumber', method:'Metode',
    heatNote:'Maksimum bulanan Degree Heating Weeks harian dari HotSpot persentil ke-90 regional.',
    tempNote:'Rata-rata bulanan suhu permukaan laut harian pada HotSpot persentil ke-90 regional.',
    scope:'Stasiun virtual mencakup wilayah NOAA yang luas. Nilai satelit menggambarkan kondisi regional dan tidak memastikan pemutihan pada terumbu tertentu.',
    loading:'Memuat deret NOAA…', error:'Deret NOAA tersimpan tidak dapat dimuat.',
    count:'hari pengamatan', axis:'Bulan', table:'Nilai bulanan', compare:'Bandingkan dengan',
    none:'Tanpa perbandingan', period:'Periode', months:'bulan', export:'Unduh CSV', missing:'Tanpa data'
  }
];

export function insightsPage(t,lang) {
  const l=labels[lang];
  return '<section class="wrap inner-page">'+heading(t.eyebrow,l.title,l.intro)+
    '<div id="heat-dashboard" aria-live="polite"><p class="subtle">'+l.loading+'</p></div></section>';
}

function plot(selection,key,l) {
  const width=760,height=280,left=60,right=22,top=22,bottom=48;
  const {months,series}=selection;
  const values=series.flatMap(s=>s.values.filter(Boolean).map(v=>v.value));
  if (!values.length) return '';
  const min=key==='dhw'?0:Math.floor(Math.min(...values)-.5);
  const max=Math.max(min+1,Math.ceil(Math.max(...values)+.5));
  const x=i=>left+i*(width-left-right)/Math.max(1,months.length-1);
  const y=v=>top+(max-v)*(height-top-bottom)/(max-min);
  const ticks=Array.from({length:5},(_,i)=>min+(max-min)*i/4);
  const grid=ticks.map(v=>'<line x1="'+left+'" x2="'+(width-right)+'" y1="'+y(v)+'" y2="'+y(v)+'" class="heat-grid"/>'+
    '<text x="'+(left-10)+'" y="'+(y(v)+4)+'" text-anchor="end">'+Number(v.toFixed(1))+'</text>').join('');
  const lines=series.map((s,j)=>{
    const segments=[]; let segment=[];
    s.values.forEach((v,i)=>{
      if (v) segment.push(x(i)+','+y(v.value));
      else if (segment.length) { segments.push(segment); segment=[]; }
    });
    if (segment.length) segments.push(segment);
    return '<g class="heat-series series-'+j+'">'+segments.map(p=>'<polyline points="'+p.join(' ')+'" class="heat-line"/>').join('')+
      s.values.map((v,i)=>v?'<circle cx="'+x(i)+'" cy="'+y(v.value)+'" r="3.4" class="heat-point"><title>'+esc(s.name+' · '+v.month)+' · '+v.value+'</title></circle>':'').join('')+'</g>';
  }).join('');
  const marks=months.map((m,i)=>(i%4===0||i===months.length-1?'<text x="'+x(i)+'" y="'+(height-20)+'" text-anchor="middle">'+esc(m)+'</text>':'')).join('');
  return '<svg class="heat-plot" viewBox="0 0 '+width+' '+height+'" role="img" aria-label="'+esc(l.history)+'">'+
    grid+lines+marks+'</svg>';
}

export function insightsDashboard(stations,lang,stationId='west-papua',key='dhw',comparison='',period=24) {
  const l=labels[lang], station=stations.find(s=>s.id===stationId)||stations[0];
  const metric=key==='sst'?l.temp:l.heat, unit=key==='sst'?l.unitTemp:l.unitHeat;
  const latest=station.latest[key];
  const selection=selectSeries(stations,station.id,comparison,key,period);
  return '<div class="insights-layout"><div class="paper-panel heat-panel">'+
    '<div class="heat-controls"><label class="search-label"><span>'+l.station+'</span><select id="heat-station">'+
    stations.map(s=>'<option value="'+esc(s.id)+'" '+(s.id===station.id?'selected':'')+'>'+esc(s.name)+'</option>').join('')+'</select></label>'+
    '<label class="search-label"><span>'+l.metric+'</span><select id="heat-metric">'+
    [['dhw',l.heat],['sst',l.temp]].map(([v,n])=>'<option value="'+v+'" '+(v===key?'selected':'')+'>'+n+'</option>').join('')+'</select></label>'+
    '<label class="search-label"><span>'+l.compare+'</span><select id="heat-compare"><option value="">'+l.none+'</option>'+
    stations.filter(s=>s.id!==station.id).map(s=>'<option value="'+esc(s.id)+'" '+(s.id===comparison?'selected':'')+'>'+esc(s.name)+'</option>').join('')+'</select></label>'+
    '<label class="search-label"><span>'+l.period+'</span><select id="heat-period">'+[12,24].map(n=>'<option value="'+n+'" '+(n===period?'selected':'')+'>'+n+' '+l.months+'</option>').join('')+'</select></label></div>'+
    '<div class="heat-stat"><div><span class="eyebrow">'+l.latest+' · '+esc(station.latest.date)+'</span><strong>'+Number(latest.toFixed(2))+' <small>'+unit+'</small></strong></div>'+
    '<span class="heat-metric">'+metric+'</span></div>'+
    '<h2>'+l.history+'</h2><figure>'+plot(selection,key,l)+'<div class="heat-legend">'+selection.series.map((s,i)=>'<span class="legend-'+i+'">'+esc(s.name)+'</span>').join('')+'</div>'+
    '<figcaption>'+ (key==='sst'?l.tempNote:l.heatNote)+'</figcaption></figure>'+
    '<details class="heat-table"><summary>'+l.data+'</summary><div class="table-scroll"><table><caption>'+l.table+'</caption><thead><tr><th>'+l.month+'</th><th>'+l.days+'</th><th>'+unit+'</th></tr></thead><tbody>'+
    selection.series[0].values.map(m=>m?'<tr><td>'+esc(m.month)+'</td><td>'+m.days+'</td><td>'+m.value+'</td></tr>':'').join('')+'</tbody></table></div></details>'+
    (selection.series.length>1?'<details class="heat-table"><summary>'+esc(selection.series[1].name)+' · '+l.data+'</summary><div class="table-scroll"><table><caption>'+l.table+'</caption><thead><tr><th>'+l.month+'</th><th>'+l.days+'</th><th>'+unit+'</th></tr></thead><tbody>'+
      selection.series[1].values.map(m=>m?'<tr><td>'+esc(m.month)+'</td><td>'+m.days+'</td><td>'+m.value+'</td></tr>':'').join('')+'</tbody></table></div></details>':'')+
    '<button class="small-button export-series" type="button" data-export-series>'+l.export+'</button></div>'+
    '<aside class="region-panel heat-aside"><div class="panel-kicker">NOAA / CRW</div><h2>'+esc(station.name)+'</h2><p>'+l.scope+'</p>'+
    '<a class="action dark-action" href="'+esc(station.source)+'" target="_blank" rel="noreferrer">'+l.source+icon('diagonal')+'</a>'+
    (selection.series[1]?'<a class="text-link" href="'+esc(selection.series[1].source)+'" target="_blank" rel="noreferrer">'+esc(selection.series[1].name)+icon('diagonal')+'</a>':'')+
    '<a class="text-link" href="https://coralreefwatch.noaa.gov/product/vs/description.php" target="_blank" rel="noreferrer">'+l.method+icon('diagonal')+'</a></aside></div>';
}

export function insightsError(lang) {
  return '<p class="subtle" role="status">'+labels[lang].error+'</p>';
}
