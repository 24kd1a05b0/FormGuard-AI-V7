'use strict';
const zlib=require('node:zlib');
const table=Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
function crc(b){let c=0xffffffff;for(const v of b)c=table[(c^v)&255]^(c>>>8);return (c^0xffffffff)>>>0}
function report(ext,data){
 const q={status:'inspected',width:null,height:null,sharpness:null,warnings:[],corrupt:false};
 const add=(code,message)=>q.warnings.push({code,message});
 try{
 if(ext==='.png'){
  let i=8,width=0,height=0,depth=0,color=0,interlace=0,idat=[],ended=false,header=false;
  while(i+12<=data.length){const n=data.readUInt32BE(i),end=i+12+n;if(end>data.length)throw Error('Truncated PNG chunk');const type=data.toString('ascii',i+4,i+8),chunk=data.subarray(i+8,i+8+n);if(crc(data.subarray(i+4,i+8+n))!==data.readUInt32BE(i+8+n))throw Error('PNG checksum failed');if(!header&&type!=='IHDR')throw Error('PNG header missing');if(type==='IHDR'){if(header||n!==13)throw Error('Invalid PNG header');header=true;width=chunk.readUInt32BE(0);height=chunk.readUInt32BE(4);depth=chunk[8];color=chunk[9];interlace=chunk[12];if(!width||!height||width>100000||height>100000||chunk[10]||chunk[11]||interlace>1)throw Error('Invalid PNG dimensions or encoding')}else if(type==='IDAT')idat.push(chunk);else if(type==='IEND'){if(n!==0)throw Error('Invalid PNG terminator');ended=true;break}i=end}
  if(!header||!ended||!idat.length)throw Error('Incomplete PNG image');
  q.width=width;q.height=height;
  // Decode a bounded subset of common PNGs. Other encodings are not treated as corrupt.
  const channels={0:1,2:3,4:2,6:4}[color],row=width*channels,expected=(row+1)*height;
  if(depth===8&&channels&&interlace===0&&expected<=16*1024*1024){
   const bytes=zlib.inflateSync(Buffer.concat(idat),{maxOutputLength:expected});if(bytes.length!==expected)throw Error('Incomplete PNG pixel data');let prev=Buffer.alloc(row),cur=Buffer.alloc(row);const gray=new Uint8Array(width*height);const paeth=(a,b,c)=>{const p=a+b-c,pa=Math.abs(p-a),pb=Math.abs(p-b),pc=Math.abs(p-c);return pa<=pb&&pa<=pc?a:pb<=pc?b:c};
   for(let y=0;y<height;y++){const offset=y*(row+1),f=bytes[offset];if(f>4)throw Error('Invalid PNG scanline filter');for(let x=0;x<row;x++){let a=x>=channels?cur[x-channels]:0,b=prev[x],c=x>=channels?prev[x-channels]:0;cur[x]=(bytes[offset+1+x]+(f===0?0:f===1?a:f===2?b:f===3?Math.floor((a+b)/2):paeth(a,b,c)))&255}for(let x=0;x<width;x++){const j=x*channels;gray[y*width+x]=channels>=3?Math.round(.299*cur[j]+.587*cur[j+1]+.114*cur[j+2]):cur[j]}[cur,prev]=[prev,cur]}
   let sum=0,sq=0,lap=0,lapSq=0,count=0;const step=Math.max(1,Math.floor(Math.sqrt(width*height/180000)));
   for(let y=1;y<height-1;y+=step)for(let x=1;x<width-1;x+=step){const j=y*width+x,v=gray[j],l=4*v-gray[j-1]-gray[j+1]-gray[j-width]-gray[j+width];sum+=v;sq+=v*v;lap+=l;lapSq+=l*l;count++}
   if(count){const variance=sq/count-(sum/count)**2,sharp=Math.max(0,lapSq/count-(lap/count)**2);q.sharpness=Math.round(sharp);if(variance<12)add('low_contrast','Image may be blank or very low contrast. Retake or verify the original.');else if(sharp<35)add('possible_blur','Image appears to have low edge sharpness. Retake in focus or inspect the original.')}
  }else add('pixel_check_unavailable','Pixel sharpness check unavailable for this PNG encoding or size. Inspect manually.');
 }else if(['.jpg','.jpeg'].includes(ext)){
  if(data.length<8||data.readUInt16BE(data.length-2)!==0xffd9)throw Error('JPEG end marker missing');
  let i=2;while(i+4<=data.length){if(data[i++]!==255)break;while(data[i]===255)i++;const mark=data[i++];if(mark===0xd9||mark===0xda)break;if(mark===0xd8||mark===1||mark>=0xd0&&mark<=0xd7)continue;if(i+2>data.length)throw Error('Truncated JPEG segment');const n=data.readUInt16BE(i);if(n<2||i+n>data.length)throw Error('Truncated JPEG segment');if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(mark)){if(n<8)throw Error('Invalid JPEG frame');q.height=data.readUInt16BE(i+3);q.width=data.readUInt16BE(i+5);if(!q.width||!q.height)throw Error('Invalid JPEG dimensions');break}i+=n}
  if(!q.width||!q.height)throw Error('JPEG frame missing');add('pixel_check_unavailable','JPEG structure and dimensions inspected; visual sharpness requires manual review or OCR.');
 }else if(ext==='.pdf'){
  if(!data.subarray(Math.max(0,data.length-2048)).includes(Buffer.from('%%EOF')))throw Error('PDF end marker missing');
 }else q.status='text';
 if(q.width&&Math.min(q.width,q.height)<300)add('low_resolution','Image resolution is low. Upload a larger, legible scan if possible.');
 }catch(e){q.status='damaged';q.corrupt=true;add('corrupt','File appears damaged or incomplete. Replace it with a readable original.')}
 return q
}
function complete(q,fields,confidence,method){
 if(confidence!==null&&confidence<75)q.warnings.push({code:'ocr_low_confidence',message:'OCR confidence is low. Verify each extracted value manually.'});
 if(!fields.name||!fields.dob)q.warnings.push({code:'incomplete_evidence',message:'Name or date of birth was not extracted. Inspect the document and enter the missing value manually.'});
 if(method==='Manual review required')q.warnings.push({code:'manual_review',message:'Automatic extraction unavailable. Review the original manually.'});
 return q
}
module.exports={report,complete,crc};
