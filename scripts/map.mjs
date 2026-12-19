import fs from 'node:fs'
import {execFileSync} from 'node:child_process'
import {geoEqualEarth,geoPath,geoArea} from 'd3-geo'
import {topology} from 'topojson-server'
import {presimplify,simplify} from 'topojson-simplify'
import {feature} from 'topojson-client'

const read=p=>JSON.parse(fs.readFileSync(p,'utf-8'))
const names=read('scripts/areas.json')
const areas=read('public/data/world.json').areas
const geo=JSON.parse(execFileSync('unzip',['-p','.cache/geo.zip','level3-all.geojson'],{maxBuffer:50000000}).toString())
const topo=simplify(presimplify(topology({botanical:geo},1e6)),0.023)
const boundaries=feature(topo,topo.objects.botanical).features
const proj=geoEqualEarth().fitExtent([[6,6],[994,494]],{type:'Sphere'})
const path=geoPath(proj).digits(1)
const polygons=areas.map(([label,reg,code])=>{
 const shape=boundaries.find(f=>f.properties.code===code).geometry
 const out=(shape.type==='Polygon'?[shape.coordinates]:shape.coordinates).map(c=>{
  const p={type:'Polygon',coordinates:c}
  if(geoArea(p)>2*Math.PI) p.coordinates=p.coordinates.map(r=>[...r].reverse())
  return p
 }).filter(p=>path.area(p)>0.16).sort((a,b)=>path.area(b)-path.area(a))
 const original=geo.features.find(f=>f.properties.code===code).geometry
 const polys=original.type==='Polygon'?[original.coordinates]:original.coordinates
 const main=polys.map(c=>{
  const p={type:'Polygon',coordinates:c}
  if(geoArea(p)>2*Math.PI) p.coordinates=p.coordinates.map(r=>[...r].reverse())
  return p
 }).sort((a,b)=>path.area(b)-path.area(a))[0]
 const center=path.centroid(main).map(x=>+x.toFixed(2))
 if(!names[code]||!center.every(Number.isFinite)||center[0]<0||center[1]<0||center[0]>1000||center[1]>500||path.area(main)>43000)throw Error(code)
 return [code,names[code],out.map(v=>path(v)).join(''),...center,path.area(main)<15]
})
fs.writeFileSync('public/data/earth.json',JSON.stringify({outline:path({type:'Sphere'}),polygons}))
console.log(polygons.length, 'areas ·',polygons.filter(r=>r.at(-1)).length,'small areas with point markers')
