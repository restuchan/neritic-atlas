import test from 'node:test';
import assert from 'node:assert/strict';
import { species } from '../src/data/species.js';
import { habitatsFor, habitatLabels, relatedSpecies } from '../src/data/habitats.js';
import { fieldSpecies } from '../src/data/field-species.js';
import { fieldArt } from '../src/field-art.js';
import { speciesIndex, speciesResults } from '../src/views.js';
import { copy } from '../src/i18n.js';

test('every species has habitat associations and original field illustrations',()=>{
  for (const s of species) {
    assert.ok(habitatsFor(s.id).length,s.id);
    for (const h of habitatsFor(s.id)) assert.ok(habitatLabels[h]);
  }
  for (const s of fieldSpecies) assert.ok(fieldArt(s.id).includes('<path'),s.id);
});

test('habitat filtering combines with names and taxonomic groups',()=>{
  const result=speciesResults(copy.en,0,'crab','invertebrates','mangrove');
  assert.match(result,/mud-crab/);
  assert.doesNotMatch(result,/giant-clam/);
  assert.match(speciesResults(copy.id,1,'kima','all','reef'),/giant-clam/);
  assert.match(speciesIndex(copy.id,1),/Terumbu karang/);
});

test('related species share a habitat and omit the current entry',()=>{
  const crab=species.find(s=>s.id==='mud-crab');
  const related=relatedSpecies(crab,species);
  assert.ok(related.length);
  assert.ok(related.every(s=>s.id!==crab.id && habitatsFor(s.id).some(h=>habitatsFor(crab.id).includes(h))));
});
