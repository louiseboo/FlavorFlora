import {openPlates} from './fieldguide/plates.mjs'
import {build} from 'vite'
import fs from 'node:fs'
import {gzipSync} from 'node:zlib'
import {medicineCSV} from '../src/medicine-csv.js'

await build()
fs.writeFileSync('dist/data/food-medicine-cn.csv',medicineCSV(JSON.parse(fs.readFileSync('src/regulations.json','utf8'))))
const read=p=>fs.readFileSync('dist/'+p,'utf8')
const file=ext=>{
 const asset=Array.from(read('index.html').matchAll(/(?:src|href)="\.\/(assets\/[^"]+)"/g),m=>m[1]).find(p=>p.endsWith(ext))
 if(!asset)throw Error('Missing asset '+ext)
 return asset
}
const data=(p,type)=>'data:'+type+';base64,'+fs.readFileSync('dist/'+p).toString('base64')
const css=read(file('.css')).replace(/url\((?:["'])?[^)]*?fonts\/([a-z]+\.woff2)(?:["'])?\)/g,(_,f)=>'url('+data('fonts/'+f,'font/woff2')+')')
const js=read(file('.js'))
// Keep bulk media out of the JS parser and avoid constructing one giant string.
// Each block is inert base64, with file offsets for on-demand access under file://.
const images={},inline={},chunkSize=512*1024
let chunk='',ordinal=0
const html=read('index.html')
 .replace('./sprout.svg',data('sprout.svg','image/svg+xml'))
 .replace('./apple-touch-icon.png',data('apple-touch-icon.png','image/png'))
 .replace(/<script type="module"[^>]*><\/script>/g,'')
 .replace(/<link rel="stylesheet"[^>]*>/g,()=>'<style>'+css+'</style>')
if(!html.includes('<style>')||html.includes('src="./assets/')||html.includes('href="./')||/url\([\x22\x27]?(?!data:)[^)]*fonts\//.test(css))throw Error('Unexpected network dependency')
const [intro,outro]=html.split('</body>')
const out='食趣园.html'
fs.writeFileSync(out,intro)
// Move inert media to an off-document fragment in bounded batches. This keeps
// browser text/accessible-name traversal and page.find off hundreds of MB of
// base64 without converting the payload to a giant JS string. All lookups
// still work synchronously with the network disabled.
function shelve(){
 fs.appendFileSync(out,'<script>{const vault=window.FLORA_BIN??=document.createDocumentFragment();for(const part of document.querySelectorAll(\'script[type="application/octet-stream"]\'))vault.append(part);document.currentScript.remove()}</script>\n')
}
function flush(){
 if(!chunk)return
 fs.appendFileSync(out,'<script type="application/octet-stream" id="ff'+ordinal+'">'+chunk+'</script>\n')
 chunk='';ordinal++
 if(ordinal%32===0)shelve()
}
function pack(path,uri){
 if(chunk.length+uri.length>chunkSize)flush()
 inline[path]=[ordinal,chunk.length,uri.length]
 chunk+=uri
}
const credited=JSON.parse(read('data/credits.json'))
const visual=JSON.parse(read('data/plateCredits.json'))
for(const dir of ['art','photos','journal','structures','botany','cabinet','aromatics','licenses','data']){
 const inputs=fs.readdirSync('public/'+dir).sort()
 if(dir==='data')inputs.push('food-medicine-cn.csv')
 for(const f of inputs){
  if(f.startsWith('.')||/\s\d+\.\w+$/.test(f))continue
  const key=f.split('.')[0]
  if(dir==='botany'&&!Object.hasOwn(credited,key)||dir==='cabinet'&&!Object.hasOwn(visual,key))continue
  const p=dir+'/'+f
  if(dir==='data'&&p.endsWith('.json')&&f!=='additives.json'){
   images[p]='data:application/gzip;base64,'+gzipSync(fs.readFileSync('dist/'+p),{level:9}).toString('base64')
  }else if(['botany','photos','cabinet','aromatics','journal','art'].includes(dir))pack(p,data(p,'image/webp'))
  else images[p]=data(p,p.endsWith('.csv')?'text/csv;charset=utf-8':dir==='structures'?'image/svg+xml':dir==='licenses'?'text/plain;charset=utf-8':'application/json')
 }
}
for(const collection of ['portraits','helpings'])for(const {id,image} of openPlates('dist',collection)){
 pack('specimens/'+id+'.webp','data:image/webp;base64,'+image.toString('base64'))
}
flush()
shelve()
images['sprout.svg']=data('sprout.svg','image/svg+xml')
fs.appendFileSync(out,'<script type="module">window.FLORA='+JSON.stringify(images)+';\nwindow.FLORA_INDEX='+JSON.stringify(inline)+';\n')
fs.appendFileSync(out,js.replaceAll('</script','<\\/script')+'</script></body>'+outro)
console.log('Offline HTML ready, '+(fs.statSync(out).size/1024/1024).toFixed(1)+' MiB')
