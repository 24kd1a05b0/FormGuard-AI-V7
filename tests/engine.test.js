const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../lib/engine'),D=require('../lib/documents'),B=require('../lib/benchmark'),fs=require('node:fs'),path=require('node:path');
test('two sample services: root grouping, what-if simulation and correction',()=>{
 for(const service of ['scholarship','pension']){
  let app=E.demo(service),rules=E.builtins(service),v=E.validate(app,rules);
  assert.equal(v.warnings,7);assert.equal(v.groups.length,3);assert.equal(v.canSubmit,false);
  const name=app.docs.identity.fields.name,dob=app.docs.identity.fields.dob;
  const after=E.safePreview(app,rules,'name',name);assert.equal(after.warnings,4);assert.notEqual(app.fields.name,name);
  app.fields.name=name;app.fields.dob=dob;app.fields.phone='0000000000';
  v=E.validate(app,rules);assert.equal(v.warnings,0);assert.equal(v.readiness,100);assert.equal(v.canSubmit,true);
  app.docs.identity.confirmed=false;v=E.validate(app,rules);assert(v.blocked>=2);assert.equal(v.canSubmit,false);
 }
});
test('Indian names, variant handling and localized guidance',()=>{
 assert.equal(E.matchName('G. Sai Kumar','Gidijala Sai Kumar').kind,'variant');
 assert.equal(E.matchName('సాయి కుమార్','Sai Kumar').kind,'variant');
 assert.equal(E.matchName('Sai Kumar','Kumar Sai').kind,'variant');
 assert.equal(E.matchName('Sai Kumar','Ravi Reddy').kind,'conflict');
 assert.equal(E.matchName('Sai Kumar','Sai Kumar').kind,'exact');
 const v=E.validate(E.demo(),E.builtins('scholarship'),'te');assert(v.findings[0].action.match(/[\u0C00-\u0C7F]/));assert(v.findings[0].localizedDetail.match(/[\u0C00-\u0C7F]/));
});
test('policy numeric rules and malformed date validation',()=>{const a=E.demo(),r={id:'threshold',type:'greater',field:'amount',label:'Demo threshold',level:'review',value:150000};let v=E.validate(a,[...E.builtins('scholarship'),r]);assert(v.findings.find(x=>x.ruleId==='threshold'));r.value=200000;v=E.validate(a,[...E.builtins('scholarship'),r]);assert(v.checks.find(x=>x.ruleId==='threshold'&&x.status==='pass'));assert(!E.validDate('2024-02-31'));assert(E.validDate('2005-06-15'));});
test('TXT, JSON and signature validation',async()=>{const text=Buffer.from('Name: Sai Kumar\nDate of birth: 2005-06-15').toString('base64');const d=await D.processDocument('identity.txt',text);assert.equal(d.fields.name,'Sai Kumar');assert.equal(d.confirmed,false);assert.equal((await D.processDocument('fake.pdf',text)).formatOk,false);assert.equal((await D.processDocument('bad.json',text)).formatOk,false);assert.equal((await D.processDocument('bad.exe',text)).formatOk,false)});
test('real optional OCR/PDF fixtures, when tools available',async t=>{const cap=await D.capabilities();const file=async f=>D.processDocument(f,fs.readFileSync(path.join(__dirname,'../sample_documents',f)).toString('base64'));if(cap.ocr){const d=await file('scholarship_identity.png');assert.equal(d.fields.name,'Sai Kumar');assert.equal(d.fields.dob,'2005-06-15');assert(d.quality>0)}else t.diagnostic('Tesseract not installed: manual path is available');if(cap.pdf){const d=await file('scholarship_education.pdf');assert.equal(d.fields.name,'Sai Kumar')}else t.diagnostic('Poppler not installed: manual path is available')});
test('benchmark uses 100 distinct synthetic pairs without hiding missed conflicts',()=>{const b=B.run();assert.equal(b.sampleSize,100);assert.equal(b.uniquePairs,100);for(const m of [b.baseline,b.enhanced])assert.equal(m.tp+m.fp+m.tn+m.fn,100);assert(b.enhanced.fp<b.baseline.fp);assert(b.enhanced.fn>0)});
