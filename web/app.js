import {catalog as C,nextGrade,dateWords,checkAdmission,matchStudent,canonical,fields,esc as h,summary,certificates as certs} from './catalog.js'
import {downloadSheet,readSheet} from './excel.js'
const $=s=>document.querySelector(s),root=$('main'),box=$('dialog'),cloud=await (await fetch('/mode')).json()
let rows=[],page='home',year='2026-27',search='',grade='',active=false
const today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Kolkata'})
const get=k=>rows.filter(x=>x.kind===k),find=id=>rows.find(x=>x.id===id),students=()=>get('admission'),name=id=>{let d=find(id)?.body;return d?(d.gr||d.code)+' · '+d.name:'—'}
const btn=(text,key,val='',cls='')=>`<button type="button" class="${cls}" data-${key}="${h(val)}">${h(text)}</button>`
const title=k=>C[k]?.[0]||'मुख्यपृष्ठ'
const brand='<div class="brand"><img src="logo.webp" alt="शाळेचे बोधचिन्ह"><div><small>मेघराज शिक्षण संस्था संचालित</small>विद्यावैभव विद्यालय, केळवारोड</div></div>'
const defaults={trust:'मेघराज शिक्षण संस्था संचालित',school:'विद्यावैभव विद्यालय, केळवारोड',address:'पो. केळवारोड, ता. जि. पालघर, महाराष्ट्र',udise:'37361106902',ssc:'18.07.047',medium:'मराठी',email:'1612047vkkelvaroad@gmail.com',approval:'1089/2005 माध्यमिक शिक्षण'}
const captions={trust:'संस्था',school:'शाळेचे नाव',address:'पत्ता',udise:'यू-डायस क्र.',ssc:'SSC कोड',medium:'माध्यम',email:'ईमेल',approval:'शाळा मान्यता क्र.'}
let profile={...defaults},verified=false,available=false
async function loadProfile(){
 profile={...defaults};verified=available=false
 try{
 const result=await api('schoolRead')
 available=true
 if(result[0]?.profile){profile={...defaults,...result[0].profile};verified=true}
 }catch{available=false}
}
function letterhead(school=profile,confirmed=verified){
 return `<div class="mast"><img src="logo.webp" alt="शाळेचे बोधचिन्ह"><div><small>${h(school.trust)}</small><strong>${h(school.school)}</strong><div>${h(school.address)}</div><div class="codes">${['udise','ssc','medium','email','approval'].map(k=>`<span>${captions[k]} <b>${h(school[k])}</b></span>`).join('')}</div>${confirmed?'':'<mark>मसुदा • शाळेची माहिती पडताळणे आवश्यक</mark>'}</div></div>`
}
function schoolEditor(){
 box.innerHTML=`<form><div class="line"><h2>शाळेची माहिती</h2>${close}</div><p>अधिकृत नोंदींशी सर्व तपशील पडताळा. ही माहिती दाखले व अहवालांवर छापली जाईल.</p><div class="grid">${Object.keys(defaults).map(k=>`<label>${captions[k]}<input required maxlength="160" name="${k}" value="${h(profile[k])}" ${k==='email'?'type="email"':k==='udise'?'pattern="[0-9]{11}"':''}></label>`).join('')}</div><label><input class="verify" type="checkbox" required> मी अधिकृत नोंदींशी तपशील पडताळले आहेत.</label><output></output><button class="primary">जतन करा</button></form>`
 box.showModal()
 box.querySelector('form').onsubmit=async e=>{
 e.preventDefault()
 const values=Object.fromEntries(new FormData(e.target))
 if(Object.values(values).some(v=>!v.trim()))return
 try{await api('schoolSave',{profile:values});await loadProfile();box.close();go(page)}
 catch{box.querySelector('output').textContent='माहिती जतन झाली नाही. शाळेची माहिती नोंदवण्यासाठीची SQL फाईल व परवानगी तपासा.'}
 }
}

async function api(action,params={}){
 const r=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...params})})
 if(!r.ok){
 if(r.status===413)throw Error('एकावेळी कमी नोंदी निवडा.')
 const code=(await r.json().catch(()=>null))?.diagnostic
 if(r.status===409){
 const message=code?.endsWith('23503')?'जोडलेली नोंद असल्यामुळे ही कृती करता आली नाही.':code?.endsWith('23505')?'हा क्रमांक आधीच वापरला आहे.':action==='delete'?'नोंद बदलली आहे किंवा जोडलेली नोंद आहे. अद्ययावत यादी तपासा.':'क्रमांक आधी वापरला आहे किंवा माहिती बदलली आहे. यादी पुन्हा तपासा.'
 throw Object.assign(Error(message+(code?' ['+code+']':'')),{status:409})
 }
 if(code){
 const msg=code.includes('invalid_credentials')?'ईमेल किंवा संकेतशब्द चुकीचा आहे.':code.includes('email_not_confirmed')?'ईमेलची पुष्टी करा.':code.includes('NETWORK')?'सुपाबेसशी संपर्क झाला नाही.':code.startsWith('ROLE')?'शिक्षक परवानगी तपासा.':code.startsWith('DATA')?'शाळेच्या नोंदी उघडता आल्या नाहीत.':code.startsWith('RESET')?'संकेतशब्द बदलता आला नाही.':'प्रवेश अयशस्वी.'
 throw Error(msg+' ['+code+']')
 }
 if(active&&r.status===401){history.replaceState(null,"","#login");login()}throw Error(({503:'मुख्याध्यापक संगणकावर सर्व्हर की सेट करा.',422:'ईमेल आधी वापरला आहे किंवा संकेतशब्द तपासा.',409:'क्रमांक आधी वापरला आहे, जोडलेली नोंद आहे किंवा नोंद बदलली आहे. माहिती पुन्हा तपासा.',401:'संकेतशब्द तपासा किंवा पुन्हा प्रवेश करा.',403:'शिक्षक प्रवेश मंजूर नाही.'})[r.status]||'जोडणी किंवा माहिती तपासा. पुन्हा प्रयत्न करा.')}
 return r.json()
}
const pages={home:'मुख्यपृष्ठ',school:'शाळेबद्दल',trust:'संस्थेबद्दल',news:'सूचना',events:'उपक्रम',calendar:'दिनदर्शिका',gallery:'छायाचित्रे',people:'शिक्षक',board:'समिती',contact:'संपर्क'}
let posts=[],feedError=false,current='home',loading=false
const link=(key,label=pages[key],cls='')=>`<a class="${cls}" href="#${key}">${h(label)}</a>`
const pic=x=>/^data:image\/(webp|png|jpeg);base64,[a-zA-Z0-9+/=]+$/.test(x||'')
const wordmark=()=>`<a class="wordmark" href="#home"><img src="logo.webp" alt=""><span><small>${h(profile.trust)}</small>${h(profile.school)}</span></a>`
function entries(key){return posts.filter(x=>x.type===(pages[key]||key)).sort((a,b)=>String(b.date).localeCompare(String(a.date)))}
function cards(key,limit){
 const all=entries(key)
 if(key==='calendar')all.reverse()
 const content=all.slice(0,limit).map(x=>`<article class="post">${pic(x.photo)?`<button data-photo="${posts.indexOf(x)}" aria-label="छायाचित्र मोठे करा"><img loading="lazy" alt="${h(x.name)}" src="${x.photo}"></button>`:''}<div><small>${h(x.date)}</small><h3>${h(x.name)}</h3><p>${h(x.note)}</p></div></article>`).join('')
 return content?'<div class="posts">'+content+'</div>':'<p class="empty">या विभागात सध्या नवीन नोंदी नाहीत.</p>'
}
function facts(){
 return '<dl>'+Object.entries(captions).filter(([k])=>verified||['school','trust','address','medium'].includes(k)).map(([k,v])=>`<div><dt>${v}</dt><dd>${h(profile[k])}</dd></div>`).join('')+'</dl>'
}
function visitor(key){
 current=key
 const shortcut=(k,i)=>link(k,String(i).padStart(2,'0')+'　'+pages[k]+'　↗','shortcut')
 const schoolPhoto='<button class="schoolshot" data-photo="school"><img src="school.webp" alt="विद्यालयाचा परिसर व विद्यार्थी"></button>'
 const intro={
 school:`<div class="split">${schoolPhoto}<div><h2>${h(profile.school)}</h2><p>केळवारोड, पालघर येथील मराठी माध्यमाचे विद्यालय. शालेय कार्यक्रम, दिनदर्शिका आणि महत्त्वाच्या सूचना या संकेतस्थळावर पाहता येतात.</p>${facts()}</div></div>`,
 trust:`<h2>मेघराज शिक्षण संस्था</h2><p>मेघराज शिक्षण संस्था, केळवारोड येथील विद्यावैभव विद्यालयाचे संचालन करते.</p>${link('board','व्यवस्थापन समिती पहा →','cta')}`,
 contact:`<div class="split"><div>${facts()}<a class="cta" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(profile.school+' '+profile.address)}" target="_blank" rel="noopener">नकाशावर शोधा ↗</a></div>${schoolPhoto}</div>`,
 gallery:schoolPhoto,people:'<h2>शिक्षक व शिक्षकेतर कर्मचारी</h2>',board:'<h2>व्यवस्थापन समिती</h2>'
 }
 const main=key==='home'?`
 <div class="hero"><div><span class="eyebrow">केळवारोड　 •　 पालघर</span><h1>विद्यावैभव<br>विद्यालय<span>.</span></h1><p>मेघराज शिक्षण संस्था संचालित<br>मराठी माध्यमाची माध्यमिक शाळा</p>${link('school','शाळेची ओळख　↗','cta')}</div><figure><img src="school.webp" alt="विद्यावैभव विद्यालय, केळवारोड"><figcaption>कर्म हीच पूजा</figcaption></figure></div>
 <div class="quick">${['news','calendar','gallery','people'].map((k,i)=>shortcut(k,i+1)).join('')}</div>
 <div class="line"><h2>सूचना फलक</h2>${link('news','सर्व सूचना →')}</div>${cards('news',3)}
 <div class="line"><h2>शालेय उपक्रम</h2>${link('events','सर्व उपक्रम →')}</div>${entries('events').length?cards('events',3):'<div class="split">'+schoolPhoto+'<div><h2>आमची शाळा</h2><p>'+h(profile.address)+'</p>'+link('gallery','छायाचित्रे पहा →')+'</div></div>'}
 ${entries('मनोगत').length?'<h2>मनोगत</h2>'+cards('मनोगत',1):''}
 ${entries('gallery').length?'<div class="line"><h2>छायाचित्र संग्रह</h2>'+link('gallery','सर्व छायाचित्रे →')+'</div>'+cards('gallery',6):''}
 <h2>शाळेची माहिती</h2>${facts()}`:`<div class="pageTitle">${link('home','← मुख्यपृष्ठ')}<h1>${pages[key]}</h1></div>${intro[key]||''}${entries(key).length||!intro[key]?cards(key):''}`
 root.innerHTML=`<div class="strip"><div>पालघर, महाराष्ट्र <span>${verified?'यू-डायस '+h(profile.udise)+'　 •　 SSC '+h(profile.ssc):'मराठी माध्यम'}</span></div></div>
 <header class="public">${wordmark()}${btn('मेनू ☰','menu')}<nav>${['home','school','trust','news','events','contact'].map(k=>link(k,pages[k],k===key?'chosen':'')).join('')}<details><summary>अधिक</summary>${['gallery','calendar','people','board'].map(k=>link(k)).join('')}</details></nav>${link('login','शिक्षक प्रवेश　↗','dark')}</header>
 <section class="visitor">${feedError?'<p class="warning">अद्ययावत माहिती मिळाली नाही. '+btn('पुन्हा प्रयत्न करा','retry')+'</p>':''}${main}</section>
 <footer class="sitefoot"><div>${wordmark()}<p>${h(profile.address)}</p><nav>${Object.keys(pages).map(k=>link(k)).join('')}</nav></div></footer>`
 window.scrollTo(0,0)
}
function route(){
 if(active){if(location.hash){history.replaceState(null,'','/');go('home')}return}
 box.close()
 const key=location.hash.slice(1)
 if(key==='login')login()
 else visitor(Object.hasOwn(pages,key)?key:'home')
}
async function publicStart(){
 posts=[];verified=false;profile={...defaults};feedError=false
 route()
 try{
 const response=await fetch('/feed')
 if(!response.ok)throw Error()
 const data=await response.json()
 if(active)return
 posts=data.posts||[]
 if(data.profile){profile={...defaults,...data.profile};verified=true}
 }catch{feedError=true}
 if(!active&&location.hash!=='#login')route()
}

function login(){
 active=false;box.close();rows=[];page='home'
 root.innerHTML=`<div class="login"><div class="campus"><small>पालघर　 /　 महाराष्ट्र</small><h1>विद्यावैभव विद्यालय</h1>केळवारोड • मराठी माध्यम</div><form>${link("home","← मुख्यपृष्ठ")}${brand}<h2>शिक्षक प्रवेश</h2><p>${cloud?'आपला शिक्षक क्रमांक किंवा ईमेल व वैयक्तिक प्रवेश संकेतांक वापरा.':'स्थानिक प्रवेशासाठी टर्मिनलमधील संकेतशब्द वापरा.'}</p>${cloud?'<label>शिक्षक क्रमांक / ईमेल<input required name="email" autocomplete="username"></label>':''}<label>प्रवेश संकेतांक<input autocomplete="current-password" name="password" type="password" required></label><button>प्रवेश करा　→</button>${cloud?'<button type="button" id="recover">संकेतशब्द विसरलात?</button>':''}<output></output></form></div>`
 if(cloud)$('#recover').onclick=async e=>{
 const b=e.target,f=b.form
 if(!f.elements.email.value.includes('@')){f.querySelector('output').textContent='संकेतांक बदलण्यासाठी नोंदणीकृत ईमेल भरा.';return}
 b.disabled=true
 try{await api('recover',{email:f.elements.email.value});f.querySelector('output').textContent='खाते असल्यास ईमेलमधील दुवा याच संगणकावर उघडा.'}
 catch(err){f.querySelector('output').textContent=err.message}finally{b.disabled=false}
 }
 $('form').onsubmit=async e=>{e.preventDefault();let f=e.target;try{await api('login',Object.fromEntries(new FormData(f)));rows=await api('list');await loadProfile();active=true;history.replaceState(null,'','/');go('home')}catch(err){f.querySelector('output').textContent=err.message}}
}
const options=(a,v)=>a.map(x=>`<option ${x===v?'selected':''}>${h(x)}</option>`).join('')
const icons=['✎','⌕','▤','◇','↗','▥','♙','♨','∑','▦','▣','✧','◷','♜','◈','☆','♡','₹','▧','≡','✓','⇄']
const sections=[
 ['विद्यार्थी व वर्ग','gr name sid year grade division sex group photo'],
 ['जन्म व वैयक्तिक माहिती','dob words place mother nation lang religion caste sub'],
 ['पालक व संपर्क','parent phone address pin'],
 ['ओळख व बँक तपशील','uid aad verified bank account ifsc'],
 ['प्रवेशाची नोंद','prior entry first date'],
 ['प्रगती व शाळा सोडल्याची नोंद','progress conduct left last since reason note']
]
const studentPage=k=>['admission','register','search','aadhaar'].includes(k)
let division='',statusFilter=''
function formBlocks(fs,render){
 const byKey=new Map(fs.map(field=>[field[0],field]))
 return sections.map(([label,keys],i)=>'<fieldset><legend>'+String(i+1).padStart(2,'0')+'　'+label+'</legend><div class="grid">'+keys.split(' ').map(key=>render(byKey.get(key))).join('')+'</div></fieldset>').join('')
}
function studentInfo(d){
 const labels=new Map(fields('admission').map(([k,l])=>[k,l.replace('*','')]))
 return sections.map(([label,keys])=>{
 const contents=keys.split(' ').filter(k=>k!=='photo'&&d[k]).map(k=>'<div><dt>'+h(labels.get(k))+'</dt><dd>'+h(['aad','account','uid'].includes(k)?'•••• '+d[k].slice(-4):d[k])+'</dd></div>').join('')
 return contents?'<div class="record"><h3>'+label+'</h3><dl>'+contents+'</dl></div>':''
 }).join('')
}

function dashboard(){
 const activeRows=students().map(x=>x.body).filter(d=>d.year===year&&!d.archived&&onRoll(d,today()))
 const classes=new Map()
 for(const d of activeRows)classes.set(d.grade,1+(classes.get(d.grade)||0))
 const dates=new Map()
 for(const {body:d} of get('diary').filter(x=>x.body.year===year)){
 const m=metrics(d),sum=dates.get(d.date)||[0,0]
 dates.set(d.date,[sum[0]+m.present,sum[1]+m.total])
 }
 const last=[...dates].sort(([a],[b])=>b.localeCompare(a)).slice(0,5)
 const numbers=[['counts','पटसंख्या',activeRows.length],['staff','शिक्षक',get('staff').filter(x=>['मुख्याध्यापक','सहायक शिक्षक'].includes(x.body.role)).length],['books','ग्रंथालयातील पुस्तके',get('books').length],['diary','शेवटची उपस्थिती',last.length?rate(...last[0][1]):'—']]
 const bars=(a,max,kind)=>a.map(([label,n,desc])=>`<button data-${kind}="${h(label)}"><span>${h(label)}</span><progress max="${max}" value="${n}"></progress><b>${h(desc)}</b></button>`).join('')||'<small>नोंदी उपलब्ध नाहीत.</small>'
 const bars1=[...classes].sort(([a],[b])=>a.localeCompare(b,'mr',{numeric:true})).map(([label,n])=>[label,n,n])
 return `<div class="kpis">${numbers.map(([key,l,n])=>`<button data-go="${key}"><small>${l} ↗</small><strong>${n}</strong></button>`).join('')}</div>
 <div class="insights"><div><h3>इयत्तानिहाय विद्यार्थी</h3>${bars(bars1,Math.max(1,...classes.values()),'gradechart')}</div>
 <div><h3>अलीकडील हजेरी</h3>${bars(last.map(([date,[p,t]])=>[date,t?p*100/t:0,rate(p,t)]),100,'daychart')}</div></div>
 <div class="quick">${btn('Excel आयात','import')}${btn('वर्गोन्नती','promote')}${btn('कामकाजाचा इतिहास','audit','0')}${btn('माहिती अद्ययावत करा','refresh')}</div>`
}
const studentCols=()=>fields('admission').filter(([key])=>key!=='photo')
const sheetHeaders=()=>studentCols().map(([,label])=>label)
function exportList(){
 if(!active)return
 const clean=t=>t.textContent.trim()
 const matrix=[...document.querySelectorAll('#list table')].flatMap(t=>{
 const skip=clean(t.querySelector('thead tr').lastElementChild)==='कृती'
 const headers=[...t.rows[0].cells].map(clean)
 return [...t.rows].map((tr,i)=>[...tr.cells].slice(0,skip?-1:undefined).map((cell,j)=>{
 const text=clean(cell),v=text.replace(/[₹,]/g,'')
 return i&&/₹|शिल्लक|जमा|खर्च|निव्वळ|एका दिवसात|लाभार्थी|उपस्थित|एकूण|पटसंख्या/.test(headers[j])&&/^-?\d+(\.\d+)?$/.test(v)?Number(v):text
 })).concat([[]])
 })
 if(!matrix.length)return alert('अहवाल उपलब्ध नाही.')
 if(newReports.includes(page)&&csvData.length)matrix.unshift(...csvData.slice(0,6))
 downloadSheet(page+'-'+year,[['विभाग',title(page),'शैक्षणिक वर्ष',year],...matrix])
}
function parseDateCell(v){
 const s=canonical(v)
 if(/^\d{4,5}$/.test(s))return new Date(Date.UTC(1899,11,30)+Number(s)*86400000).toISOString().slice(0,10)
 const p=s.match(/^(\d\d?)[./-](\d\d?)[./-](\d{4})$/)
 return p?p[3]+'-'+p[2].padStart(2,'0')+'-'+p[1].padStart(2,'0'):s
}
function validateSheet(matrix){
 const [header,...lines]=matrix,cols=studentCols()
 const mappings=new Map(cols.flatMap(([key,label])=>[[canonical(label.replace('*','')),key],[canonical(key),key]]))
 const keys=header.map(v=>mappings.get(canonical(v).replace('*','')))
 if(header.some((v,i)=>v&&!keys[i])||new Set(keys.filter(Boolean)).size!==keys.filter(Boolean).length)throw Error('स्तंभांची नावे तपासा. दिलेला नमुना वापरा.')
 const valid=[],preview=[],seen=[...students()]
 lines.forEach((line,i)=>{
 if(!line.some(v=>v))return
 const b={year,date:today(),sourceAction:'IMPORT'}
 let issue=''
 try{
 line.forEach((v,j)=>{if(v&&!keys[j])throw Error('स्तंभाचे नाव नाही.');if(v)b[keys[j]]=String(v).trim()})
 for(const [k,l,t] of cols){
 if(l.includes('*')&&!b[k])throw Error(l.replace('*','')+' आवश्यक आहे.')
 if(b[k]&&t==='date'){b[k]=parseDateCell(b[k]);if(!dateWords(b[k]))throw Error(l+' तपासा.')}
 if(b[k]&&t?.includes(',')&&!t.split(',').includes(b[k]))throw Error(l+' '+t)
 }
 if(b.year!==year)throw Error('निवडलेले वर्ष '+year+' असावे.')
 if(b.dob&&!b.words)b.words=dateWords(b.dob)
 checkAdmission(b,seen,null,today())
 seen.push({id:'check'+i,body:b});valid.push(b)
 }catch(e){issue=e.message}
 preview.push([i+2,h(b.gr),h(b.name),h(b.grade),issue?h(issue):'योग्य'])
 })
 return {valid,preview}
}
function bulkDialog(){
 box.innerHTML=`<div class="line"><h2>विद्यार्थी आयात • ${h(year)}</h2>${close}</div>
 <p>नमुना डाउनलोड करा. पहिल्या ओळीतली शीर्षके कायम ठेवा. एका वेळी ५०० नोंदी. क्रमांक मजकूर स्वरूपात, दिनांक YYYY-MM-DD स्वरूपात भरा. लिंगासाठी मुलगा, मुलगी किंवा इतर लिहा. प्रवर्ग ST, SC, SBC, OBC, OPEN किंवा OTHER असावा.</p>
 ${btn('रिकामा नमुना (.xlsx)','template')}<label> Excel फाईल <input type="file" id="upload" accept=".xlsx"></label><div id="checks"></div>`
 box.showModal()
 const input=$('#upload'),out=$('#checks')
 input.onchange=async()=>{
 const file=input.files[0];out.textContent='';if(!file)return
 input.disabled=true
 try{
 const {valid,preview}=validateSheet(await readSheet(file))
 const errors=preview.length-valid.length
 out.innerHTML='<p>योग्य '+valid.length+' • त्रुटी '+errors+'</p>'+table(['ओळ','रजिस्टर क्र.','नाव','इयत्ता','स्थिती'],preview)+(valid.length&&!errors?'<button class="primary" id="commit">आयात करा</button>':'<p>त्रुटी दुरुस्त करून पुन्हा फाईल निवडा.</p>')
 if(valid.length&&!errors)$('#commit').onclick=()=>saveBatch(valid,'register',year)
 }catch(e){out.textContent=e.message}
 finally{input.disabled=false;input.value=''}
 }
}
async function saveBatch(items,dest,target){
 if(!items.length||!confirm(items.length+' नोंदी जतन करायच्या आहेत का?'))return
 const commit=$('#commit');commit.disabled=true
 try{
 await api('bulk',{items})
 box.close();year=target;await reload(dest)
 }catch(e){alert(e.message)}finally{commit.disabled=false}
}
function promoteDialog(){
 const start=Number(year.slice(0,4))+1,target=start+'-'+String(start+1).slice(-2)
 const all=students().filter(({body:d})=>d.year===year&&!d.left&&!d.archived)
 const classes=[...new Set(all.map(r=>r.body.grade))]
 box.innerHTML=`<div class="line"><h2>वर्गोन्नती ${h(year)} → ${h(target)}</h2>${close}</div>
 <p>जुने वर्ष कायम राहील. पुढच्या वर्षासाठी निवडलेल्या विद्यार्थ्यांची नवी नोंद होईल. दहावीसाठी स्वयंचलित वर्गोन्नती नाही.</p>
 <div class="grid"><label>सध्याची इयत्ता<select id="source">${options(classes,'')}</select></label><label>पुढील इयत्ता<input id="target"></label></div><div id="promotion"></div>`
 box.showModal()
 const source=$('#source'),to=$('#target'),panel=$('#promotion')
 function draw(){
 to.value=nextGrade(source.value)
 const group=all.filter(x=>x.body.grade===source.value)
 const exists=x=>students().some(y=>y.body.year===target&&canonical(y.body.gr)===canonical(x.body.gr))
 panel.innerHTML=table(['निवड','विद्यार्थी','पुढील तुकडी'],group.map((x,i)=>[exists(x)?'नोंद आहे':`<input id="p${i}" aria-label="निवड" type="checkbox" checked>`,h(name(x.id)),`<input id="v${i}" aria-label="तुकडी" value="${h(x.body.division)}">`]))+'<button id="commit" class="primary">निवडलेले विद्यार्थी पुढे पाठवा</button>'
 $('#commit').onclick=()=>{
 const grade=to.value.trim()
 if(!grade||!/^\d{4}-\d\d$/.test(target))return alert('इयत्ता व वर्ष तपासा.')
 const items=group.flatMap((x,i)=>{
 if(!$('#p'+i)?.checked)return []
 const b={...x.body,student:x.id,year:target,grade,division:$('#v'+i).value.trim(),date:today(),sourceAction:'PROMOTE',uniqueKey:'promotion:'+target+':'+canonical(x.body.gr)}
 for(const key of ['progress','conduct','last','since','reason','note','left'])delete b[key]
 return [b]
 })
 if(!items.length)return alert('विद्यार्थी निवडा.')
 if(items.length>500||JSON.stringify(items).length>13000000)return alert('फोटो व नोंदींचा आकार मोठा आहे. कमी विद्यार्थी निवडा.')
 saveBatch(items,'register',target)
 }
 }
 source.onchange=draw;draw()
}
async function audit(skip){
 let result
 try{result=await api('activity',{skip})}catch{throw Error('इतिहास मिळाला नाही. final-upgrade.sql चालवले आहे का ते तपासा.')}
 if(!active)return
 const verbs={INSERT:'नवीन',UPDATE:'बदल',DELETE:'हटवले',ARCHIVE:'संग्रहित',RESTORE:'पुनर्स्थापना',PROMOTE:'वर्गोन्नती',IMPORT:'आयात'}
 box.innerHTML='<div class="line"><h2>शिक्षक कामकाजाचा इतिहास</h2>'+close+'</div>'+table(['दिनांक व वेळ','शिक्षक','विभाग','कृती','नोंद आयडी'],result.map(x=>[h(new Date(x.changed_at).toLocaleString('mr-IN',{timeZone:'Asia/Kolkata'})),h(x.actor),h(C[x.kind]?.[0]||'शाळेची माहिती'),h(verbs[x.operation]||x.operation),h(String(x.record_id).slice(0,8))]))+(!result.length?'<p>नोंदी नाहीत.</p>':'')+(skip?btn('मागील','audit',String(skip-50)):'')+(result.length===50?btn('पुढील','audit',String(skip+50)):'')
 if(!box.open)box.showModal()
 box.scrollTop=0
}

function go(k){
 csvData=[]
 division=statusFilter=""
 page=k;search=grade=''
 root.innerHTML=`<header class="office">${wordmark()}<nav>${btn('शिक्षक कक्ष','go','home')}${btn('प्रकाशन','go','publication')}${available?btn('शाळेची माहिती','profile'):''}${btn('बाहेर पडा','exit','','dark')}</nav></header>
 <section class="work"><div class="line"><span>${k==='home'?'शिक्षक कक्ष':btn('← सर्व सेवा','go','home')}　·　${cloud?'Supabase':'स्थानिक डेटाबेस'}</span><label>शैक्षणिक वर्ष　<select id="year">${options([...new Set([year,...students().map(x=>x.body.year),...Array.from({length:15},(_,i)=>2020+i+'-'+(21+i))])],year)}</select></label></div><div class="printhead">${letterhead()}</div><div id="area"></div></section><footer class="officefoot">${h(profile.school)} • शिक्षक कक्ष</footer>`
 $('#year').onchange=e=>{year=e.target.value;go(page)}
 let area=$('#area')
 if(k==='home'){
 const groups=[['विद्यार्थी विभाग',[0,1,2,8,10,14,16,18,19]],['दाखले व प्रमाणपत्रे',[3,4,11,13,15]],['दैनंदिन कामकाज',[5,6,7,9,12,17,20,21]]]
 area.innerHTML=`<div class="desk"><div><small>शिक्षक कक्ष　 /　 ${h(year)}</small><h1>शाळा व्यवस्थापन</h1>${btn('＋ नवीन प्रवेश','go','admission')}${btn('विद्यार्थी शोध →','go','search')}</div><div class="total">${students().filter(r=>r.body.year===year&&!r.body.left&&!r.body.archived).length}<small>विद्यार्थी</small></div></div>
 ${dashboard()}<div class="quick">${btn('संकेतस्थळ प्रकाशन ↗','go','publication')}${btn('अंतर्गत सूचना','go','notice')}${btn('संस्था व व्यवस्थापन','go','about')}<a href="/" target="_blank" rel="noopener">संकेतस्थळ पहा ↗</a></div>
 ${publishingTools()}<input id="filter" placeholder="२२ सेवांमध्ये शोधा…" aria-label="सेवा शोधा">
 ${groups.map(([heading,ids])=>'<h2>'+heading+'</h2><div class="tiles">'+ids.map(i=>{const [p,[t,s]]=Object.entries(C)[i];return `<button data-go="${p}"><i>${icons[i]}</i><span>${t}<small>${s}</small></span><b>↗</b></button>`}).join('')+'</div>').join('')}`
 $('#filter').oninput=e=>document.querySelectorAll('.tiles button').forEach(b=>b.hidden=!b.textContent.includes(e.target.value.trim()))
 }else{
 const extra=k==='books'?btn('पुस्तक देवघेव','go','loan'):k==='loan'?btn('ग्रंथालय','go','books'):k==='register'?btn('नवीन प्रवेश','go','admission'):''
 area.innerHTML=`${['publication','notice','events'].includes(k)?publishingTools():''}<div class="line"><h2>${title(k)}</h2><div>${extra}${['register','admission'].includes(k)?btn('Excel आयात','import')+btn('वर्गोन्नती','promote'):''}${btn('Excel ↓','sheet')}${C[k][2]?btn(k==='admission'?'＋ प्रवेश अर्ज':'＋ नवीन नोंद','new',k,'primary'):''}${btn('छापा','print')}</div></div>${k==='about'?'<div class="aboutschool">'+letterhead()+(available?'':'<p>शाळेची माहिती उपलब्ध नाही. school-details.sql व जोडणी तपासा.</p>')+'</div>':''}<p>${C[k][1]} • ${h(year)}</p><div class="tools"><input id="query" placeholder="नाव, क्रमांक किंवा मजकूर शोधा…"><select id="grade"><option value="">सर्व इयत्ता</option>${options([...new Set(students().map(x=>x.body.grade))],null)}</select></div><div id="list"></div>`
 filters(k)
 if(studentPage(k)){
 $('#query').placeholder='नाव, जनरल रजिस्टर क्र., स्टुडंट आयडी किंवा मोबाईल'
 $('.tools').insertAdjacentHTML('beforeend',`<select id="division" aria-label="तुकडी"><option value="">सर्व तुकड्या</option>${options([...new Set(students().map(x=>x.body.division).filter(Boolean))],null)}</select><select id="enrol" aria-label="विद्यार्थी स्थिती"><option value="">सर्व विद्यार्थी</option><option value="active">शिकत आहेत</option><option value="left">शाळा सोडली</option><option value="archived">संग्रहित</option></select>${btn('फिल्टर काढा','clear')}`)
 $('#division').onchange=e=>{division=e.target.value;list()}
 $('#enrol').onchange=e=>{statusFilter=e.target.value;list()}
 }
 $('#query').oninput=e=>{search=e.target.value.trim().toLowerCase();list()}
 $('#grade').onchange=e=>{grade=e.target.value;list()}
 if(!['register','search','admission','aadhaar','counts','category','diary','learning','loan','health',...certs].includes(k))$('#grade').hidden=true
 list()
 if(k==='admission')editor(k)
 }
 window.scrollTo(0,0)
}
function table(headers,lines){
 return '<div class="scroll"><table><thead><tr>'+headers.map(x=>'<th>'+h(x)+'</th>').join('')+'</tr></thead><tbody>'+lines.map(line=>'<tr>'+line.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
}
const displayDate=v=>h(/^\d{4}-\d{2}-\d{2}$/.test(v)?v.split('-').reverse().join('/'):v||'—')
function certificate(k,d){
 const s=d.snapshot||find(d.student)?.body||{}
 const safe=x=>h(x||'—'),bold=x=>'<strong>'+safe(x)+'</strong>'
 const names=Object.fromEntries(fields('admission').map(([f,l])=>[f,l.replace('*','')]))
 const pairs=keys=>'<dl class="entries">'+keys.split(' ').map(f=>`<div><dt>${h(names[f])}</dt><dd>${['dob','entry','left'].includes(f)?displayDate(s[f]):safe(s[f])}</dd></div>`).join('')+'</dl>'
 const photo=pic(s.photo)?`<img class="passport" src="${s.photo}" alt="विद्यार्थी">`:'<div class="passport">छायाचित्र</div>'
 const who=bold(s.name)+' (इयत्ता '+safe(s.grade)+' '+h(s.division)+')'
 let contents='',sign=['मुख्याध्यापक']
 if(k==='leaving'){
 contents=pairs('sid uid aad name mother nation lang religion caste sub place dob words prior entry first progress conduct left last since reason note')+
 '<p>विशेष शेरा　'+safe(d.remark)+'</p><p>दाखला देण्यात येतो की, वरील माहिती शाळेच्या जनरल रजिस्टरमधील नोंदींप्रमाणे खरी आहे.</p>'
 sign=['वर्गशिक्षक','लिपिक','मुख्याध्यापक']
 }else if(k==='bonafide'){
 contents='<p>दाखला देण्यात येतो की, '+who+' हे शैक्षणिक वर्ष '+bold(d.year)+' मध्ये आमच्या विद्यालयात नियमित शिक्षण घेत आहेत.</p><div class="withpic">'+pairs('mother dob words religion caste place aad sid')+photo+'</div><p>वरील माहिती जनरल रजिस्टरवरून तपासली असून ती खरी व बरोबर आहे.</p>'+(d.purpose?'<p>दाखल्याचा उद्देश　'+safe(d.purpose)+'</p>':'')
 sign=['लिपिक','मुख्याध्यापक']
 }else if(k==='attempt'){
 contents='<p>हे प्रमाणित करण्यात येते की, '+who+' यांनी आमच्या विद्यालयातून माध्यमिक शालान्त परीक्षा पहिल्याच प्रयत्नात उत्तीर्ण केली आहे.</p><dl class="entries">'+[['परीक्षा महिना व वर्ष',d.exam],['बैठक क्रमांक',d.seat],['मिळालेले गुण',d.marks],['प्रयत्न','प्रथम प्रयत्न']].map(([l,v])=>'<div><dt>'+l+'</dt><dd>'+safe(v)+'</dd></div>').join('')+'</dl><p>त्यांच्या पुढील शिक्षणासाठी हार्दिक शुभेच्छा.</p>'
 }else if(k==='sport'){
 contents='<p>शैक्षणिक वर्ष '+bold(d.year)+' मध्ये '+who+' यांनी '+bold(d.level)+' स्तरावरील '+bold(d.sport)+' या क्रीडा स्पर्धेत सहभाग घेतला.</p><p class="honour">कामगिरी　'+bold(d.rank)+'</p><p>त्यांच्या क्रीडा क्षेत्रातील पुढील वाटचालीस हार्दिक शुभेच्छा!</p>'
 sign=['क्रीडा शिक्षक','मुख्याध्यापक']
 }else if(k==='character'){
 contents='<p>हे प्रमाणित करण्यात येते की, '+who+' यांनी शैक्षणिक वर्ष '+bold(d.year)+' मध्ये आमच्या विद्यालयात शिक्षण घेतले आहे.</p><p>शाळेतील नोंदीनुसार त्यांचे चारित्र्य व वर्तन '+bold(d.quality)+' आहे.</p><p>त्यांच्या पुढील वाटचालीस हार्दिक शुभेच्छा.</p>'
 }else{
 contents='<div class="withpic"><div><h3>'+safe(s.name)+'</h3>'+pairs('grade division dob phone address')+'</div>'+photo+'</div>'
 }
 return `<article class="issued ${k}">${letterhead(d.school||profile,d.school?true:verified)}<div class="meta"><span>क्र. ${safe(d.no)}</span><span>जनरल रजिस्टर क्र. ${safe(s.gr)}</span><span>दिनांक ${displayDate(d.date)}</span></div><h2>${title(k)}</h2><center>शैक्षणिक वर्ष ${safe(d.year)}</center>${contents}<footer>${sign.map(t=>'<span>'+t+'</span>').join('')}</footer></article>`
}
const actions=id=>btn('पहा','view',id)+btn('बदला','edit',id)+btn('हटवा','delete',id,'danger')
const currentLoan=id=>get('loan').find(x=>x.body.book===id&&!x.body.back)
const loanState=d=>d.back?'परत केले':d.due&&d.due<today()?'मुदत संपली':'उधारीवर'
let filter='',day='',month='',sectionFilter=''
function library(k,a){
 const books=k==='books'
 let lines=a.map(({body:d,id})=>{
 const loan=books?currentLoan(id):{body:d,id}
 const state=loan?loanState(loan.body):'उपलब्ध'
 if(filter&&state!==filter)return null
 const action=(loan&&!loan.body.back?btn('परत घ्या','returnbook',loan.id,'primary'):!loan?btn('वितरण','lend',id,'primary'):'')+actions(id)
 const tag='<span class="tag '+(state==='मुदत संपली'?'late':'')+'">'+state+'</span>'
 return books?[h(d.code),h(d.name),h(d.author),h(d.type),tag,loan?h(name(loan.body.student)):'—',btn('इतिहास','history',id)+action]:
 [h(name(d.book)),h(name(d.student)),displayDate(d.date),displayDate(d.due),displayDate(d.back),tag,action]
 }).filter(Boolean)
 const open=get('loan').filter(x=>!x.body.back)
 $('#list').innerHTML='<p>एकूण पुस्तके '+get('books').length+'　•　उधारीवर '+open.length+'　•　मुदत संपली '+open.filter(x=>loanState(x.body)==='मुदत संपली').length+'　•　दिसणाऱ्या नोंदी '+lines.length+'</p>'+table(books?['क्र.','पुस्तक','लेखक','प्रकार','स्थिती','वाचक','कृती']:['पुस्तक','विद्यार्थी','दिल्याचा दिनांक','परत देण्याची मुदत','परत दिनांक','स्थिती','कृती'],lines)
}
function historyOf(id){
 const history=get('loan').filter(r=>r.body.book===id).sort((a,b)=>b.body.date.localeCompare(a.body.date))
 box.innerHTML='<div class="line"><h2>'+h(name(id))+'</h2>'+close+'</div>'+table(['वाचक','दिल्याचा दिनांक','मुदत','परत दिनांक','स्थिती'],history.map(({body:d})=>[h(name(d.student)),displayDate(d.date),displayDate(d.due),displayDate(d.back),loanState(d)]))+'<p>एकूण व्यवहार '+history.length+'</p>'+btn('छापा','print')
 box.showModal()
}
const onRoll=(d,date)=>date?(!d.entry||d.entry<=date)&&(!d.left||date<d.left):!d.left
const rollKey=d=>JSON.stringify([d.year,d.date,canonical(d.grade),canonical(d.division)])
function validateDiary(b,id){
 b.uniqueKey=rollKey(b)
 if(get('diary').some(r=>r.id!==id&&rollKey(r.body)===b.uniqueKey))throw Error('या वर्गाची या दिवशीची हजेरी आधीच नोंदवली आहे. त्या नोंदीत बदल करा.')
 for(const key of 'pb pg ab ag nb ng lb lg po ao no lo'.split(' '))if(b[key]&&(!Number.isInteger(+b[key])||+b[key]<0))throw Error('संख्या पूर्णांकात भरा.')
}
function metrics(d){
 const n=k=>Number(d[k]||0)
 const present=n('pb')+n('pg')+n('po'),absent=n('ab')+n('ag')+n('ao')
 return {present,absent,total:present+absent}
}
const rate=(p,t)=>t?(100*p/t).toFixed(1)+'%':'—'
function daily(a){
 const visible=a.filter(({body:d})=>(!day||d.date===day)&&(!month||d.date.startsWith(month))&&(!sectionFilter||sectionFilter===d.division)).sort((x,y)=>y.body.date.localeCompare(x.body.date))
 const totals={p:0,t:0},individual=new Map()
 const lines=visible.map(({body:d,id})=>{
 const {present,absent,total}=metrics(d)
 totals.p+=present;totals.t+=total
 for(const [uid,mark] of Object.entries(d.marks||{})){
 let item=individual.get(uid)||{p:0,t:0}
 item.t++;if(mark==='P')item.p++
 individual.set(uid,item)
 }
 const counts=prefix=>['b','g','o'].map(s=>Number(d[prefix+s]||0)).join(' / ')
 return [displayDate(d.date),h(d.grade+' '+(d.division||'')),counts('p'),counts('a'),counts('n'),counts('l'),total,rate(present,total),actions(id)]
 })
 $('#list').innerHTML='<p>'+h(day||month||year)+'　•　उपस्थित '+totals.p+'　•　अनुपस्थित '+(totals.t-totals.p)+'　•　उपस्थिती '+rate(totals.p,totals.t)+'</p><small>क्रमवारी : मुले / मुली / इतर</small>'+table(['दिनांक','वर्ग','उपस्थित','अनुपस्थित','नवीन','सोडलेले','पट','टक्के','कृती'],lines)+(individual.size?'<h3>विद्यार्थीनिहाय उपस्थिती</h3><small>फक्त नावानुसार घेतलेल्या हजेरीच्या नोंदी</small><div class="report">'+table(['विद्यार्थी','उपस्थित','अनुपस्थित','एकूण दिवस','टक्के'],Array.from(individual,([uid,v])=>[h(name(uid)),v.p,v.t-v.p,v.t,rate(v.p,v.t)]))+'</div>':'')
}
const cohort=d=>JSON.stringify([d.grade,d.division||''])
function rollcall(r){
 const old=r?.body
 const all=students().filter(x=>x.body.year===year&&!x.body.archived)
 const groups=[...new Set(all.map(x=>cohort(x.body)))]
 const initial=old?cohort(old):groups.find(x=>JSON.parse(x)[0]===grade)||groups[0]
 if(old&&!groups.includes(initial))groups.push(initial)
 if(!initial)return alert('प्रथम या वर्षासाठी प्रवेश नोंदवा.')
 box.innerHTML=`<form><div class="line"><h2>नावानुसार हजेरी</h2>${close}</div><div class="grid"><label>दिनांक<input id="when" type="date" required value="${h(old?.date||day||today())}" max="${today()}" ${old?'disabled':''}></label><label>वर्ग व तुकडी<select id="classroom" ${old?'disabled':''}>${groups.map(x=>'<option value="'+h(x)+'" '+(initial===x?'selected':'')+'>'+h(JSON.parse(x).join(' '))+'</option>').join('')}</select></label></div><div id="pupils"></div><label>शेरा<textarea id="notes">${h(old?.note)}</textarea></label><div class="savebar"><output></output><button class="primary">हजेरी जतन करा</button></div></form>`
 box.showModal()
 const f=box.querySelector('form')
 let roster=[]
 function draw(){
 const date=$('#when').value,c=$('#classroom').value
 roster=old?Object.keys(old.marks).map(id=>find(id)).filter(Boolean):all.filter(x=>cohort(x.body)===c&&onRoll(x.body,date))
 $('#pupils').innerHTML=roster.length?'<p>प्रत्येक विद्यार्थ्याची उपस्थिती निवडा.</p>'+table(['विद्यार्थी','स्थिती'],roster.map(({id},i)=>[h(name(id)),`<select aria-label="${h(name(id))}" required name="mark${i}"><option value="">निवडा</option><option value="P" ${old?.marks[id]==='P'?'selected':''}>उपस्थित</option><option value="A" ${old?.marks[id]==='A'?'selected':''}>अनुपस्थित</option></select>`])):'<p>या दिवशी वर्गात विद्यार्थी नाहीत.</p>'
 }
 $('#when').onchange=$('#classroom').onchange=draw;draw()
 f.onsubmit=async e=>{
 e.preventDefault();const submit=e.submitter;submit.disabled=true
 try{
 if(!roster.length||old&&roster.length!==Object.keys(old.marks).length)throw Error('विद्यार्थी नोंदी तपासा.')
 const [grade,division]=$('#classroom').value?JSON.parse($('#classroom').value):[]
 const date=$('#when').value
 const b={year,grade,division,date,marks:{},note:$('#notes').value}
 for(const p of ['p','a','n','l'])for(const s of ['b','g','o'])b[p+s]=0
 const sex=d=>d.sex==='मुलगा'?'b':d.sex==='मुलगी'?'g':'o'
 roster.forEach(({body,id},i)=>{
 const mark=f.elements['mark'+i].value
 b.marks[id]=mark;b[mark.toLowerCase()+sex(body)]++
 })
 for(const {body} of all.filter(x=>cohort(x.body)===cohort(b))){
 if(body.entry===date)b['n'+sex(body)]++
 if(body.left===date)b['l'+sex(body)]++
 }
 validateDiary(b,r?.id)
 await api('save',{kind:'diary',id:r?.id,rev:r?.rev,body:b});box.close();await reload('diary')
 }catch(err){if(box.open)f.querySelector('output').textContent=err.message;else alert(err.message)}finally{submit.disabled=false}
 }
}
const newReports=['meal','health','accounts']
let fromDate='',endDate='',scope='',csvData=[]
function paise(v){
 const n=String(v??'').trim()
 if(!n)return 0
 const m=n.match(/^(\d{1,10})(?:\.(\d{1,2}))?$/)
 return m?Number(m[1])*100+Number((m[2]||'').padEnd(2,'0')):Math.round(Number(n)*100)
}
const cash=p=>'₹'+(p/100).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})
const decimals=p=>(p/100).toFixed(2)
const checkMoney=v=>/^\d{1,10}(\.\d{1,2})?$/.test(v)
function verifyRecord(k,b,id){
 if(k==='meal'){
 if(!/^\d{1,6}$/.test(b.count))throw Error('लाभार्थी संख्या पूर्णांकात भरा.')
 if(b.amount&&!checkMoney(b.amount))throw Error('खर्च रुपयांत व जास्तीत जास्त दोन दशांशांत भरा.')
 if(b.present&&(!/^\d{1,6}$/.test(b.present)||Number(b.count)>Number(b.present)))throw Error('लाभार्थी संख्या उपस्थितीपेक्षा जास्त आहे.')
 }
 if(k==='health'){
 if(['height','weight'].some(key=>b[key]&&!(Number(b[key])>0)))throw Error('उंची व वजन शून्यापेक्षा जास्त असावे.')
 if(b.follow&&b.follow<b.date)throw Error('पुढील तपासणीची तारीख तपासा.')
 }
 if(k==='accounts'){
 if(!checkMoney(b.amount)||paise(b.amount)<=0)throw Error('धन रक्कम जास्तीत जास्त दोन दशांशांत भरा.')
 b.uniqueKey=b.receipt?JSON.stringify([b.year,b.type,canonical(b.receipt)]):null
 if(b.receipt&&get('accounts').some(x=>x.id!==id&&x.body.year===b.year&&x.body.type===b.type&&canonical(x.body.receipt)===canonical(b.receipt)))throw Error('या वर्षात हा पावती किंवा व्हाउचर क्रमांक आधी वापरला आहे.')
 }
}
function reportControls(k){
 fromDate=endDate=scope='';csvData=[]
 const choices=k==='accounts'?['जमा','खर्च']:k==='health'?['पाठपुरावा बाकी','मुदत आली','पूर्ण']:['प्राथमिक','माध्यमिक','सर्व वर्ग']
 $('.tools').insertAdjacentHTML('beforeend',`<select aria-label="गट" id="scope"><option value="">सर्व नोंदी</option>${options(choices,'')}</select><label>पासून <input id="fromDate" type="date"></label><label>पर्यंत <input id="endDate" type="date"></label>${btn('फिल्टर काढा','resetreport')}${btn('CSV डाउनलोड','export')}</div>`.replace('</div>',''))
 $('#scope').onchange=e=>{scope=e.target.value;list()}
 $('#fromDate').onchange=e=>{fromDate=e.target.value;list()}
 $('#endDate').onchange=e=>{endDate=e.target.value;list()}
}
function csvText(matrix){
 return '\uFEFF'+matrix.map(row=>row.map(cell=>{
 const v=String(cell??'')
 return '"'+(/^[\s]*[=+@-]/.test(v)&&!/^-[0-9.]+$/.test(v)?"'":'')+v.replaceAll('"','""')+'"'
 }).join(',')).join('\r\n')
}
function downloadReport(){
 if(!csvData.length)return
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([csvText(csvData)],{type:'text/csv;charset=utf-8'}))
 a.download=page+'-'+year+'-'+today()+'.csv'
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
const followStatus=d=>d.done==='होय'?'पूर्ण':!d.follow?'—':d.follow<=today()?'मुदत आली':'पाठपुरावा बाकी'
function reportView(k,records){
 const output=$('#list')
 csvData=[]
 if(fromDate&&endDate&&fromDate>endDate){output.innerHTML='<p class="warning">सुरुवातीची तारीख अंतिम तारखेपूर्वीची असावी.</p>';return}
 const eligible=records.filter(({body:d})=>!scope||(k==='health'?(scope==='पाठपुरावा बाकी'?d.follow&&d.done!=='होय':scope===followStatus(d)):scope===(k==='meal'?(d.group||'सर्व वर्ग'):d.type)))
 const a=eligible.filter(({body:d})=>(!fromDate||d.date>=fromDate)&&(!endDate||d.date<=endDate)).reverse().sort((a,b)=>a.body.date.localeCompare(b.body.date))
 const info=[year,fromDate||'सुरुवात',endDate||'अखेर',scope,grade,search].filter(Boolean).join('  •  ')
 const metrics=[],groups=new Map()
 let headers,values,subtitle='',secondary=''
 if(k==='accounts'){
 const signed=d=>(d.type==='जमा'?1:-1)*paise(d.amount)
 const start=eligible.reduce((s,{body:d})=>s+(fromDate&&d.date<fromDate?signed(d):0),0)
 let balance=start,income=0,spent=0;const months=new Map()
 headers=['दिनांक','क्रमांक','लेखाशीर्ष','तपशील','माध्यम','जमा ₹','खर्च ₹','शिल्लक ₹']
 values=a.map(({body:d})=>{
 const p=paise(d.amount),credit=d.type==='जमा'
 balance+=signed(d)
 if(credit)income+=p;else spent+=p
 const m=d.date.slice(0,7),period=months.get(m)||[0,0]
 period[credit?0:1]+=p;months.set(m,period)
 const key=d.category||'इतर',g=groups.get(key)||[0,0]
 g[credit?0:1]+=p;groups.set(key,g)
 return [d.date,d.receipt,key,d.name,d.mode,credit?decimals(p):'',credit?'':decimals(p),decimals(balance)]
 })
 metrics.push(['आरंभीची शिल्लक',cash(start)],['जमा',cash(income)],['खर्च',cash(spent)],['अंतिम शिल्लक',cash(balance)])
 subtitle='निवडलेल्या नोंदींनुसार चालू शैक्षणिक वर्षातील शिल्लक. मागील वर्षाची शिल्लक आपोआप धरली जात नाही.'
 secondary=table(['महिना','जमा','खर्च','निव्वळ'],Array.from(months,([label,[i,e]])=>[h(label),cash(i),cash(e),cash(i-e)]))+'<br>'+table(['लेखाशीर्ष','जमा','खर्च','निव्वळ'],Array.from(groups,([label,[i,e]])=>[h(label),cash(i),cash(e),cash(i-e)]))
 }else if(k==='meal'){
 let people=0,total=0,missing=0
 headers=['दिनांक','गट','मेनू','उपस्थित','लाभार्थी','खर्च ₹','प्रति लाभार्थी ₹']
 values=a.map(({body:d})=>{
 const n=Number(d.count),p=paise(d.amount)
 people+=n;total+=p;if(!d.amount)missing++
 const month=d.date.slice(0,7),g=groups.get(month)||[0,0]
 g[0]+=n;g[1]+=p;groups.set(month,g)
 return [d.date,d.group||'सर्व वर्ग',d.name,d.present,n,d.amount?decimals(p):'',n&&d.amount?decimals(Math.round(p/n)):'']
 })
 metrics.push(['भोजनाचे दिवस',new Set(a.map(r=>r.body.date)).size],['एकूण जेवणे',people],['नोंदवलेला खर्च',cash(total)],['सरासरी खर्च / जेवण',people&&!missing?cash(Math.round(total/people)):'—'])
 subtitle='एका गटासाठी एका दिवसाचा संपूर्ण मेनू एकाच नोंदीत भरा. खर्चाची लेखापाल नोंद स्वतंत्र आहे.'+(missing?' खर्च न भरलेल्या नोंदी '+missing:'')
 secondary=table(['महिना','एकूण जेवणे','नोंदवलेला खर्च'],Array.from(groups,([label,[n,p]])=>[h(label),n,cash(p)]))
 }else{
 headers=['दिनांक','विद्यार्थी','वर्ग','उंची (सेमी)','वजन (किलो)','तपासणी','पुढील तारीख','स्थिती']
 values=a.map(({body:d})=>[d.date,name(d.student),find(d.student)?.body.grade,d.height,d.weight,d.checkup,d.follow,followStatus(d)])
 metrics.push(['तपासण्या',a.length],['विद्यार्थी',new Set(a.map(r=>r.body.student)).size],['पाठपुरावा बाकी',a.filter(({body:d})=>d.follow&&d.done!=='होय').length],['मुदत आली',a.filter(r=>followStatus(r.body)==='मुदत आली').length])
 subtitle='हे अहवाल फक्त अधिकृत कर्मचाऱ्यांसाठी आहेत. डाउनलोड केलेल्या प्रती सुरक्षित ठेवा.'
 }
 csvData=[[title(k),info],...metrics,[],headers,...values]
 const rowsHTML=values.map((v,i)=>[...v.map(h),actions(a[i].id)+(k==='health'?btn('इतिहास','healthlog',a[i].body.student):k==='accounts'?btn('पावती','voucher',a[i].id):'')])
 output.innerHTML='<p>'+h(info)+'</p><div class="totals">'+metrics.map(([l,n])=>'<div><small>'+l+'</small><b>'+h(n)+'</b></div>').join('')+'</div><p>'+h(subtitle)+'</p>'+table([...headers,'कृती'],rowsHTML)+(a.length?'':'<p>नोंद आढळली नाही.</p>')+'<div class="breakdown">'+secondary+'</div>'
}
function healthHistory(id){
 const visits=get('health').filter(x=>x.body.student===id).sort((a,b)=>b.body.date.localeCompare(a.body.date))
 box.innerHTML=letterhead()+'<h2>'+h(name(id))+' • आरोग्य इतिहास</h2>'+table(['दिनांक','उंची','वजन','नोंद व सल्ला','पुढील तपासणी','स्थिती'],visits.map(({body:d})=>[displayDate(d.date),h(d.height),h(d.weight),h(d.note),displayDate(d.follow),h(followStatus(d))]))+'<div class="line">'+close+btn('छापा / PDF','print')+'</div>'
 box.showModal()
}
function voucher(id){
 const d=find(id).body
 box.innerHTML=`<article class="issued">${letterhead()}<h2>${d.type==='जमा'?'जमा पावती':'खर्च व्हाउचर'}</h2><div class="meta"><span>क्रमांक ${h(d.receipt||'—')}</span><span>${displayDate(d.date)}</span></div><dl class="entries">${[['लेखाशीर्ष',d.category],['नाव',d.party],['तपशील',d.name],['माध्यम',d.mode],['संदर्भ',d.ref],['रक्कम',cash(paise(d.amount))]].map(([l,v])=>'<div><dt>'+l+'</dt><dd>'+h(v||'—')+'</dd></div>').join('')}</dl><footer><span>लेखापाल</span><span>मुख्याध्यापक</span></footer></article><div class="line">${close}${btn('छापा / PDF','print')}</div>`
 box.showModal()
}
async function preparePhoto(file){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>12*1024*1024)throw Error('१२ MB पर्यंतचे JPG, PNG किंवा WebP छायाचित्र निवडा.')
 const src=URL.createObjectURL(file)
 try{
 const img=new Image();img.src=src;await img.decode()
 const canvas=document.createElement('canvas')
 for(const edge of [1600,1200,900,640]){
 const ratio=Math.min(1,edge/Math.max(img.naturalWidth,img.naturalHeight))
 canvas.width=Math.max(1,Math.round(img.naturalWidth*ratio));canvas.height=Math.max(1,Math.round(img.naturalHeight*ratio))
 const ctx=canvas.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(img,0,0,canvas.width,canvas.height)
 const encoded=canvas.toDataURL('image/jpeg',0.84)
 if(encoded.length<540000)return encoded
 }
 throw Error('कृपया लहान छायाचित्र निवडा.')
 }finally{URL.revokeObjectURL(src)}
}
function previewPost(form,d){
 const panel=form.querySelector('.postpreview')
 let temp=''
 function show(){
 const e=form.elements
 if(temp)URL.revokeObjectURL(temp)
 const file=e.photo.files[0]
 temp=file?URL.createObjectURL(file):''
 const src=temp||(e.removePhoto?.checked?'':d.photo)
 panel.innerHTML='<small>पूर्वदृश्य　•　'+h(e.status.value||'दृश्यता निवडा')+'</small>'+((temp||pic(src))?'<img src="'+h(src)+'" alt="पूर्वदृश्य">':'')+'<h3>'+h(e.namedItem('name').value)+'</h3><p>'+h(e.note.value)+'</p>'
 }
 form.addEventListener('input',show)
 box.addEventListener('close',()=>{if(temp)URL.revokeObjectURL(temp)},{once:true})
 show()
}
function publishingTools(){
 return `<aside class="publishbox"><div><h3>मुख्यपृष्ठावर प्रकाशित करा</h3><small>प्रकाशित नोंदी सर्वांना दिसतील. मसुदे फक्त शिक्षकांना दिसतील.</small></div><div>${['सूचना','उपक्रम','छायाचित्रे'].map(x=>btn('＋ '+x,'publish',x)).join('')}</div></aside>`
}

function filters(k){
 if(newReports.includes(k))reportControls(k)
 filter=day=month=sectionFilter=''
 const libraryPage=['books','loan'].includes(k)
 if(libraryPage){
 $('.tools').insertAdjacentHTML('beforeend','<select id="state" aria-label="स्थिती"><option value="">सर्व स्थिती</option>'+options([k==='books'?'उपलब्ध':'परत केले','उधारीवर','मुदत संपली'])+'</select>')
 $('#state').onchange=e=>{filter=e.target.value;list()}
 }
 if(['counts','category','diary'].includes(k)){
 $('.tools').insertAdjacentHTML('beforeend',`<select id="divpick" aria-label="तुकडी"><option value="">सर्व तुकड्या</option>${options([...new Set([...students(),...get('diary')].map(x=>x.body.division).filter(Boolean))])}</select><label>दिनांक <input type="date" id="day"></label>${k==='diary'?'<label>महिना <input type="month" id="month"></label>'+btn('नावानुसार हजेरी','roll','','primary'):''}`)
 $('#divpick').onchange=e=>{sectionFilter=e.target.value;list()}
 $('#day').onchange=e=>{day=e.target.value;month='';if(k==='diary')$('#month').value='';list()}
 if(k==='diary')$('#month').onchange=e=>{month=e.target.value;day=$('#day').value='';list()}
 }
}

function list(){
 const k=page,report=['counts','category'].includes(k),kind=C[k][2]?k:'admission'
 let a=get(kind).filter(({body:d})=>(kind!=='admission'||Boolean(d.archived)===(studentPage(k)&&statusFilter==='archived'))&&(!d.year||d.year===year)&&(!grade||(d.grade||find(d.student)?.body.grade)===grade)&&(studentPage(k)?matchStudent(d,search,division,statusFilter):[name(d.student),name(d.book),...Object.entries(d).filter(([f])=>!['photo','snapshot'].includes(f)).map(p=>p[1])].join(' ').toLowerCase().includes(search)))
 if(studentPage(k))a.sort((x,y)=>canonical(x.body.gr).localeCompare(canonical(y.body.gr),'mr',{numeric:true}))
 $('#list').className=report?'report':''
 if(newReports.includes(k))return reportView(k,a)
 if(k==='diary')return daily(a)
 if(k==='loan'||k==='books')return library(k,a)
 if(report){let [head,lines]=summary(a.map(x=>x.body).filter(d=>onRoll(d,day)&&(!sectionFilter||d.division===sectionFilter)),k);$('#list').innerHTML='<p>'+h(day||'सध्याची पटसंख्या')+'　'+h(grade)+' '+h(sectionFilter)+'　•　एकूण '+lines.at(-1).at(-1)+'</p>'+table(head,lines.map(l=>l.map(h)));return}
 if(k==='events')a.sort((x,y)=>x.body.date.localeCompare(y.body.date))
 const columns=k==='aadhaar'?['gr','name','aad','verified']:kind==='admission'?['gr','name','grade','division','entry','left']:fields(kind).slice(0,k==='diary'?11:4).map(x=>x[0])
 const heads=columns.map(c=>fields(kind).find(x=>x[0]===c)[1].replace('*',''))
if(k==='publication'){
 $('#list').innerHTML='<p>प्रकाशित '+a.filter(r=>r.body.status==='प्रकाशित').length+'　•　मसुदे '+a.filter(r=>r.body.status!=='प्रकाशित').length+'</p>'+table(['दिनांक','विभाग','शीर्षक','दृश्यता','कृती'],a.map(({id,body:d})=>[displayDate(d.date),h(d.type),h(d.name),h(d.status),btn(d.status==='प्रकाशित'?'मसुदा करा':'प्रकाशित करा','togglepost',id)+actions(id)]))
 return
}
const balance=''
 $('#list').innerHTML='<p>नोंदी '+a.length+balance+'</p>'+table([...heads,'कृती'],a.map(({id,body:d})=>[...columns.map(c=>h(['student','book'].includes(c)?name(d[c]):c==='aad'&&d.aad?'•••• '+d.aad.slice(-4):d[c])),d.archived&&kind==='admission'?btn('परत आणा','archive',id,'primary'):btn('पहा','view',id)+btn('बदला','edit',id)+(k==='aadhaar'?'':btn('हटवा','delete',id,'danger'))]))+(a.length?'':'<p>नोंद आढळली नाही.</p>')
}
const close=btn('बंद करा','close')
function editor(k,r,student,book,postType){
 if(k==='diary'&&r?.body.marks)return rollcall(r)
 const d=r?.body||{date:k==='diary'&&day?day:today(),year,student,book,type:postType,status:k==='publication'?'मसुदा':undefined,grade:k==='diary'?grade:'',division:k==='diary'?sectionFilter:''}
 const fs=fields(k).filter(([f])=>page!=='aadhaar'||['aad','verified'].includes(f))
 const render=([f,l,t])=>{
 const prop='name="'+f+'" '+(l.includes('*')?'required':''),v=d[f]||''
 const refs=f==='student'?students().filter(x=>x.body.year===year&&!x.body.archived||x.id===v):f==='book'?get('books').filter(x=>!currentLoan(x.id)||x.id===v):null
 const element=refs?`<select ${prop}><option value="">निवडा</option>${refs.map(x=>`<option value="${x.id}" ${x.id===v?'selected':''}>${h(name(x.id))}</option>`).join('')}</select>`:t?.includes(',')?`<select ${prop}><option value="">निवडा</option>${options(t.split(','),v)}</select>`:t==='file'?`<input type="file" accept="image/png,image/jpeg,image/webp" ${prop}>${k==='publication'?'१२ MB पर्यंत • आकार आपोआप कमी होईल':'४०० KB पर्यंत'}`:f==='note'?`<textarea ${prop}>${h(v)}</textarea>`:`<input type="${t||'text'}" ${prop} value="${h(v)}" ${t==='number'?'min="0" step="any"':''}>`
 return '<label>'+l+element+'</label>'

 }
 const full=k==='admission'&&page!=='aadhaar'
 const inputs=full?formBlocks(fs,render):'<div class="grid">'+fs.map(render).join('')+'</div>'
 box.innerHTML=`<form class="editform"><div class="line"><h2>${full&&r?'विद्यार्थी माहिती बदला':title(page==='aadhaar'?page:k)}</h2>${close}</div>${page==='aadhaar'?h(d.name):''}${full?'<p>* आवश्यक माहिती • क्रमांक मराठी किंवा इंग्रजी अंकांत लिहू शकता.</p>':''}${inputs}${k==='publication'?((d.photo?'<label><input class="removePhoto" type="checkbox" name="removePhoto"> जुने छायाचित्र काढा</label>':'')+'<div class="postpreview"></div>'):''}<div class="savebar"><output aria-live="polite"></output><button class="primary">जतन करा</button></div></form>`
 if(!box.open)box.showModal();box.scrollTop=0
 if(full){
 const dob=box.querySelector('[name="dob"]'),words=box.querySelector('[name="words"]')
 if(dob&&words&&typeof dob.value==='string'){
 if(!words.value)words.value=dateWords(dob.value)
 dob.onchange=()=>{words.value=dateWords(dob.value)}
 }
 }
 if(k==='publication')previewPost(box.querySelector('form'),d)
 box.querySelector('form').onsubmit=async e=>{
 e.preventDefault();let f=e.target,submit=e.submitter;submit.disabled=true
 try{
 const b={...r?.body,...Object.fromEntries(new FormData(f))}
 for(let key in b)if(typeof b[key]==='string')b[key]=b[key].trim()
 if(fs.some(([key,l])=>l.includes('*')&&!b[key]))throw Error('आवश्यक माहिती भरा.')
 if(b.photo instanceof File){
 const file=b.photo;b.photo=d.photo||''
 if(k==='publication'){if(b.removePhoto)b.photo='';delete b.removePhoto;if(file.size)b.photo=await preparePhoto(file)}
 else if(file.size){if(file.size>409600||!/^image\/(jpeg|webp|png)$/.test(file.type))throw Error('४०० KB पर्यंतचे छायाचित्र निवडा.')
 b.photo=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file)})}}
 if(k==='publication'&&!b.note&&!b.photo&&['उपक्रम','सूचना'].includes(b.type))throw Error('मजकूर किंवा छायाचित्र जोडा.')
 if(k==='publication'&&b.status==='प्रकाशित'&&!confirm('ही माहिती व छायाचित्र सर्वांना दिसेल. प्रकाशनास परवानगी आहे का?'))return
 if(k==='publication'&&b.type==='छायाचित्रे'&&!b.photo)throw Error('छायाचित्र निवडा.')
 if(k==='admission')checkAdmission(b,students(),r?.id,today())
 if(k==='books'){
 if(get('books').some(x=>x.id!==r?.id&&canonical(x.body.code)===canonical(b.code)))throw Error('पुस्तक क्रमांक आधी वापरला आहे.')
 b.uniqueKey=canonical(b.code)
 }
 if(k==='diary'){b.year=d.year||year;validateDiary(b,r?.id)}
 if(k==='loan'){
 if(b.due&&b.due<b.date)throw Error('परताव्याची मुदत तपासा.')
 if(!b.back&&currentLoan(b.book)&&currentLoan(b.book).id!==r?.id)throw Error('पुस्तक आधीच उधारीवर आहे.')
 if(b.back&&b.back<b.date)throw Error('परत दिनांक तपासा.')
 b.uniqueKey=b.back?null:b.book}
 if(certs.includes(k)){
 if(verified)b.school={...profile}
 b.uniqueKey=b.year+'/'+b.no
 const s=find(b.student).body
 if(k==='leaving'&&(!s.left||!s.reason||!s.last))throw Error('जनरल रजिस्टरमध्ये प्रथम शाळा सोडल्याचा दिनांक, इयत्ता व कारण भरा.')
 const keys=k==='leaving'?'gr sid uid aad name mother nation lang religion caste sub place dob words prior entry first progress conduct left last since reason note':k==='bonafide'?'gr name grade division mother dob words religion caste place sid aad photo':k==='idcard'?'gr name grade division dob phone address photo':'gr name grade division'
 b.snapshot=Object.fromEntries(keys.split(' ').map(key=>[key,s[key]||'']))
 }
 if(['diary','health','learning','meal','events','accounts','inspection'].includes(k))b.year=d.year||year
 if(newReports.includes(k))verifyRecord(k,b,r?.id)
 await api('save',{kind:k,id:r?.id,rev:r?.rev,body:b})
 box.close();if(b.year)year=b.year
 if(certs.includes(k)){await reload(k);const saved=get(k).find(x=>x.body.uniqueKey===b.uniqueKey);if(saved)view(saved);return}
 await reload(k==='admission'?(page==='aadhaar'?'aadhaar':'register'):k)
 }catch(err){if(box.open)box.querySelector('output').textContent=err.message;else alert(err.message)}finally{submit.disabled=false}
 }
}
async function reload(k){let data=await api('list');if(active){rows=data;go(k)}}
function view({kind:k,body:d,id}){
 const cert=certs.includes(k),s=d.snapshot||d
 const detail=(kind,obj)=>fields(kind).filter(([key])=>key!=='photo'&&obj[key]&&!(cert&&key==='student')).map(([key,l])=>'<div>'+h(l.replace('*',''))+'　<b>'+h(['student','book'].includes(key)?name(obj[key]):obj[key])+'</b></div>').join('')
 const roll=d.marks?table(['विद्यार्थी','स्थिती'],Object.entries(d.marks).map(([id,v])=>[h(name(id)),v==='P'?'उपस्थित':'अनुपस्थित'])):''
 const plain=`<div class="paper">${letterhead()}<h2>${title(k==='admission'?'register':k)}</h2>${pic(s.photo)?'<img class="portrait" src="'+h(s.photo)+'">':''}${k==='admission'?studentInfo(d):detail(k,d)}${roll}<footer>मुख्याध्यापक</footer></div>`
 box.innerHTML=(cert?certificate(k,d):plain)+`<div class="line">${close}${btn('छापा / PDF','print')}${k==='admission'?certs.map(c=>btn(title(c),'issue',c)).join(''):''}</div>`
 box.dataset.ref=id;box.showModal();box.scrollTop=0
}
function linkedTo(id){
 return rows.filter(x=>x.id!==id&&(x.parent===id||x.body.student===id||x.body.book===id||
  (x.kind==='diary'&&Object.hasOwn(x.body.marks||{},id))))
}
function explainLinks(record,links){
 const archive=record.kind==='admission'&&!record.body.archived
 box.innerHTML=`<div class="line"><h2>जोडलेल्या नोंदी</h2>${close}</div>
 <p><b>${h(name(record.id))}</b> ही नोंद हटवलेली नाही. खालील नोंदी जोडलेल्या आहेत.</p>
 ${table(['विभाग','दिनांक','क्रमांक / वर्ग','कृती'],links.map(x=>[h(C[x.kind]?.[0]||x.kind),displayDate(x.body.date),h(x.body.no||x.body.grade||'—'),btn('पहा','linked',x.id)]))}
 ${archive?'<p>संग्रहित केल्यास विद्यार्थी नियमित यादीत व पटसंख्येत दिसणार नाही. जोडलेल्या नोंदी आणि रजिस्टर क्रमांक जतन होतील. जनरल रजिस्टरमधील “संग्रहित” पर्यायातून नोंद परत आणता येईल.</p>'+btn('संग्रहित करा','archive',record.id,'primary'):''}`
 box.showModal();box.scrollTop=0
}
async function changeArchive(id){
 const r=find(id)
 if(!r||r.kind!=='admission')return
 const archived=!r.body.archived
 if(!confirm(name(id)+(archived?' ही नोंद संग्रहित करायची आहे का?':' ही नोंद परत आणायची आहे का?')))return
 await api('save',{kind:r.kind,id,rev:r.rev,body:{...r.body,archived}})
 box.close();await reload('register')
}
async function removeRecord(id){
 const record=find(id)
 if(!record)return
 const links=linkedTo(id)
 if(links.length)return explainLinks(record,links)
 const label=record.kind==='admission'?name(id):title(record.kind)
 if(!confirm(label+' — ही नोंद कायमची हटवायची आहे का?'))return
 const dest=page==='admission'?'register':page
 try{await api('delete',{id,rev:record.rev})}
 catch(err){
 if(err.status!==409)throw err
 await reload(dest)
 const latest=find(id),now=linkedTo(id)
 if(latest&&now.length)return explainLinks(latest,now)
 if(!latest)return alert('ही नोंद यादीत नाही. यादी अद्ययावत केली आहे.')
 throw err
 }
 await reload(dest)
}

document.addEventListener('click',async e=>{
 const a=e.target.closest('button')?.dataset;if(!a)return
 try{
 if('clear'in a){grade=division=statusFilter=search='';for(const id of ['query','division','enrol','grade'])$('#'+id).value='';list()}
 if(active){
 if('refresh'in a)await reload('home')
 if('audit'in a)await audit(Number(a.audit))
 if('import'in a)bulkDialog()
 if('template'in a)downloadSheet('Student-Import',[sheetHeaders()])
 if('sheet'in a)exportList()
 if('promote'in a)promoteDialog()
 if(a.gradechart){go('counts');grade=$('#grade').value=a.gradechart;day=$('#day').value=today();list()}
 if(a.daychart){go('diary');day=$('#day').value=a.daychart;list()}
 }
 if(a.go&&active)go(a.go)
 if('close'in a)box.close()
 if('profile'in a&&available)schoolEditor()
 if('menu'in a)$('.public nav').classList.toggle('open')
 if('retry'in a)await publicStart()
 if('photo'in a){
 const src=a.photo==='school'?'school.webp':posts[Number(a.photo)]?.photo
 if(src==='school.webp'||pic(src)){box.innerHTML=close+'<img class="enlarge" alt="छायाचित्र" src="'+src+'">';box.showModal()}
 }
 if('exit'in a){csvData=[];active=false;box.close();rows=[];root.innerHTML='';try{await api('logout')}finally{history.replaceState(null,'','/');await publicStart()}}
 if('print'in a)window.print()
 if(a.lend)editor('loan',null,null,a.lend)
 if(a.history)historyOf(a.history)
 if('roll'in a)rollcall()
 if(a.returnbook){
 const r=find(a.returnbook)
 if(today()<r.body.date)throw Error('पुस्तक दिल्याचा दिनांक तपासा.')
 if(confirm(name(r.body.book)+' आज परत मिळाले का?')){
 await api('save',{kind:'loan',id:r.id,rev:r.rev,body:{...r.body,back:today(),uniqueKey:null}})
 await reload(page)}
 }
 if(a.togglepost){
 const r=find(a.togglepost)
 if(r?.kind!=='publication')return
 const status=r.body.status==='प्रकाशित'?'मसुदा':'प्रकाशित'
 if(status==='प्रकाशित'&&r.body.type==='छायाचित्रे'&&!pic(r.body.photo))throw Error('छायाचित्र जोडा.')
 if(confirm(status==='प्रकाशित'?'ही नोंद व तिचे छायाचित्र सर्वांना दाखवण्याची परवानगी आहे का?':'सार्वजनिक पानावरून ही नोंद काढायची का?')){
 await api('save',{kind:r.kind,id:r.id,rev:r.rev,body:{...r.body,status}})
 await reload('publication')
 }
 }
 if(a.publish)editor('publication',null,null,null,a.publish)
 if(a.voucher)voucher(a.voucher)
 if(a.healthlog)healthHistory(a.healthlog)
 if('resetreport'in a)go(page)
 if('export'in a)downloadReport()
 if(a.new)editor(a.new)
 if(a.edit){let r=find(a.edit);editor(r.kind,r)}
 if(a.view)view(find(a.view))
 if(a.issue){box.close();editor(a.issue,null,box.dataset.ref)}
 if(a.linked){box.close();view(find(a.linked))}
 if(a.archive)await changeArchive(a.archive)
 if(a.delete)await removeRecord(a.delete)
 }catch(err){alert(err.message)}
})
window.addEventListener('hashchange',route)
window.addEventListener('focus',()=>{
 if(!active&&!box.open&&document.querySelector('header.public')&&!loading){
 loading=true
 const prior=window.scrollY
 publicStart().finally(()=>{loading=false;if(!active)window.scrollTo(0,prior)})
 }
})
let lastAction=Date.now()
for(const event of ['keydown','pointerdown','touchstart'])document.addEventListener(event,()=>lastAction=Date.now())
if(globalThis.setInterval)setInterval(async()=>{
 if(active&&Date.now()-lastAction>=15*60*1000){
 active=false;rows=[];csvData=[];box.close();root.innerHTML=''
 try{await api('logout')}finally{history.replaceState(null,'','/');await publicStart()}
 }
},15000)
if(cloud&&/access_token=|error=/.test(location.hash)){
 login()
 const params=new URLSearchParams(location.hash.slice(1))
 history.replaceState(null,'','/')
 const token=params.get('access_token')
 if(params.get('type')==='recovery'&&token){
 const form=$('form')
 form.innerHTML='<h2>नवीन संकेतशब्द</h2><label>किमान १२ अक्षरे<input type="password" name="password" minlength="12" required autocomplete="new-password"></label><label>पुन्हा टाका<input type="password" name="repeat" required autocomplete="new-password"></label><button>संकेतशब्द बदला</button><output></output>'
 form.onsubmit=async e=>{
 e.preventDefault()
 const password=form.elements.password.value
 if(password!==form.elements.repeat.value){form.querySelector('output').textContent='संकेतशब्द जुळत नाहीत.';return}
 try{await api('reset',{token,password});login();$('output').textContent='संकेतशब्द बदलला. पुन्हा प्रवेश करा.'}
 catch(err){form.querySelector('output').textContent=err.message}
 }
 }else if(params.has('error'))$('output').textContent='दुवा अवैध आहे किंवा कालबाह्य झाला. पुन्हा विनंती करा.'
}
 else publicStart()
