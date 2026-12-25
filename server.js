import {createServer} from 'node:http'
import {randomBytes,randomUUID} from 'node:crypto'
import {DatabaseSync} from 'node:sqlite'
import {mkdirSync,readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const cloud=process.argv.includes('--cloud'),port=Number(process.env.PORT||(cloud?4322:4321)),host='127.0.0.1:'+port
const base=process.env.PUBLIC_ORIGIN||'http://'+host
if(process.env.PUBLIC_ORIGIN&&(!cloud||!/^https:\/\/[a-z0-9.-]+$/i.test(base)))throw Error('Use cloud mode and HTTPS origin without trailing slash')
const teachers=JSON.parse(process.env.TEACHER_IDS||'{}')
const sessions=new Map(),secret=()=>randomBytes(24).toString('hex'),pass=secret().slice(0,16)
const site='https://gydytofmyyuhgbozuezm.supabase.co',apikey='sb_publishable_c1inmHhe3iIiM97xw6w0hw_sp2-7q4r'
function localProfile(){return JSON.parse(db.prepare('select value from settings where id=1').get()?.value||'null')}
let db
if(!cloud){
 mkdirSync('private',{recursive:true,mode:0o700})
 db=new DatabaseSync('private/vidya.db')
 db.exec(`create table if not exists settings(id integer primary key,value text);create table if not exists entries(id text primary key,kind text not null,body text not null,rev integer default 1,
 parent text references entries(id) on delete restrict);
 create unique index if not exists uniq on entries(kind,json_extract(body,'$.uniqueKey'));`)
}
if(!cloud){
 db.exec(`create table if not exists activity(event_id integer primary key, changed_at text default (strftime('%Y-%m-%dT%H:%M:%fZ','now')),actor text default 'स्थानिक शिक्षक', operation text,kind text,record_id text);`)
 for(const [table,ref] of [['entries','kind'],['settings',null]]){
 for(const op of ['INSERT','UPDATE','DELETE']){
 const row=op==='DELETE'?'old':'new'
 const action=!ref||op==='DELETE'?"'"+op+"'":op==='INSERT'?"coalesce(json_extract(new.body,'$.sourceAction'),'INSERT')":"case when coalesce(json_extract(old.body,'$.archived'),0)<>coalesce(json_extract(new.body,'$.archived'),0) then case when json_extract(new.body,'$.archived') then 'ARCHIVE' else 'RESTORE' end else 'UPDATE' end"
 db.exec(`create trigger if not exists activity_${table}_${op} after ${op} on ${table} begin insert into activity(operation,kind,record_id) values(${action},${ref?row+'.kind':"'profile'"},${row}.id); end;`)
 }
 }
}
async function remote(path,token,method='GET',data){
 const stage=path.includes('/token?')?'AUTH':path.includes('school_teachers')?'ROLE':path.includes('/rest/')?'DATA':path.includes('logout')?'LOGOUT':'RESET'
 let r
 try{r=await fetch(site+path,{method,headers:{apikey,'Content-Type':'application/json',Prefer:'return=representation',...(token?{Authorization:'Bearer '+token}:{})},body:data?JSON.stringify(data):undefined,signal:AbortSignal.timeout(20000)})
 }catch{throw {status:502,diagnostic:stage+' NETWORK'}}
 if(!r.ok){
 const e=await r.json().catch(()=>({}))
 const code=e.error_code||e.code
 const safe=['invalid_credentials','email_not_confirmed','email_provider_disabled','over_email_send_rate_limit','weak_password','same_password','otp_expired','PGRST205','42P01','42703','42501','23503','23505'].includes(code)?code:r.status===401&&!token?'CHECK_KEY':'ERROR'
 throw {status:r.status,diagnostic:stage+' '+r.status+' '+safe}
 }
 let s=await r.text();return s?JSON.parse(s):[]
}
const rest='/rest/v1/school_entries'
async function records({action,id,kind,body,rev},token){
 if(action==='list'){
 if(!cloud)return db.prepare('select * from entries order by rowid desc').all().map(x=>({...x,body:JSON.parse(x.body)}))
 let out=[]
 while(true){let part=await remote(rest+'?order=created_at.desc,id&limit=75&offset='+out.length,token);if(!part.length)return out;out.push(...part)}
 }
 if(!['save','delete'].includes(action)||id&&!/^[0-9a-f-]{36}$/.test(id))throw {status:400}
 let del=action==='delete',parent=body?.student||null
 if(del&&!id)throw {status:400}
 if(cloud){
 let result=await remote(rest+(id?'?id=eq.'+id+'&rev=eq.'+Number(rev):''),token,del?'DELETE':id?'PATCH':'POST',del?undefined:id?{body,parent,rev:rev+1}:{kind,body,parent})
 if(!result.length)throw {status:409}
 return true
 }
 let data=JSON.stringify(body)
 let result=del?db.prepare('delete from entries where id=? and rev=?').run(id,rev):id?db.prepare('update entries set body=?,parent=?,rev=rev+1 where id=? and rev=?').run(data,parent,id,rev):db.prepare('insert into entries(id,kind,body,parent) values(?,?,?,?)').run(randomUUID(),kind,data,parent)
 if(!result.changes)throw {status:409}
 return true
}
async function bulk(input,token){
 const items=input.items
 if(!Array.isArray(items)||!items.length||items.length>500)throw {status:400}
 const values=items.map(body=>{
 if(!body||!['IMPORT','PROMOTE'].includes(body.sourceAction)||!['year','grade','gr','name','uniqueKey','sex','group'].every(k=>typeof body[k]==='string'&&body[k].trim())||body.sourceAction==='PROMOTE'&&!body.student)throw {status:400}
 return {kind:'admission',body,parent:body.student||null}
 })
 if(cloud){
 await remote(rest,token,'POST',values)
 }else{
 db.exec('begin immediate')
 try{
 const insert=db.prepare("insert into entries(id,kind,body,parent) values(?,?,?,?)")
 for(const r of values)insert.run(randomUUID(),r.kind,JSON.stringify(r.body),r.parent)
 db.exec('commit')
 }catch(err){db.exec('rollback');throw err}
 }
 return true
}

const files={'excel.js':'text/javascript','index.html':'text/html','style.css':'text/css','app.js':'text/javascript','catalog.js':'text/javascript','logo.webp':'image/webp','school.webp':'image/webp'}
createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store')
 res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data: blob:; frame-ancestors 'none'; base-uri 'none'")
 function send(v,status=200){res.writeHead(status,{'Content-Type':'application/json'});res.end(JSON.stringify(v))}
 try{
 if(req.headers.host!==new URL(base).host)return send(false,403)
 let path=req.url.slice(1)||'index.html'
 if(Object.hasOwn(files,path)){res.setHeader('Content-Type',files[path]+'; charset=utf-8');return res.end(readFileSync('web/'+path))}
 if(path==='feed'&&req.method==='GET'){
 if(cloud)return send(await remote('/rest/v1/rpc/school_public_feed',null,'POST',{}))
 const posts=db.prepare("select body from entries where kind='publication' order by rowid desc").all().map(x=>JSON.parse(x.body)).filter(d=>d.status==='प्रकाशित').map(({type,name,date,note,photo})=>({type,name,date,note,photo}))
 return send({posts,profile:localProfile()})
 }
 if(path==='mode')return send(cloud)
 if(path!=='api'||req.method!=='POST'||req.headers.origin!==base||req.headers['content-type']!=='application/json')return send(false,403)
 let s='';req.setEncoding('utf8');for await(let part of req){s+=part;if(s.length>14000000)return send(false,413)}
 let input=JSON.parse(s),sid=req.headers.cookie?.match(/(?:^|; )sid=([a-f0-9]+)/)?.[1],session=sessions.get(sid)
 if(cloud&&input.action==='recover'){
 await remote('/auth/v1/recover?redirect_to='+encodeURIComponent(base+'/'),null,'POST',{email:String(input.email).trim()})
 return send(true)
 }
 if(cloud&&input.action==='reset'){
 if(typeof input.token!=='string'||!input.token||typeof input.password!=='string'||input.password.length<12)return send(false,400)
 await remote('/auth/v1/user',input.token,'PUT',{password:input.password})
 await remote('/auth/v1/logout?scope=global',input.token,'POST').catch(()=>{})
 sessions.clear()
 return send(true)
 }
 if(input.action==='login'){
 let token,ttl=3600
 if(cloud){
 let email=String(input.email||'').trim().toLowerCase()
 if(!email.includes('@'))email=Object.hasOwn(teachers,email.toUpperCase())?teachers[email.toUpperCase()]:''
 if(!email)return send(false,401)
 let auth=await remote('/auth/v1/token?grant_type=password',null,'POST',{email,password:input.password})
 token=auth.access_token;ttl=auth.expires_in
 const [member]=await remote('/rest/v1/school_teachers?select=id',token);if(!member)return send({diagnostic:'ROLE 403 NO_MEMBERSHIP'},403)
 }else if(pass!==input.password)return send(false,401)
 const id=secret();sessions.delete(sid);sessions.set(id,{token,end:Date.now()+ttl*1000})
 res.setHeader('Set-Cookie','sid='+id+'; HttpOnly; SameSite=Strict; Path=/'+(process.env.PUBLIC_ORIGIN?'; Secure':''));return send(true)
 }
 if(!session||Date.now()>=session.end)return send(false,401)
 if(input.action==='bulk')return send(await bulk(input,session.token))
 if(input.action==='activity'){
 const skip=Number.isSafeInteger(input.skip)&&input.skip>0?input.skip:0
 return send(cloud?await remote('/rest/v1/school_activity?order=event_id.desc&limit=50&offset='+skip,session.token):db.prepare('select * from activity order by event_id desc limit 50 offset ?').all(skip))
 }
 if(!cloud&&input.action==='schoolRead')return send([{profile:localProfile()}])
 if(!cloud&&input.action==='schoolSave'){db.prepare('insert or replace into settings values(1,?)').run(JSON.stringify(input.profile));return send(true)}
 if(cloud&&input.action==='schoolRead')return send(await remote('/rest/v1/school_details?id=eq.1&select=profile',session.token))
 if(cloud&&input.action==='schoolSave'){

 const result=await fetch(site+'/rest/v1/school_details?on_conflict=id',{method:'POST',headers:{apikey,Authorization:'Bearer '+session.token,'Content-Type':'application/json',Prefer:'resolution=merge-duplicates,return=representation'},body:JSON.stringify({id:1,profile:input.profile}),signal:AbortSignal.timeout(20000)})
 return send(result.ok,result.status)
 }
 if(input.action==='logout'){sessions.delete(sid);if(cloud)await remote('/auth/v1/logout?scope=local',session.token,'POST');return send(true)}
 send(await records(input,session.token))
 }catch(e){send(e.diagnostic?{diagnostic:e.diagnostic}:false,e.status||(e.code==='ERR_SQLITE_ERROR'?409:500))}
}).listen(port,process.env.PUBLIC_ORIGIN?'0.0.0.0':'127.0.0.1',()=>console.log(base,cloud?'Supabase':'Local teacher password: '+pass))
