import { anatomy } from './data/anatomy.js';
import { motionMode } from './viewer.js';
import { defaultSpecimenVariant, specimenSourcePicker } from './specimen-sources.js';

const esc=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const words={
  title:['Museum controls','Kontrol museum'], side:['Perspective','Perspektif'], top:['Top','Atas'],
  front:['End view','Ujung'], underside:['Underside','Bawah'], play:['Play movement','Putar gerakan'],
  pause:['Pause movement','Jeda gerakan'], full:['Full screen','Layar penuh'],
  static:['This specimen is shown in its resting form.','Spesimen ini ditampilkan dalam bentuk diam.'],
  guide:['Anatomy guide','Panduan anatomi'], guideNote:['Select a structure to read its role. The model is illustrative.','Pilih struktur untuk membaca fungsinya. Model ini bersifat ilustratif.'],
  compare:['3D Biology Museum','Museum Biologi 3D'],
  intro:['Explore two illustrated specimens side by side. Each model is fitted to its viewing area, so their displayed sizes cannot be compared.','Jelajahi dua spesimen ilustratif berdampingan. Setiap model disesuaikan dengan ruang tampilan sehingga ukuran biologisnya tidak dapat dibandingkan.'],
  specimen:['Specimen','Spesimen'], details:['Species notes','Catatan spesies'],
  unavailable:['3D view unavailable. Open the species notes to see the illustration.','Tampilan 3D tidak tersedia. Buka catatan spesies untuk melihat ilustrasi.']
};
const w=(key,lang)=>words[key][lang];
export function museumControls(kind,lang,slot='detail',variant=defaultSpecimenVariant(kind)) {
  const mode=variant!=='scan'&&motionMode(kind);
  return specimenSourcePicker(kind,lang,slot,variant)+'<div class="museum-controls" role="group" aria-label="'+w('title',lang)+'">'+
    ['side','top','front','underside'].map(k=>'<button type="button" data-museum-view="'+k+'" data-slot="'+slot+'">'+w(k,lang)+'</button>').join('')+
    '<button type="button" data-museum-play data-slot="'+slot+'" data-play-label="'+w('play',lang)+'" data-pause-label="'+w('pause',lang)+'" aria-pressed="false" '+(mode?'':'disabled')+'>'+w('play',lang)+'</button>'+
    (mode?'':'<span class="subtle">'+(variant==='scan'?(lang?'Pindaian spesimen diam.':'Preserved scan is stationary.'):w('static',lang))+'</span>')+'</div>';
}
export function anatomyGuide(id,lang,active=0) {
  const items=anatomy[id];
  if (!items) return '';
  return '<section class="guide-section"><div class="section-title"><span class="section-number">MUSEUM /</span><h2>'+w('guide',lang)+'</h2></div>'+
    '<div class="paper-panel anatomy-panel"><p>'+w('guideNote',lang)+'</p><div class="guide-options" role="group" aria-label="'+w('guide',lang)+'">'+items.map((item,i)=>
      '<button type="button" data-anatomy="'+i+'" aria-pressed="'+(i===active)+'">'+esc(item.label[lang])+'</button>').join('')+'</div>'+
    '<div class="guide-description" aria-live="polite"><h3>'+esc(items[active].label[lang])+'</h3><p>'+esc(items[active].text[lang])+'</p></div></div></section>';
}
export function museumPage(species,lang) {
  return '<section class="wrap inner-page"><div class="page-heading"><div><div class="eyebrow"><span class="signal"></span>MUSEUM / 3D</div><h1>'+w('compare',lang)+'</h1></div><p>'+w('intro',lang)+'</p></div>'+
    '<div class="compare-grid museum-grid">'+[0,1].map(i=>
      '<article class="paper-panel"><label class="search-label"><span>'+w('specimen',lang)+' '+(i+1)+'</span>'+
      '<select data-museum-select="'+i+'">'+species.map((s,j)=>'<option value="'+s.id+'" '+(i===j?'selected':'')+'>'+esc(s.name[lang])+'</option>').join('')+'</select></label>'+
      '<div class="specimen-stage museum-stage" id="museum-stage-'+i+'"><canvas tabindex="0" role="img" aria-label="3D specimen '+(i+1)+'"></canvas></div>'+
      '<div id="museum-controls-'+i+'"></div><div id="museum-note-'+i+'"></div></article>').join('')+'</div></section>';
}
export function museumNote(s,lang) {
  return '<h2>'+esc(s.name[lang])+'</h2><p><i>'+esc(s.scientific)+'</i></p><p>'+esc(s.note[lang])+'</p>'+
    '<a class="text-link" href="#/species/'+s.id+'">'+w('details',lang)+' →</a>';
}
export function museumUnavailable(lang) { return '<p class="model-fallback">'+w('unavailable',lang)+'</p>'; }
