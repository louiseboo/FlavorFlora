import parts from './folios/part-names.json'
import records from './folios/spice-samples.json'
import {norm} from './data'

// Only an exact, reviewed term can select a particular part. Ingredient
// mentions inside a dish or another ingredient's story never change its photo.
const index = new Map()
function insert(key, name, entry) {
  if (!name) return
  if (!index.has(key)) index.set(key, new Map())
  index.get(key).set(norm(name), entry)
}
for (const [key, samples] of Object.entries(records)) {
  for (const [uid, original, title, photo, ndb] of samples) {
    const source = 'food/' + uid
    const other = parts[key]?.find(row => row[3] === source || row[0] === title)
    const images = [...new Set([photo, ...(other?.[2] || [])])]
    const entry = {title, source, images, original}
    for (const word of [original, title, 'FDC ' + uid, 'FDC ID ' + uid, String(uid)]) insert(key,word,entry)
    if (ndb) for (const n of [ndb, String(ndb).padStart(5, '0')]) insert(key,'NDB ' + n,entry)
  }
}
for (const [key, variants] of Object.entries(parts)) {
  for (const [title, terms, images, source] of variants) {
    for (const term of terms) insert(key,term,{title, images, source})
  }
}
export const partMatch = (key, query) => query && index.get(key)?.get(norm(query))
export const partTerms = key => [...(index.get(key)?.keys() || [])]
