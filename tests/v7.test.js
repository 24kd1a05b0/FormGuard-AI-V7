const test=require('node:test'),assert=require('node:assert/strict'),{spawn}=require('node:child_process'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
async function start(t,env={}){
 const dir=await fs.mkdtemp(path.join(os.tmpdir(),'fg-v7-')),child=spawn(process.execPath,['server.js'],{cwd:root,env:{...process.env,PORT:'0',FORMGUARD_DATA_DIR:dir,FORMGUARD_HOST:'127.0.0.1',FORMGUARD_DEMO_PASSWORD:'',GEMINI_API_KEY:'',...env},stdio:['ignore','pipe','pipe']});
 let error='';child.stderr.on('data',d=>error+=d);
 t.after(async()=>{if(child.exitCode===null){const done=new Promise(r=>child.once('exit',r));child.kill();await done}await fs.rm(dir,{recursive:true,force:true})});
 const port=await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('Start timeout: '+error)),20000);child.stdout.on('data',d=>{const m=d.toString().match(/localhost:(\d+)/);if(m){clearTimeout(timeout);resolve(m[1])}});child.once('exit',()=>{clearTimeout(timeout);reject(Error(error))})});
 return 'http://127.0.0.1:'+port;
}
test('V7 local PWA assets and mobile UI are served; original desktop extension remains available',async t=>{
 const base=await start(t);
 const mem=await fetch(base+'/manifest.webmanifest');assert.match(mem.headers.get('content-type'),/manifest\+json/);const manifest=await mem.json();assert.equal(manifest.display,'standalone');assert.equal(manifest.scope,'/');
 for(const icon of manifest.icons){const r=await fetch(base+icon.src);assert.equal(r.status,200);assert.match(r.headers.get('content-type'),/image\/png/);const png=Buffer.from(await r.arrayBuffer());const sz=Number(icon.sizes.split('x')[0]);assert.equal(png.readUInt32BE(16),sz);assert.equal(png.readUInt32BE(20),sz)}
 const html=await(await fetch(base+'/')).text();assert.match(html,/mobile\.css/);assert.match(html,/mobile\.js/);assert.match(html,/apple-touch-icon/);
 const portal=await(await fetch(base+'/portal.html')).text();assert.match(portal,/id="native-check"/);assert.match(portal,/id="fg-external-form"/);assert.match(portal,/id="submit-portal"/);
 const sw=await(await fetch(base+'/sw.js')).text();assert.ok(sw.includes("url.pathname.startsWith('/api/')"));assert.ok(sw.includes("c.put('/offline.html',response)"));assert.equal((await fetch(base+'/offline.html')).status,200);
 const desktop=JSON.parse(await fs.readFile(path.join(root,'chrome-extension','manifest.json'),'utf8'));assert.equal(desktop.manifest_version,3);
});
test('V7 hosted judge gate protects pages, APIs and PWA assets; session cookies are Secure',async t=>{
 const password='V7-test-only-password-2026',base=await start(t,{FORMGUARD_HOST:'0.0.0.0',FORMGUARD_DEMO_PASSWORD:password});
 const grant='Basic '+Buffer.from('judge:'+password).toString('base64');
 for(const p of ['/','/portal.html','/api/session','/manifest.webmanifest','/sw.js']){
  const r=await fetch(base+p);assert.equal(r.status,401,p);assert.match(r.headers.get('www-authenticate'),/Basic/);
 }
 const wrong=await fetch(base+'/',{headers:{authorization:'Basic '+Buffer.from('judge:incorrect').toString('base64')}});assert.equal(wrong.status,401);
 const r=await fetch(base+'/',{headers:{authorization:grant}});assert.equal(r.status,200);
 const login=await fetch(base+'/api/login',{method:'POST',headers:{authorization:grant,'Content-Type':'application/json'},body:JSON.stringify({username:'citizen',password:'DemoPass123!'})});
 assert.equal(login.status,200);const c=login.headers.get('set-cookie');assert.match(c,/; Secure/);assert.match(c,/HttpOnly/);const cookie=c.split(';')[0];
 const denied=await fetch(base+'/api/apps',{headers:{cookie}});assert.equal(denied.status,401);
 const ok=await fetch(base+'/api/apps',{headers:{authorization:grant,cookie}});assert.equal(ok.status,200);
});
test('V7 public binding fails closed without a sufficiently long judge password',async()=>{
 const child=spawn(process.execPath,['server.js'],{cwd:root,env:{...process.env,PORT:'0',FORMGUARD_HOST:'0.0.0.0',FORMGUARD_DEMO_PASSWORD:''},stdio:['ignore','ignore','pipe']});
 let stderr='';child.stderr.on('data',d=>stderr+=d);
 const code=await new Promise(resolve=>child.once('exit',resolve));assert.equal(code,1);assert.match(stderr,/Hosted demo requires FORMGUARD_DEMO_PASSWORD/);
});
test('V7 mobile portal preview is non-mutating and corrected fields submit atomically',async t=>{
 const base=await start(t);const login=await fetch(base+'/api/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({username:'citizen',password:'DemoPass123!'})});
 const cookie=login.headers.get('set-cookie').split(';')[0];
 async function call(p,body,status=200){const r=await fetch(base+'/api'+p,{method:body?'POST':'GET',headers:{cookie,...(body?{'Content-Type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});assert.equal(r.status,status,p);return r.json()}
 let a=await call('/apps',{service:'scholarship',demo:true},201);
 const id=a.id,before=structuredClone(a.body.fields);
 const v=await call('/apps/'+id+'/draft-preview?lang=te',{fields:before});
 assert.equal(v.readiness,59);assert.equal(v.warnings,7);assert.equal(v.groups.length,3);
 const after=structuredClone(before);
 for(const group of v.groups){if(group.field&&group.candidate)after[group.field]=group.candidate}
 after.phone='0000000000';
 const corrected=await call('/apps/'+id+'/draft-preview',{fields:after});assert.equal(corrected.readiness,100);
 assert.deepEqual((await call('/apps/'+id)).body.fields,before);
 await call('/apps/'+id+'/portal-submit',{fields:after,baseVersion:a.fieldVersion,confirmed:false},400);
 const submitted=await call('/apps/'+id+'/portal-submit',{fields:after,baseVersion:a.fieldVersion,confirmed:true});
 assert.equal(submitted.status,'submitted');assert.equal(submitted.validation.readiness,100);assert.ok(submitted.receipts.length);
});
test('V7 mobile menu and install controls are generated without removing any role navigation',async()=>{
 const rootNode={innerHTML:''},doc={querySelector:s=>s==='#app'?rootNode:{innerHTML:'',textContent:'',classList:{toggle(){}}},querySelectorAll:()=>[],addEventListener(){},documentElement:{dataset:{},classList:{toggle(){}}}};
 const ctx=vm.createContext({document:doc,window:{scrollTo(){}},fetch:async()=>({ok:true,json:async()=>({user:null})}),console,URL,Blob,structuredClone,setTimeout,clearTimeout,Date,Math,Number,JSON,Intl});
 for(const file of ['i18n.js','smart.js','app.js'])vm.runInContext(await fs.readFile(path.join(root,'public',file),'utf8'),ctx);
 await new Promise(r=>setImmediate(r));assert.match(rootNode.innerHTML,/data-install/);
 vm.runInContext("user={role:'citizen',display:'Demo Citizen'};page='home';apps=[];render()",ctx);
 assert.match(rootNode.innerHTML,/aria-controls="workspace-navigation"/);
 assert.match(rootNode.innerHTML,/aria-expanded="false"/);assert.match(rootNode.innerHTML,/id="workspace-navigation"/);
 assert.match(rootNode.innerHTML,/data-action="logout"/);assert.match(rootNode.innerHTML,/data-nav="profile"/);
 assert.match(rootNode.innerHTML,/data-nav="assistant"/);
});
test('V7 browser-native checker renders real groups, confirms draft-only candidate and rejects stale response',async()=>{
 const E=require('../lib/engine'),body=E.demo(),policy=E.builtins('scholarship');
 class N{
  constructor(tag=''){this.tag=tag;this.children=[];this.listeners={};this.textContent='';this.value='';this.type='';}
  append(...items){this.children.push(...items)}
  replaceChildren(...items){this.children=items}
  addEventListener(type,fn){(this.listeners[type]??=[]).push(fn)}
  dispatchEvent(e){for(const f of this.listeners[e.type]||[])f({...e,target:this});}
  focus(){} scrollIntoView(){}
 }
 const fields=['name','dob','phone','amount','extra','reference'];const inputs=Object.fromEntries(fields.map(name=>{const n=new N('input');n.name=name;n.value=body.fields[name]||'';return [name,n]}));
 const form=new N('form');form.dataset={portalReady:'true',baseVersion:'confirmed-v1'};form.elements={namedItem:k=>inputs[k]};
 for(const n of Object.values(inputs)){n.dispatchEvent=e=>{for(const f of form.listeners[e.type]||[])f({...e,target:n})}}
 const dom=Object.fromEntries(['native-check','native-results','native-status'].map(id=>['#'+id,new N(id)]));
 const readFields=()=>Object.fromEntries(fields.map(k=>[k,inputs[k].value]));
 let held=false,release;const api=async(_path,payload)=>{const draft=structuredClone(body);draft.fields=payload.fields;const result=E.validate(draft,policy);if(held)await new Promise(r=>release=r);return result};
 const ctx=vm.createContext({document:{createElement:t=>new N(t)},$:s=>dom[s],form,fields,readFields,application:{id:'FG-DEMO'},language:'en',nativeSequence:0,nativeSnapshot:null,api,t:x=>x,confirm:()=>true,Event:class{constructor(type,o){this.type=type;this.bubbles=o?.bubbles}},encodeURIComponent,JSON,console});
 const code=(await fs.readFile(path.join(root,'public/portal.js'),'utf8')).split('// Browser-native preview')[1];
 vm.runInContext('// Browser-native preview'+code,ctx);
 await vm.runInContext('checkNative()',ctx);
 assert.equal(dom['#native-results'].children[0].children[0].textContent,'59%');
 const walk=n=>[n,...n.children.flatMap(walk)];const candidate=walk(dom['#native-results']).find(x=>x.tag==='button'&&x.textContent.includes('2005-06-15'));assert.ok(candidate);
 candidate.dispatchEvent({type:'click'});await new Promise(r=>setImmediate(r));
 assert.equal(inputs.dob.value,'2005-06-15');assert.equal(body.fields.dob,'2004-06-15');
 held=true;const pending=vm.runInContext('checkNative()',ctx);
 inputs.phone.value='0000000000';inputs.phone.dispatchEvent({type:'input'});
 release();await pending;assert.equal(dom['#native-results'].children.length,0,'late results after an edit must not display stale suggestions');
});
