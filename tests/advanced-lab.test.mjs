import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { defaultScenario, normalizeScenario, simulateEcosystem, coralExposure, scenarioSummary, habitats } from '../src/lab-simulation.js';
import { foodWebs, downstream, challenges, normalizeResearch, researchMarkdown, RESEARCH_KEY } from '../src/lab-research.js';
import { linePlot, plotLegend, webDiagram } from '../src/lab-plots.js';
import { createAdvancedState, expeditionMission, mountAdvancedLab } from '../src/advanced-lab.js';

test('ecosystem scenarios are bounded, deterministic and sensitive to inputs',()=>{
  const scenario=defaultScenario(), rows=simulateEcosystem(scenario);
  assert.equal(rows.length,25);
  assert.deepEqual(rows,simulateEcosystem(scenario));
  for (const r of rows) for (const k of ['resource','consumer','predator'])
    assert.ok(r[k]>=0&&r[k]<=100);
  assert.notDeepEqual(rows,simulateEcosystem({...scenario,pressure:100}));
  assert.notDeepEqual(rows,simulateEcosystem({...scenario,habitat:'mangrove'}));
  assert.deepEqual(normalizeScenario({habitat:'unknown',pressure:-4,recovery:200,food:25}),
    {habitat:'reef',pressure:0,recovery:100,food:25});
  assert.deepEqual(normalizeScenario(null),scenario);
  assert.equal(simulateEcosystem(scenario,900).length,61);
  assert.equal(scenarioSummary(scenario).resource,Math.round(rows.at(-1).resource));
});
test('heat exposure handles zero and bounded duration',()=>{
  assert.deepEqual(coralExposure(2,3).map(x=>x.exposure),[0,2,4,6]);
  assert.deepEqual(coralExposure(-2,2).map(x=>x.exposure),[0,0,0]);
  assert.equal(coralExposure(20,40).at(-1).exposure,48);
});
test('food webs have valid links and downstream traversal excludes the selected node',()=>{
  for (const [key,web] of Object.entries(foodWebs)) {
    assert.ok(habitats[key]);
    for (const [a,b] of web.links) assert.ok(web.nodes[a]&&web.nodes[b]);
    assert.ok(!downstream(web,0).includes(0));
  }
  assert.deepEqual(downstream(foodWebs.reef,0),[2,4]);
  assert.deepEqual(downstream(foodWebs.reef,4),[]);
  assert.deepEqual(downstream({nodes:['a','b'],links:[[0,1],[1,0]]},0),[1]);
  assert.ok(challenges.every(c=>c.options[c.answer]&&c.reason.length===2));
  assert.equal(new Set(challenges.map(c=>c.level)).size,3);
});
test('research entries are restored with calculated results and exported',()=>{
  const entries=normalizeResearch([{id:'a',question:'A question',prediction:'A prediction',
    notes:'notes',scenario:{habitat:'seagrass',pressure:80},summary:{resource:999}},null,
    {id:'b',question:'Another',scenario:null}]);
  assert.equal(entries.length,2);
  assert.equal(entries[0].summary.resource,scenarioSummary(entries[0].scenario).resource);
  assert.equal(entries[1].scenario.habitat,'reef');
  assert.match(researchMarkdown(entries,1),/Buku riset Neritic/);
  assert.match(researchMarkdown(entries),/A prediction/);
  const state=createAdvancedState({getItem:key=>key===RESEARCH_KEY?JSON.stringify(entries):null});
  assert.equal(state.entries.length,2);
  assert.equal(createAdvancedState({getItem(){throw Error('unavailable');}}).persistent,false);
});
test('field missions use displayed records and handle empty samples',()=>{
  const rows=[{lat:-2,lon:120,date:'2020-01-02',name:'A'},
    {lat:3,lon:121,date:'2018-03-01',name:'B'},{lat:3,lon:122,date:'2021-01-01',name:'A'}];
  assert.equal(expeditionMission(rows,0).answer,3);
  assert.equal(expeditionMission(rows,1).answer,'2018-03-01');
  assert.equal(expeditionMission(rows,2).answer,2);
  assert.equal(expeditionMission([],0).answer,null);
});
test('plots preserve missing values and provide accessible descriptions',()=>{
  const svg=linePlot([{values:[1,null,3]}],{max:4,labels:['A',null,'C'],description:'A & B'});
  assert.match(svg,/aria-label="A &amp; B"/);
  assert.equal((svg.match(/<path d="M/g)||[]).length,2);
  assert.match(plotLegend([{name:'Resource'}]),/Resource/);
  assert.match(webDiagram({nodes:['A','B'],links:[[0,1]]},0,[1]),/affected/);
});
test('bundled field and ocean snapshots support lab missions and comparisons',async()=>{
  const samples=JSON.parse(await readFile(new URL('../src/data/obis-samples.json',import.meta.url)));
  const stations=JSON.parse(await readFile(new URL('../src/data/reef-heat.json',import.meta.url)));
  assert.ok(expeditionMission(samples['raja-ampat'].records,0).rows.length>0);
  assert.ok(stations.length>=2);
  for (const s of stations) assert.ok(s.source&&s.months.length>0);
});
test('lab sections, controls and local research flow render together',async()=>{
  const events={}, elements=new Map(), stored=new Map();
  const root={innerHTML:'',contains:()=>true,
    querySelector(selector) {
      if (selector==='.adv-stage canvas') return null;
      if (!elements.has(selector)) elements.set(selector,{textContent:'',innerHTML:'',value:0,focus(){},setAttribute(){}});
      return elements.get(selector);
    },
    addEventListener:(k,f)=>events[k]=f,removeEventListener:k=>delete events[k]};
  const previous=globalThis.window;
  globalThis.window={localStorage:{setItem:(k,v)=>stored.set(k,v)},confirm:()=>true};
  const state=createAdvancedState({getItem:()=>null});
  const regions=[{id:'raja-ampat',name:'Raja Ampat',bounds:[129,-2,132,2]}];
  const samples={ 'raja-ampat':{records:[{name:'A',lat:0,lon:130,date:'2020-01-01',dataset:'Example',datasetId:'abc'}]} };
  const stations=[{id:'west-papua',name:'West Papua',source:'https://example.com',months:[{month:'2024-01',days:30,dhw:2,sst:29}]}];
  const lab=mountAdvancedLab(root,1,regions,state,async()=>samples,async()=>stations);
  const click=(dataset={},attrs=[])=>{
    const b={dataset,closest:()=>b,hasAttribute:k=>attrs.includes(k)};
    events.click({target:b});
  };
  try {
    assert.match(root.innerHTML,/Studio ekosistem/);
    events.input({target:{dataset:{advRange:'pressure'},value:'90'}});
    assert.equal(state.scenario.pressure,90);
    click({advTab:'stress'});
    events.input({target:{dataset:{advRange:'weeks'},value:'8'}});
    assert.equal(state.weeks,8);
    click({advTab:'expedition'});
    await new Promise(resolve=>setImmediate(resolve));
    assert.match(root.innerHTML,/Tugas ekspedisi/);
    click({advTab:'data'});
    await new Promise(resolve=>setImmediate(resolve));
    assert.match(root.innerHTML,/West Papua/);
    click({advTab:'challenges'});
    click({advChallengeAnswer:'0'});
    assert.equal(state.answers[0],0);
    click({advTab:'research'});
    assert.match(root.innerHTML,/data-adv-tab="ecosystem"/);
    click({advTab:'ecosystem'});
    assert.equal(state.tab,'ecosystem');
    click({advTab:'research'});
    for (const [key,value] of Object.entries({question:'What changes?',prediction:'Resources fall',notes:'Test'}))
      events.input({target:{dataset:{advDraft:key},value}});
    events.submit({target:{hasAttribute:k=>k==='data-adv-research-form'},preventDefault(){}});
    assert.equal(state.entries.length,1);
    assert.ok(stored.has(RESEARCH_KEY));
    assert.match(root.innerHTML,/What changes\?/);
    click({advLoad:state.entries[0].id});
    assert.equal(state.tab,'ecosystem');
    assert.equal(state.scenario.pressure,90);
  } finally {
    lab.destroy();globalThis.window=previous;
  }
  assert.deepEqual(events,{});
});
