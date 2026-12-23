'use strict';
// Conservative component parser for a structured Indian address. Not a postal database.
const clean=x=>String(x??'').normalize('NFKC').trim().slice(0,250);
const aliases={'vizag':'visakhapatnam','vishakhapatnam':'visakhapatnam','ap':'andhra pradesh','a p':'andhra pradesh','ts':'telangana','tg':'telangana','tn':'tamil nadu','ka':'karnataka','odisha':'odisha','orissa':'odisha'};
const normalize=x=>{const n=clean(x).toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu,' ').trim().replace(/\s+/g,' ');return aliases[n]||n};
const components=['house','street','town','mandal','district','state','pin'];
function parse(value){
 const raw=clean(value),out=Object.fromEntries(components.map(k=>[k,'']));const pins=raw.match(/\b\d{6}\b/g)||[];out.pin=pins.at(-1)||'';
 const entries=raw.split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean);
 const label={house:/^(?:house(?: number| no\.?)?|door(?: no\.?)?|d\.?\s*no\.?)[\s:#-]+/i,street:/^(?:street|road|lane|colony)[\s:]+/i,town:/^(?:village|town|city)[\s:]+/i,mandal:/^(?:mandal|taluk|tehsil)[\s:]+/i,district:/^district[\s:]+/i,state:/^state[\s:]+/i,pin:/^(?:pin(?: code)?|postal code)[\s:]+/i};
 const unknown=[];for(let part of entries){part=part.replace(/\b\d{6}\b/g,'').trim();if(!part)continue;let found=false;for(const k of components){if(label[k].test(part)){if(k!=='pin')out[k]=part.replace(label[k],'').trim();found=true;break}}if(!found)unknown.push(part)}
 const states=['andhra pradesh','telangana','tamil nadu','karnataka','kerala','odisha','maharashtra','west bengal','delhi','gujarat','rajasthan','uttar pradesh','bihar','punjab','assam','madhya pradesh','haryana','goa','jharkhand','chhattisgarh','uttarakhand','himachal pradesh','jammu and kashmir','sikkim','manipur','meghalaya','tripura','nagaland','mizoram','arunachal pradesh'];
 for(let i=unknown.length-1;i>=0;i--)if(states.includes(normalize(unknown[i]))){if(!out.state)out.state=unknown[i];unknown.splice(i,1)}
 if(!out.house&&unknown[0]&&/^\d+[\w/-]*$/.test(unknown[0]))out.house=unknown.shift();
 if(!out.town&&unknown.length)out.town=unknown.pop();if(!out.street&&unknown.length)out.street=unknown.join(', ');
 return out
}
const format=obj=>components.filter(k=>clean(obj?.[k])).map(k=>({house:'House',street:'Street',town:'Town',mandal:'Mandal',district:'District',state:'State',pin:'PIN'}[k])+': '+clean(obj[k])).join(', ').slice(0,250);
function compare(a,b){const left=parse(a),right=parse(b),rows=components.map(key=>{const av=left[key],bv=right[key];return {key,left:av,right:bv,status:!av||!bv?'missing':normalize(av)===normalize(bv)?av.trim().toLowerCase()===bv.trim().toLowerCase()?'match':'alias':'conflict'}});const conflicts=rows.filter(x=>x.status==='conflict');return {left,right,rows,kind:conflicts.length?'conflict':rows.some(x=>x.status==='missing')?'review':'match',pinConflict:conflicts.some(x=>x.key==='pin'),missing:components.filter(k=>!left[k])}}
module.exports={parse,compare,format,components,normalize};
