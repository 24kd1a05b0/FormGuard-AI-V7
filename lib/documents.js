'use strict';
const crypto=require('node:crypto');const fs=require('node:fs/promises'),os=require('node:os'),path=require('node:path');
const {execFile}=require('node:child_process');const {promisify}=require('node:util');
const run=promisify(execFile),E=require('./engine'),Q=require('./quality');
const max=8*1024*1024;
const commands={tesseract:()=>process.env.TESSERACT_PATH||'tesseract',pdf:()=>process.env.PDFTOTEXT_PATH||'pdftotext',render:()=>process.env.PDFTOPPM_PATH||'pdftoppm'};
function format(name,b){let ext=path.extname(name).toLowerCase();if(ext==='.pdf')return b.subarray(0,5).toString()==='%PDF-';if(ext==='.png')return b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]));if(['.jpeg','.jpg'].includes(ext))return b[0]===255&&b[1]===216&&b[2]===255;if(ext==='.json'){try{const j=JSON.parse(b.toString('utf8'));return j&&typeof j==='object'&&!Array.isArray(j)}catch{return false}}if(ext==='.txt'){return !b.includes(0)&&!b.toString('utf8').includes('\ufffd')}return false;}
function safeFields(x){return Object.fromEntries(['name','dob','amount','phone','extra','reference','address'].filter(k=>typeof x[k]==='string'||typeof x[k]==='number').map(k=>[k,k==='dob'?E.normalizeDate(String(x[k]).slice(0,32)):String(x[k]).slice(0,250)]))}
async function ocr(file){const {stdout}=await run(commands.tesseract(),[file,'stdout','-l',process.env.OCR_LANG||'eng','tsv'],{timeout:35_000,maxBuffer:2*1024*1024,windowsHide:true});let lines=new Map(),conf=[];for(const l of stdout.split(/\r?\n/).slice(1)){const a=l.split('\t');if(a[0]!=='5'||a.length<12||!a[11].trim())continue;const key=a.slice(1,5).join('-');if(!lines.has(key))lines.set(key,[]);lines.get(key).push(a.slice(11).join(' '));const n=Number(a[10]);if(n>=0&&n<=100)conf.push(n);}return {text:[...lines.values()].map(x=>x.join(' ')).join('\n'),quality:conf.length?Math.round(conf.reduce((s,x)=>s+x,0)/conf.length):null}}
async function processDocument(filename,base64){
 filename=path.basename(String(filename||'').replace(/\\/g,'/')).slice(0,150);
 if(!filename||typeof base64!=='string'||base64.length>Math.ceil(max*4/3)+10)throw Object.assign(new Error('File must be at most 8 MB.'),{status:400});
 const data=Buffer.from(base64,'base64');if(!data.length||data.length>max)throw Object.assign(new Error('File is empty or too large.'),{status:400});
 const digest=crypto.createHash('sha256').update(data).digest('hex');const ext=path.extname(filename).toLowerCase(),ok=Boolean(format(filename,data));let fields={},method='Manual review',quality=null,note='',text='';
 if(!ok)return {filename,digest,formatOk:false,confirmed:false,method:'Unsupported',fields:{},quality,note:'File extension or signature is not accepted. Replace the file.',size:data.length};
 const qualityReport=Q.report(ext,data);if(qualityReport.corrupt)return {filename,digest,formatOk:false,confirmed:false,method:'Damaged file',fields:{},quality:null,qualityReport,note:'File structure appears damaged. Replace it before confirmation.',size:data.length};
 if(ext==='.json'){fields=safeFields(JSON.parse(data.toString('utf8')));method='JSON extraction';}
 else if(ext==='.txt'){text=data.toString('utf8');fields=safeFields(E.extractFields(text));method='Text extraction';}
 else{
  const tmp=await fs.mkdtemp(path.join(os.tmpdir(),'formguard-'));const file=path.join(tmp,'source'+ext);
  try{await fs.writeFile(file,data,{mode:0o600});if(ext==='.pdf'){
    try{const r=await run(commands.pdf(),['-f','1','-l','5','-layout',file,'-'],{timeout:20_000,maxBuffer:2*1024*1024,windowsHide:true});text=r.stdout;method='PDF text extraction (first 5 pages)';}catch{}
    if(!text.trim()){await run(commands.render(),['-f','1','-l','1','-r','160','-png',file,path.join(tmp,'page')],{timeout:30_000,maxBuffer:2*1024*1024,windowsHide:true});const names=await fs.readdir(tmp);const img=names.find(x=>/^page-.*\.png$/.test(x));if(!img)throw Error('No page image');const r=await ocr(path.join(tmp,img));text=r.text;quality=r.quality;method='OCR of PDF first page';}
   }else{const r=await ocr(file);text=r.text;quality=r.quality;method='Tesseract OCR';}
   fields=safeFields(E.extractFields(text));
  }catch(e){note='Automatic extraction unavailable or unreadable. Install/configure local OCR/PDF tools or enter document values manually.';method='Manual review required';}
  finally{await fs.rm(tmp,{recursive:true,force:true});}
 }
 if(!note)note=Object.keys(fields).length?'Extracted values are suggestions. Compare them with the original and confirm.':'No named fields extracted. Enter values from the original manually.';
 if(quality!==null&&quality<75)note='Low OCR word confidence; inspect the original carefully before confirming.';
 return {filename,digest,formatOk:true,confirmed:false,method,fields,quality,note,size:data.length,qualityReport:Q.complete(qualityReport,fields,quality,method)};
}
async function capabilities(){let out={text:true,json:true,ocr:false,pdf:false,pdfScan:false};await Promise.all([[commands.tesseract(),['--version'],'ocr'],[commands.pdf(),['-v'],'pdf'],[commands.render(),['-v'],'pdfScan']].map(async([cmd,args,k])=>{try{await run(cmd,args,{timeout:3000,windowsHide:true});out[k]=true}catch{}}));out.pdfScan=out.pdfScan&&out.ocr;return out}
module.exports={processDocument,format,capabilities,safeFields};
