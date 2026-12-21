import {createServer} from 'vite'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const s=await createServer({server:{middlewareMode:true,hmr:false},appType:'custom'})
const original=globalThis.fetch
try{
 globalThis.fetch=async url=>{
  assert.match(url,/^\.\/data\/[a-zA-Z]+\.json$/)
  return new Response(fs.readFileSync('public/'+url.slice(2)),{headers:{'content-type':'application/json'}})
 }
 const {tabs,data,recordHtml,relatedHerb,collate}=await s.ssrLoadModule('/src/atlas.js')
 const {kitchen,noteReadings}=await s.ssrLoadModule('/src/additives.js')
 const {herbs}=await s.ssrLoadModule('/src/data.js')
 const addons=await data('additives')
 assert.equal(kitchen.size,80)
 for(const [code,n]of kitchen){
  const i=addons.byCode.get(code)
  assert.ok(Number.isInteger(i),code)
  assert.match(noteReadings[n.ref][0],/^https:\/\//,code)
  assert.ok(n.source.length>=21&&n.effect.length>=18)
  assert.ok(n.molecule===null||n.molecule?.cid,code)
  assert.ok(n.plate===null||n.plate?.id,code)
  assert.ok(recordHtml('additives',i).includes(n.question),code)
 }
 let count=0
 for(const tab of Object.keys(tabs)){
  const {rows}=await data(tab)
  const ids=new Set()
  for(let i=0;i<rows.length;i++){
   const r=rows[i]
   const id=tab==='med'?r.name:tab==='sea'?r[5]:r[0]
   assert.ok(id!==''&&id!=null&&!ids.has(id),'Duplicate or missing ID '+tab+' '+i+' '+id)
   ids.add(id)
   // FoodOn 03541964 literally uses the word "undefined" for an unspecified mix.
   const html=recordHtml(tab,i).replaceAll("19640 - undefined mixed poultry fresh meat (efsa foodex2)","FOODON:03541964")
   if(/\bundefined\b|\[object Object\]|data-act="record:NaN"|<script|<h2 id="dialogTitle"><\/h2>|href="javascript:/i.test(html)){
    const ix=html.search(/\bundefined\b|\[object Object\]|data-act="record:NaN"|<script|<h2 id="dialogTitle"><\/h2>|href="javascript:/i)
    throw Error(tab+' '+i+' '+id+' '+html.slice(Math.max(0,ix-50),ix+90))
   }
  }
  console.log('Rendered all records',tab,ids.size)
  count+=ids.size
 }
 // GB table sequence numbers are not identifiers. N229 must never select N232.
 const gb=await data('gb')
 for(const [i,row]of gb.rows.entries()){
  if(row[2]!=='B.2'&&row[2]!=='B.3')continue
  assert.deepEqual(collate('gb',gb,row[0]).hits,[i],row[0])
 }
 for(const [q,code]of [['n5','N005'],['S91','S0091'],['N229','N229']]){
  const {hits}=collate('gb',gb,q)
  assert.deepEqual(hits.map(i=>gb.rows[i][0]),[code])
 }
 let linked=0
 for (const [i,h] of herbs.entries())if(h.example&&!['动物来源','藻菌'].includes(h.kind)){
  const item=await relatedHerb(i)
  if(item){const d=await data(item.tab)
   assert.equal(d.rows[item.id][item.tab==='world'?1:0],h.example)
   linked++
  }
 }
 console.log('OK ·',count,'rows checked across catalogs,',linked,'linked plant examples')
}finally{globalThis.fetch=original;await s.close()}
