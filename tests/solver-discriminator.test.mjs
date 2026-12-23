import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { buildBrief, validateSolverReport } from '../skills/solver-discriminator/scripts/brief.mjs';

const common = () => ({
  question:'Choose a retry strategy', inScope:['Import retry behavior'], outOfScope:['Production rollout'],
  sources:['spec/import.md:12-28','tests/import.test.ts:100-120'],
  rules:['Cite primary evidence','Read only'],
  authority:'Product owner decides contract changes', projectPolicy:['Use approved report location'],
});
const options = () => ['Unique key','Ledger','Reject retry'].map(option => ({option,tradeoff:'Requires a boundary decision'}));
const report = () => ({
  status:'completed',
  findings:[{id:'F1',severity:'high',evidence:['spec/import.md:12-28'],fact:'The request can be repeated',consequence:'Duplicate records possible',uncertainty:'Concurrent behavior not run',alternatives:options()}],
  choices:[{id:'C1',question:'Where to deduplicate?',decisionOwner:'Product owner',alternatives:options().map(o=>({...o,advantage:'Locality',failureScenarios:['Concurrent request','Timeout after commit','Expired retention']}))}],
  unknowns:['Production behavior not observed'],
});

test('A is blind and B sees the same shared brief only after completed A',()=>{
  const c=common(), a=buildBrief('a',c), r=report(), b=buildBrief('b',c,r);
  assert.deepEqual(a,{role:'blind-solver',common:c});
  assert.deepEqual(b.common,a.common);assert.deepEqual(b.completedSolverReport,r);
  assert.notEqual(a.common,c);assert.throws(()=>buildBrief('a',c,r),/Blind A/);
  assert.throws(()=>buildBrief('b',c,{...r,status:'draft'}),/Completed A/);
});
test('common brief excludes preferred solution and requires evidence scope and authority',()=>{
  assert.throws(()=>buildBrief('a',{...common(),preferredSolution:'Ledger'}),/Unexpected field/);
  assert.throws(()=>buildBrief('a',{...common(),sources:[]}),/primary source/);
  assert.throws(()=>buildBrief('a',{...common(),authority:''}),/authority required/);
});
test('three alternatives must have distinct text or explain a genuine exception',()=>{
  const r=report();r.findings[0].alternatives=r.findings[0].alternatives.slice(0,2);
  assert.throws(()=>validateSolverReport(r),/Three alternatives/);
  r.findings[0].fewerAlternativesReason='Only two entry paths in the specified model';assert.doesNotThrow(()=>validateSolverReport(r));
  r.findings[0].alternatives[1].option=r.findings[0].alternatives[0].option.toUpperCase();
  assert.throws(()=>validateSolverReport(r),/must be distinct/);
});
test('each central alternative needs three failure scenarios or a stated exception',()=>{
  const r=report();const option=r.choices[0].alternatives[1];option.failureScenarios=['Concurrent request'];
  assert.throws(()=>validateSolverReport(r),/Three failure scenarios/);
  option.fewerFailureScenariosReason='Other cases excluded by the isolated fixture';assert.doesNotThrow(()=>validateSolverReport(r));
  option.failureScenarios=['Same',' same '];assert.throws(()=>validateSolverReport(r),/Distinct failure scenarios/);
});
test('evidence and unique identifiers are required before B sees a report',()=>{
  const r=report();r.findings[0].evidence=[];
  assert.throws(()=>buildBrief('b',common(),r),/evidence/);
  r.findings[0].evidence=['spec/import.md:12-28'];r.choices[0].id=r.findings[0].id;
  assert.throws(()=>buildBrief('b',common(),r),/IDs must be unique/);
});
test('CLI independently runs in a receiving project and rejects an earlier report in A',t=>{
  const dir=mkdtempSync(join(tmpdir(),'solver-brief-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const file=join(dir,'common.json'), aFile=join(dir,'a.json');
  writeFileSync(file,JSON.stringify(common()));writeFileSync(aFile,JSON.stringify(report()));
  const script=new URL('../skills/solver-discriminator/scripts/brief.mjs',import.meta.url);
  const run=(...args)=>spawnSync(process.execPath,[decodeURIComponent(script.pathname),...args],{cwd:dir,encoding:'utf8'});
  const a=run('a',file);assert.equal(a.status,0,a.stderr);assert.equal(JSON.parse(a.stdout).role,'blind-solver');
  const b=run('b',file,aFile);assert.equal(b.status,0,b.stderr);assert.equal(JSON.parse(b.stdout).role,'independent-discriminator');
  const leak=run('a',file,aFile);assert.equal(leak.status,2);assert.equal(leak.stdout,'');
});

test('CLI runs through the installed skill directory symlink', t => {
  const dir=mkdtempSync(join(tmpdir(),'solver-linked-'));t.after(()=>rmSync(dir,{recursive:true,force:true}));
  const link=join(dir,'skill');
  symlinkSync(new URL('../skills/solver-discriminator',import.meta.url),link,'dir');
  const commonFile=join(dir,'common.json');writeFileSync(commonFile,JSON.stringify(common()));
  const result=spawnSync(process.execPath,[join(link,'scripts/brief.mjs'),'a',commonFile],{cwd:dir,encoding:'utf8'});
  assert.equal(result.status,0,result.stderr);
  assert.equal(JSON.parse(result.stdout).role,'blind-solver');
});
