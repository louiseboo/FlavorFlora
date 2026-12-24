// Run after tests/photos.mjs writes its measurement file. The measurements
// choose a preview treatment, never a replacement image or a new attribution.
import fs from 'node:fs'
import { pathToFileURL } from 'node:url'
import { picturePath } from '../src/picture-path.js'
const load = (path) => JSON.parse(fs.readFileSync(path, 'utf8'))
export function printProfiles(readings) {
  const plates = load('public/data/plateCredits.json')
  const shots = load('src/photos.json')
  const book = load('public/data/dossiers.json')
  const exempt =
    /色卡|尺旁|图表|同属参照|凭证|标本|色阶|色差|比色|图谱|样本|试验|实验|显微|色度|图绘|图版|剖面|切片|检测|标尺|种检|尺标|染色|刻度|示意|断层|文献|X 射线|研究|对照|比较|比较图|示图|herbar|record sheet|plate\b|micrograph|illustration|comparison|drawing|sketch|specimen|reference|scan\b|analysis|figure\b|diagram|ruler|cm\b|scale\b|centimeter|cells?\b|stained|histolog|atlas\b|flor[aæ]\b|botani[cs]|USDA-NRCS|Köhler|Koehler|Sturm\d|Icones|Thom[eé]\b|Ypey|see[d]images/i
  const labels = new Map()
  for (const { photos } of Object.values(book))
    for (const [id, t, caption] of photos) {
      labels.set(id, (labels.get(id) || '') + ' ' + caption + ('图层'.includes(t) ? '图版' : ''))
    }
  // Plates with unlabelled measurement scales or multi-panel layouts.
  const reference = new Set([
    'wce818e4977097',
    'w42f59d108d0b3',
    'wceabab9085d90',
    'p64-u0',
    'p42-29',
    'p25-5',
    'p25-6',
    'p12-30',
    'p7-7',
    'p63-t0',
    'p15-15',
  ])
  const map = {}
  function rate(id, name, title) {
    const value = readings[name]
    if (!value) throw Error(name)
    const [w, h, lo, mid, hi, chroma] = value
    if (reference.has(id) || exempt.test(title) || w / h < 0.4 || w / h > 2.4) return
    map[id] =
      mid >= 227
        ? 'white'
        : chroma <= 12
          ? 'plain'
          : hi < 166
            ? 'shade'
            : hi - lo < 110
              ? 'haze'
              : mid < 85
                ? 'low'
                : chroma >= 85
                  ? 'green'
                  : mid >= 185
                    ? 'high'
                    : 'day'
  }
  for (const [id, info] of Object.entries(plates)) {
    if (!/^[pwgib]/.test(id)) continue
    if (id.startsWith('g') && !/观察记录|野外观察/.test(info[0])) continue
    const title = info[0].replace('iNaturalist 图版', 'iNaturalist')
    rate(id, picturePath(id), title + ' ' + info[1] + ' ' + (labels.get(id) || ''))
  }
  for (const [k, info] of Object.entries(shots)) {
    if (!plates['p' + k]) rate('p' + k, 'photos/' + k + '.webp', info.slice(0, 3).join(' '))
  }
  for (const name of Object.keys(readings)) if (name.startsWith('journal/')) rate(name, name, '')
  return map
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const map = printProfiles(load(process.argv[2]))
  fs.writeFileSync('src/folios/light.json', JSON.stringify(map) + '\n')
  console.log('Print profiles', Object.keys(map).length)
}
