import {spawn} from 'node:child_process'
import {once} from 'node:events'
import assert from 'node:assert/strict'
const mock=`
globalThis.fetch=async (url,o)=>{
 const response=x=>new Response(JSON.stringify(x))
 if(url.endsWith('/rpc/school_public_feed')&&!o.headers.Authorization)return response({posts:[]})
 if(url.includes('/token?')&&JSON.parse(o.body).email==='teacher@example.org')return response({access_token:'example',expires_in:100})
 if(o.headers.Authorization==='Bearer example'){
 if(url.includes('school_teachers'))return response([{id:'abc'}])
 if(o.method==='DELETE')return new Response(JSON.stringify({code:'23503'}),{status:409})
 if(url.includes('school_entries'))return response([])
 if(url.includes('school_details'))return response([{profile:{}}])
 }
 throw Error('Unexpected request')
}`
const child=spawn(process.execPath,['--import','data:text/javascript,'+encodeURIComponent(mock),'server.js','--cloud'],{env:{...process.env,PORT:'18439',PUBLIC_ORIGIN:'',TEACHER_IDS:'{"T001":"teacher@example.org"}'},stdio:['ignore','pipe','inherit']})
const origin='http://127.0.0.1:18439'
let cookie=''
async function call(action,status,email){
 const r=await fetch(origin+'/api',{method:'POST',headers:{origin,cookie,'Content-Type':'application/json'},body:JSON.stringify({action,email,password:'sample',...(action==='delete'?{id:'11111111-1111-4111-8111-111111111111',rev:1}:{})})})
 assert.equal(r.status,status,action)
 if(action==='delete')assert.equal((await r.json()).diagnostic,'DATA 409 23503')
 if(r.headers.has('set-cookie'))cookie=r.headers.get('set-cookie').split(';')[0]
}
try{
 await once(child.stdout,'data')
 assert.deepEqual(await (await fetch(origin+'/feed')).json(),{posts:[]})
 await call('list',401)
 await call('login',401,'T002')
 await call('login',200,'T001')
 await call('list',200)
 await call('delete',409)
 await call('schoolRead',200)
 await call('createTeacher',400)
 console.log('PASS mock Supabase public feed, teacher ID and permissions')
}finally{child.kill()}
