'use strict';
const $=s=>document.querySelector(s);
const fields=['name','dob','phone','amount','extra','reference'];
const form=$('#fg-external-form');
let config,application=null,working=false,stagePending=false;
let language=FGI18n.get(),noticeOriginal='',noticeType='',resultApp=null;
const t=x=>FGI18n.t(x,language);
const staticText=[];const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);while(walker.nextNode()){const n=walker.currentNode;if(n.parentElement?.closest('script,style,#portal-draft-id,#portal-docs,#service-title,#draft-state,#notice,#submission-result'))continue;if(n.nodeValue.trim())staticText.push([n,n.nodeValue])}
const staticAttrs=[...document.querySelectorAll('[aria-label],[placeholder]')].flatMap(el=>['aria-label','placeholder'].filter(k=>el.hasAttribute(k)).map(k=>[el,k,el.getAttribute(k)]));
let nativeSequence=0,nativeSnapshot=null;
const langSelect=$('#portal-language');for(const [key,name] of Object.entries(FGI18n.names).filter(([k])=>['en','te','hi','ta','kn','ml','bn','mr'].includes(k)))langSelect.append(new Option(name,key));
function renderLanguage(l,emit=true){language=FGI18n.set(l);if(!['en','te','hi','ta','kn','ml','bn','mr'].includes(language))language=FGI18n.set('en');langSelect.value=language;for(const [node,original] of staticText)node.nodeValue=t(original);for(const [node,k,original] of staticAttrs)node.setAttribute(k,t(original));for(const opt of $('#portal-draft-id').options){if(opt.dataset.original)opt.textContent=t(opt.dataset.original)+(opt.dataset.suffix||'');else if(!opt.value)opt.textContent=t('Select application')}if(application){$('#extra-label').textContent=t(config.services[application.service].extra);text('#service-title',config.services[application.service].label);text('#draft-state',application.id+' · '+t(application.status==='returned'?'Returned for correction':'Editable fictional draft')+' · '+t('Rule version')+' '+application.policyVersion);showEvidence(application)}else if(!resultApp){text('#draft-state','Choose a draft or create a fictional sample.');text('#service-title','Selected service');if($('#portal-docs').children.length===1)$('#portal-docs').firstElementChild.textContent=t('Choose a draft to view evidence.')}if(noticeOriginal)message(noticeOriginal,noticeType);if(resultApp)showResult(resultApp);clearNative();if(emit)document.dispatchEvent(new Event('fg-language-change'))}
langSelect.addEventListener('change',()=>renderLanguage(langSelect.value));document.addEventListener('fg-language-change',()=>{const l=document.documentElement.dataset.fgLang;if(l&&l!==language)renderLanguage(l,false)});window.addEventListener('storage',e=>{if(e.key==='fg-language'&&e.newValue&&e.newValue!==language)renderLanguage(e.newValue)});

function text(id,message){$(id).textContent=t(message)}
function message(msg,type=''){const n=$('#notice');noticeOriginal=msg;noticeType=type;n.textContent=t(msg);n.className='notice '+type}
async function api(path,body,method='GET'){const r=await fetch('/api'+path,{method,headers:body?{'Content-Type':'application/json'}:{},body:body?JSON.stringify(body):undefined,credentials:'same-origin'});const data=await r.json();if(!r.ok)throw Error(data.error||'Request failed');return data}
function readFields(){return Object.fromEntries(fields.map(k=>[k,form.elements.namedItem(k).value]))}
function setReady(on){if(!on)clearNative();form.dataset.portalReady=String(on);$('#form-fields').disabled=!on;$('#submit-portal').disabled=!on||stagePending}
function showEvidence(a){const list=$('#portal-docs');list.replaceChildren();for(const k of config.services[a.service].docs){const d=a.body.docs[k];const li=document.createElement('li'),title=document.createElement('span'),badge=document.createElement('span');title.textContent=t(config.docLabels[k]);badge.className='doc-badge'+(d?.confirmed&&d.formatOk?' ok':'');badge.textContent=t(!d?'Missing':!d.formatOk?'Invalid format':d.confirmed?'Confirmed':'Needs confirmation');li.append(title,badge);list.append(li)}}
async function refreshDrafts(selected){const r=await api('/apps');const select=$('#portal-draft-id');select.replaceChildren(new Option(t('Select application'),''));for(const a of r.apps.filter(a=>['draft','returned'].includes(a.status))){const o=new Option(t(config.services[a.service].label)+' · '+a.id.slice(-7),a.id);o.dataset.original=config.services[a.service].label;o.dataset.suffix=' · '+a.id.slice(-7);select.append(o)}if(selected&&[...select.options].some(o=>o.value===selected)){select.value=selected;await loadDraft(selected)}else if(select.options.length>1){select.selectedIndex=1;await loadDraft(select.value)}else{setReady(false);message('No editable draft. Create a fictional sample to begin.')}}
async function loadDraft(id){setReady(false);application=null;resultApp=null;form.dataset.appId='';form.dataset.baseVersion='';$('#submission-result').replaceChildren();if(!id)return;const a=await api('/apps/'+encodeURIComponent(id));const staged=await api('/apps/'+encodeURIComponent(id)+'/autosave');if(!['draft','returned'].includes(a.status))throw Error('Choose an editable draft.');application=a;stagePending=!!staged.stage;for(const k of fields){form.elements.namedItem(k).value=a.body.fields[k]??'';form.elements.namedItem(k).removeAttribute('aria-invalid')}form.dataset.appId=a.id;form.dataset.baseVersion=a.fieldVersion;form.dataset.service=a.service;$('#portal-consent').checked=false;$('#extra-label').textContent=t(config.services[a.service].extra);text('#service-title',config.services[a.service].label);text('#draft-state',a.id+' · '+t(a.status==='returned'?'Returned for correction':'Editable fictional draft')+' · '+t('Rule version')+' '+a.policyVersion);$('#manage-documents').href='/?application='+encodeURIComponent(a.id);showEvidence(a);setReady(true);form.dispatchEvent(new Event('change',{bubbles:true}));const url=new URL(location.href);url.searchParams.set('application',a.id);history.replaceState({},'',url);message(stagePending?'Unconfirmed FormGuard autosave exists. Confirm or discard it in FormGuard before submitting from this portal.':'Draft loaded. Check this form before submitting.',stagePending?'error':'')}
async function run(task){if(working)return;working=true;try{await task()}catch(e){message(e.message,'error')}finally{working=false}}
for(const service of ['scholarship','pension'])$('#create-'+service).addEventListener('click',()=>run(async()=>{const a=await api('/apps',{service,demo:true},'POST');await refreshDrafts(a.id)}));
$('#portal-draft-id').addEventListener('change',e=>run(()=>loadDraft(e.target.value)));
$('#reload-draft').addEventListener('click',()=>run(async()=>{if(application&&confirm(t('Reload confirmed fields? Unsubmitted portal edits will be lost.')))await loadDraft(application.id)}));
form.addEventListener('submit',e=>{e.preventDefault();run(async()=>{if(!application||form.dataset.portalReady!=='true')throw Error('Select an application first.');if(stagePending)throw Error('Resolve unconfirmed FormGuard autosave first.');if(!$('#portal-consent').checked)throw Error('Verify the original evidence and tick explicit submission consent.');$('#submit-portal').disabled=true;try{const a=await api('/apps/'+application.id+'/portal-submit',{fields:readFields(),baseVersion:form.dataset.baseVersion,confirmed:true},'POST');setReady(false);form.dispatchEvent(new Event('change',{bubbles:true}));message('Application submitted for simulated officer review.','good');resultApp=a;showResult(a);application=null;}
catch(e){$('#submit-portal').disabled=false;throw e}})});
function showResult(a){const box=document.createElement('div');box.className='result-box';const title=document.createElement('h3');title.textContent=t('Submission successful');const desc=document.createElement('p');desc.textContent=t('Application')+' '+a.id+' · '+t('Validation passport')+': '+a.receipts[0].payload.receiptId;const link=document.createElement('a');link.href='/?application='+encodeURIComponent(a.id);link.textContent=t('View application and passport in FormGuard');box.append(title,desc,link);$('#submission-result').replaceChildren(box);}
renderLanguage(language,false);message('Checking your FormGuard session…');
(async()=>{try{const r=await api('/session');if(r.user?.role!=='citizen'){$('#login-needed').hidden=false;message('A signed-in citizen account is required.');return}config=await api('/config');$('#portal-layout').hidden=false;await refreshDrafts(new URLSearchParams(location.search).get('application'))}catch(e){message(e.message,'error');$('#login-needed').hidden=false}})();

// Browser-native preview uses exactly the same validation API as the optional desktop extension.
function clearNative(){
 nativeSequence++;nativeSnapshot=null;const results=$('#native-results'),info=$('#native-status');
 if(results)results.replaceChildren();if(info)info.textContent='';
}
function node(tag,value,className){const el=document.createElement(tag);if(value!==undefined)el.textContent=String(value);if(className)el.className=className;return el}
function nativeKey(){return application?JSON.stringify([application.id,form.dataset.baseVersion,language,readFields()]):''}
function drawNative(v,snapshot){
 const root=$('#native-results');root.replaceChildren();const top=node('div',undefined,'native-summary');
 top.append(node('strong',v.readiness+'%'),node('span',t('Configured checks passed')+' · '+v.warnings+' '+t('Individual warnings')+' · '+v.groups.length+' '+t('Grouped actions')));root.append(top);
 if(v.duplicateCount)root.append(node('p',t('Possible duplicate in your account. Review before submitting.'),'native-warning'));
 if(!v.groups.length)root.append(node('p',t('All configured checks passed. Review the form before submitting.'),'native-ok'));
 for(const group of v.groups){
  const card=node('article',undefined,'native-group');card.append(node('h3',t(group.label)));
  for(const finding of group.findings){
   const entry=node('div',undefined,'native-finding');
   entry.append(node('strong',t(finding.label)),node('p',finding.localizedDetail||finding.detail),node('p',finding.action));
   if(finding.evidence?.length){const list=node('ul');for(const e of finding.evidence)list.append(node('li',t(e.source)+' · '+(e.value??'—')));entry.append(list)}
   card.append(entry);
  }
  if(group.field&&fields.includes(group.field)){
   const focus=node('button',t('Go to field'),'secondary');focus.type='button';focus.addEventListener('click',()=>{const input=form.elements.namedItem(group.field);input.focus();input.scrollIntoView({block:'center'})});card.append(focus);
   if(typeof group.candidate==='string'&&group.candidate!==''&&group.candidate!==snapshot.fields[group.field]){
    const button=node('button',t('Review and use value')+': '+group.candidate,'secondary');button.type='button';
    button.addEventListener('click',()=>{
     if(nativeSnapshot!==snapshot||nativeKey()!==snapshot.key)return;
     if(!confirm(t('Use this value as a draft suggestion only? Verify original evidence before saving.')))return;
     const input=form.elements.namedItem(group.field);input.value=group.candidate;
     input.dispatchEvent(new Event('input',{bubbles:true}));input.dispatchEvent(new Event('change',{bubbles:true}));checkNative();
    });card.append(button);
   }
  }
  root.append(card);
 }
 $('#native-status').textContent=t('Checks complete — no application records were changed.');
}
async function checkNative(){
 if(!application||form.dataset.portalReady!=='true')return;
 clearNative();const seq=nativeSequence,id=application.id;
 const snapshot={key:nativeKey(),fields:readFields()};$('#native-status').textContent=t('Checking form…');
 try{
  const validation=await api('/apps/'+encodeURIComponent(id)+'/draft-preview?lang='+encodeURIComponent(language),{fields:snapshot.fields},'POST');
  if(seq!==nativeSequence||nativeKey()!==snapshot.key)return;
  nativeSnapshot=snapshot;drawNative(validation,snapshot);
 }catch(e){if(seq===nativeSequence)$('#native-status').textContent=t(e.message)}
}
$('#native-check').addEventListener('click',checkNative);
form.addEventListener('input',e=>{if(fields.includes(e.target.name))clearNative()});
form.addEventListener('change',e=>{if(e.target===form||fields.includes(e.target.name))clearNative()});
