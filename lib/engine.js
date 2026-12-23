'use strict';
const L=require('./languages'), A=require('./address');
const services={scholarship:{label:'Scholarship application',docs:['identity','income','education'],extra:'Course / institution'},pension:{label:'Pension application',docs:['identity','bank','residence'],extra:'Residential address'},passport:{label:'Passport application',docs:['identity','residence'],extra:'Residential address',address:true,income:false},income:{label:'Income certificate application',docs:['identity','residence','income'],extra:'Residential address',address:true,income:true},caste:{label:'Caste certificate application',docs:['identity','residence','community'],extra:'Residential address',address:true,income:false},residence:{label:'Residence certificate application',docs:['identity','residence'],extra:'Residential address',address:true,income:false}};
const docLabels={identity:'Identity proof',income:'Income certificate',education:'School certificate',bank:'Bank supporting document',residence:'Residence proof',community:'Community supporting document'};
const fieldLabels={name:'Applicant name',dob:'Date of birth',phone:'Mobile number',amount:'Declared annual income',extra:'Course / address',reference:'Service reference (optional until required)'};
const builtins=s=>[
 {id:'name-required',label:'Applicant name entered',type:'required',field:'name',level:'critical'},
 {id:'date-format',label:'Valid date of birth',type:'date',field:'dob',level:'critical'},
 {id:'phone-format',label:'Mobile number format',type:'phone',field:'phone',level:'high'},
 ...(services[s].income===false?[]:[{id:'income-format',label:'Declared income format',type:'number',field:'amount',level:'high'}]),
 {id:'extra-required',label:services[s].extra+' entered',type:'required',field:'extra',level:'high'},
 ...services[s].docs.map(d=>({id:'doc-'+d,label:docLabels[d]+' present',type:'document',field:d,level:'high'})),
 {id:'file-format',label:'Document file formats',type:'format',field:'all',level:'high'},
 {id:'name-cross',label:'Name consistency',type:'compare',field:'name',level:'review'},
 {id:'dob-cross',label:'Date consistency',type:'compare',field:'dob',level:'critical'},
 ...(services[s].address?[{id:'address-components',label:'Address components',type:'address',field:'extra',level:'high'},{id:'address-cross',label:'Address consistency',type:'address_compare',field:'extra',level:'critical'}]:[])
].map(r=>({...r,enabled:true}));
const docsNormalize=d=>d||{};
const clean=s=>String(s??'').normalize('NFKC').trim();
const norm=s=>clean(s).toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]/gu,' ').replace(/\s+/g,' ').trim();
const translitMaps=[
 {start:0x0c00, map:{0x05:'a',0x06:'aa',0x07:'i',0x08:'ii',0x09:'u',0x0a:'uu',0x0e:'e',0x0f:'ee',0x10:'ai',0x12:'o',0x13:'oo',0x14:'au',0x15:'k',0x16:'kh',0x17:'g',0x18:'gh',0x19:'ng',0x1a:'ch',0x1b:'chh',0x1c:'j',0x1d:'jh',0x1e:'ny',0x1f:'t',0x20:'th',0x21:'d',0x22:'dh',0x23:'n',0x24:'t',0x25:'th',0x26:'d',0x27:'dh',0x28:'n',0x2a:'p',0x2b:'ph',0x2c:'b',0x2d:'bh',0x2e:'m',0x2f:'y',0x30:'r',0x31:'r',0x32:'l',0x33:'l',0x35:'v',0x36:'sh',0x37:'sh',0x38:'s',0x39:'h'},vowels:{0x3e:'aa',0x3f:'i',0x40:'ii',0x41:'u',0x42:'uu',0x43:'ri',0x46:'e',0x47:'ee',0x48:'ai',0x4a:'o',0x4b:'oo',0x4c:'au',0x4d:''},nasal:0x02},
 {start:0x0900,map:{0x05:'a',0x06:'aa',0x07:'i',0x08:'ii',0x09:'u',0x0a:'uu',0x0f:'e',0x10:'ai',0x13:'o',0x14:'au',0x15:'k',0x16:'kh',0x17:'g',0x18:'gh',0x19:'ng',0x1a:'ch',0x1b:'chh',0x1c:'j',0x1d:'jh',0x1e:'ny',0x1f:'t',0x20:'th',0x21:'d',0x22:'dh',0x23:'n',0x24:'t',0x25:'th',0x26:'d',0x27:'dh',0x28:'n',0x2a:'p',0x2b:'ph',0x2c:'b',0x2d:'bh',0x2e:'m',0x2f:'y',0x30:'r',0x32:'l',0x35:'v',0x36:'sh',0x37:'sh',0x38:'s',0x39:'h'},vowels:{0x3e:'aa',0x3f:'i',0x40:'ii',0x41:'u',0x42:'uu',0x43:'ri',0x47:'e',0x48:'ai',0x4b:'o',0x4c:'au',0x4d:''},nasal:0x02}
];
function transliterate(s){const a=[...clean(s)];let out='';for(let i=0;i<a.length;i++){const cp=a[i].codePointAt(0);const group=translitMaps.find(x=>cp>=x.start&&cp<x.start+128);if(!group){out+=a[i];continue}const off=cp-group.start;if(off===group.nasal){out+='n';continue}if(group.map[off]===undefined){out+=a[i];continue}out+=group.map[off];if(off>=0x15&&off<=0x39){const n=(a[i+1]?.codePointAt(0)||0)-group.start;if(Object.hasOwn(group.vowels,n)){out+=group.vowels[n];i++}else out+='a';}}return out}
const roman=s=>norm(transliterate(s)).replace(/ee/g,'i').replace(/ii/g,'i').replace(/aa/g,'a').replace(/oo/g,'u').replace(/uu/g,'u').replace(/([a-z])\1+/g,'$1').replace(/\ba\b/g,'a');
function dist(a,b){a=[...a];b=[...b];let prev=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let cur=[i];for(let j=1;j<=b.length;j++)cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]===b[j-1]?0:1));prev=cur;}return prev[b.length]}
function matchName(a,b){if(!clean(a)||!clean(b))return {kind:'unknown',score:null,detail:'Missing name evidence'};if(norm(a)===norm(b))return {kind:'exact',score:1,detail:'Normalized spelling matches'};
const ra=roman(a),rb=roman(b),aa=ra.split(' '),bb=rb.split(' '),score=1-dist(ra,rb)/Math.max(ra.length,rb.length,1);
if(ra===rb||ra.replace(/a\b/g,'')===rb.replace(/a\b/g,''))return {kind:'variant',score,detail:'Possible vowel or script variation'};
if(aa.length===bb.length&&aa.slice().sort().join(' ')===bb.slice().sort().join(' '))return {kind:'variant',score,detail:'Same name tokens, different order'};
if(aa.length===bb.length&&aa.every((t,i)=>t===bb[i]||(t.length===1&&bb[i].startsWith(t))||(bb[i].length===1&&t.startsWith(bb[i]))))return {kind:'variant',score,detail:'Possible initial expansion'};
if(score>=.83)return {kind:'variant',score,detail:'High spelling similarity; review original'};
return {kind:'conflict',score,detail:'Significant name difference'};}
function validDate(s){if(!/^\d{4}-\d{2}-\d{2}$/.test(s||''))return false;const d=new Date(s+'T00:00:00Z');return !isNaN(d)&&d.toISOString().slice(0,10)===s&&d<=new Date()}
function normalizeDate(s){s=clean(s);if(/^\d{4}[-/]\d{2}[-/]\d{2}$/.test(s))return s.replace(/\//g,'-');const m=s.match(/^(\d{1,2})[./-](\d{1,2})[./-](\d{4})$/);return m?m[3]+'-'+m[2].padStart(2,'0')+'-'+m[1].padStart(2,'0'):s}
function extractFields(s){let obj={};for(const l of String(s).split(/\r?\n/)){const m=l.match(/^\s*(?:applicant\s+)?(name|date of birth|dob|annual income|income|phone|mobile|address|course|reference|amount|extra)\s*[:=]\s*(.+)$/i);if(m){let k=m[1].toLowerCase();k=k==='date of birth'?'dob':k==='annual income'||k==='income'?'amount':k==='mobile'?'phone':k==='address'||k==='course'?'extra':k;obj[k]=clean(m[2]);}}
if(obj.dob)obj.dob=normalizeDate(obj.dob);const addr=String(s).match(/^\s*(?:residential\s+)?address\s*[:=]\s*(.+)$/im);if(addr)obj.address=clean(addr[1]);return obj;}
const summaries={
 te:{required:'అవసరమైన వివరాలు లేవు.',date:'పుట్టిన తేదీ చెల్లదు లేదా నమోదు కాలేదు.',phone:'మొబైల్ నంబర్ 10 అంకెలు ఉండాలి.',number:'మొత్తం సరైన సంఖ్య కాదు.',missing_doc:'అవసరమైన పత్రం లేదు.',file_format:'ఫైల్ ఆకృతి అనుమతించబడలేదు.',unreadable:'పత్ర వివరాలు ఇంకా నిర్ధారించబడలేదు.',variant:'పేరులో సాధ్యమైన స్వల్ప తేడా.',conflict:'పత్రం మరియు దరఖాస్తు వివరాలు సరిపోలలేదు.',policy:'నమూనా నియమం ప్రకారం సమీక్ష అవసరం.',missing_evidence:'పోల్చడానికి సరైన నిర్ధారిత సమాచారం లేదు.'},
 hi:{required:'आवश्यक जानकारी नहीं है।',date:'जन्म तिथि अनुपलब्ध या अमान्य है।',phone:'मोबाइल नंबर में 10 अंक होने चाहिए।',number:'राशि मान्य संख्या नहीं है।',missing_doc:'आवश्यक दस्तावेज़ गायब है।',file_format:'फ़ाइल का प्रारूप स्वीकार्य नहीं है।',unreadable:'दस्तावेज़ की जानकारी की पुष्टि नहीं हुई है।',variant:'नाम में संभावित मामूली अंतर है।',conflict:'दस्तावेज़ और आवेदन की जानकारी मेल नहीं खाती।',policy:'नमूना नियम के अनुसार समीक्षा आवश्यक है।',missing_evidence:'तुलना के लिए पुष्टि की गई जानकारी उपलब्ध नहीं है।'}
};
const guidance={
 en:{required:'Enter the missing value from reliable evidence.',date:'Check the original and enter a real date in YYYY-MM-DD format.',phone:'Enter a fictional 10-digit mobile number for the demo.',number:'Verify and enter a non-negative numeric amount.',missing_doc:'Upload the required supporting document.',file_format:'Replace the file with an accepted document format.',unreadable:'Review the source and confirm its extracted fields.',variant:'This may be a harmless spelling, initial or script variation. Compare originals and confirm or request review.',conflict:'Compare the original evidence. Confirm the correct value; never change a true value to satisfy a check.',policy:'Review the configured demonstration policy; do not change truthful information.',missing_evidence:'Enter or confirm readable supporting evidence before comparison.'},
 te:{required:'అవసరమైన వివరాన్ని నమోదు చేయండి.',date:'అసలు పత్రాన్ని చూసి సరైన తేదీని నమోదు చేయండి.',phone:'10 అంకెల మొబైల్ నంబర్ నమోదు చేయండి.',number:'సరైన మొత్తాన్ని నమోదు చేయండి.',missing_doc:'అవసరమైన పత్రాన్ని అప్‌లోడ్ చేయండి.',file_format:'అనుమతించిన ఆకృతిలో పత్రాన్ని అప్‌లోడ్ చేయండి.',unreadable:'పత్రాన్ని పరిశీలించి సమాచారాన్ని నిర్ధారించండి.',variant:'పేరులో స్వల్ప తేడా ఉండవచ్చు. అసలు పత్రాలను పరిశీలించండి.',conflict:'అసలు పత్రాలను చూసి సరైన వివరాలను నిర్ధారించండి.',policy:'నమూనా నియమాన్ని పరిశీలించండి. నిజమైన సమాచారాన్ని మార్చవద్దు.',missing_evidence:'పత్రంలోని వివరాలను నిర్ధారించండి.'},
 hi:{required:'आवश्यक जानकारी दर्ज करें।',date:'मूल दस्तावेज़ देखकर सही तारीख दर्ज करें।',phone:'10 अंकों का मोबाइल नंबर दर्ज करें।',number:'सही राशि दर्ज करें।',missing_doc:'आवश्यक दस्तावेज़ अपलोड करें।',file_format:'स्वीकृत प्रारूप में फ़ाइल अपलोड करें।',unreadable:'दस्तावेज़ देखकर जानकारी की पुष्टि करें।',variant:'नाम में मामूली अंतर हो सकता है। मूल दस्तावेज़ देखें।',conflict:'मूल दस्तावेज़ देखकर सही जानकारी की पुष्टि करें।',policy:'नमूना नियम की समीक्षा करें। सही जानकारी न बदलें।',missing_evidence:'दस्तावेज़ के विवरण की पुष्टि करें।'}
};
function validate(app,rules,language='en'){
 const findings=[],checks=[];const fields=app.fields||{},docs=docsNormalize(app.docs);const acknowledgements=app.acknowledgements||{};
 const record=(rule,status,code,detail,evidence=[],root=null,level=rule.level,meta={})=>{
   const id=rule.id+(meta.doc?':'+meta.doc:'');const ack=acknowledgements[id];
   if(status==='review'&&code==='variant'&&ack?.signature===JSON.stringify(evidence)){status='acknowledged';}
   const c={id,ruleId:rule.id,label:rule.label,status,code,detail,localizedDetail:summaries[language]?.[code]||L.message(language,code)||detail,evidence,root:root||'rule:'+rule.id,level,action:guidance[language]?.[code]||L.message(language,code)||guidance.en[code]||'',...meta};
   checks.push(c);if(['fail','review','blocked'].includes(status))findings.push(c);
 };
 for(const r of rules.filter(r=>r.enabled!==false)){
   const v=clean(fields[r.field]);let result='pass';
   if(r.type==='required'&&!v)record(r,'fail','required','Required field is empty.',[{source:'Application',field:r.field,value:''}],'field:'+r.field);
   else if(r.type==='date'&&!validDate(v))record(r,'fail','date','Date of birth is absent or invalid.',[{source:'Application',field:r.field,value:v}],'field:'+r.field);
   else if(r.type==='phone'&&!/^\d{10}$/.test(v))record(r,'fail','phone','Expected 10 digits.',[{source:'Application',field:r.field,value:v?'••••'+v.slice(-4):''}],'field:'+r.field);
   else if(r.type==='number'&&(!v||!Number.isFinite(+v)||+v<0))record(r,'fail','number','Expected a non-negative number.',[{source:'Application',field:r.field,value:v}],'field:'+r.field);
   else if(r.type==='address'){const parts=A.parse(v);const missing=['town','state','pin'].filter(k=>!parts[k]);if(missing.length)record(r,'fail','required','Address components missing: '+missing.join(', '),[{source:'Application',field:'extra',value:v}],'field:extra');else record(r,'pass','','Configured address components present.');continue}
   else if(r.type==='address_compare'){const keys=services[app.service].docs.filter(k=>k==='residence'||docs[k]?.confirmed&&docs[k].formatOk&&docs[k].fields?.address);for(const k of keys){const d=docs[k];if(!d?.confirmed||!d.formatOk||!d.fields?.address){record(r,'blocked','missing_evidence','Confirm address on residence evidence.',[],'doc:'+k,r.level,{doc:k});continue}const result=A.compare(v,d.fields.address),evidence=[{source:'Application',field:'extra',value:v},{source:docLabels[k],field:'extra',value:d.fields.address}];if(result.kind==='conflict')record(r,'fail','conflict','Address components differ: '+result.rows.filter(x=>x.status==='conflict').map(x=>x.key).join(', '),evidence,'field:extra',r.level,{doc:k,addressComparison:result});else if(k==='residence'&&(!A.parse(v).pin||!A.parse(d.fields.address).pin||!A.parse(d.fields.address).town||!A.parse(d.fields.address).state))record(r,'blocked','missing_evidence','Both addresses require town, state and PIN for the demo.',evidence,'doc:'+k,r.level,{doc:k,addressComparison:result});else record(r,'pass','','No conflicting parsed components; inspect original records.',evidence,'field:extra',r.level,{doc:k,addressComparison:result});}continue}
   else if(r.type==='document'&&!docs[r.field]?.filename)record(r,'fail','missing_doc','Supporting document is missing.',[{source:docLabels[r.field],field:'file',value:''}],'doc:'+r.field);
   else if(r.type==='format'){let keys=Object.keys(docs).filter(k=>docs[k]?.filename);if(!keys.length){record(r,'blocked','missing_evidence','No uploaded file to inspect.',[],'rule:'+r.id,'review');continue}for(const k of keys){const d=docs[k];record(r,d.formatOk?'pass':'fail',d.formatOk?'':'file_format',d.formatOk?'Accepted file format.':'File extension or signature not accepted.',[{source:docLabels[k],field:'file',value:d.filename}], 'doc:'+k,r.level,{doc:k});}continue;}
   else if(r.type==='compare'){let keys=services[app.service].docs.filter(k=>docs[k]?.filename);if(!keys.length){record(r,'blocked','missing_evidence','No uploaded evidence to compare.',[],'field:'+r.field,'review');continue}
    for(const k of keys){let d=docs[k],dv=clean(d.fields?.[r.field]);if(!d.formatOk||!d.confirmed||!dv||!v||(r.field==='dob'&&(!validDate(v)||!validDate(dv)))){record(r,'blocked','missing_evidence','Comparison requires confirmed, readable values.',[{source:'Application',field:r.field,value:v},{source:docLabels[k],field:r.field,value:dv}],!d.confirmed||!dv||!d.formatOk?'doc:'+k:'field:'+r.field,'review',{doc:k});continue}
     const evidence=[{source:'Application',field:r.field,value:v},{source:docLabels[k],field:r.field,value:dv}];
     if(r.field==='name'){const m=matchName(v,dv);if(m.kind==='exact')record(r,'pass','','Normalized name matches.',evidence,'field:name',r.level,{doc:k});else if(m.kind==='variant')record(r,'review','variant',m.detail,evidence,'field:name','review',{doc:k,similarity:m.score});else record(r,'fail','conflict',m.detail,evidence,'field:name','critical',{doc:k,similarity:m.score});}
     else if(v!==dv)record(r,'fail','conflict','Confirmed dates differ across records.',evidence,'field:dob','critical',{doc:k});else record(r,'pass','','Dates match.',evidence,'field:dob',r.level,{doc:k});
    }continue;
   }else if(['greater','less','equals'].includes(r.type)){const n=Number(v),t=Number(r.value);if(!v||!Number.isFinite(n)){record(r,'blocked','number','Cannot evaluate numeric policy check.',[],'field:'+r.field,'review');continue}if(r.type==='greater'?n>t:r.type==='less'?n<t:n===t){record(r,'review','policy','The configured sample rule requests manual review.',[{source:'Application',field:r.field,value:v},{source:'Rule Studio',field:'condition',value:r.type+' '+r.value}],'policy:'+r.id,r.level);continue}record(r,'pass','','Configured check passed.');continue}
   else if(r.type==='document'&&docs[r.field]?.filename&&!docs[r.field].confirmed){record(r,'blocked','unreadable','Document fields have not been confirmed.',[{source:docLabels[r.field],field:'file',value:docs[r.field].filename}],'doc:'+r.field,'review');continue}
   else record(r,result,'','Configured check passed.',[],null,r.level);
 }
 const groups=Object.values(findings.reduce((m,f)=>{(m[f.root]||={id:f.root,findings:[],level:f.level}).findings.push(f);return m;},{})).map(g=>{
 const [type,key]=g.id.split(':');
 const related=type==='field'?checks.filter(c=>c.root===g.id&&c.doc&&c.status!=='blocked'):g.findings;
 const evidence=related.flatMap(c=>c.evidence||[]);
 const values=[...new Set(evidence.filter(e=>e.source!=='Application'&&e.field===key&&e.value).map(e=>e.value))];
 const field=type==='field'?key:null;const candidate=field&&values.length===1&&services[app.service].docs.every(k=>docs[k]?.formatOk&&docs[k]?.confirmed&&clean(docs[k].fields?.[field]))&&g.findings.every(f=>f.code==='variant'||f.code==='conflict')?values[0]:null;
 const label=type==='field'?(fieldLabels[key]||key)+' review':type==='doc'?(docLabels[key]||key)+' review':type==='policy'?'Policy review':g.findings[0].label;
 const level=g.findings.some(f=>f.level==='critical')?'critical':g.findings.some(f=>f.level==='high')?'high':'review';
 const alternatives=field?values.map(value=>({value,sources:[...new Set(evidence.filter(e=>e.source!=='Application'&&e.field===key&&e.value===value).map(e=>e.source))]})):[];
 return {...g,field,type,key,label,level,candidate,alternatives,evidence:evidence.length?evidence:g.findings.flatMap(c=>c.evidence),warningCount:g.findings.length};
 }).sort((a,b)=>({critical:0,high:1,review:2}[a.level]-({critical:0,high:1,review:2}[b.level])));
 const passed=checks.filter(c=>c.status==='pass'||c.status==='acknowledged').length;
 return {checks,findings,groups,passed,total:checks.length,readiness:checks.length?Math.round(passed/checks.length*100):0,blocked:checks.filter(c=>c.status==='blocked').length,acknowledged:checks.filter(c=>c.status==='acknowledged').length,canSubmit:checks.length>0&&!findings.some(f=>f.status==='fail'||f.status==='blocked'),warnings:findings.length};
}
function newDraft(service){return {service,fields:{name:'',dob:'',phone:'',amount:'',extra:'',reference:''},docs:{},acknowledgements:{}}}
function demo(service='scholarship'){
 const a=newDraft(service);const name=service==='scholarship'?'Sai Kumar':'Ramesh Kumar',dob=service==='scholarship'?'2005-06-15':'1962-08-10';
 a.fields={name:service==='scholarship'?'Sai Kumaar':'Ramesh Kummar',dob:service==='scholarship'?'2004-06-15':'1963-08-10',phone:'',amount:'180000',extra:service==='scholarship'?'B.Sc. Computer Science':'Demo Colony, Ward 4',reference:''};
 if(services[service].address)a.fields.extra='House: 12-45, Street: Demo Colony, Town: Visakhapatnam, District: Visakhapatnam, State: Andhra Pradesh, PIN: 530018';
 for(const k of services[service].docs)a.docs[k]={filename:'fictional_'+k+'.txt',formatOk:true,confirmed:true,method:'Synthetic sample',fields:{name,dob,...(services[service].address?{address:'House: 12-45, Street: Demo Colony, Town: Vizag, District: Visakhapatnam, State: Andhra Pradesh, PIN: 530017'}:{})},quality:null};
 return a;
}
function safePreview(app,rules,field,value){const draft=structuredClone(app);draft.fields[field]=clean(value);return validate(draft,rules)}
module.exports={services,docLabels,fieldLabels,builtins,clean,norm,matchName,transliterate,validDate,normalizeDate,extractFields,validate,newDraft,demo,safePreview,guidance};
