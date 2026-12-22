import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { preservedSpecimens, defaultSpecimenVariant, specimenId, specimenRecord, specimenSourcePicker } from '../src/specimen-sources.js';
import { museumControls } from '../src/museum.js';

test('preserved specimens retain collection provenance and compressed GLB geometry',async()=>{
  for (const [id,source] of Object.entries(preservedSpecimens)) {
    const bytes=await readFile(new URL('../src/models/scans/'+id+'.glb',import.meta.url));
    assert.equal(bytes.toString('ascii',0,4),'glTF');
    assert.equal(bytes.readUInt32LE(4),2);
    assert.equal(bytes.readUInt32LE(8),bytes.length);
    const doc=JSON.parse(bytes.toString('utf8',20,20+bytes.readUInt32LE(12)));
    assert.ok(doc.extensionsUsed.includes('KHR_draco_mesh_compression'));
    assert.ok(doc.meshes.length&&doc.materials.length&&doc.images.length);
    assert.match(source.accession,/^USNM/);
    assert.match(specimenRecord(id),/^https:\/\/3d\.si\.edu\/object\/3d\//);
  }
});
test('source controls distinguish preserved scans from living illustrations',()=>{
  assert.equal(specimenId(0),'staghorn');
  assert.equal(defaultSpecimenVariant(0),'scan');
  assert.equal(defaultSpecimenVariant('manta'),'illustration');
  assert.match(specimenSourcePicker(0,1,'detail','scan'),/Pindaian museum/);
  assert.match(specimenSourcePicker('blue-sea-star',0,'0','illustration'),/Living illustration/);
  assert.match(museumControls('blue-sea-star',0,'0','scan'),/Preserved scan is stationary/);
  assert.equal(specimenSourcePicker('manta',0,'0','illustration'),'');
});
