export const NOTEBOOK_KEY='neritic-notebook-v1';
export const emptyNotebook=()=>({version:1,entries:{}});

export function normalizeNotebook(value,validIds) {
  const book=emptyNotebook();
  if (!value || value.version!==1 || !value.entries || typeof value.entries!=='object') return book;
  for (const [id,entry] of Object.entries(value.entries)) {
    if (!validIds.has(id) || !entry || typeof entry!=='object') continue;
    const saved=entry.saved===true, note=typeof entry.note==='string'?entry.note.slice(0,2000):'';
    if (saved||note.trim()) book.entries[id]={saved,note,updated:typeof entry.updated==='string'?entry.updated:''};
  }
  return book;
}

export function updateEntry(book,id,patch,updated=new Date().toISOString()) {
  const previous=book.entries[id]||{saved:false,note:''};
  const entry={saved:patch.saved??previous.saved,note:String(patch.note??previous.note).slice(0,2000),updated};
  const entries={...book.entries};
  if (entry.saved||entry.note.trim()) entries[id]=entry; else delete entries[id];
  return {version:1,entries};
}

export function removeEntry(book,id) {
  const entries={...book.entries};
  delete entries[id];
  return {version:1,entries};
}

export function notebookMarkdown(book,species,lang) {
  const title=lang?'Buku catatan Neritic':'Neritic field notebook';
  const rows=Object.entries(book.entries).map(([id,entry])=>{
    const s=species.find(x=>x.id===id);
    if (!s) return '';
    return '## '+s.name[lang]+'\n\n*'+s.scientific+'*\n\n'+(entry.note.trim()||'—')+'\n';
  }).filter(Boolean);
  return '# '+title+'\n\n'+rows.join('\n');
}
