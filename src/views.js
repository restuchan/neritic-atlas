import { regions } from './data/regions.js';
import { species, groups } from './data/species.js';
import { icon, contours, organismArt } from './art.js';
import { specimenGuide } from './specimen-guide.js';
import { museumControls, anatomyGuide } from './museum.js';
import { defaultSpecimenVariant } from './specimen-sources.js';
import { habitatLabels, habitatsFor, relatedSpecies } from './data/habitats.js';

export const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const number = n => String(n+1).padStart(2,'0');
export function heading(kicker,title,description) {
  return '<div class="page-heading"><div><div class="eyebrow"><span class="signal"></span>'+kicker+'</div><h1>'+title+'</h1></div><p>'+description+'</p></div>';
}
export function regionPanel(r,t,lang) {
  const index=regions.indexOf(r);
  return '<div class="panel-kicker"><span>'+t.featured+'</span><span>'+number(index)+' / '+String(regions.length).padStart(2,'0')+'</span></div>'+
    '<div class="panel-main"><div class="panel-country">'+icon('pin')+esc(r.country)+'</div>'+
    '<h2>'+esc(r.name)+'</h2><p>'+esc(r.brief[lang])+'</p>'+
    '<div class="tags">'+r[lang?'habitatId':'habitat'].map(h=>'<span>'+esc(h)+'</span>').join('')+'</div></div>'+
    '<a class="action dark-action" href="#/regions/'+r.id+'">'+t.exploreRegion+icon('arrow')+'</a>'+
    '<div class="panel-controls"><button type="button" data-step="-1" aria-label="'+t.previous+'">'+icon('left')+'</button>'+
    '<button type="button" data-step="1" aria-label="'+t.following+'">'+icon('chevron')+'</button></div>';
}
export function regionCards(t,selected='',selectable=false) {
  return '<div class="region-cards">'+regions.map((r,i)=>{
    const tag=selectable?'button':'a';
    const attr=selectable?'type="button" data-region-select="'+r.id+'" aria-pressed="'+(selected===r.id)+'"':'href="#/regions/'+r.id+'"';
    return '<'+tag+' class="region-card '+(selected===r.id?'is-selected':'')+'" '+attr+'>'+
      '<div class="region-art">'+contours(i)+'<span>'+number(i)+'</span></div>'+
      '<div class="region-card-text"><span class="card-country">'+esc(r.country)+'</span><strong>'+esc(r.name)+'</strong></div>'+
      '<span class="card-arrow">'+icon(selectable?'chevron':'diagonal')+'</span></'+tag+'>';
  }).join('')+'</div>';
}
export function home(t,lang,selected) {
  return '<section class="wrap home-page">'+heading(t.eyebrow,t.homeTitle,t.homeIntro)+
    '<div class="explorer-layout"><div class="globe-stage" id="globe-stage">'+
    '<div class="stage-grid"></div><div class="stage-caption"><span><i></i>'+t.global+'</span><span>'+t.projection+'</span></div>'+
    '<div class="globe-orbit" aria-hidden="true"></div><canvas tabindex="0" role="img" aria-label="'+t.mapLabel+'"></canvas>'+
    '<div class="globe-pins"></div><div class="map-error-label">'+t.mapError+'</div>'+
    '<div class="stage-toolbar"><span class="drag-hint">'+icon('move')+t.drag+'</span><div class="map-controls">'+
    '<button type="button" data-zoom="-0.15" aria-label="Zoom out">'+icon('minus')+'</button>'+
    '<button type="button" data-zoom="0.15" aria-label="Zoom in">'+icon('plus')+'</button>'+
    '<button type="button" data-reset aria-label="'+t.reset+'" title="'+t.reset+'">'+icon('reset')+'</button></div></div></div>'+
    '<aside class="region-panel" id="region-panel" aria-live="polite">'+regionPanel(selected,t,lang)+'</aside></div>'+
    '<section class="featured-section"><div class="section-bar"><div class="section-title"><span class="section-number">01 /</span><h2>'+t.featuredRegions+'</h2></div>'+
    '<a class="text-link" href="#/regions">'+t.allRegions+icon('arrow')+'</a></div>'+regionCards(t,selected.id,true)+'</section></section>';
}
export function regionIndex(t) {
  return '<section class="wrap inner-page">'+heading(t.eyebrow,t.regionIndex,t.regionIntro)+regionCards(t)+'</section>';
}
export function regionDetail(r,t,lang) {
  return '<section class="wrap inner-page"><a class="back-link" href="#/regions">'+icon('left')+t.backRegions+'</a>'+
    heading(t.region+' / '+esc(r.country),esc(r.name),esc(r.brief[lang]))+
    '<div class="detail-grid"><article class="paper-panel"><div class="eyebrow">'+t.habitats+'</div><h2>'+esc(r.name)+'</h2>'+
    '<div class="tags">'+r[lang?'habitatId':'habitat'].map(h=>'<span>'+esc(h)+'</span>').join('')+'</div>'+
    '<a class="text-link" href="'+r.source+'" target="_blank" rel="noreferrer">'+t.readSource+icon('diagonal')+'</a></article>'+
    '<article class="paper-panel"><div class="eyebrow">'+t.study+'</div><h2>'+r.bounds.map(n=>n.toFixed(1)).join(' / ')+'</h2>'+
    '<p>'+t.studyNote+'</p><a class="text-link" href="#/explore?region='+r.id+'">'+t.explore+icon('arrow')+'</a></article></div>'+
    '<section class="records-section"><div class="section-bar"><div class="section-title"><span class="section-number">OBIS /</span><h2>'+t.observations+'</h2></div>'+
    '<button class="small-button" data-refresh="'+r.id+'" type="button">'+t.refresh+'</button></div>'+
    '<p class="subtle">'+t.sampleNote+'</p><div id="records" aria-live="polite">'+t.loading+'</div></section></section>';
}
export function recordList(records,t,mode,date,active=0) {
  if (!records.length) return '<p class="subtle">'+t.noRecords+'</p>';
  return '<div class="record-meta">'+esc(mode)+(date?' · '+esc(date):'')+'</div><div class="record-list">'+records.map((r,i)=>
    '<article class="record-row '+(i===active?'is-active':'')+'"><div><strong><i>'+esc(r.name)+'</i></strong><span>'+t.date+' · '+esc(r.date?String(r.date).slice(0,10):t.unknown)+'</span></div>'+
    '<div class="record-right"><span>'+t.coordinate+' · '+esc(r.lat)+', '+esc(r.lon)+'</span>'+
    '<button class="locate-record" type="button" data-record-select="'+i+'" aria-pressed="'+(i===active)+'">'+t.locate+'</button>'+
    '<a href="https://obis.org/dataset/'+encodeURIComponent(r.datasetId)+'" target="_blank" rel="noreferrer">'+esc(r.dataset||t.dataset)+' ↗</a>'+
    '<a href="https://api.obis.org/v3/occurrence/'+encodeURIComponent(r.id)+'" target="_blank" rel="noreferrer">'+t.record+' ↗</a>'+
    (r.license && /^https?:\/\/creativecommons\.org\//.test(r.license)?'<a href="'+esc(r.license)+'" target="_blank" rel="noreferrer">CC ↗</a>':'')+'</div></article>'
  ).join('')+'</div>';
}
export function sampleChart(records,t) {
  const years={};
  for (const r of records) {
    const year=String(r.date||'').slice(0,4);
    if (/^\d{4}$/.test(year)) years[year]=(years[year]||0)+1;
  }
  const entries=Object.entries(years).sort(([a],[b])=>a.localeCompare(b));
  if (!entries.length) return '';
  const max=Math.max(...entries.map(([,n])=>n));
  return '<div class="sample-chart"><div class="eyebrow">'+t.sampleYears+'</div><div class="chart-bars">'+
    entries.map(([year,n])=>'<div class="chart-item"><span>'+n+'</span><i style="height:'+(n/max*55)+'px"></i><small>'+year+'</small></div>').join('')+'</div></div>';
}
export function speciesIndex(t,lang=0) {
  return '<section class="wrap inner-page">'+heading(t.eyebrow,t.catalog,t.catalogIntro)+
    '<div class="catalog-tools"><label class="search-label"><span>'+t.search+'</span><input id="species-search" type="search" placeholder="'+t.search+'" autocomplete="off"></label>'+
    '<div class="filters" role="group" aria-label="'+t.species+'">'+['all',...groups].map(g=>
      '<button type="button" data-group="'+g+'" aria-pressed="'+(g==='all')+'">'+t[g]+'</button>').join('')+'</div></div>'+
    '<label class="search-label habitat-filter"><span>'+t.habitatFilter+'</span><select id="habitat-filter"><option value="all">'+t.allHabitats+'</option>'+
    Object.entries(habitatLabels).map(([id,names])=>'<option value="'+id+'">'+esc(names[lang])+'</option>').join('')+'</select></label>'+
    '<a class="text-link compare-link" href="#/compare">'+t.compare+icon('arrow')+'</a>'+
    '<div id="species-results" aria-live="polite"></div></section>';
}
export function speciesResults(t,lang,query='',group='all',habitat='all') {
  const q=query.trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const filtered=species.filter(s=>(group==='all'||s.group===group)&&(habitat==='all'||habitatsFor(s.id).includes(habitat))&&
    [...s.name,s.scientific].some(n=>n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().includes(q)));
  return '<div class="result-count">'+filtered.length+' '+t.results+'</div>'+
    (filtered.length?'<div class="species-grid">'+filtered.map((s,i)=>
      '<a class="species-card" href="#/species/'+s.id+'"><div class="species-art">'+organismArt(s)+'</div>'+
      '<div class="species-card-body"><span class="card-country">'+t[s.group]+'</span><h2>'+esc(s.name[lang])+'</h2><i>'+esc(s.scientific)+'</i></div>'+
      '<span class="card-arrow">'+icon('diagonal')+'</span></a>').join('')+'</div>':'<p class="subtle">'+t.noResults+'</p>');
}
export function speciesDetail(s,t,lang) {
  const related=relatedSpecies(s,species).slice(0,3);
  return '<section class="wrap inner-page"><a class="back-link" href="#/species">'+icon('left')+t.backSpecies+'</a>'+
    heading(t[s.group],esc(s.name[lang]),'<i>'+esc(s.scientific)+'</i>')+
    '<div class="explorer-layout"><div class="specimen-stage">'+(
      '<canvas id="coral-viewer" tabindex="0" role="img" aria-label="'+esc(s.name[lang])+' 3D"></canvas><div class="viewer-controls map-controls"><button type="button" data-viewer-zoom="-0.1" aria-label="Zoom out">'+icon('minus')+'</button><button type="button" data-viewer-zoom="0.1" aria-label="Zoom in">'+icon('plus')+'</button><button type="button" data-viewer-reset aria-label="Reset">'+icon('reset')+'</button><button type="button" data-viewer-full aria-label="'+(lang?'Layar penuh':'Full screen')+'">'+icon('diagonal')+'</button></div>')+
    '<span class="specimen-caption">'+(defaultSpecimenVariant(s.id)==='scan'?(lang?'Pindaian Smithsonian':'Smithsonian scan'):t.illustration)+'</span></div>'+
    '<aside class="region-panel species-panel"><div class="panel-kicker">'+t.fieldNote+'</div><div class="panel-main"><h2>'+esc(s.name[lang])+'</h2>'+
    '<p>'+esc(s.note[lang])+'</p><h3>'+t.habitat+'</h3><p>'+esc(s.habitat[lang])+'</p></div>'+
    '<a class="action dark-action" href="'+s.source+'" target="_blank" rel="noreferrer">'+t.readSource+icon('diagonal')+'</a></aside></div>'+
    '<div id="detail-museum-controls">'+museumControls(s.model??s.id,lang)+'</div><div id="notebook-action"></div><p class="subtle">'+t.modelNote+'</p>'+
    (s.model!==undefined?'<div id="specimen-guide">'+specimenGuide(s.model,lang)+'</div>':'<div id="anatomy-guide">'+anatomyGuide(s.id,lang)+'</div>')+
    (related.length?'<section class="learning-block"><div class="section-title"><span class="section-number">LINK /</span><h2>'+t.related+'</h2></div>'+
      '<p class="subtle">'+t.relatedNote+'</p><div class="related-list">'+related.map(x=>
        '<a class="small-button" href="#/species/'+x.id+'">'+esc(x.name[lang])+icon('arrow')+'</a>').join('')+'</div></section>':'')+'</section>';
}

export function comparePage(t) {
  return '<section class="wrap inner-page">'+heading(t.eyebrow,t.compare,t.compareIntro)+
    '<div class="compare-grid">'+[0,1].map(i=>'<div class="paper-panel"><label class="search-label"><span>'+t.species+' '+(i+1)+'</span>'+
      '<select data-compare="'+i+'">'+species.map((s,j)=>'<option value="'+s.id+'" '+(i===j?'selected':'')+'>'+esc(s.scientific)+'</option>').join('')+'</select></label>'+
      '<div id="compare-'+i+'"></div></div>').join('')+'</div></section>';
}
export function compareItem(s,t,lang) {
  return '<div class="compare-art">'+organismArt(s)+'</div><h2>'+esc(s.name[lang])+'</h2><i>'+esc(s.scientific)+'</i>'+
    '<p><b>'+t.habitat+'</b><br>'+esc(s.habitat[lang])+'</p><p>'+esc(s.note[lang])+'</p>'+
    '<a class="text-link" href="#/species/'+s.id+'">'+t.browseSpecies+icon('arrow')+'</a>';
}
