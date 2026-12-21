import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { regions } from '../src/data/regions.js';
import { species, groups } from '../src/data/species.js';
import { copy } from '../src/i18n.js';

test('curated entries have unique IDs and complete bilingual content', () => {
  assert.equal(new Set(regions.map(r=>r.id)).size,regions.length);
  assert.equal(new Set(species.map(s=>s.id)).size,species.length);
  for (const r of regions) {
    assert.equal(r.brief.length,2);
    assert.ok(r.bounds[0]<r.bounds[2] && r.bounds[1]<r.bounds[3]);
    assert.ok(r.source.startsWith('https://'));
  }
  for (const s of species) {
    assert.ok(groups.includes(s.group));
    assert.equal(s.name.length,2);
    assert.equal(s.note.length,2);
    assert.ok(s.source.startsWith('https://'));
    for (const id of s.regions) assert.ok(regions.some(r=>r.id===id));
  }
  assert.deepEqual(Object.keys(copy.en).sort(),Object.keys(copy.id).sort());
});

test('bundled maps and attributed occurrence samples are available', async () => {
  const land=JSON.parse(await readFile(new URL('../src/data/land.geojson',import.meta.url),'utf8'));
  const samples=JSON.parse(await readFile(new URL('../src/data/obis-samples.json',import.meta.url),'utf8'));
  assert.equal(land.type,'FeatureCollection');
  assert.ok(land.features.length>0);
  for (const r of regions) {
    assert.ok(Array.isArray(samples[r.id]?.records));
    for (const record of samples[r.id].records) {
      assert.ok(record.name && record.datasetId && record.license && record.id);
      assert.ok(Number.isFinite(record.lat) && Number.isFinite(record.lon));
    }
  }
});
