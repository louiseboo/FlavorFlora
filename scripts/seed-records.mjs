// Optional, slow refresh. Read only the public, species-specific SID pages. See SOURCES.md.
import fs from 'node:fs'
import {chromium} from 'playwright'
import {setTimeout as delay} from 'node:timers/promises'
const read=s=>fs.readFileSync(s,'utf8')
const table=n=>JSON.parse(read('public/data/'+n+'.json'))
const seed=table('seedlinks')
const fromText=(file,n=0)=>read(file).trim().split('\n').map(row=>row.split('|')[n])
const crop=table('crops')
const names=[...new Set([...fromText('scripts/taxa.txt'),...fromText('src/field-notes.txt'),...fromText('src/origins.txt',2),...crop.map(r=>r[0])])].filter(n=>seed[n])
const disk='.cache/seed-observations/'
fs.mkdirSync(disk,{recursive:true})
const browser=await chromium.launch(fs.existsSync('/Applications/Google Chrome.app')?{channel:'chrome'}:{})
let backoff=false
const page=await browser.newPage()
page.on('response',response=>{if([403,429,503].includes(response.status())&&new URL(response.url()).hostname.endsWith('ser-sid.org'))backoff=true})
let readCount=0
let failed=0
const max=Number(process.argv[2]||names.length)
const tidy=s=>s.normalize('NFC').replace(/\s+/g,' ').replace(/[×]/g,'x').toLowerCase().trim()
try{
 console.log('Public SID records in scope', names.length, 'this pass',Math.min(max,names.length))
 for(const name of names){
  const uuid=seed[name], path=disk+uuid+'.json'
  if(fs.existsSync(path))continue
  if(backoff||failed>=5){console.log('Paused after server response or repeated errors.');break}
  if(readCount>=max)break
  const url='https://ser-sid.org/species/'+uuid
  const started=Date.now()
  try{
   const response=await page.goto(url,{waitUntil:'domcontentloaded',timeout:20000})
   if(!response.ok())throw Error('HTTP '+response.status())
   await page.getByText('Back to last search results',{exact:false}).first().waitFor({timeout:12000})
   await page.waitForFunction(()=>document.body.innerText.split('Back to last search results').at(-1).trim().length>15,null,{timeout:9000})
   await delay(400)
   const text=await page.locator('body').innerText()
   const lines=text.split('Back to last search results').at(-1).trim().split('\n')
   if(!(tidy(lines[0])+' ').startsWith(tidy(name)+' '))throw Error('Mismatched taxon')
   const k=lines.indexOf('Storage Behaviour')
   const storage=k<0?'':lines[k+1]
   const header=lines.findIndex(s=>s.startsWith('1000 SEED WEIGHT (G)\tMATERIAL WEIGHED'))
   const weights=[]
   if(header>=0){
    for(const line of lines.slice(header+1)){
     if(!line.includes('\t'))break
     const [value,material]=line.split('\t')
     if(!/^\d+(?:\.\d+)?$/.test(value)||+value<=0||!material||material.length>70)continue
     weights.push([Number(value),material])
    }
   }
   if(lines.includes('Seed Weights')&&weights.length===0&&header===-1)throw Error('Unexpected units')
   const record={name,uuid,storage,weights}
   fs.writeFileSync(path,JSON.stringify(record))
   if(readCount<4||readCount%20===0)console.log(readCount,name,storage,weights.length)
   failed=0
  }catch(e){console.log('skipped',name,e.message.slice(0,65));failed++}
  readCount++
  await delay(Math.max(1150,3350-(Date.now()-started)))
 }
 console.log('Processed',readCount)
}finally{await browser.close()}
