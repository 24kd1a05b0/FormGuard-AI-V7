'use strict';
const {DatabaseSync}=require('node:sqlite'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');const E=require('./engine');
const now=()=>new Date().toISOString();const id=(p='')=>p+crypto.randomBytes(9).toString('hex');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
function passwordHash(password,salt=crypto.randomBytes(16).toString('hex')){return salt+':'+crypto.scryptSync(password,salt,64).toString('hex')}
function passwordOk(password,stored){try{const [salt,h]=stored.split(':');return crypto.timingSafeEqual(Buffer.from(h,'hex'),Buffer.from(passwordHash(password,salt).split(':')[1],'hex'));}catch{return false}}
function canonical(obj){if(Array.isArray(obj))return '['+obj.map(canonical).join(',')+']';if(obj!==null&&typeof obj==='object')return '{'+Object.keys(obj).sort().map(k=>JSON.stringify(k)+':'+canonical(obj[k])).join(',')+'}';return JSON.stringify(obj)}
function createStore(folder){fs.mkdirSync(folder,{recursive:true});const db=new DatabaseSync(path.join(folder,'formguard.sqlite'));db.exec(`
 PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
 CREATE TABLE IF NOT EXISTS users(id TEXT PRIMARY KEY,username TEXT UNIQUE NOT NULL,password TEXT NOT NULL,display TEXT NOT NULL,role TEXT NOT NULL CHECK(role IN ('citizen','officer','admin')));
 CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY,user_id TEXT REFERENCES users(id),expires INTEGER NOT NULL);
 CREATE TABLE IF NOT EXISTS policies(service TEXT NOT NULL,version INTEGER NOT NULL,rules TEXT NOT NULL,created TEXT NOT NULL,author TEXT,PRIMARY KEY(service,version));
 CREATE TABLE IF NOT EXISTS apps(id TEXT PRIMARY KEY,user_id TEXT REFERENCES users(id),service TEXT NOT NULL,status TEXT NOT NULL,body TEXT NOT NULL,policy_version INTEGER,created TEXT NOT NULL,updated TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS audit(seq INTEGER PRIMARY KEY AUTOINCREMENT,user_id TEXT,app_id TEXT,action TEXT NOT NULL,detail TEXT NOT NULL,created TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS feedback(id TEXT PRIMARY KEY,app_id TEXT REFERENCES apps(id),service TEXT NOT NULL,code TEXT NOT NULL,field TEXT NOT NULL,note TEXT NOT NULL,state TEXT NOT NULL,created TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS receipts(id TEXT PRIMARY KEY,app_id TEXT REFERENCES apps(id),payload TEXT NOT NULL,signature TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS staged_drafts(app_id TEXT PRIMARY KEY REFERENCES apps(id) ON DELETE CASCADE,base_version TEXT NOT NULL,fields TEXT NOT NULL,updated TEXT NOT NULL);
 CREATE TABLE IF NOT EXISTS settings(key TEXT PRIMARY KEY,value TEXT NOT NULL);
 `);
 const get=(sql,...args)=>db.prepare(sql).get(...args),all=(sql,...args)=>db.prepare(sql).all(...args),run=(sql,...args)=>db.prepare(sql).run(...args);
 function txn(f){db.exec('BEGIN IMMEDIATE');try{const v=f();db.exec('COMMIT');return v;}catch(e){db.exec('ROLLBACK');throw e}}
 function log(user,app,action,detail){run('INSERT INTO audit(user_id,app_id,action,detail,created) VALUES(?,?,?,?,?)',user||null,app||null,action,String(detail).slice(0,2000),now())}
 if(!get('SELECT value FROM settings WHERE key=?','receipt-key'))run('INSERT INTO settings VALUES(?,?)','receipt-key',crypto.randomBytes(32).toString('hex'));
 const secret=get('SELECT value FROM settings WHERE key=?','receipt-key').value;
 const hmac=obj=>crypto.createHmac('sha256',secret).update(canonical(obj)).digest('hex');
 for(const service of Object.keys(E.services)){if(!get('SELECT version FROM policies WHERE service=?',service))run('INSERT INTO policies VALUES(?,?,?,?,?)',service,1,JSON.stringify(E.builtins(service)),now(),'system')}
 const defaultUsers=[['citizen','citizen','Demo Citizen','citizen'],['officer','officer','Demo Officer','officer'],['admin','admin','Demo Administrator','admin']];
 for(const [uid,username,display,role] of defaultUsers)if(!get('SELECT id FROM users WHERE username=?',username))run('INSERT INTO users VALUES(?,?,?,?,?)',uid,username,passwordHash('DemoPass123!'),display,role);
 function make(user,service,demo=false){const appId=id('FG-').toUpperCase(),body=demo?E.demo(service):E.newDraft(service);if(demo){const p=policy(service),v=E.validate(body,p.rules);body.baseline={readiness:v.readiness,warnings:v.warnings,groups:v.groups.length,total:v.total,version:p.version,time:now()}}run('INSERT INTO apps VALUES(?,?,?,?,?,?,?,?)',appId,user,service,'draft',JSON.stringify(body),null,now(),now());log(user,appId,'Draft created',demo?'Fictional sample loaded':'New empty application');return app(appId)}
 function app(id){const a=get('SELECT * FROM apps WHERE id=?',id);if(!a)return null;return {...a,body:JSON.parse(a.body)}}
 function policy(service,version){const row=version?get('SELECT * FROM policies WHERE service=? AND version=?',service,version):get('SELECT * FROM policies WHERE service=? ORDER BY version DESC LIMIT 1',service);return row?{...row,rules:JSON.parse(row.rules)}:null}
 function save(a){run('UPDATE apps SET body=?,status=?,policy_version=?,updated=? WHERE id=?',JSON.stringify(a.body),a.status,a.policy_version??null,now(),a.id);return app(a.id)}
 function createReceipt(a,p,v){const payload={receiptId:id('FG-R-').toUpperCase(),applicationId:a.id,service:a.service,policyVersion:p.version,issued:now(),interpretedAs:'Advisory demo check receipt, not official approval',checks:v.total,passed:v.passed,unresolved:v.findings.length,reviewOnly:v.findings.filter(x=>x.status==='review').length,snapshotDigest:hmac({body:a.body,policy:p.rules}),ruleSetDigest:hash(canonical(p.rules))};const signature=hmac(payload);run('INSERT INTO receipts VALUES(?,?,?,?)',payload.receiptId,a.id,JSON.stringify(payload),signature);return {payload,signature}}
 function verify(receipt){try{if(!receipt?.payload||typeof receipt.signature!=='string'||!/^[a-f0-9]{64}$/.test(receipt.signature))return false;const stored=get('SELECT signature FROM receipts WHERE id=?',receipt.payload.receiptId);return !!stored&&stored.signature===receipt.signature&&crypto.timingSafeEqual(Buffer.from(hmac(receipt.payload),'hex'),Buffer.from(receipt.signature,'hex'));}catch{return false}}
 if(!get('SELECT id FROM apps WHERE user_id=?','citizen'))make('citizen','scholarship',true);
 return {db,get,all,run,txn,log,make,app,policy,save,createReceipt,verify,now,id,hash,passwordHash,passwordOk};
}
module.exports={createStore,canonical};
