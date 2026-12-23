const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),E=require('../lib/engine'),B=require('../lib/benchmark');
test('frontend renders each portal and workflow using real engine response data',async()=>{
 const root={innerHTML:''};const doc={querySelector:s=>s==='#app'?root:{innerHTML:'',textContent:'',classList:{toggle(){}}},querySelectorAll:()=>[],addEventListener(){},documentElement:{classList:{toggle(){}}}};
 const ctx=vm.createContext({document:doc,window:{scrollTo(){}},fetch:async()=>({ok:true,json:async()=>({user:null})}),console,URL,Blob,structuredClone,setTimeout,clearTimeout,Date,Math,Number,JSON,Intl,fixture:{cfg:{services:E.services,docLabels:E.docLabels,fieldLabels:E.fieldLabels,ocr:true,pdf:true,pdfScan:true},app:{id:'FG-TEST',service:'scholarship',body:E.demo(),status:'draft',policyVersion:1,validation:E.validate(E.demo(),E.builtins('scholarship')),receipts:[],feedback:[]},policy:{policy:{version:1,rules:E.builtins('scholarship')},versions:[{version:1,created:new Date().toISOString()}]},benchmark:B.run()}});
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../public/app.js'),'utf8'),ctx);
 await new Promise(r=>setImmediate(r));
 assert(root.innerHTML.includes('Sign in to FormGuard'));
 vm.runInContext("cfg=fixture.cfg; app=fixture.app; policy=fixture.policy; benchmark=fixture.benchmark; user={role:'citizen',display:'Demo Citizen'}; page='application';",ctx);
 for(const [step,label] of [['workspace','Live validation'],['details','Application details'],['documents','Supporting evidence'],['review','Minimum-correction planner'],['report','Validation report'],['history','Application activity']]){vm.runInContext("step="+JSON.stringify(step)+";render()",ctx);assert(root.innerHTML.includes(label),step);}
 vm.runInContext("user={role:'officer',display:'Demo Officer'};page='application';step='review';app.status='submitted';render()",ctx);assert(root.innerHTML.includes('Request revision'));
 vm.runInContext("user={role:'admin',display:'Demo Admin'};analytics={total:1,groups:3,warnings:7,byStatus:{draft:1},categories:{conflict:3}};",ctx);
 for(const [page,label] of [['home','Administration overview'],['rules','Government Rule Studio'],['replay','Rejection Replay'],['audit','Administrative audit trail'],['benchmark','Benchmark lab'],['help','How FormGuard AI works']]){vm.runInContext("page="+JSON.stringify(page)+";render()",ctx);assert(root.innerHTML.includes(label),page);}
});
test('V4 UI template: restored staged edits, quality details, duplicate guidance and discard control',async()=>{
 const root={innerHTML:''},dom={querySelector:s=>s==='#app'?root:{innerHTML:'',textContent:'',classList:{toggle(){}}},querySelectorAll:()=>[],addEventListener(){},documentElement:{classList:{toggle(){}}}};
 const body=E.demo(),stage={...body.fields,name:'Restored fictional name'};body.docs.identity.qualityReport={corrupt:false,width:120,height:60,sharpness:10,warnings:[{code:'low_resolution',message:'Image resolution is low.'}]};
 const a={id:'FG-TEST',service:'scholarship',body,status:'draft',fieldVersion:'test-version',policyVersion:1,validation:{...E.validate(body,E.builtins('scholarship')),duplicateCount:1},receipts:[],feedback:[]};
 const ctx=vm.createContext({document:dom,window:{scrollTo(){}},fetch:async url=>({ok:true,json:async()=>url.endsWith('/autosave')?{stage:{fields:stage,updated:'test'},fieldVersion:'test-version'}:{user:null}}),console,URL,Blob,structuredClone,setTimeout,clearTimeout,Date,Math,Number,JSON,Intl,fixture:{cfg:{services:E.services,docLabels:E.docLabels,fieldLabels:E.fieldLabels,ocr:true,pdf:true,pdfScan:true},a}});
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../public/app.js'),'utf8'),ctx);await new Promise(r=>setImmediate(r));
 await vm.runInContext("cfg=fixture.cfg;app=fixture.a;user={role:'citizen',display:'Demo Citizen'};page='application';step='workspace';restoreStage(app)",ctx);
 vm.runInContext("render()",ctx);
 for(const expected of ['Restored fictional name','Unconfirmed edits restored from autosave','Document quality','Image resolution is low','Possible duplicate','Discard unconfirmed edits'])assert(root.innerHTML.includes(expected),expected);
 assert.equal(a.body.fields.name,E.demo().fields.name);
});
