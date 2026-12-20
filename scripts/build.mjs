import {build} from 'vite'
import fs from 'node:fs'
import path from 'node:path'
import {gzipSync} from 'node:zlib'

await build()
const read=p=>fs.readFileSync('dist/'+p,'utf8')
const file=ext=>'assets/'+fs.readdirSync('dist/assets').find(x=>x.endsWith(ext))
const data=(p,type)=>'data:'+type+';base64,'+fs.readFileSync('dist/'+p).toString('base64')
const css=read(file('.css')).replace(/url\((?:["'])?[^)]*?fonts\/([a-z]+\.woff2)(?:["'])?\)/g,(_,f)=>'url('+data('fonts/'+f,'font/woff2')+')')
const js=read(file('.js'))
const images={}
const credited=JSON.parse(read('data/credits.json'))
for(const dir of ['art','photos','journal','structures','botany','licenses','data']){
 for(const f of fs.readdirSync('dist/'+dir)){
  if(f.startsWith('.')||dir==='botany'&&!Object.hasOwn(credited,f.split('.')[0]))continue
  const p=dir+'/'+f
  if(p.endsWith('.json')&&dir==='data'&&f!=='additives.json'){
   images[p]='data:application/gzip;base64,'+gzipSync(fs.readFileSync('dist/'+p),{level:9}).toString('base64')
  }else images[p]=data(p,dir==='structures'?'image/svg+xml':dir==='licenses'?'text/plain;charset=utf-8':dir==='data'?'application/json':'image/webp')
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
