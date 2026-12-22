import test from 'node:test';
import assert from 'node:assert/strict';
import { species } from '../src/data/species.js';
import { regions } from '../src/data/regions.js';
import { makeMarine, marineIds } from '../src/marine-models.js';

test('every non-coral species has a finite 3D mesh',()=>{
  assert.deepEqual([...marineIds].sort(),species.filter(s=>s.model===undefined).map(s=>s.id).sort());
  for (const id of marineIds) {
    const mesh=makeMarine(id);
    assert.ok(mesh.length>0 && mesh.length%27===0,id);
    assert.ok(mesh.every(Number.isFinite),id);
  }
});
test('phase five includes twenty distinct study windows and six in Indonesia',()=>{
  assert.equal(regions.length,20);
  assert.equal(new Set(regions.map(r=>r.id)).size,20);
  assert.equal(regions.filter(r=>r.country==='Indonesia').length,6);
  for (const r of regions) assert.ok(r.bounds[0]<r.bounds[2]&&r.bounds[1]<r.bounds[3]);
});
