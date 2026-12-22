import test from 'node:test';
import assert from 'node:assert/strict';
import { projectRecord, groupLocations, recordMap } from '../src/record-map.js';
import { regions } from '../src/data/regions.js';

test('coordinate projection preserves the edges of a study window',()=>{
  const bounds=[120,-8,124,-4];
  assert.deepEqual(projectRecord(120,-4,bounds),[44,16]);
  assert.deepEqual(projectRecord(124,-8,bounds),[624,258]);
});

test('rounded coordinates are grouped while individual records remain selectable',()=>{
  const records=[{name:'A',lon:123,lat:-5},{name:'B',lon:123,lat:-5},{name:'C',lon:124,lat:-6}];
  assert.deepEqual(groupLocations(records)[0].indices,[0,1]);
  const html=recordMap(records,regions.find(r=>r.id==='wakatobi'),null,0,1);
  assert.match(html,/data-record-point="1"/);
  assert.match(html,/Several records may share a point/);
  assert.equal(recordMap([],regions[0],null,0),'');
});
