import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
Object.assign(globalThis, require("../vendor/xmldom/package/lib/index.js"));
const { ScoreDocument, applyDisplaySettings } = await import("../public/editor-model.js");
const { xml } = await import("../public/model.js");
const alpha = require("../vendor/package/dist/alphaTab.js");
const sample = readFileSync(new URL("./fixtures/reference.musicxml", import.meta.url), "utf8");
function fresh() {
  const d = new ScoreDocument(sample);
  for (const m of d.measures.slice(3)) d.part.removeChild(m.el);
  d.refresh();
  return d;
}
const nodeXML = (el) => new XMLSerializer().serializeToString(el);
const timing = (d) => d.notes.filter(n => !n.grace).map(n => [n.q,n.duration,n.type,n.dots,n.actualNotes,n.normalNotes]);
function check(d) {
  const round = new ScoreDocument(d.serialize(),d.activePartId);
  assert(round.editable);
  assert(round.measures.every(m => Math.abs(m.actualLength-m.length)<1e-6));
  const rendered = alpha.importer.ScoreLoader.loadScoreFromBytes(new TextEncoder().encode(round.serialize()),new alpha.Settings());
  applyDisplaySettings(rendered,round);
  return round;
}

test("reverse cross-bar selection clears all chord tones without moving music or altering other parts",()=>{
  const d=fresh();
  d.addPart("Guitar",["E2","A2","D3","G3","B3","E4"]);
  const untouchedPart=nodeXML(d.part);
  d.selectPart(d.partInfos[0].id);
  for(const n of [...d.notes]) { d.setFret(n.mi,n.ni,1,5); d.setFret(n.mi,n.ni,2,7); }
  const first=2,last=d.notes.findIndex(n=>n.mi===2)-1;
  const before=d.notes.map(n=>nodeXML(n.el)),times=timing(d),total=d.totalQ;
  assert.deepEqual(d.clearRange(last,first),{first,last});
  assert(d.notes.slice(first,last+1).every(n=>n.rest&&n.tones.length===1));
  d.notes.forEach((n,i)=>{if(i<first||i>last)assert.equal(nodeXML(n.el),before[i]);});
  assert.equal(d.totalQ,total);assert.deepEqual(timing(d),times);
  assert.equal(nodeXML(d.parts[1]),untouchedPart);
  check(d);
});

test("clearing rests is idempotent, retains dots and triplet rhythm, and keeps MusicXML renderable",()=>{
  const d=fresh();d.setFret(0,0,1,5);d.triplet(0,0);
  d.setFret(0,1,1,7);d.setFret(1,0,1,5);d.editDuration(1,0,"eighth",1);
  const before=timing(d),brackets=xml.all(d.part,"tuplet").length;
  d.clearRange(0,d.notes.length-1);
  assert(d.notes.every(n=>n.rest));assert.deepEqual(timing(d),before);
  assert.equal(xml.all(d.part,"tuplet").length,brackets);
  const cleared=d.serialize();d.clearRange(0,d.notes.length-1);
  assert.equal(d.serialize(),cleared);check(d);
});

test("deleting chord selection disconnects ties and techniques on outside endpoints",()=>{
  const d=fresh();
  for(let i=0;i<4;i++){d.setFret(0,i,1,5);d.setFret(0,i,2,7);}
  d.toggleTie(0,0,2);
  d.pair(0,1,"slide",3,1);
  d.pair(0,0,"slur",2,2);
  d.clearRange(1,2);
  assert.equal(d.event(0,0).tones.length,2);assert.equal(d.event(0,3).tones.length,2);
  assert(d.notes.slice(1,3).every(n=>n.rest));
  for(const tag of ["tie","tied","slide","slur"])assert.equal(xml.all(d.measures[0].el,tag).length,0,tag);
  check(d);
});

test("grace selections are removed without index skipping or changing timed beats",()=>{
  const d=fresh();d.setFret(0,0,1,5);d.addGrace(0,0,1);d.addGrace(0,1,1);
  const before=timing(d);
  assert.deepEqual(d.clearRange(0,2),{first:0,last:0});
  assert(!d.notes.some(n=>n.grace));assert(d.event(0,0).rest);
  assert.deepEqual(timing(d),before);check(d);
  d.setFret(0,1,1,8);d.addGrace(0,1,1);
  d.clearRange(1,1);
  assert.equal(d.event(0,1).fret,8);check(d);
});

test("invalid selections are atomic and snapshot restore preserves exact original XML",()=>{
  const d=fresh();d.setFret(0,0,1,8);const saved=d.serialize();
  for(const [a,b]of [[-1,2],[0,999],[0,NaN],[0,1.5]])assert.throws(()=>d.clearRange(a,b),/选区/);
  assert.equal(d.serialize(),saved);
  d.clearRange(0,d.notes.length-1);
  const restored=new ScoreDocument(saved);
  assert.equal(restored.serialize(),saved);assert.equal(restored.event(0,0).fret,8);
});
