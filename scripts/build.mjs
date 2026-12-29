import {photoDirectory} from './photographs.mjs'
import {folder} from './folder.mjs'
import {webOpening, withoutOpening} from './web-opening.mjs'
import {stops} from '../src/garden-stops.js'
import {library} from './offline.mjs'
import {coverPhoto} from '../src/portraits.js'
import {stories} from '../src/stories.js'
import {picturePath} from '../src/picture-path.js'
import {openPlates} from './fieldguide/plates.mjs'
import {build} from 'vite'
import fs from 'node:fs'
import {gzipSync} from 'node:zlib'
import {medicineCSV} from '../src/medicine-csv.js'

const desktop=process.argv.includes('--folder')
if(desktop)fs.mkdirSync('.cache',{recursive:true})
// A standalone folder build must include the current source, even after
// a previous release. Only reuse dist when explicitly bundling it twice.
if(!desktop || !process.argv.includes('--reuse-dist')){
 await build()
 await photoDirectory()
}
// Keep the legacy artwork in the source archive, outside both published editions.
for(const id of [89,90,91,92,'garden','promenade'])fs.rmSync('dist/art/'+id+'.webp',{force:true})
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
const {pack,bookmark,write}=desktop?folder():library()
const images={}, remaining=[]
const front=new Set(stories.flatMap(s=>s.shots.map(k=>'photos/'+k+'.webp')))
for(const [photo] of Object.values(stops).flat())front.add(picturePath(photo))
const rows=JSON.parse(fs.readFileSync('src/folios/index.json','utf8'))
for(const row of rows){
 if(row[9])front.add('photos/'+coverPhoto({id:row[9]})+'.webp')
}
for(const row of rows.slice(0,40))front.add(picturePath(row[6]))
for(const [id] of JSON.parse(read('data/dossiers.json')).C79.photos)front.add(picturePath(id))
const plain=withoutOpening(read('index.html'))
const html=plain
 .replace('./sprout.svg',data('sprout.svg','image/svg+xml'))
 .replace('./apple-touch-icon.png',data('apple-touch-icon.png','image/png'))
 .replace(/<script type="module"[^>]*><\/script>/g,'')
 .replace(/<link rel="stylesheet"[^>]*>/g,()=>'<style>'+css+'</style>')
if(!html.includes('<style>')||html.includes('src="./assets/')||html.includes('href="./')||/url\([\x22\x27]?(?!data:)[^)]*fonts\//.test(css))throw Error('Unexpected network dependency')
const out='食趣园.html'
const credited=JSON.parse(read('data/credits.json'))
const visual=JSON.parse(read('data/plateCredits.json'))
for(const dir of ['art','photos','journal','structures','botany','cabinet','aromatics','licenses','data']){
 const inputs=fs.readdirSync('dist/'+dir).sort()
 for(const f of inputs){
  if(f.startsWith('.')||/\s\d+\.\w+$/.test(f))continue
  const key=f.split('.')[0]
  if(dir==='botany'&&!Object.hasOwn(credited,key)||dir==='cabinet'&&!Object.hasOwn(visual,key))continue
  const p=dir+'/'+f
  if(dir==='data'&&p.endsWith('.json')&&f!=='additives.json'){
   images[p]='data:application/gzip;base64,'+gzipSync(fs.readFileSync('dist/'+p),{level:9}).toString('base64')
  }else if(['botany','photos','cabinet','aromatics','journal','art'].includes(dir)){
   if(dir==='journal'||dir==='art'||front.has(p))pack(p,'dist/'+p)
   else remaining.push(p)
  }
  else images[p]=data(p,p.endsWith('.csv')?'text/csv;charset=utf-8':dir==='structures'?'image/svg+xml':dir==='licenses'?'text/plain;charset=utf-8':'application/json')
 }
}
bookmark()
for(const p of remaining)pack(p,'dist/'+p)
for(const collection of ['portraits','helpings'])for(const {id,image} of openPlates('dist',collection)){
 pack('specimens/'+id+'.webp',image)
}
images['sprout.svg']=data('sprout.svg','image/svg+xml')
write(out,html,images,js)
if(!desktop || !process.argv.includes('--reuse-dist'))fs.writeFileSync('dist/index.html', await webOpening(plain))
if(!desktop)console.log('Offline HTML ready, '+(fs.statSync(out).size/1024/1024).toFixed(1)+' MiB')
