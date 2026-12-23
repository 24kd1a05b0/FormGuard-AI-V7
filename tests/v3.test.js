const test=require('node:test'),assert=require('node:assert/strict'),{spawn}=require('node:child_process'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path'),E=require('../lib/engine'),L=require('../lib/languages');
test('V3: all offline languages cover configured unresolved issue codes',()=>{
 for(const language of L.local){
  const d=E.demo(),v=E.validate(d,E.builtins(d.service),language);
  assert.equal(v.warnings,7);
  for(const f of v.findings){assert(f.action.length>5);assert(f.localizedDetail.length>5);if(language!=='en')assert(/[^\x00-\x7f]/.test(f.action),language)}
  const empty=E.validate(E.newDraft('pension'),E.builtins('pension'),language);
  for(const f of empty.findings)assert(f.action.length>5);
 }
 const mixed=E.demo();mixed.docs.identity.fields.name=mixed.fields.name;const mixedGroup=E.validate(mixed,E.builtins(mixed.service)).groups.find(x=>x.field==='name');assert.equal(mixedGroup.candidate,null);assert.equal(mixedGroup.alternatives.length,2);
 const d=E.demo();d.docs.income.fields.name='Sai K.';
 d.docs.education.fields.name='Sai K.';
 const g=E.validate(d,E.builtins(d.service)).groups.find(x=>x.field==='name');
 assert.equal(g.candidate,null);assert.equal(g.alternatives.length,2);assert(g.alternatives.some(x=>x.sources.length===2));
});
test('V3 complete blank form workflow: import, live preview, invalid format, document confirmation, saved corrections, submission',async t=>{
 const folder=await fs.mkdtemp(path.join(os.tmpdir(),'fg-v3-'));
 const child=spawn(process.execPath,['server.js'],{cwd:path.resolve(__dirname,'..'),env:{...process.env,PORT:'0',FORMGUARD_DATA_DIR:folder,GEMINI_API_KEY:''},stdio:['ignore','pipe','pipe']});
 t.after(async()=>{if(child.exitCode===null){const done=new Promise(r=>child.once('exit',r));child.kill();await done}await fs.rm(folder,{recursive:true,force:true})});
 const port=await new Promise((yes,no)=>{const timer=setTimeout(()=>no(Error('server startup timeout')),10000);child.stdout.on('data',d=>{const m=d.toString().match(/localhost:(\d+)/);if(m){clearTimeout(timer);yes(m[1])}});child.once('exit',()=>{clearTimeout(timer);no(Error('server exited'))})});
 let cookie;
 async function call(p,method='GET',body,status=200){const r=await fetch('http://127.0.0.1:'+port+'/api'+p,{method,headers:{...(cookie?{cookie}:{}),...(body?{'content-type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});const v=await r.json();assert.equal(r.status,status,JSON.stringify(v));if(r.headers.get('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];return v}
 await call('/login','POST',{username:'citizen',password:'DemoPass123!'});
 const cfg=await call('/config');assert.equal(cfg.offlineLanguages.length,8);
 const a=await call('/apps','POST',{service:'pension',demo:false},201),p='/apps/'+a.id;
 assert.equal(a.validation.canSubmit,false);
 const body={name:'Ramesh Kummar',dob:'1963-08-10',phone:'',amount:'180000',extra:'Demo Colony',reference:''};
 const base64=Buffer.from(JSON.stringify(body)).toString('base64');
 const imported=await call(p+'/import-form','POST',{filename:'form.json',base64});
 assert.equal(imported.fields.name,body.name);assert.equal((await call(p)).body.fields.name,'');
 const preview=await call(p+'/draft-preview?lang=ta','POST',{fields:imported.fields});assert(preview.findings.some(f=>/[\u0B80-\u0BFF]/.test(f.action)));assert.equal((await call(p)).body.fields.name,'');
 await call(p+'/fields','PATCH',{fields:body});
 await call(p+'/documents/identity/upload','POST',{filename:'bad.csv',base64:Buffer.from('bad,format').toString('base64')});assert((await call(p)).validation.findings.some(x=>x.code==='file_format'));
 await call(p+'/submit','POST',{confirmed:true},409);
 for(const k of ['identity','bank','residence']){
  const b64=Buffer.from('Name: Ramesh Kumar\nDate of birth: 1962-08-10').toString('base64');
  const u=await call(p+'/documents/'+k+'/upload','POST',{filename:k+'.txt',base64:b64});
  assert.equal(u.body.docs[k].confirmed,false);
  await call(p+'/documents/'+k+'/confirm','POST',{fields:{name:'Ramesh Kumar',dob:'1962-08-10'},confirmed:true});
 }
 const baseline=await call(p+'/validate','POST');assert.equal(baseline.impact.baseline.warnings,7);
 const candidates=await call(p+'/candidate-preview','POST',{group:'field:dob'});assert.equal(candidates.alternatives[0].sources.length,3);assert.equal(candidates.alternatives[0].impact.warnings,4);
 assert.equal((await call(p)).body.fields.dob,'1963-08-10');
 const correct={...body,name:'Ramesh Kumar',dob:'1962-08-10',phone:'0000000000'};
 const ready=await call(p+'/draft-preview','POST',{fields:correct});assert.equal(ready.readiness,100);assert.equal((await call(p)).validation.warnings,7);
 await call(p+'/fields','PATCH',{fields:correct});const checked=await call(p+'/validate','POST');assert.equal(checked.impact.baseline.readiness,59);assert.equal(checked.impact.current.readiness,100);
 const submitted=await call(p+'/submit','POST',{confirmed:true});assert.equal(submitted.status,'submitted');assert.equal((await call('/verify','POST',submitted.receipts[0])).valid,true);
 await call(p+'/draft-preview','POST',{fields:correct},409);
});
