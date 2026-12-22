import { copy } from './i18n.js';
import { regions } from './data/regions.js';
import { species } from './data/species.js';
import { mountGlobe } from './globe.js';
import { mountSpecimen } from './viewer.js';
import { home, regionPanel, regionIndex, regionDetail, recordList, sampleChart, speciesIndex, speciesResults, speciesDetail, comparePage, compareItem, heading } from './views.js';
import { learningPage, quizContent, ecosystemContent, progressContent, lessonButton } from './learning.js';
import { LEARNING_KEY, normalizeProgress, toggleLesson, newQuiz, answerQuiz, moveQuiz } from './learning-state.js';
import { icon } from './art.js';
import { insightsPage, insightsDashboard, insightsError } from './insights.js';
import { specimenGuide } from './specimen-guide.js';
import { NOTEBOOK_KEY, emptyNotebook, normalizeNotebook, updateEntry, removeEntry, notebookMarkdown } from './notebook-state.js';
import { notebookAction, notebookPage, notebookMessage, confirmRemoval } from './notebook.js';
import { recordMap } from './record-map.js';
import { selectSeries, seriesCsv } from './series.js';

const main=document.querySelector('#main');
let lang=0, globe=null, viewer=null, selected=regions[0], group='all', quiz=newQuiz(), learningProgress=[];
let recordsRequest=0, samplesPromise, heatPromise, heatStations, heatStation='west-papua', heatMetric='dhw';
let heatCompare='', heatPeriod=24;
let notebook=emptyNotebook(), notebookStorage=true;
let recordView=null, landPromise, mapLand=null;
const speciesIds=new Set(species.map(s=>s.id));
try { notebook=normalizeNotebook(JSON.parse(localStorage.getItem(NOTEBOOK_KEY)||'null'),speciesIds); }
catch { notebookStorage=false; }
try { learningProgress=normalizeProgress(JSON.parse(localStorage.getItem(LEARNING_KEY)||'[]')); } catch {}
try { lang=localStorage.getItem('neritic-language')==='id'?1:0; } catch {}
const t=()=>lang?copy.id:copy.en;
function storeNotebook() {
  try { localStorage.setItem(NOTEBOOK_KEY,JSON.stringify(notebook)); notebookStorage=true; }
  catch { notebookStorage=false; }
}
function notebookStatus() {
  const el=document.querySelector('#notebook-status');
  if (el) el.textContent=notebookMessage(lang,notebookStorage);
}
function renderNotebook() {
  const url=getRoute();
  main.innerHTML=notebookPage(t(),lang,notebook,species,url.searchParams.get('species')||'');
}
function exportNotebook() {
  const blob=new Blob([notebookMarkdown(notebook,species,lang)],{type:'text/markdown;charset=utf-8'});
  const url=URL.createObjectURL(blob), link=document.createElement('a');
  link.href=url; link.download='neritic-field-notebook.md'; link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function exportSeries() {
  if (!heatStations?.length) return;
  const data=selectSeries(heatStations,heatStation,heatCompare,heatMetric,heatPeriod);
  const blob=new Blob([seriesCsv(data,heatMetric)],{type:'text/csv;charset=utf-8'});
  const url=URL.createObjectURL(blob), link=document.createElement('a');
  link.href=url; link.download='neritic-noaa-'+heatMetric+'.csv'; link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function getRoute() {
  const value=location.hash.startsWith('#/')?location.hash.slice(1):'/explore';
  return new URL(value,location.origin);
}
function updateShell(route) {
  document.documentElement.lang=lang?'id':'en';
  document.querySelectorAll('[data-nav]').forEach(a=>{
    a.textContent=t()[a.dataset.nav];
    const active=route===a.dataset.nav||(route==='compare'&&a.dataset.nav==='species');
    a.classList.toggle('active',active);
    if (active) a.setAttribute('aria-current','page'); else a.removeAttribute('aria-current');
  });
  document.querySelectorAll('[data-lang]').forEach(s=>s.classList.toggle('selected',s.dataset.lang===(lang?'id':'en')));
  document.querySelector('#language').setAttribute('aria-label',lang?'Switch to English':'Switch to Indonesian');
  document.querySelector('#footer-caption').textContent=t().footer;
  document.querySelector('#footer-link').textContent=t().credits;
  document.querySelector('#footer-link').href='#/about';
  document.title='Neritic — '+(t()[route]||t().homeTitle);
}
function selectRegion(r,focusStep) {
  if (!r) return;
  selected=r;
  globe?.select(r);
  const panel=document.querySelector('#region-panel');
  if (!panel) return;
  panel.innerHTML=regionPanel(r,t(),lang);
  if (focusStep) panel.querySelector('[data-step="'+focusStep+'"]')?.focus();
  document.querySelectorAll('[data-region-select]').forEach(b=>{
    const active=b.dataset.regionSelect===r.id;
    b.classList.toggle('is-selected',active); b.setAttribute('aria-pressed',String(active));
  });
  history.replaceState(null,'','#/explore?region='+r.id);
}
function results() {
  const box=document.querySelector('#species-results');
  if (box) box.innerHTML=speciesResults(t(),lang,document.querySelector('#species-search').value,group,document.querySelector('#habitat-filter').value);
}
function compareUpdate(i) {
  const select=document.querySelector('[data-compare="'+i+'"]');
  const s=species.find(x=>x.id===select.value);
  document.querySelector('#compare-'+i).innerHTML=compareItem(s,t(),lang);
}
function renderQuiz() {
  const el=document.querySelector('#quiz-content');
  if (el) el.innerHTML=quizContent(t(),lang,quiz);
}
function ecosystem(key) {
  document.querySelector('#ecosystem-content').innerHTML=ecosystemContent(key,t(),lang);
  document.querySelectorAll('[data-ecosystem]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.ecosystem===key)));
}
function loadSamples() {
  if (!samplesPromise) samplesPromise=fetch('/data/obis-samples.json').then(r=>{
    if (!r.ok) throw new Error('Sample unavailable'); return r.json();
  }).catch(e=>{ samplesPromise=null; throw e; });
  return samplesPromise;
}
async function loadInsights() {
  if (!heatPromise) heatPromise=fetch('/data/reef-heat.json').then(r=>{
    if (!r.ok) throw new Error('NOAA snapshot unavailable'); return r.json();
  }).catch(e=>{ heatPromise=null; throw e; });
  try {
    heatStations=await heatPromise;
    renderInsights();
  } catch {
    const el=document.querySelector('#heat-dashboard');
    if (el) el.innerHTML=insightsError(lang);
  }
}
function renderInsights() {
  const el=document.querySelector('#heat-dashboard');
  if (el && heatStations?.length) el.innerHTML=insightsDashboard(heatStations,lang,heatStation,heatMetric,heatCompare,heatPeriod);
}
function showRecords(records,mode,date) {
  const region=regions.find(r=>r.id===getRoute().pathname.split('/')[2]);
  if (!region) return;
  const view={records,region,mode,date,active:0};
  recordView=view; renderRecords();
  if (!mapLand && records.length) {
    if (!landPromise) landPromise=fetch('/data/land.geojson').then(r=>{
      if (!r.ok) throw new Error('Map unavailable'); return r.json();
    }).catch(()=>null);
    landPromise.then(land=>{
      if (land && recordView===view) { mapLand=land; renderRecords(); }
    });
  }
}
function renderRecords() {
  const el=document.querySelector('#records');
  if (!el || !recordView) return;
  const {records,region,mode,date,active}=recordView;
  el.innerHTML=recordMap(records,region,mapLand,lang,active)+sampleChart(records,t())+recordList(records,t(),mode,date,active);
}
async function loadRegionRecords(r) {
  const ticket=++recordsRequest;
  try {
    const data=await loadSamples();
    if (ticket!==recordsRequest) return;
    const sample=data[r.id];
    showRecords(sample?.records||[],t().snapshot,sample?.retrieved||'');
  } catch {
    if (ticket===recordsRequest) showRecords([],t().snapshot,'');
  }
}
async function refreshRecords(r,button) {
  const ticket=++recordsRequest;
  button.disabled=true;
  const previous=button.textContent;
  button.textContent=t().loading;
  const b=r.bounds, polygon='POLYGON (('+b[0]+' '+b[1]+','+b[2]+' '+b[1]+','+b[2]+' '+b[3]+','+b[0]+' '+b[3]+','+b[0]+' '+b[1]+'))';
  const params=new URLSearchParams({geometry:polygon,size:'500'});
  const controller=new AbortController(), timeout=setTimeout(()=>controller.abort(),20000);
  try {
    const response=await fetch('https://api.obis.org/v3/occurrence?'+params,{signal:controller.signal});
    if (!response.ok) throw new Error('OBIS unavailable');
    const data=await response.json(), seen=new Set(), records=[];
    for (const x of data.results||[]) {
      const license=x.license==='CC BY 4.0'?'https://creativecommons.org/licenses/by/4.0/':x.license;
      if (x.dropped||x.absence||!x.species||!x.dataset_id||!Number.isFinite(x.decimalLatitude)||!Number.isFinite(x.decimalLongitude)||
          !/^https?:\/\/creativecommons\.org\/(licenses\/by\/4\.0|publicdomain\/zero\/1\.0)(\/legalcode)?\/?$/.test(license||'')||seen.has(x.species)) continue;
      seen.add(x.species);
      records.push({id:x.id,name:x.species,lat:Math.round(x.decimalLatitude*10)/10,lon:Math.round(x.decimalLongitude*10)/10,
        date:x.eventDate,dataset:x.datasetName||'OBIS dataset '+x.dataset_id,datasetId:x.dataset_id,license});
      if (records.length===8) break;
    }
    if (!records.length) throw new Error('No reusable samples');
    if (ticket===recordsRequest) showRecords(records,t().live,new Date().toISOString().slice(0,10));
  } catch {
    if (ticket===recordsRequest) {
      const notice=document.createElement('p'); notice.className='notice'; notice.setAttribute('role','status');
      notice.textContent=t().refreshError; document.querySelector('#records')?.prepend(notice);
    }
  } finally {
    clearTimeout(timeout);
    if (button.isConnected) { button.disabled=false; button.textContent=previous; }
  }
}
function renderRoute(focus=false) {
  globe?.destroy(); viewer?.destroy(); globe=null; viewer=null; recordView=null; recordsRequest++;
  const url=getRoute(), parts=url.pathname.split('/').filter(Boolean), route=parts[0]||'explore';
  const tr=t();
  updateShell(route);
  if (route==='explore') {
    selected=regions.find(r=>r.id===url.searchParams.get('region'))||regions[0];
    main.innerHTML=home(tr,lang,selected);
    globe=mountGlobe(document.querySelector('#globe-stage'),regions,selected,r=>selectRegion(r));
    document.querySelectorAll('[data-zoom],[data-reset]').forEach(b=>b.disabled=false);
  } else if (route==='species' && parts[1]) {
    const s=species.find(x=>x.id===parts[1]);
    main.innerHTML=s?speciesDetail(s,tr,lang):speciesIndex(tr,lang);
    if (s && s.model!==undefined) {
      const canvas=document.querySelector('#coral-viewer');
      viewer=mountSpecimen(canvas,s.model);
      if (!viewer) { canvas.replaceWith(document.createTextNode(tr.modelNote)); }
    }
    if (s) document.querySelector('#notebook-action').innerHTML=notebookAction(s,notebook,lang)+'<p id="notebook-status" class="subtle" role="status"></p>';
    if (!s) { group='all'; results(); }
  } else if (route==='species') {
    group='all'; main.innerHTML=speciesIndex(tr,lang); results();
  } else if (route==='regions' && parts[1]) {
    const r=regions.find(x=>x.id===parts[1]);
    main.innerHTML=r?regionDetail(r,tr,lang):regionIndex(tr);
    if (r) loadRegionRecords(r);
  } else if (route==='regions') main.innerHTML=regionIndex(tr);
  else if (route==='compare') {
    main.innerHTML=comparePage(tr); compareUpdate(0); compareUpdate(1);
  } else if (route==='learn') {
    quiz=newQuiz(); main.innerHTML=learningPage(tr,lang,learningProgress); renderQuiz(); ecosystem('reef');
  } else if (route==='insights') {
    main.innerHTML=insightsPage(tr,lang); loadInsights();
  } else if (route==='notebook') {
    renderNotebook();
  } else if (route==='about') {
    main.innerHTML='<section class="wrap inner-page">'+heading(tr.eyebrow,tr.method,tr.methodIntro)+
      '<div class="lesson-grid"><article class="paper-panel"><h2>Natural Earth</h2><p>Public-domain 1:110m land polygons for the globe.</p><a class="text-link" href="https://www.naturalearthdata.com/about/terms-of-use/">Natural Earth ↗</a></article>'+
      '<article class="paper-panel"><h2>OBIS</h2><p>Occurrence samples are drawn from broad study windows. Each record links to its dataset and license.</p><a class="text-link" href="https://manual.obis.org/access">OBIS methods ↗</a></article>'+
      '<article class="paper-panel"><h2>Neritic</h2><p>Species descriptions are curated from linked scientific sources. Illustrations are interpretive.</p><a class="text-link" href="#/species">'+tr.browseSpecies+icon('arrow')+'</a></article></div></section>';
  } else {
    location.hash='#/explore'; return;
  }
  if (focus) { window.scrollTo(0,0); main.focus({preventScroll:true}); }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');
  if (!b) return;
  if (b.id==='language') {
    lang=1-lang; try { localStorage.setItem('neritic-language',lang?'id':'en'); } catch {}
    renderRoute(); document.querySelector('#language').focus(); return;
  }
  if (b.dataset.regionSelect) selectRegion(regions.find(r=>r.id===b.dataset.regionSelect));
  if (b.dataset.step) selectRegion(regions[(regions.indexOf(selected)+Number(b.dataset.step)+regions.length)%regions.length],b.dataset.step);
  if (b.dataset.zoom) globe?.zoom(Number(b.dataset.zoom));
  if (b.hasAttribute('data-reset')) globe?.reset();
  if (b.dataset.viewerZoom) viewer?.zoom(Number(b.dataset.viewerZoom));
  if (b.hasAttribute('data-viewer-reset')) viewer?.reset();
  if (b.dataset.bookmark && speciesIds.has(b.dataset.bookmark)) {
    const id=b.dataset.bookmark, s=species.find(x=>x.id===id);
    notebook=updateEntry(notebook,id,{saved:!notebook.entries[id]?.saved});
    storeNotebook();
    const box=document.querySelector('#notebook-action');
    box.innerHTML=notebookAction(s,notebook,lang)+'<p id="notebook-status" class="subtle" role="status"></p>';
    notebookStatus(); box.querySelector('[data-bookmark]')?.focus();
  }
  if (b.dataset.removeEntry && speciesIds.has(b.dataset.removeEntry)) {
    if (window.confirm(confirmRemoval(lang))) {
      notebook=removeEntry(notebook,b.dataset.removeEntry); storeNotebook(); renderNotebook(); notebookStatus();
    }
  }
  if (b.hasAttribute('data-export-notebook')) exportNotebook();
  if (b.hasAttribute('data-export-series')) exportSeries();
  if ((b.dataset.recordPoint!==undefined||b.dataset.recordSelect!==undefined) && recordView) {
    const attr=b.dataset.recordPoint!==undefined?'data-record-point':'data-record-select';
    recordView.active=Number(b.dataset.recordPoint??b.dataset.recordSelect);
    renderRecords(); document.querySelector('['+attr+'="'+recordView.active+'"]')?.focus();
  }
  if (b.dataset.guide!==undefined) {
    const s=species.find(x=>x.id===getRoute().pathname.split('/')[2]);
    const box=document.querySelector('#specimen-guide'), index=Number(b.dataset.guide);
    if (s && box) {
      box.innerHTML=specimenGuide(s.model,lang,index);
      box.querySelector('[data-guide="'+index+'"]')?.focus();
    }
  }
  if (b.dataset.group) {
    group=b.dataset.group;
    document.querySelectorAll('[data-group]').forEach(x=>x.setAttribute('aria-pressed',String(x===b))); results();
  }
  if (b.dataset.refresh) {
    const r=regions.find(x=>x.id===b.dataset.refresh); if (r) refreshRecords(r,b);
  }
  if (b.dataset.ecosystem) ecosystem(b.dataset.ecosystem);
  if (b.dataset.lesson) {
    const id=b.dataset.lesson;
    learningProgress=toggleLesson(learningProgress,id);
    try { localStorage.setItem(LEARNING_KEY,JSON.stringify(learningProgress)); } catch {}
    document.querySelector('#lesson-progress').innerHTML=progressContent(learningProgress,lang);
    b.parentElement.innerHTML=lessonButton(id,learningProgress.includes(id),lang);
    document.querySelector('[data-lesson="'+id+'"]')?.focus();
  }
  if (b.dataset.answer!==undefined) {
    quiz=answerQuiz(quiz,Number(b.dataset.answer)); renderQuiz();
    document.querySelector('[data-answer="'+b.dataset.answer+'"]')?.focus();
  }
  if (b.hasAttribute('data-quiz-next')||b.hasAttribute('data-quiz-prev')||b.hasAttribute('data-quiz-restart')) {
    quiz=b.hasAttribute('data-quiz-restart')?newQuiz():moveQuiz(quiz,b.hasAttribute('data-quiz-prev')?-1:1);
    renderQuiz(); document.querySelector('#quiz-content button:not(:disabled)')?.focus();
  }
});
document.addEventListener('input',e=>{ if (e.target.id==='species-search') results(); });
document.addEventListener('submit',e=>{
  const form=e.target.closest('[data-note-form]');
  if (!form || !speciesIds.has(form.dataset.noteForm)) return;
  e.preventDefault();
  notebook=updateEntry(notebook,form.dataset.noteForm,{note:new FormData(form).get('note')||''});
  storeNotebook(); renderNotebook(); notebookStatus();
});
document.addEventListener('change',e=>{
  if (e.target.id==='habitat-filter') results();
  if (e.target.dataset.compare!==undefined) compareUpdate(Number(e.target.dataset.compare));
  if (['heat-station','heat-metric','heat-compare','heat-period'].includes(e.target.id)) {
    const id=e.target.id;
    if (id==='heat-station') { heatStation=e.target.value; if (heatCompare===heatStation) heatCompare=''; }
    if (id==='heat-metric') heatMetric=e.target.value;
    if (id==='heat-compare') heatCompare=e.target.value;
    if (id==='heat-period') heatPeriod=Number(e.target.value);
    renderInsights(); document.getElementById(id)?.focus();
  }
});
document.querySelector('.skip-link').addEventListener('click',e=>{ e.preventDefault(); main.focus(); });
window.addEventListener('hashchange',()=>renderRoute(true));
renderRoute();
