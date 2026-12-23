import {readFileSync, writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

const root = fileURLToPath(new URL('../../',import.meta.url))
const read = path => JSON.parse(readFileSync(resolve(root,path), 'utf8'))
const {rows, categories} = read('public/data/food.json')
const {bySource, thumbnail} = read('src/folios/lookup.json')
const books = read('public/data/dossiers.json')
const {numbers} = read('src/folios/us-reference.json')
const sampleIndex = {}
// Keep the USDA description, including its commas, and the table ID.
// No term here combines nutrition across parts, forms or countries.
for (const [uid, original, category] of rows) {
  if (categories[category] !== 'Spices and Herbs' && ![169997,170416,170486].includes(uid)) continue
  const key = bySource.food[uid]
  const sample = books[key]?.samples?.find(([tab,id]) => tab==='food' && id===String(uid))
  if (!sample) throw Error('Missing USDA sample ' + uid)
  const image = thumbnail.food[uid] || books[key].photos[0][0]
  if (!books[key].photos.some(([id]) => id===image)) throw Error('Missing plate ' + image)
  ;(sampleIndex[key] ||= []).push([uid, original, sample[2], image, numbers[uid]])
}
writeFileSync(resolve(root,'src/folios/spice-samples.json'), JSON.stringify(sampleIndex,null,2)+'\n')
