import fs from 'node:fs'
const folder='.cache/seed-observations/'
const links=JSON.parse(fs.readFileSync('public/data/seedlinks.json'))
const readData=n=>JSON.parse(fs.readFileSync('public/data/'+n+'.json'))
const wiki=readData('wikilinks'),credits=readData('credits')
const labelsByName=new Map(readData('crops').map(r=>[r[0],r[2]||wiki[r[0]]?.[2]||r[6]||r[3]]))
for(const row of fs.readFileSync('src/field-notes.txt','utf-8').trim().split('\n')){
 const [name,names]=row.split('|')
 if(!labelsByName.get(name))labelsByName.set(name,names.split(' ')[0])
}
const entries=[], materials=new Set(),labels=new Set()
for(const file of fs.readdirSync(folder).filter(f=>f.endsWith('.json')).sort()){
 const {uuid,name,storage,weights}=JSON.parse(fs.readFileSync(folder+file))
 if(links[name]!==uuid)throw Error(name)
 const groups=new Map()
 for(const [v,label] of weights){
   if(!Number.isFinite(v)||v<=0||typeof label!=='string')throw Error(name)
   if(!groups.has(label))groups.set(label,[])
   groups.get(label).push(v)
   materials.add(label)
 }
 labels.add(storage)
 const valid=/^(?:(?:Orthodox|Intermediate|Recalcitrant)(?:\s?[Pp?])?|Uncertain)$/i.test(storage)?storage:''
 const summary=[...groups].map(([label,values])=>{
  values.sort((a,b)=>a-b)
  const n=values.length
  const median=n%2?values[n>>1]:(values[n/2-1]+values[n/2])/2
  return [label,n,values[0],values[n-1],Number(median.toPrecision(12))]
 })
 const imageKey=wiki[name]?.[4]||wiki[name]?.[0]
 if(summary.length||valid)entries.push([name,[uuid,valid,summary,labelsByName.get(name)||'',credits[imageKey]?imageKey:'']])
}
const out=Object.fromEntries(entries.sort((a,b)=>a[0].localeCompare(b[0],'en')))
console.log('Species',entries.length,'with weights',entries.filter(([s,r])=>r[2].length).length,'with storage',entries.filter(([s,r])=>r[1]).length)
console.log('Materials',[...materials])
console.log('Storage labels',[...labels].map(s=>s?.slice(0,35)))
if(entries.length)fs.writeFileSync('src/seedfacts.json',JSON.stringify(out))
