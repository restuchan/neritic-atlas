import { heading, esc } from './views.js';
import { icon, organismArt } from './art.js';

const labels=[
  { title:'Field notebook', intro:'Keep a personal collection of species and learning notes on this device.',
    save:'Save to notebook', unsave:'Remove bookmark', write:'Write a note', empty:'Your notebook is empty.',
    browse:'Browse species', local:'Notes are stored in this browser. Export a copy to keep them elsewhere.',
    note:'Field note', placeholder:'What did you learn or notice?', submit:'Save note', remove:'Remove entry',
    confirm:'Remove this entry and its note from this device?', export:'Export Markdown',
    saved:'Notebook updated.', unavailable:'Browser storage is unavailable. Changes will last only during this visit.',
    bookmarked:'Bookmarked', noted:'With notes' },
  { title:'Buku catatan lapangan', intro:'Simpan koleksi spesies dan catatan belajar pribadi di perangkat ini.',
    save:'Simpan ke buku catatan', unsave:'Hapus penanda', write:'Tulis catatan', empty:'Buku catatan masih kosong.',
    browse:'Jelajahi spesies', local:'Catatan disimpan di browser ini. Ekspor salinan untuk menyimpannya di tempat lain.',
    note:'Catatan lapangan', placeholder:'Apa yang kamu pelajari atau perhatikan?', submit:'Simpan catatan', remove:'Hapus entri',
    confirm:'Hapus entri dan catatannya dari perangkat ini?', export:'Ekspor Markdown',
    saved:'Buku catatan diperbarui.', unavailable:'Penyimpanan browser tidak tersedia. Perubahan hanya bertahan selama kunjungan ini.',
    bookmarked:'Ditandai', noted:'Dengan catatan' }
];

export function notebookAction(s,book,lang) {
  const l=labels[lang], entry=book.entries[s.id], saved=entry?.saved===true;
  return '<div class="notebook-actions"><button class="small-button" type="button" data-bookmark="'+s.id+'" aria-pressed="'+saved+'">'+
    (saved?l.unsave:l.save)+'</button>'+
    (entry?'<a class="text-link" href="#/notebook?species='+s.id+'">'+l.write+icon('arrow')+'</a>':'')+'</div>';
}

export function notebookPage(t,lang,book,species,focusId='') {
  const l=labels[lang], entries=Object.entries(book.entries).sort((a,b)=>b[1].updated.localeCompare(a[1].updated));
  return '<section class="wrap inner-page">'+heading(t.eyebrow,l.title,l.intro)+
    '<div class="notebook-toolbar"><p class="subtle">'+l.local+'</p>'+
    (entries.length?'<button type="button" class="small-button" data-export-notebook>'+l.export+'</button>':'')+'</div>'+
    (entries.length?'<div class="notebook-grid">'+entries.map(([id,entry])=>{
      const s=species.find(x=>x.id===id);
      if (!s) return '';
      return '<article class="paper-panel notebook-entry"><div class="notebook-entry-head"><div class="notebook-art">'+organismArt(s)+'</div>'+
        '<div><div class="eyebrow">'+(entry.saved?l.bookmarked:l.noted)+'</div><h2><a href="#/species/'+id+'">'+esc(s.name[lang])+'</a></h2><i>'+esc(s.scientific)+'</i></div></div>'+
        '<details '+(id===focusId||entry.note?'open':'')+'><summary>'+l.write+'</summary>'+
        '<form data-note-form="'+id+'"><label class="note-label">'+l.note+'<textarea name="note" maxlength="2000" rows="4" placeholder="'+esc(l.placeholder)+'">'+esc(entry.note)+'</textarea></label>'+
        '<button class="small-button" type="submit">'+l.submit+'</button></form></details>'+
        '<button class="remove-entry" type="button" data-remove-entry="'+id+'">'+l.remove+'</button></article>';
    }).join('')+'</div>':'<div class="paper-panel"><h2>'+l.empty+'</h2><a class="text-link" href="#/species">'+l.browse+icon('arrow')+'</a></div>')+
    '<p id="notebook-status" class="subtle" role="status"></p></section>';
}

export const notebookMessage=(lang,available)=>labels[lang][available?'saved':'unavailable'];
export const confirmRemoval=lang=>labels[lang].confirm;
