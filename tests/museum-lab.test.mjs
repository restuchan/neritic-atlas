import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { species } from '../src/data/species.js';
import { regions } from '../src/data/regions.js';
import { anatomy } from '../src/data/anatomy.js';
import { anatomyGuide, museumControls, museumPage } from '../src/museum.js';
import { motionMode, cameraViews } from '../src/viewer.js';
import { newLabState, heatExposure, heatResult, labPage, labContent, fieldExercise, chains, habitatExercises } from '../src/lab.js';

test('each specimen has a bilingual anatomy or colony guide and a supported motion mode',()=>{
  for (const s of species) {
    const kind=s.model??s.id;
    assert.ok([0,1,2,3,4,5,6].includes(motionMode(kind)),s.id);
    if (s.model!==undefined) continue;
    assert.equal(anatomy[s.id].length,3,s.id);
    for (const feature of anatomy[s.id]) {
      assert.equal(feature.label.length,2);
      assert.equal(feature.text.length,2);
    }
    assert.match(anatomyGuide(s.id,1,2),/data-anatomy="2" aria-pressed="true"/);
  }
  assert.deepEqual(Object.keys(cameraViews),['side','top','front','underside']);
  assert.match(museumControls('manta',1),/Putar gerakan/);
  assert.match(museumControls(0,0),/disabled/);
  assert.equal((museumPage(species,0).match(/data-museum-select=/g)||[]).length,2);
});

test('heat exercise bounds values and explains the illustrative measure',()=>{
  assert.equal(heatExposure(1.5,4),6);
  assert.equal(heatExposure(-1,12),0);
  assert.equal(heatExposure(99,99),48);
  assert.match(heatResult(newLabState(),1),/6.0 °C·minggu/);
  assert.match(heatResult(newLabState(),0),/not NOAA Degree Heating Weeks/);
});

test('lab modules render both languages and guided exercises',()=>{
  const state=newLabState();
  assert.match(labPage(state,1,regions),/Lab Biologi Interaktif/);
  state.module='food';
  for (const key of Object.keys(chains)) {
    state.chain=key; state.removed=0;
    assert.match(labContent(state,0,regions),/data-lab-node="0"/);
  }
  state.module='habitat';
  for (const [key,h] of Object.entries(habitatExercises)) {
    state.habitat=key; state.answer=h.answer;
    assert.match(labContent(state,1,regions),/Benar/);
  }
});

test('field exercises use rounded coordinates and handle missing samples',async ()=>{
  const data=JSON.parse(await readFile(new URL('../src/data/obis-samples.json',import.meta.url),'utf8'));
  const state={...newLabState(),module:'field'};
  const exercise=fieldExercise(data[state.region].records);
  assert.equal(exercise.answer,Math.max(...exercise.rows.map(r=>r.lat)));
  state.fieldAnswer=exercise.answer;
  assert.match(labContent(state,0,regions,data),/Correct/);
  assert.deepEqual(fieldExercise([]),{rows:[],choices:[],answer:null});
  state.region='sanganeb'; state.fieldAnswer=null;
  assert.match(labContent(state,0,regions,data),/No bundled records/);
});
