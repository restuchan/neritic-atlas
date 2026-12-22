import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { species } from '../src/data/species.js';

function gltf(bytes) {
  assert.equal(bytes.toString('ascii',0,4),'glTF');
  assert.equal(bytes.readUInt32LE(4),2);
  assert.equal(bytes.readUInt32LE(8),bytes.length);
  assert.equal(bytes.toString('ascii',16,20),'JSON');
  return JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)));
}
test('every atlas species has an original PBR GLB with the expected motion targets',async ()=>{
  const dir=new URL('../src/models/',import.meta.url);
  const files=await readdir(dir);
  assert.equal(files.filter(f=>f.endsWith('.glb')).length,species.length);
  for (const s of species) {
    const doc=gltf(await readFile(new URL(s.id+'.glb',dir)));
    assert.equal(doc.nodes.find(n=>n.extras?.specimen_id)?.extras.specimen_id,s.id);
    const primitives=doc.meshes.flatMap(m=>m.primitives);
    assert.ok(primitives.length,s.id);
    assert.ok(primitives.every(p=>Number.isInteger(p.attributes.POSITION)&&Number.isInteger(p.attributes.COLOR_0)),s.id);
    assert.ok(doc.materials.some(m=>m.normalTexture!==undefined),s.id);
    if (s.model!==undefined) assert.ok(primitives.every(p=>!p.targets),s.id);
    else assert.ok(primitives.every(p=>p.targets?.length===2),s.id);
  }
});
