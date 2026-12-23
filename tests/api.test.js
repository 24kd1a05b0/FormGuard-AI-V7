const test=require('node:test'),assert=require('node:assert/strict'),{spawn}=require('node:child_process'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
test('end-to-end API: auth, permissions, extraction, correction, receipt, review, replay, persistence',async t=>{
 const data=await fs.mkdtemp(path.join(os.tmpdir(),'fg-api-test-'));let child;
 async function start(){child=spawn(process.execPath,['--disable-warning=ExperimentalWarning','server.js'],{cwd:path.resolve(__dirname,'..'),env:{...process.env,PORT:'0',FORMGUARD_DATA_DIR:data,GEMINI_API_KEY:''},stdio:['ignore','pipe','pipe']});let err='';child.stderr.on('data',c=>err+=c);let port=await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Server did not start: '+err)),10000);child.stdout.on('data',c=>{let m=c.toString().match(/localhost:(\d+)/);if(m){clearTimeout(timer);resolve(m[1])}});child.once('exit',()=>{clearTimeout(timer);reject(Error('Server exited: '+err))})});return 'http://127.0.0.1:'+port}
 async function stop(){if(child&&child.exitCode===null){let done=new Promise(r=>child.once('exit',r));child.kill();await done;}}
 t.after(async()=>{await stop();await fs.rm(data,{recursive:true,force:true})});
 let base=await start();
 async function req(p,method='GET',body,cookie){const r=await fetch(base+'/api'+p,{method,headers:{...(body!==undefined?{'Content-Type':'application/json'}:{}),...(cookie?{cookie}:{})},body:body!==undefined?JSON.stringify(body):undefined});const json=await r.json();return {status:r.status,data:json,cookie:r.headers.get('set-cookie')?.split(';')[0]}}
 async function login(username){const r=await req('/login','POST',{username,password:'DemoPass123!'});assert.equal(r.status,200);return r.cookie}
 assert.equal((await req('/apps')).status,401);
 const citizen=await login('citizen'),officer=await login('officer'),admin=await login('admin');
 assert.equal((await req('/policy?service=scholarship','GET',undefined,citizen)).status,403);
 let apps=(await req('/apps','GET',undefined,citizen)).data.apps;assert.equal(apps.length,1);let id=apps[0].id,p='/apps/'+id;
 assert.equal((await req(p,'GET',undefined,officer)).status,403);
 let a=(await req(p,'GET',undefined,citizen)).data;assert.equal(a.validation.warnings,7);assert.equal(a.validation.groups.length,3);
 const prev=(await req(p+'/preview','POST',{field:'name',value:'Sai Kumar'},citizen)).data;assert.equal(prev.warnings,4);
 assert.equal((await req(p,'GET',undefined,citizen)).data.body.fields.name,'Sai Kumaar');
 assert.equal((await req(p+'/correct','POST',{field:'name',value:'Sai Kumar'},citizen)).status,400);
 for(const [field,value] of [['name','Sai Kumar'],['dob','2005-06-15'],['phone','0000000000']]){const r=await req(p+'/correct','POST',{field,value,confirmed:true},citizen);assert.equal(r.status,200);a=r.data;}
 assert.equal(a.validation.readiness,100);
 let file=Buffer.from('Name: Sai Kumar\nDate of birth: 2005-06-15').toString('base64');
 a=(await req(p+'/documents/identity/upload','POST',{filename:'identity.txt',base64:file},citizen)).data;assert.equal(a.body.docs.identity.confirmed,false);assert.equal(a.validation.canSubmit,false);
 a=(await req(p+'/documents/identity/confirm','POST',{fields:{name:'Sai Kumar',dob:'2005-06-15'},confirmed:true},citizen)).data;assert.equal(a.validation.readiness,100);
 let r=await req(p+'/submit','POST',{confirmed:true},citizen);assert.equal(r.status,200);a=r.data;assert.equal(a.status,'submitted');const receipt=a.receipts[0];assert.equal((await req('/verify','POST',receipt)).data.valid,true);
 const modified=structuredClone(receipt);modified.payload.passed=0;assert.equal((await req('/verify','POST',modified)).data.valid,false);
 assert.equal((await req(p+'/correct','POST',{field:'name',value:'Changed',confirmed:true},citizen)).status,409);
 assert.equal((await req(p+'/correct','POST',{field:'name',value:'Changed',confirmed:true},officer)).status,403);
 assert.equal((await req(p,'GET',undefined,officer)).status,200);
 r=await req(p+'/review','POST',{decision:'returned',code:'missing_field',field:'reference',note:'Fictional review: institution reference missing.'},officer);assert.equal(r.status,200);assert.equal(r.data.status,'returned');
 const feed=(await req('/feedback','GET',undefined,admin)).data.feedback[0];assert(feed.suggestion);assert.equal(feed.field,'reference');
 const pol=(await req('/policy?service=scholarship','GET',undefined,admin)).data.policy;
 const proposed={label:'Demo income threshold',type:'greater',field:'amount',level:'review',value:150000};
 const sim=(await req('/policy/simulate','POST',{service:'scholarship',rule:proposed},admin)).data;assert.equal(sim.cohort,50);assert(sim.flagged>0);
 r=await req('/policy/rules','POST',{service:'scholarship',rule:feed.suggestion,baseVersion:pol.version,confirmed:true,feedbackId:feed.id},admin);assert.equal(r.status,200);assert.equal(r.data.policy.version,pol.version+1);
 a=(await req(p,'GET',undefined,citizen)).data;assert.equal(a.policyVersion,2);assert(a.validation.findings.some(f=>f.code==='required'&&f.root==='field:reference'));a=(await req(p+'/correct','POST',{field:'reference',value:'DEMO-REF-001',confirmed:true},citizen)).data;assert.equal(a.validation.readiness,100);
 assert.equal((await req('/verify','POST',receipt)).data.valid,true);
 r=await req(p+'/submit','POST',{confirmed:true},citizen);assert.equal(r.status,200);assert.equal(r.data.policy_version,2);assert.equal(r.data.receipts.length,2);
 r=await req(p+'/review','POST',{decision:'reviewed',note:'Demo review complete.'},officer);assert.equal(r.status,200);assert.equal(r.data.status,'reviewed');
 const stranger=await req('/register','POST',{username:'student_test',password:'TestPassword123!',display:'Fictional Student'});assert.equal(stranger.status,201);assert.equal((await req(p,'GET',undefined,stranger.cookie)).status,403);
 let analytics=(await req('/analytics','GET',undefined,admin)).data;assert.equal(analytics.total,1);assert.equal(analytics.byStatus.reviewed,1);
 assert((await req(p+'/audit','GET',undefined,citizen)).data.entries.length>5);
 await stop();base=await start();const citizen2=await login('citizen');a=(await req(p,'GET',undefined,citizen2)).data;assert.equal(a.status,'reviewed');assert.equal(a.receipts.length,2);assert((await req('/verify','POST',receipt)).data.valid);
});
