import {checkPlate} from './wheel.mjs'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import sharp from 'sharp'
import {createServer} from 'vite'
const server=await createServer({server:{middlewareMode:true,hmr:false},appType:'custom'})
try{
const {plates,herbs,photoInfo,byId,byName,fieldNotes}=await server.ssrLoadModule('/src/data.js')
const {allMolecules,moleculeDetail}=await server.ssrLoadModule('/src/molecule.js')
assert.equal(new Set(allMolecules.map(m=>m.cid)).size,43)
for(const m of allMolecules){
 const path='public/structures/'+m.cid+'.svg'
 const svg=fs.readFileSync(path,'utf8')
 assert.match(svg,/viewBox='0 0 540 290'/)
 assert.doesNotMatch(svg,/<script|href=/i)
 assert.match(m.formula,/^C[0-9]+H[0-9]+/)
 assert.ok(m.plates.every(id=>byId(id)),m.name)
 assert.doesNotMatch(moleculeDetail(m.cid,false,''),/undefined/)
}
const {sets}=await server.ssrLoadModule('/src/board.js')
const {detail}=await server.ssrLoadModule('/src/content.js')
const {game,startQuiz,quiz,answer}=await server.ssrLoadModule('/src/play.js')
const data=name=>JSON.parse(fs.readFileSync('public/data/'+name+'.json'))
const world=data('world'),food=data('food')
const sci=new Set(world.rows.map(r=>r[1]))
const forms=data('forms'),formSet=new Set(forms.map(r=>r[0]))
assert.equal(formSet.size,5798)
assert.ok(forms.every(r=>r[2].every(x=>formSet.has(x))))
assert.equal(world.rows.length,26622)
assert.equal(world.regions.length,51)
assert.equal(world.areas.length,367)
const earth=data('earth')
assert.equal(new Set(earth.polygons.map(r=>r[0])).size,367)
for(const [i,a] of world.areas.entries()){
 const [key,name,shape,x,y,small]=earth.polygons[i]
 assert.equal(a[2],key)
 assert.ok(a[0]&&world.regions[a[1]]&&name.length>1,key)
 assert.ok((shape.startsWith('M')||small)&&!shape.includes('NaN'),key)
 assert.ok(x>0&&x<1000&&y>0&&y<500,key)
}
assert.ok(herbs.every(r=>r.nature.length>18&&r.kind&&r.link))
assert.equal(new Set(herbs.map(r=>r.name)).size,herbs.length)
assert.equal(herbs.filter(r=>r.year==='2002'&&r.latin).length,0)
assert.equal(new Set(world.rows.map(r=>r[0])).size,world.rows.length)
assert.ok(world.rows.every(r=>r[7].length&&r[7].every(k=>world.refs[k])&&r[8].flat().every(k=>world.areas[k])))
assert.equal(food.rows.length,2544)
assert.equal(data('local').length,1195)
// Check by source ID, not by the presence of an animal character in a plant name.
const retired=new Set(['172099','R7100301','R7101801','J16049','J05036','R2000401','R2001502'])
for(const row of [...data('local'),...food.rows,...data('composition').rows]){
 assert.ok(!retired.has(String(row[0])),row[0])
}
for (const row of data('cn')) assert.ok(!row[6]?.some(s=>s.includes('金枪鱼油')))
const edition=JSON.parse(fs.readFileSync('src/folios/index.json','utf8'))
assert.equal(edition.length,1861)
assert.equal(edition[0][1],'香菜')
const names=new Set(edition.map(r=>r[1]))
for (const name of ['牛油果','鱼腥草','罗勒','小白菜','欧芹','花椒']) assert.ok(names.has(name),name)
for (const name of ['鸡蛋','蜂蜜','牛奶','牛肉','鱼露','蚝油','明胶','猪油','牡蛎','阿胶']) assert.ok(!names.has(name),name)
for(const row of edition)assert.ok(!row[8].some(g=>/动物|水产|蛋白/.test(g)),row[1])
for(const file of ['sea','aquatic'])assert.ok(!fs.existsSync('public/data/'+file+'.json'))
assert.equal(data('additives').length,716)
assert.equal(herbs.length,100)
assert.equal(herbs.filter(h=>h.part&&h.from&&h.latin).length,19)
assert.equal(herbs.find(h=>h.name==='化橘红').part,'外层果皮')
assert.equal(herbs.find(h=>h.name==='西红花').part,'柱头')
const crops=data('crops'),wk=data('wikilinks'),cx=data('credits')
const sid=data('seedlinks'),bio=data('biology')
assert.equal(Object.keys(sid).length,9956)
assert.equal(Object.keys(bio.plants).length,2449)
assert.equal(Object.values(bio.plants).filter(r=>r[5].length).length,896)
assert.equal(Object.values(bio.plants).reduce((n,r)=>n+r[5].length,0),2265)
assert.equal(Object.values(bio.plants).filter(r=>r[4]).length,235)
assert.ok(Object.values(bio.plants).every(r=>r[2].every(id=>bio.sources[id])&&r[5].every(s=>s[0]&&s.length===5&&s.slice(1).every(v=>v==null||v>0))))
const {facts,seedPanel}=await server.ssrLoadModule('/src/biology.js')
for(const [s,[id,storage,groups,common,asset]] of Object.entries(facts)){
 assert.equal(id,sid[s],s)
 if(asset)assert.ok(cx[asset])
 assert.doesNotMatch(seedPanel(s),/undefined|NaN/)
 for(const [name,n,lo,hi,med] of groups)assert.ok(name&&n>0&&0<lo&&lo<=med&&med<=hi,s)
}
const {balance,randomBalance,preset,verdict,balancePage}=await server.ssrLoadModule('/src/balance.js')
const {pile}=await server.ssrLoadModule('/src/grains.js')
for(let i=0;i<150;i++){
 i<6?preset(i):randomBalance()
 const {a,b}=balance
 assert.ok(a.sc!==b.sc&&a.mass<=b.mass)
 const ratio=b.mass/a.mass
 assert.ok(pile(Math.ceil(ratio*1.65)).length>=Math.min(420,Math.ceil(ratio*1.65)))
 balance.count=Math.round(ratio)
 assert.ok(verdict().done)
 assert.doesNotMatch(balancePage(),/NaN|undefined|\[object Object\]/)
}
preset(0)
assert.equal(Math.round(balance.b.mass/balance.a.mass),79)
console.log('Biology checked',Object.keys(facts).length,'seed snapshots,',Object.keys(sid).length,'seed links, 896 species with observed traits')

const registered=new Set(crops.map(r=>r[0]))
assert.equal(registered.size,2813)
assert.equal(crops.filter(r=>r[4].includes('调味')).length,329)
assert.equal(crops.filter(r=>r[4].includes('蔬菜')||r[4].includes('GVS')).length,1865)
assert.equal(fieldNotes.size,142)
for(const [k,note]of fieldNotes){
 assert.ok(sci.has(k)||registered.has(k),k)
 assert.ok(cx[wk[k]?.[4]||wk[k]?.[0]],k)
 assert.match(note.href,/^https:\/\//)
 assert.ok(note.aroma.length>8&&note.biology.length>15,k)
}
assert.ok(Object.keys(cx).length>=1800)
assert.ok(Object.values(wk).filter(r=>r[0]).length>25000)
const files=fs.readdirSync('public/botany').filter(x=>x.endsWith('.webp'))
assert.equal(files.length,Object.keys(cx).length,'one thumbnail per credit')
const linkMap=new Map(Object.values(wk).map(r=>[r[4]||r[0],r[1]]))
for(const k of Object.keys(cx)){
 assert.ok(linkMap.has(k),k)
 if(k.startsWith('OBS')){
   assert.match(cx[k][0],/^iNaturalist · /)
   assert.equal(cx[k][0].split('#').at(-1),cx[k][4].split('/').at(-1))
 }else assert.equal(linkMap.get(k),cx[k][0],k)
 assert.match(k,/^(?:Q|FF|OBS)\d+$/)
 assert.ok(files.includes(k+'.webp'))
 assert.match(cx[k][4],/^https:\/\/(commons\.wikimedia\.org\/|www\.inaturalist\.org\/photos\/)/)
 assert.match(cx[k][3],/^https?:\/\//)
 assert.match(cx[k][2],/^CC|^Public domain$/)
 if(cx[k][2].startsWith('CC BY'))assert.ok(cx[k][1])
}
assert.notEqual(wk['Alpinia galanga'][1],wk['Alpinia officinarum'][1])
const {families,wheelMatches,setTaste,tasteWheel}=await server.ssrLoadModule('/src/wheel.js')
await checkPlate(server,families,plates)
const descriptors=plates.flatMap(x=>x.notes)
const groups=families.flatMap(a=>a[3])
assert.deepEqual(new Set(groups),new Set(descriptors))
for(const tag of groups){
 setTaste(tag)
 assert.ok(wheelMatches().every(p=>p.notes.includes(tag))&&wheelMatches().length>0,tag)
 assert.doesNotMatch(tasteWheel(),/undefined/)
}
const {coverPhoto,coverSlide}=await server.ssrLoadModule('/src/portraits.js')
const {journalCredits,printZoom}=await server.ssrLoadModule('/src/journal.js')
assert.equal(new Set(plates.map(coverPhoto)).size,plates.length)
for(const font of ['press','book']){
 const bytes=fs.readFileSync('public/fonts/'+font+'.woff2')
 assert.equal(bytes.toString('ascii',0,4),'wOF2')
}
for(const [i,k] of ['lemon','baskets','orchard'].entries()){
 assert.ok(fs.existsSync('public/journal/'+k+'.webp'))
 const zoom=printZoom(i)
 assert.ok(zoom.includes('journal/'+k+'.webp'))
 assert.match(zoom,/Laila Pozzo/)
 assert.match(zoom,/CC BY 3\.0/)
 assert.ok(journalCredits().includes('Limone_di_Siracusa_IGP_'))
}
assert.match(printZoom(3),/Neil Lloyd/)
const allImages=['botany','photos','art','journal'].flatMap(dir=>fs.readdirSync('public/'+dir).filter(f=>f.endsWith('.webp')).map(f=>'public/'+dir+'/'+f))
for(let i=0;i<allImages.length;i+=15)await Promise.all(allImages.slice(i,i+15).map(async f=>{
 const img=sharp(f)
 const m=await img.metadata()
 assert.ok(m.width>20&&m.height>20&&m.format==='webp',f)
 await img.resize(16,16).raw().toBuffer()
}))
console.log('Checked',allImages.length,'WebP images;',Object.keys(cx).length,'botanical credits;',fieldNotes.size,'field notes;',groups.length,'flavor tags')
assert.equal(plates.length,92)
assert.equal(new Set(plates.map(p=>p.name)).size,plates.length)
const ids=new Set()
for(const p of plates){
 assert.ok(fs.existsSync('public/'+p.image))
 assert.ok(p.gallery.length,p.name)
 const key=coverPhoto(p)
 assert.ok(key.startsWith(p.id+'-')&&p.gallery.includes(key),p.name)
 assert.equal(p.gallery[coverSlide(p)-1],key)
 const profile=detail(p,new Set(),false)
 assert.ok(profile.includes('data-act="zoom:'+p.id+':'+coverSlide(p)+'"'),p.name)
 assert.ok(profile.includes(photoInfo[key][5].replaceAll('&','&amp;')),p.name)
 assert.ok(p.pairs.every(n=>byName(n)),p.name)
 assert.ok(!p.med||p.med.split(' ').every(m=>herbs.find(h=>h.name===m)),p.name)
 assert.ok(p.id>84||p.id===45||p.id===46||sci.has(p.taxon),p.name)
 assert.ok([p.taste,p.chem,p.history,p.habit,p.seed,p.kitchen].every(s=>s?.length>=12),p.name)
 assert.doesNotMatch(detail(p,new Set(),false),/undefined|\[object Object\]/)
 for(let k of p.gallery)ids.add(k)
}
assert.equal(ids.size,Object.keys(photoInfo).length)
assert.equal(ids.size,fs.readdirSync('public/photos').filter(f=>f.endsWith('.webp')).length)
for(const [key,[label,file,artist,license,licUrl,source]] of Object.entries(photoInfo)){
 assert.ok(fs.statSync('public/photos/'+key+'.webp').size>512)
 assert.ok(label&&file&&license&&source&&licUrl,key)
 assert.ok(license.startsWith('CC')||license==='Public domain')
 if(license.startsWith('CC BY'))assert.ok(artist.trim())
 assert.match(source,/^https:\/\/commons.wikimedia.org\//)
 assert.match(licUrl,/^https?:\/\//)
}
for(const [, ,ks] of Object.values(sets))for(let k of ks)assert.ok(typeof k==='number'||photoInfo[k],k)
for(let i=0;i<40;i++)for(let mode of ['seed','leaf','story']){
 startQuiz(mode)
 for(let j=0;j<5;j++){
 const q=quiz.items[j];assert.equal(new Set(q.choices).size,4);assert.ok(q.choices.includes(q.p))
 if(q.k)assert.ok(photoInfo[q.k])
 assert.doesNotMatch(game(),/undefined/)
 answer(q.p.id);assert.equal(quiz.score,j+1);quiz.answer=0;quiz.current++
 }
}
console.log('OK · 92 profiles, '+ids.size+' credited images, 7 base catalogs, '+Object.keys(sets).length+' trays, 600 quiz questions')
}finally{await server.close()}
