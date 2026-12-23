const test=require('node:test'),assert=require('node:assert/strict'),{spawn}=require('node:child_process'),fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path'),zlib=require('node:zlib'),Q=require('../lib/quality'),D=require('../lib/documents');
function chunk(type,data){const n=Buffer.alloc(4);n.writeUInt32BE(data.length);const body=Buffer.concat([Buffer.from(type),data]),crc=Buffer.alloc(4);crc.writeUInt32BE(Q.crc(body));return Buffer.concat([n,body,crc])}
function png(w,h,pixel){const hdr=Buffer.alloc(13);hdr.writeUInt32BE(w);hdr.writeUInt32BE(h,4);hdr[8]=8;const raw=Buffer.alloc((w+1)*h);for(let y=0;y<h;y++)for(let x=0;x<w;x++)raw[y*(w+1)+1+x]=pixel(x,y);return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',hdr),chunk('IDAT',zlib.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))])}
test('V4 quality: truncated PNG and PDF rejected, blank and small PNG flagged',async()=>{
 const blank=png(16,16,()=>255),q=Q.report('.png',blank);assert.equal(q.corrupt,false);assert(q.warnings.some(x=>x.code==='low_contrast'));assert(q.warnings.some(x=>x.code==='low_resolution'));
 const broken=await D.processDocument('broken.png',blank.subarray(0,24).toString('base64'));assert.equal(broken.formatOk,false);assert.equal(broken.qualityReport.corrupt,true);
 const pdf=await D.processDocument('truncated.pdf',Buffer.from('%PDF-1.7\nincomplete').toString('base64'));assert.equal(pdf.formatOk,false);assert.equal(pdf.qualityReport.corrupt,true);
});
test('V4 quality: smooth gradient triggers possible blur, sharp high contrast pattern does not',()=>{
 const blurry=Q.report('.png',png(350,350,(x,y)=>Math.floor(x/350*255)));assert(blurry.warnings.some(x=>x.code==='possible_blur'));assert(!blurry.corrupt);
 const sharp=Q.report('.png',png(350,350,(x,y)=>(Math.floor(x/10)+Math.floor(y/10))%2?255:0));assert(!sharp.warnings.some(x=>x.code==='possible_blur'));assert(!sharp.corrupt);
 const broken=png(16,16,()=>100);broken[30]^=1;assert(Q.report('.png',broken).corrupt);
});
test('V4 quality: incomplete extracted fields require review, not fabricated data',async()=>{
 const d=await D.processDocument('evidence.txt',Buffer.from('Name: Demo Person').toString('base64'));assert.equal(d.formatOk,true);assert(d.qualityReport.warnings.some(x=>x.code==='incomplete_evidence'));assert(!d.fields.dob);
});
async function harness(t){
 const data=await fs.mkdtemp(path.join(os.tmpdir(),'fg-v4-'));let child,port,cookie;
 async function start(){child=spawn(process.execPath,['server.js'],{cwd:path.resolve(__dirname,'..'),env:{...process.env,PORT:'0',FORMGUARD_DATA_DIR:data,GEMINI_API_KEY:''},stdio:['ignore','pipe','pipe']});port=await new Promise((yes,no)=>{const timer=setTimeout(()=>no(Error('startup timeout')),10000);child.stdout.on('data',d=>{const m=d.toString().match(/localhost:(\d+)/);if(m){clearTimeout(timer);yes(m[1])}});child.once('exit',()=>{clearTimeout(timer);no(Error('server exited'))})});cookie=null}
 async function stop(){if(child&&child.exitCode===null){const done=new Promise(r=>child.once('exit',r));child.kill();await done}}
 t.after(async()=>{await stop();await fs.rm(data,{recursive:true,force:true})});await start();
 async function call(p,method='GET',body,status=200){const r=await fetch('http://127.0.0.1:'+port+'/api'+p,{method,headers:{...(cookie?{cookie}:{}),...(body?{'content-type':'application/json'}:{})},body:body?JSON.stringify(body):undefined});const v=await r.json();assert.equal(r.status,status,JSON.stringify(v));if(r.headers.get('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0];return v}
 const login=()=>call('/login','POST',{username:'citizen',password:'DemoPass123!'});
 await login();return {call,login,start,stop}
}
test('V4 autosave: persistence across restart, owner-only access, confirmed data unaffected, stale versions rejected, discard',async t=>{
 const h=await harness(t),c=h.call,a=await c('/apps','POST',{service:'pension',demo:false},201),p='/apps/'+a.id,fields={...a.body.fields,name:'Fictional Person',dob:'1960-05-10'};
 assert.equal((await c(p+'/autosave','POST',{baseVersion:a.fieldVersion,fields})).saved,true);
 assert.equal((await c(p)).body.fields.name,'');assert.equal((await c(p+'/autosave')).stage.fields.name,fields.name);
 await h.stop();await h.start();await h.login();assert.equal((await c(p+'/autosave')).stage.fields.name,fields.name);
 await c('/login','POST',{username:'officer',password:'DemoPass123!'});await c(p+'/autosave','GET',undefined,403);await h.login();
 const b=await c(p+'/fields','PATCH',{fields,baseVersion:a.fieldVersion});assert.equal(b.body.fields.name,fields.name);assert.equal((await c(p+'/autosave')).stage,null);
 await c(p+'/autosave','POST',{baseVersion:a.fieldVersion,fields:{...fields,name:'Other'}},409);
 await c(p+'/autosave','POST',{baseVersion:b.fieldVersion,fields:{...fields,name:'Other'}});await c(p+'/autosave','DELETE');assert.equal((await c(p+'/autosave')).stage,null);assert.equal((await c(p)).body.fields.name,fields.name);
});
test('V4 duplicate advisory: same account/service only, no rejection, unconfirmed stage blocks submit',async t=>{
 const h=await harness(t),c=h.call,a=await c('/apps','POST',{service:'pension',demo:true},201),p='/apps/'+a.id;
 const fields={...a.body.fields,name:'Ramesh Kumar',dob:'1962-08-10',phone:'0000000000'};
 const first=await c(p+'/fields','PATCH',{fields});assert.equal(first.validation.readiness,100);
 const b=await c('/apps','POST',{service:'pension',demo:true},201),pb='/apps/'+b.id;
 const preview=await c(pb+'/draft-preview','POST',{fields});assert.equal(preview.duplicateCount,1);assert.equal(preview.canSubmit,true);
 const confirmed=await c(pb+'/fields','PATCH',{fields});assert.equal(confirmed.validation.duplicateCount,1);
 await c(pb+'/autosave','POST',{baseVersion:confirmed.fieldVersion,fields:{...fields,phone:'1111111111'}});await c(pb+'/submit','POST',{confirmed:true},409);await c(pb+'/autosave','DELETE');
 const submitted=await c(pb+'/submit','POST',{confirmed:true});assert.equal(submitted.status,'submitted');
 await c(pb+'/autosave','POST',{baseVersion:confirmed.fieldVersion,fields},409);
 await c('/register','POST',{username:'otherdemo',password:'ExamplePass123!',display:'Other Demo'},201);
 const other=await c('/apps','POST',{service:'pension',demo:true},201),po='/apps/'+other.id;const isolated=await c(po+'/draft-preview','POST',{fields});assert.equal(isolated.duplicateCount,0);
 const diff=await c('/apps','POST',{service:'scholarship',demo:false},201);assert.equal((await c('/apps/'+diff.id+'/draft-preview','POST',{fields})).duplicateCount,0);
});
