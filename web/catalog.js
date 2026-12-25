const admission='gr:जनरल रजिस्टर क्र.*|name:विद्यार्थ्याचे संपूर्ण नाव*|grade:इयत्ता*|division:तुकडी|year:शैक्षणिक वर्ष*|sex:लिंग*:मुलगा,मुलगी,इतर|group:प्रवर्ग*:ST,SC,SBC,OBC,OPEN,OTHER|sid:स्टुडंट आयडी|uid:यूआयडी (आधार नसल्यास)|aad:आधार क्रमांक|verified:आधार पडताळणी:प्रलंबित,पूर्ण|mother:आईचे नाव|nation:राष्ट्रीयत्व|lang:मातृभाषा|religion:धर्म|caste:जात|sub:पोटजात|place:जन्मस्थळ|dob:जन्म दिनांक:date|words:जन्म दिनांक अक्षरी|prior:पूर्वीची शाळा व इयत्ता|entry:प्रवेश दिनांक:date|first:प्रवेश इयत्ता|parent:पालकांचे नाव|phone:मोबाईल क्रमांक|address:पत्ता|pin:पिनकोड|bank:बँक व शाखा|account:खाते क्रमांक|ifsc:IFSC|progress:अभ्यासातील प्रगती|conduct:वर्तणूक|left:शाळा सोडल्याचा दिनांक:date|last:शाळा सोडल्याची इयत्ता|since:इयत्तेत केव्हापासून|reason:शाळा सोडण्याचे कारण|note:शेरा|date:नोंद दिनांक:date|photo:छायाचित्र:file'
const cert='student:विद्यार्थी*|no:दाखला क्रमांक*|date:दिनांक*:date|year:शैक्षणिक वर्ष*'
export const catalog={
 admission:['प्रवेश अर्ज','नवीन विद्यार्थी नोंदणी',admission],
 search:['विद्यार्थी शोध','नाव, वर्ग किंवा नोंदणी क्रमांक'],
 register:['जनरल रजिस्टर','प्रवेश व शाळा सोडल्याच्या नोंदी'],
 bonafide:['बोनाफाईड प्रमाणपत्र','शाळेतील नियमित शिक्षणाचा दाखला',cert+'|purpose:कारण'],
 leaving:['शाळा सोडल्याचा दाखला','शाळा सोडण्याची नोंद व दाखला',cert+'|remark:विशेष शेरा'],
 books:['ग्रंथालय','पुस्तकांची नोंद व देवघेव','code:पुस्तक क्रमांक*|name:पुस्तकाचे नाव*|author:लेखक|publisher:प्रकाशक|price:किंमत:number|date:दिनांक:date|type:साहित्य प्रकार'],
 staff:['शिक्षक व शिक्षकेतर कर्मचारी','पद व संपर्क माहिती','name:नाव*|role:पद*:मुख्याध्यापक,सहायक शिक्षक,शिक्षकेतर कर्मचारी,ग्रंथपाल,शिपाई,इतर|phone:संपर्क|date:रुजू दिनांक:date|note:पात्रता'],
 meal:['पोषण आहार','दैनंदिन मेनू व लाभार्थी','date:दिनांक*:date|name:संपूर्ण मेनू*|group:वर्ग गट:सर्व वर्ग,प्राथमिक,माध्यमिक|present:उपस्थित विद्यार्थी:number|count:लाभार्थी*:number|amount:खर्च (₹):number|grain:वापरलेले धान्य (किलो):number|cook:जबाबदार व्यक्ती|note:शेरा'],
 counts:['विद्यार्थी संख्या','वर्गानुसार मुलगे व मुली'],
 diary:['दैनंदिनी','उपस्थिती व दैनंदिन बदल','date:दिनांक*:date|grade:इयत्ता*|division:तुकडी|pb:उपस्थित मुले*:number|pg:उपस्थित मुली*:number|ab:अनुपस्थित मुले*:number|ag:अनुपस्थित मुली*:number|nb:नवीन मुले:number|ng:नवीन मुली:number|lb:शाळा सोडलेली मुले:number|lg:शाळा सोडलेल्या मुली:number|po:उपस्थित इतर:number|ao:अनुपस्थित इतर:number|no:नवीन इतर:number|lo:सोडलेले इतर:number|note:घटना व शेरा'],
 aadhaar:['विद्यार्थी आधार कार्ड','आधार नोंद व पडताळणी'],
 attempt:['प्रथम प्रयत्न प्रमाणपत्र','परीक्षेचा निकाल व बैठक क्रमांक',cert+'|seat:बैठक क्रमांक*|exam:परीक्षेचा महिना व वर्ष*|marks:मिळालेले गुण*'],
 events:['शालेय दिनदर्शिका व उपक्रम नियोजन','दिनांक व जबाबदारी','date:दिनांक*:date|name:उपक्रम*|person:जबाबदार शिक्षक|note:नियोजन'],
 sport:['क्रीडा प्रमाणपत्र','स्पर्धा व पारितोषिक',cert+'|sport:खेळ*|level:स्पर्धेचा स्तर*|rank:क्रमांक किंवा सहभाग*'],
 learning:['वर्गनिहाय ज्ञाननिश्चिती विद्यार्थी','विषयानुसार शैक्षणिक प्रगती','student:विद्यार्थी*|subject:विषय*|level:अध्ययन स्तर*|date:दिनांक*:date|marks:गुण|note:पुढील कृती'],
 character:['चारित्र्य प्रमाणपत्र','वर्तन व चारित्र्य',cert+'|quality:चारित्र्य व वर्तन*'],
 health:['आरोग्य नोंद','विद्यार्थी तपासणी व सल्ला','student:विद्यार्थी*|date:दिनांक*:date|height:उंची (सेमी):number|weight:वजन (किलो):number|checkup:तपासणीचा प्रकार:नियमित,दंत,दृष्टी,इतर|examiner:तपासणी करणारे|follow:पुढील तपासणी:date|done:पाठपुरावा पूर्ण:नाही,होय|note:तपासणी व सल्ला*'],
 accounts:['लेखापाल','जमा, खर्च व शिल्लक','date:दिनांक*:date|type:व्यवहार*:जमा,खर्च|amount:रक्कम*:number|name:तपशील*|receipt:पावती किंवा व्हाउचर क्रमांक|category:लेखाशीर्ष:शुल्क,अनुदान,देणगी,पोषण आहार,शैक्षणिक साहित्य,देखभाल,वीज व पाणी,वेतन,इतर|party:देणारे किंवा घेणारे|mode:माध्यम:रोख,बँक,UPI,धनादेश,इतर|ref:व्यवहार संदर्भ|note:शेरा'],
 idcard:['विद्यार्थी ओळखपत्र','फोटोसह ओळखपत्र',cert],
 category:['प्रवर्गनिहाय विद्यार्थी संख्या','इयत्ता व सामाजिक प्रवर्ग'],
 inspection:['दैनिक शालेय कामकाज तपासणी','पूर्ण व प्रलंबित कामे','date:दिनांक*:date|name:काम*|person:जबाबदार शिक्षक*|status:स्थिती*:पूर्ण,प्रलंबित|note:शेरा'],
 loan:['पुस्तक देवघेव','उधारी व परतावा','book:पुस्तक*|student:विद्यार्थी*|date:दिल्याचा दिनांक*:date|due:अपेक्षित परतावा:date|back:परत दिनांक:date'],
 about:['शाळेबद्दल','संस्था व पदाधिकारी','name:संस्थेचे नाव*|address:पत्ता*|role:पद*|person:पदाधिकारी*|phone:संपर्क'],
 notice:['सूचना','शालेय सूचना फलक','date:दिनांक*:date|name:शीर्षक*|note:सूचना*']}
export const certificates=['bonafide','leaving','attempt','sport','character','idcard']
export const fields=k=>catalog[k][2].split('|').map(f=>f.split(':'))
export const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export function summary(rows,key){
 const groups=key==='counts'?['मुलगा','मुलगी','इतर']:['ST','SC','SBC','OBC','OPEN','OTHER']
 const grades=[...new Set(rows.map(r=>r.grade))].sort((a,b)=>a.localeCompare(b,'mr',{numeric:true}))
 return [['इयत्ता',...groups,'एकूण'],[...grades,null].map(g=>{
 const a=rows.filter(r=>!g||r.grade===g)
 return [g||'एकूण',...groups.map(v=>a.filter(r=>r[key==='counts'?'sex':'group']===v).length),a.length]
 })]
}
catalog.publication=['संकेतस्थळ प्रकाशन','फक्त प्रकाशित माहिती सर्वांना दिसेल','type:विभाग*:सूचना,उपक्रम,दिनदर्शिका,छायाचित्रे,शाळेबद्दल,संस्थेबद्दल,समिती,शिक्षक,संपर्क,मनोगत|name:शीर्षक किंवा नाव*|status:दृश्यता*:मसुदा,प्रकाशित|date:दिनांक*:date|note:सार्वजनिक मजकूर|photo:प्रकाशनास मंजूर छायाचित्र:file']

export const digits=value=>String(value??'').replace(/[०-९]/g,d=>'०१२३४५६७८९'.indexOf(d))
export const canonical=value=>digits(value).trim().normalize('NFC').toLowerCase()
export function checkAdmission(b,existing,id,today){
 const key=canonical(b.gr)
 const linked=!!id&&(b.student||existing.some(r=>r.body.student===id))
 const prior=existing.find(r=>r.id===id)?.body
 if(linked&&prior&&(canonical(prior.gr)!==key||prior.year!==b.year))throw Error('वर्गोन्नती केलेल्या नोंदीचे वर्ष व रजिस्टर क्रमांक कायम ठेवा.')
 if(!key||existing.some(r=>r.id!==id&&canonical(r.body.gr)===key&&(!linked||r.body.year===b.year)))throw Error('जनरल रजिस्टर क्रमांक आधीच नोंदवला आहे. विद्यार्थी शोध वापरा.')
 if(b.dob&&b.dob>today)throw Error('जन्म दिनांक भविष्यातील असू शकत नाही.')
 if(b.dob&&b.entry&&b.entry<=b.dob)throw Error('प्रवेश दिनांक जन्मानंतरचा असावा.')
 if(b.left&&b.left<(b.entry||b.dob||''))throw Error('शाळा सोडण्याचा दिनांक तपासा.')
 const previous=existing.find(r=>r.id===id)?.body
 for(const [k,n,l] of [['aad',12,'आधार क्रमांक'],['pin',6,'पिनकोड'],['phone',10,'मोबाईल क्रमांक']]){
 if(!b[k]||previous?.[k]===b[k])continue
 let v=digits(b[k]).replace(/[ -]/g,'')
 if(k==='phone')v=v.replace(/^\+91/,'')
 if(!/^\d+$/.test(v)||v.length!==n)throw Error(l+' '+n+' अंकी असावा.')
 b[k]=v
 }
 b.uniqueKey=b.student&&prior?prior.uniqueKey:key
}
export function matchStudent(d,q,division,status){
 if(division&&d.division!==division)return false
 if(status==='active'&&d.left||status==='left'&&!d.left)return false
 const text=canonical([d.gr,d.name,d.sid,d.parent,d.mother,d.phone,d.grade,d.division].join(' '))
 return canonical(q).split(/\s+/).every(word=>text.includes(word))
}

const numerals='शून्य एक दोन तीन चार पाच सहा सात आठ नऊ दहा अकरा बारा तेरा चौदा पंधरा सोळा सतरा अठरा एकोणीस वीस एकवीस बावीस तेवीस चोवीस पंचवीस सव्वीस सत्तावीस अठ्ठावीस एकोणतीस तीस एकतीस बत्तीस तेहतीस चौतीस पस्तीस छत्तीस सदतीस अडतीस एकोणचाळीस चाळीस एकेचाळीस बेचाळीस त्रेचाळीस चव्वेचाळीस पंचेचाळीस सेहेचाळीस सत्तेचाळीस अठ्ठेचाळीस एकोणपन्नास पन्नास एकावन्न बावन्न त्रेपन्न चौपन्न पंचावन्न छप्पन्न सत्तावन्न अठ्ठावन्न एकोणसाठ साठ एकसष्ट बासष्ट त्रेसष्ट चौसष्ट पासष्ट सहासष्ट सदुसष्ट अडुसष्ट एकोणसत्तर सत्तर एकाहत्तर बहात्तर त्र्याहत्तर चौऱ्याहत्तर पंचाहत्तर शहात्तर सत्याहत्तर अठ्ठ्याहत्तर एकोणऐंशी ऐंशी एक्याऐंशी ब्याऐंशी त्र्याऐंशी चौऱ्याऐंशी पंच्याऐंशी शहाऐंशी सत्त्याऐंशी अठ्ठ्याऐंशी एकोणनव्वद नव्वद एक्याण्णव ब्याण्णव त्र्याण्णव चौऱ्याण्णव पंच्याण्णव शहाण्णव सत्त्याण्णव अठ्ठ्याण्णव नव्याण्णव'.split(' ')
const monthsMR='जानेवारी फेब्रुवारी मार्च एप्रिल मे जून जुलै ऑगस्ट सप्टेंबर ऑक्टोबर नोव्हेंबर डिसेंबर'.split(' ')
export function dateWords(iso){
 if(!/^\d{4}-\d\d-\d\d$/.test(iso))return ''
 const [y,m,d]=iso.split('-').map(Number)
 if(y<1000||m<1||m>12||d<1||d>new Date(Date.UTC(y,m,0)).getUTCDate())return ''
 const century=y<2000?numerals[Math.floor(y/100)]+'शे':numerals[Math.floor(y/1000)]+' हजार'+(y%1000>=100?' '+numerals[Math.floor(y/100)%10]+'शे':'')
 return [numerals[d],monthsMR[m-1],century,y%100?numerals[y%100]:''].filter(Boolean).join(' ')
}
export function nextGrade(value){
 const match=digits(value).trim().match(/^(\d{1,2})\s*(?:वी|री|ली|रा|था|वा|व्या)?$/)
 if(!match||Number(match[1])<1||Number(match[1])>=10)return ''
 const n=String(Number(match[1])+1)
 return (/[०-९]/.test(value)?n.replace(/\d/g,d=>'०१२३४५६७८९'[d]):n)+(/वी$/.test(value)?'वी':'')
}
