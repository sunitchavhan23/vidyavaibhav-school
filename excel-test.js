import assert from 'node:assert/strict'
import {workbook,unpack} from './web/excel.js'
const sample=workbook([['नोंद','नाव'],['00001','विद्या & शाळा'],['=2+2','<script>']])
const sheets=await unpack(sample)
const xml=await sheets.get('xl/worksheets/sheet1.xml')()
assert.match(xml,/00001/)
assert.match(xml,/विद्या &amp; शाळा/)
assert.match(xml,/&lt;script&gt;/)
assert.doesNotMatch(xml,/<f>/)
await assert.rejects(unpack(new Blob(['invalid'])))
console.log('PASS Excel output, literal text and ZIP validation')
