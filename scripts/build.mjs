import {build} from 'vite'
import fs from 'node:fs'
import path from 'node:path'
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
const images={}
const credited=JSON.parse(read('data/credits.json'))
for(const dir of ['art','photos','journal','structures','botany','licenses','data']){
 // Use the source manifest so sidecar copies made by sync clients cannot be bundled.
 const inputs=fs.readdirSync('public/'+dir).sort()
 if(dir==='data')inputs.push('food-medicine-cn.csv')
 for(const f of inputs){
  if(f.startsWith('.')||dir==='botany'&&!Object.hasOwn(credited,f.split('.')[0]))continue
  const p=dir+'/'+f
  if(p.endsWith('.json')&&dir==='data'&&f!=='additives.json'){
   images[p]='data:application/gzip;base64,'+gzipSync(fs.readFileSync('dist/'+p),{level:9}).toString('base64')
  }else images[p]=data(p,p.endsWith('.csv')?'text/csv;charset=utf-8':dir==='structures'?'image/svg+xml':dir==='licenses'?'text/plain;charset=utf-8':dir==='data'?'application/json':'image/webp')
 }
}
images['sprout.svg']=data('sprout.svg','image/svg+xml')
let html=read('index.html').replace('./sprout.svg',images['sprout.svg'])
.replace('./apple-touch-icon.png',data('apple-touch-icon.png','image/png'))
.replace(/<script type="module"[^>]*><\/script>/g,'')
.replace(/<link rel="stylesheet"[^>]*>/g,()=>'<style>'+css+'</style>')
.replace('</body>',()=>'<script type="module">window.FLORA='+JSON.stringify(images)+';\n'+js.replaceAll('</script','<\\/script')+'</script></body>')
if(!html.includes('<style>')||!html.includes('window.FLORA=')||html.includes('src="./assets/')||html.includes('href="./')||/url\([\x22\x27]?(?!data:)[^)]*fonts\//.test(css))throw Error('Unexpected build layout')
fs.writeFileSync('食趣园.html',html)
console.log('Offline HTML ready, '+(Buffer.byteLength(html)/1024/1024).toFixed(1)+' MiB')
