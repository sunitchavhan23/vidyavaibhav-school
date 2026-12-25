// Minimal XLSX interchange: one worksheet, literal strings, no formula execution.
const enc=new TextEncoder(),dec=new TextDecoder()
const xml=x=>String(x??'').replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
const col=i=>i<26?String.fromCharCode(65+i):col(Math.floor(i/26)-1)+col(i%26)
const u16=x=>[x&255,(x>>>8)&255],u32=x=>[...u16(x),...u16(x>>>16)]
function crc(bytes){
 let c=-1
 for(const b of bytes){c^=b;for(let j=0;j<8;j++)c=(c>>>1)^((c&1)?0xedb88320:0)}
 return (~c)>>>0
}
function zip(files){
 let offset=0,central=[],data=[]
 for(const [name,raw] of Object.entries(files)){
 const b=enc.encode(raw),n=enc.encode(name)
 const header=[20,0,0,0,0,0,0,0,33,0,...u32(crc(b)),...u32(b.length),...u32(b.length),...u16(n.length),0,0]
 const lead=new Uint8Array([80,75,3,4,...header,...n])
 data.push(lead,b)
 central.push(80,75,1,2,20,0,...header,...Array(10).fill(0),...u32(offset),...n)
 offset+=lead.length+b.length
 }
 const count=u16(Object.keys(files).length)
 return new Blob([...data,new Uint8Array([...central,80,75,5,6,0,0,0,0,...count,...count,...u32(central.length),...u32(offset),0,0])],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'})
}
export function workbook(matrix){
 const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main',rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships'
 const relationship=(target,type)=>`<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${rel}/${type}" Target="${target}"/></Relationships>`
 const width=Math.max(...matrix.map(r=>r.length),1)
 const content=matrix.map((row,i)=>'<row r="'+(i+1)+'">'+row.map((v,j)=>typeof v==="number"&&Number.isFinite(v)?`<c r="${col(j)}${i+1}"><v>${v}</v></c>`:`<c r="${col(j)}${i+1}" t="inlineStr"><is><t xml:space="preserve">${xml(v)}</t></is></c>`).join('')+'</row>').join('')
 return zip({
 '[Content_Types].xml':'<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
 '_rels/.rels':relationship('xl/workbook.xml','officeDocument'),
 'xl/_rels/workbook.xml.rels':relationship('worksheets/sheet1.xml','worksheet'),
 'xl/workbook.xml':`<workbook xmlns="${ns}" xmlns:r="${rel}"><sheets><sheet name="Register" sheetId="1" r:id="rId1"/></sheets></workbook>`,
 'xl/worksheets/sheet1.xml':`<worksheet xmlns="${ns}"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="${width}" width="28" customWidth="1"/></cols><sheetData>${content}</sheetData></worksheet>`
 })
}
export function downloadSheet(name,matrix){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(workbook(matrix));a.download=name+'.xlsx';a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function check(ok){if(!ok)throw Error('वैध .xlsx नमुना वापरा. सूत्रे, पासवर्ड व मोठ्या फाईल्स मान्य नाहीत.')}
export async function unpack(file){
 check(file.size<=6*1024*1024)
 const b=new Uint8Array(await file.arrayBuffer()),v=new DataView(b.buffer)
 const r=i=>v.getUint16(i,true),n=i=>v.getUint32(i,true)
 let end=b.length-22
 while(end>=0&&n(end)!==0x06054b50)end--
 check(end>=0&&r(end+10)<200)
 let off=n(end+16),used=0
 const parts=new Map()
 for(let i=0;i<r(end+10);i++){
 check(n(off)===0x02014b50&&!(r(off+8)&1))
 const key=dec.decode(b.subarray(off+46,off+46+r(off+28)))
 const start=n(off+42),length=n(off+20),size=n(off+24),method=r(off+10),checksum=n(off+16)
 parts.set(key,async()=>{
 check(n(start)===0x04034b50&&[0,8].includes(method)&&(used+=size)<=16000000)
 const pos=start+30+r(start+26)+r(start+28)
 let bytes=b.subarray(pos,pos+length)
 if(method===8){
 const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader()
 bytes=new Uint8Array(size);let written=0
 while(true){const {value,done}=await reader.read();if(done)break
 if(written+value.length>size){await reader.cancel();check(false)}
 bytes.set(value,written);written+=value.length}
 check(written===size)
 }
 check(bytes.length===size&&crc(bytes)===checksum)
 return dec.decode(bytes)
 })
 off+=46+r(off+28)+r(off+30)+r(off+32)
 }
 return parts
}
export async function readSheet(file){
 const parts=await unpack(file)
 async function parse(key){
 check(parts.has(key));const source=await parts.get(key)()
 check(!/<!DOCTYPE|<!ENTITY/i.test(source))
 const doc=new DOMParser().parseFromString(source,'application/xml')
 check(!doc.querySelector('parsererror'));return doc
 }
 const book=await parse('xl/workbook.xml'),sheet=book.querySelector('sheet')
 check(sheet)
 const rid=sheet.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id')
 const link=[...(await parse('xl/_rels/workbook.xml.rels')).querySelectorAll('Relationship')].find(e=>e.getAttribute('Id')===rid)
 check(link)
 const path=link.getAttribute('Target')
 const doc=await parse(path.startsWith('/')?path.slice(1):'xl/'+path)
 const strings=parts.has('xl/sharedStrings.xml')?[...(await parse('xl/sharedStrings.xml')).querySelectorAll('si')].map(e=>e.textContent):[]
 const rows=[...doc.querySelectorAll('sheetData row')]
 check(rows.length>0&&rows.length<=501&&!doc.querySelector('f'))
 return rows.map(row=>{
 const fields=[]
 for(const c of row.querySelectorAll('c')){
 const letters=c.getAttribute('r')?.match(/^[A-Z]+/)?.[0]
 check(letters)
 const j=[...letters].reduce((n,x)=>26*n+x.charCodeAt(0)-64,0)-1
 check(j<100)
 const type=c.getAttribute('t'),value=c.querySelector('v')?.textContent||''
 check(type!=='e')
 fields[j]=String(type==='inlineStr'?c.querySelector('is')?.textContent||'':type==='s'?strings[Number(value)]??'':value).trim()
 }
 return fields
 })
}
