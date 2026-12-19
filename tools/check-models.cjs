// Run after node tools/build.cjs. No network or database required.
'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),site=path.join(root,'dist');
const source=require('../js/gx3d-model.js'),live=require('../dist/js/gx3d-model.js');
function read(file){return fs.readFileSync(path.join(site,file),'utf8')}
const directory=JSON.parse(read('js/vehicle-library.js').split(' = ')[1].replace(/;\s*$/,''));
const generic=live.specifications.filter(s=>!s.make);
const byId=new Map(live.specifications.map(s=>[s.id,s]));
const names=new Set();
for(const entry of directory.models){
  const name=(entry.make+' '+entry.model).toLowerCase().trim();
  assert(!names.has(name),'Duplicate name '+name);
  names.add(name);
  assert(generic.some(s=>s.body===entry.body),'Missing body for '+name);
}
for(const [parent,variants] of Object.entries(directory.variants)){
  assert(directory.models.some(x=>x.id===parent));
  for(const v of variants)assert(byId.get(v.id)?.make);
}
assert.deepEqual(directory.variants['tesla/model-3'].map(v=>v.name),['Original','Highland']);
const calls=[];
global.document={getElementById:()=>null};
global.fetch=async file=>{
  calls.push(file);
  return {ok:true,json:async()=>JSON.parse(read(file))}
};
async function test(){
  const sedan=live.createSedan();
  assert.equal(sedan.id,'generic-sedan-v1');
  assert.deepEqual(live.specifications.filter(s=>!live.needsMesh(s.id)).map(s=>s.id),[sedan.id]);
  assert.equal(calls.length,0);
  const other=generic.find(s=>s.id!==sedan.id).id;
  const success=global.fetch;
  global.fetch=async()=>({ok:false});
  await assert.rejects(live.loadMesh(other));
  assert(live.needsMesh(other),'Failed load must be retryable');
  global.fetch=success;
  let count=0;
  for(const s of live.specifications){
    const start=calls.length;
    await Promise.all([live.loadMesh(s.id),live.loadMesh(s.id)]);
    assert(!live.needsMesh(s.id));
    await live.loadMesh(s.id);
    assert.equal(calls.length,start+Number(s.id!==sedan.id));
    for(const options of [{},...(s.semi?[{trailer:true}]:s.body==='wagon'?[{hatch:true}]:[])]){
      const a=source.createVehicle(s.id,options),b=live.createVehicle(s.id,options);
      assert.deepEqual(b.meshes,a.meshes,s.id+' rendered mesh mismatch');
      assert.deepEqual(b.hood,a.hood);
      count++
    }
  }
  assert.equal(calls.length,new Set(calls).size);
  console.log('PASS · '+names.size+' vehicles, '+generic.length+' body styles, '+calls.length+' on-demand files, '+count+' shapes including hatchback and attached trailer. Initial sedan, retry, deduplication and geometry checked.')
}
test().catch(e=>{console.error(e.message);process.exitCode=1});
