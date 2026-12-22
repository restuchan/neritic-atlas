import test from 'node:test';
import assert from 'node:assert/strict';
import { emptyNotebook, normalizeNotebook, updateEntry, removeEntry, notebookMarkdown } from '../src/notebook-state.js';
import { species } from '../src/data/species.js';
import { notebookPage, notebookAction } from '../src/notebook.js';
import { copy } from '../src/i18n.js';

test('bookmarks and notes survive normalization independently',()=>{
  let book=updateEntry(emptyNotebook(),'dugong',{saved:true},'2026-01-01');
  book=updateEntry(book,'dugong',{note:'Seagrass grazer'},'2026-01-02');
  book=updateEntry(book,'dugong',{saved:false},'2026-01-03');
  const restored=normalizeNotebook(book,new Set(species.map(s=>s.id)));
  assert.equal(restored.entries.dugong.saved,false);
  assert.equal(restored.entries.dugong.note,'Seagrass grazer');
  assert.deepEqual(removeEntry(restored,'dugong'),emptyNotebook());
});

test('invalid entries are discarded and note length is bounded',()=>{
  const book=normalizeNotebook({version:1,entries:{dugong:{saved:true,note:'x'.repeat(3000)},unknown:{saved:true}}},new Set(['dugong']));
  assert.equal(book.entries.dugong.note.length,2000);
  assert.equal(book.entries.unknown,undefined);
  assert.deepEqual(normalizeNotebook(null,new Set()),emptyNotebook());
});

test('notebook exports and displays note text',()=>{
  const book=updateEntry(emptyNotebook(),'dugong',{saved:true,note:'Reef observation'},'2026-01-01');
  assert.match(notebookMarkdown(book,species,0),/Dugong[\s\S]*Reef observation/);
  assert.match(notebookPage(copy.en,0,book,species),/Reef observation/);
  assert.match(notebookAction(species.find(s=>s.id==='dugong'),book,0),/aria-pressed="true"/);
});
