const test=require('node:test'),assert=require('node:assert/strict'),{spawn}=require('node:child_process'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path'),A=require('../chrome-extension/adapter'),manifest=require('../chrome-extension/manifest.json');
const supported='http://localhost:3006/portal.html';
function fakeForm(){const els=Object.fromEntries(A.fields.map(k=>[k,{value:k==='name'?'Sai Kumaar':'',disabled:false,events:[],dispatchEvent(e){this.events.push(e.type)},focus(){this.focused=true}}]));const form={dataset:{portalReady:'true',appId:'FG-TEST',baseVersion:'v1'},elements:{namedItem:k=>els[k]}};return {els,form,doc:{querySelector:s=>s==='#fg-external-form'?form:null}}}
test('V5 extension manifest: user-invoked permissions and strict supported local URL scope',()=>{
 assert.equal(manifest.manifest_version,3);assert.deepEqual(manifest.permissions,['activeTab','scripting']);assert(!manifest.host_permissions);assert(!manifest.content_scripts);assert(!manifest.background);
 for(const url of [supported,supported+'?application=FG-TEST','http://127.0.0.1:3007/portal.html'])assert(A.allowed(url));
 for(const url of ['https://example.gov.in/portal.html','http://localhost:3006/','http://localhost:3008/portal.html','http://localhost.evil.example:3006/portal.html','https://localhost:3006/portal.html','http://localhost:3006/not-portal.html','chrome://extensions'])assert(!A.allowed(url),url);
});
test('V5 mapped adapter reads exactly known fields and applies only an explicitly confirmed candidate',()=>{
 const {doc,els,form}=fakeForm();const snap=A.readForm(doc,supported);assert.deepEqual(Object.keys(snap.fields),A.fields);assert.equal(snap.fields.name,'Sai Kumaar');
 assert.equal(A.applyCandidate(doc,supported,snap,'name','Sai Kumar',false),false);assert.equal(els.name.value,'Sai Kumaar');
 assert.equal(A.applyCandidate(doc,supported,snap,'unknown','x',true),false);
 assert.equal(A.applyCandidate(doc,supported,snap,'name','Sai Kumar',true),true);assert.equal(els.name.value,'Sai Kumar');assert.deepEqual(els.name.events,['input']);
 assert.throws(()=>A.applyCandidate(doc,supported,snap,'name','Other',true),/changed/);
 assert.throws(()=>A.readForm(doc,'https://example.gov.in/portal.html'),/only/);
 form.dataset.portalReady='false';assert.throws(()=>A.readForm(doc,supported),/editable/);
 assert.equal(A.previewPath('FG-TEST','te'),'/api/apps/FG-TEST/draft-preview?lang=te');
 assert.equal(A.previewPath('FG-TEST','fr'),'/api/apps/FG-TEST/draft-preview?lang=en');
});
test('V5 portal integration: static page, owner-only advisory preview, atomic explicit submission, receipt and officer visibility',async t=>{
 const data=await fs.mkdtemp(path.join(os.tmpdir(),'fg-v5-')),child=spawn(process.execPath,['server.js'],{cwd:path.resolve(__dirname,'..'),env:{...process.env,PORT:'0',FORMGUARD_DATA_DIR:data,GEMINI_API_KEY:''},stdio:['ignore','pipe','pipe']});
 t.after(async()=>{if(child.exitCode===null){const done=new Promise(r=>child.once('exit',r));child.kill();await done}await fs.rm(data,{recursive:true,force:true})});
 const port=await new Promise((yes,no)=>{const timer=setTimeout(()=>no(Error('startup timeout')),10000);child.stdout.on('data',d=>{const m=d.toString().match(/localhost:(\d+)/);if(m){clearTimeout(timer);yes(m[1])}});child.once('exit',()=>{clearTimeout(timer);no(Error('server exited'))})});
 const base='http://127.0.0.1:'+port;let cookie;
 async function call(p,method='GET',body,status=200){const r=await fetch(base+'/api'+p,{method,headers:{...(cookie?{cookie}:{}),...(body?{'content-type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});const v=await r.json();assert.equal(r.status,status,JSON.stringify(v));if(r.headers.get('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];return v}
 const html=await (await fetch(base+'/portal.html')).text();assert(html.includes('Public Service Sandbox'));assert(html.includes('not an official government website'));assert(html.includes('fg-external-form'));assert(html.includes('portal-consent'));
 const js=await (await fetch(base+'/portal.js')).text();assert(js.includes('/portal-submit'));
 await call('/login','POST',{username:'citizen',password:'DemoPass123!'});
 const a=await call('/apps','POST',{service:'scholarship',demo:true},201),p='/apps/'+a.id;
 const corrected={...a.body.fields,name:'Sai Kumar',dob:'2005-06-15',phone:'0000000000'};
 const result=await call(p+'/draft-preview?lang=te','POST',{fields:corrected});assert.equal(result.readiness,100);
 assert.equal((await call(p)).validation.readiness,59);
 await call(p+'/portal-submit','POST',{fields:corrected,baseVersion:a.fieldVersion,confirmed:false},400);
 await call(p+'/portal-submit','POST',{fields:corrected,baseVersion:'stale',confirmed:true},409);
 await call(p+'/portal-submit','POST',{fields:a.body.fields,baseVersion:a.fieldVersion,confirmed:true},409);
 assert.equal((await call(p)).status,'draft');assert.equal((await call(p)).validation.readiness,59);
 await call(p+'/autosave','POST',{fields:{...a.body.fields,phone:'9876543210'},baseVersion:a.fieldVersion});
 await call(p+'/portal-submit','POST',{fields:corrected,baseVersion:a.fieldVersion,confirmed:true},409);await call(p+'/autosave','DELETE');
 await call('/login','POST',{username:'officer',password:'DemoPass123!'});await call(p+'/portal-submit','POST',{fields:corrected,baseVersion:a.fieldVersion,confirmed:true},403);
 await call('/login','POST',{username:'citizen',password:'DemoPass123!'});
 const submitted=await call(p+'/portal-submit','POST',{fields:corrected,baseVersion:a.fieldVersion,confirmed:true});assert.equal(submitted.status,'submitted');assert.equal(submitted.validation.readiness,100);assert.equal(submitted.impact.baseline.readiness,59);assert.equal(submitted.receipts.length,1);assert((await call('/verify','POST',submitted.receipts[0])).valid);
 await call(p+'/portal-submit','POST',{fields:corrected,baseVersion:a.fieldVersion,confirmed:true},409);
 await call('/login','POST',{username:'officer',password:'DemoPass123!'});const queue=await call('/apps');assert(queue.apps.some(x=>x.id===a.id&&x.status==='submitted'));const view=await call(p);assert.equal(view.body.fields.name,'Sai Kumar');
});
