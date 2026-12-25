import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {cpSync,mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {catalog,summary,fields,certificates} from './web/catalog.js'
const dir=mkdtempSync(join(tmpdir(),'school-'))
for(const file of ['web','server.js','package.json'])cpSync(file,join(dir,file),{recursive:true})
let child,cookie=''
const origin='http://127.0.0.1:18432'
async function api(action,params={},status=200){
 const r=await fetch(origin+'/api',{method:'POST',headers:{origin,cookie,'Content-Type':'application/json'},body:JSON.stringify({action,...params})})
 assert.equal(r.status,status,action)
 if(r.headers.has('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0]
 return r.json()
}
async function start(){
 child=spawn(process.execPath,['server.js'],{cwd:dir,env:{...process.env,PORT:'18432'},stdio:['ignore','pipe','inherit']})
 let password=String((await once(child.stdout,'data'))[0]).trim().split(' ').pop()
 await api('list',{},401)
 await api('login',{password})
}
async function stop(){child.kill();await once(child,'exit')}
try{
 await start()
 let d={name:'Test',grade:'5',sex:'मुलगी',group:'ST',uniqueKey:'1',gr:'1',year:'2026-27'}
 await api('save',{kind:'admission',body:d})
 await api('save',{kind:'admission',body:d},409)
 for(const status of ['मसुदा','प्रकाशित'])await api('save',{kind:'publication',body:{status,name:status,note:'notice',account:'private-bank'}})
 const feed=await (await fetch(origin+'/feed')).json()
 assert.deepEqual(feed.posts,[{name:'प्रकाशित',note:'notice'}])
 for(const kind of ['accounts','meal','health'])await api('save',{kind,body:{name:'private',note:'private',status:'प्रकाशित',type:'सूचना'}})
 const latest=async()=> (await (await fetch(origin+'/feed')).json()).posts
 assert.deepEqual(await latest(),feed.posts)
 for(const item of await api('list'))if(item.body.name==='private')await api('delete',item)
 const published=(await api('list')).find(x=>x.kind==='publication'&&x.body.status==='प्रकाशित')
 await api('save',{...published,body:{...published.body,status:'मसुदा'}})
 assert.deepEqual(await latest(),[])
 let saved=await api('list')
 for(const record of saved.filter(x=>x.kind==='publication'))await api('delete',record)
 await api('createTeacher',{},400)
 await api('schoolSave',{profile:{school:'demo'}})
 assert.equal((await api('schoolRead'))[0].profile.school,'demo')
 let [student]=await api('list')
 await api('save',{...student,body:{...d,name:'Edited'}})
 await api('save',student,409)
 await stop();await start()
 ;[student]=await api('list')
 assert.equal(student.body.name,'Edited')
 assert.equal(summary([d],'counts')[1][0][2],1)
 assert.equal(summary([d],'category')[1][0][1],1)
 for(const [kind,,] of Object.entries(catalog)){
 if(kind==='admission'||!catalog[kind][2])continue
 const body=Object.fromEntries(fields(kind).map(([k])=>[k,k==='student'?student.id:'test']))
 await api('save',{kind,body})
 }
 await api('delete',student,409)
 const book=(await api('list')).find(r=>r.kind==='books')
 const loan={kind:'loan',body:{book:book.id,student:student.id,uniqueKey:book.id}}
 await api('save',loan)
 await api('save',loan,409)
 const issued=(await api('list')).find(r=>r.body.uniqueKey===book.id)
 await api('save',{...issued,body:{...issued.body,back:'2026-12-21',uniqueKey:null}})
 await api('save',loan)
 for(const r of await api('list'))if(r.body.book===book.id)await api('delete',r)
 const all=await api('list')
 for(const item of all)await api('delete',item)
 const body={gr:'002',name:'Learner',grade:'5',sex:'मुलगी',group:'SC',year:'2026-27',sourceAction:'IMPORT',uniqueKey:'002'}
 await api('bulk',{items:[body,body]},409)
 assert.equal((await api('list')).length,0)
 await api('bulk',{items:[body]})
 const [pupil]=await api('list')
 const next={...body,sourceAction:'PROMOTE',student:pupil.id,grade:'6',year:'2027-28',uniqueKey:'promotion:2027-28:002'}
 await api('bulk',{items:[next]})
 await api('bulk',{items:[next]},409)
 const both=await api('list')
 assert.equal(both.length,2)
 assert.equal(both[1].body.grade,'5')
 assert.equal(both[0].parent,pupil.id)
 await api('delete',pupil,409)
 const log=await api('activity')
 assert.deepEqual(log.slice(0,2).map(x=>x.operation),['PROMOTE','IMPORT'])
 assert.ok(!JSON.stringify(log).includes('Learner'))
 await api('logout');await api('activity',{},401);await api('bulk',{items:[body]},401);await api('list',{},401)
 console.log('PASS SQLite',all.length,'entry types,',certificates.length,'certificate types, auth, restart, stale updates and reports')
}finally{if(child?.exitCode===null&&!child.killed)await stop();rmSync(dir,{force:true,recursive:true})}
