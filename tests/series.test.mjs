import test from 'node:test';
import assert from 'node:assert/strict';
import { selectSeries, seriesCsv } from '../src/series.js';

test('station comparison aligns calendar months and preserves missing observations',()=>{
  const stations=[
    {id:'a',name:'A',source:'source-a',months:[{month:'2025-12',days:31,dhw:2},{month:'2026-02',days:20,dhw:4}]},
    {id:'b',name:'B',source:'source-b',months:[{month:'2026-01',days:31,dhw:3}]}
  ];
  const selection=selectSeries(stations,'a','b','dhw',12);
  assert.deepEqual(selection.months,['2025-12','2026-01','2026-02']);
  assert.equal(selection.series[0].values[1],null);
  assert.equal(selection.series[1].values[1].value,3);
  assert.match(seriesCsv(selection,'dhw'),/source-b/);
  assert.equal(selectSeries(stations,'a','a','dhw',12).series.length,1);
});
