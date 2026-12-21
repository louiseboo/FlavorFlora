// Concatenate small, licensed WebPs in source order. Unlike a sprite, each
// image retains its intrinsic aspect ratio, bytes, alt text and attribution.
// The manifest is sufficient to export the originals or repack the collection.
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

export const limit = 160 * 1024
export const digest = data => createHash('sha256').update(data).digest('hex').slice(0, 18)
export const isWebP = data =>
  data.subarray(0,4).toString() === 'RIFF' && data.subarray(8,12).toString() === 'WEBP' &&
  data.readUInt32LE(4) + 8 === data.byteLength

export function* openPlates(root, table = 'portraits') {
  const { media } = JSON.parse(fs.readFileSync(path.join(root, 'data', table + '.json'), 'utf8'))
  let prev, page, cursor = 0
  const pages = new Set()
  for (const [id, [pack, offset, size, ...meta]] of Object.entries(media)) {
    if (prev !== pack) {
      if (page && cursor !== page.length) throw Error('Unindexed bytes in ' + prev)
      if (pages.has(pack) || !/^[a-z][a-f0-9]{18}$/.test(pack)) throw Error('Invalid pack ' + pack)
      pages.add(pack)
      page = fs.readFileSync(path.join(root, 'roll', pack + '.bin'))
      if (page.length > limit || pack.slice(1) !== digest(page)) throw Error('Corrupt image pack ' + pack)
      cursor = 0
      prev = pack
    }
    if (!/^[a-z][a-f0-9]{18}$/.test(id) || offset !== cursor || offset + size > page.length)
      throw Error('Invalid image bounds ' + id)
    const image = page.subarray(offset, offset + size)
    if (!isWebP(image) || id.slice(1) !== digest(image)) throw Error('Invalid image ' + id)
    yield { id, image, pack, meta }
    cursor += size
  }
  if (page && cursor !== page.length) throw Error('Unindexed bytes in ' + prev)
}

export function packPlates(source, table = 'portraits', prefix = 'p', root = 'public') {
  const input = JSON.parse(fs.readFileSync(path.join(source, table + '.json'), 'utf8'))
  const dir = path.join(root, 'roll')
  fs.mkdirSync(dir, { recursive: true })
  const media = {}
  const packs = new Set()
  let stack = [], length = 0, total = 0
  function finish() {
    if (!length) return
    const data = Buffer.concat(stack.map(x => x.image))
    const pack = prefix + digest(data)
    if (!packs.has(pack)) {
      const dest = path.join(dir, pack + '.bin')
      if (!fs.existsSync(dest) || !fs.readFileSync(dest).equals(data)) fs.writeFileSync(dest, data)
      packs.add(pack)
    }
    for (const { id, offset, image, meta } of stack) {
      media[id] = [pack, offset, image.length, ...meta]
    }
    length = 0
    stack = []
  }
  for (const [id, meta] of Object.entries(input.media)) {
    if (!/^[a-z][a-f0-9]{18}$/.test(id)) throw Error('Invalid ID ' + id)
    const image = fs.readFileSync(path.join(source, id + '.webp'))
    if (id !== prefix + digest(image) || !isWebP(image) || image.length > limit)
      throw Error('Invalid WebP ' + id)
    if (length + image.length > limit) finish()
    stack.push({ id, image, offset: length, meta })
    length += image.length
    total += image.length
  }
  finish()
  const out = path.join(root, 'data', table + '.json')
  fs.writeFileSync(out, JSON.stringify({ ...input, media }))
  console.log(table, Object.keys(media).length, 'images,', packs.size, 'packs,', total, 'bytes')
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [action, directory, table = 'portraits', prefix = 'p'] = process.argv.slice(2)
  if (action === 'extract') {
    const obj = JSON.parse(fs.readFileSync('public/data/' + table + '.json', 'utf8'))
    fs.mkdirSync(directory, { recursive: true })
    for (const { id, image, meta } of openPlates('public', table)) {
      fs.writeFileSync(path.join(directory, id + '.webp'), image)
      obj.media[id] = meta
    }
    fs.writeFileSync(path.join(directory, table + '.json'), JSON.stringify(obj))
  } else if (action === 'pack') packPlates(directory, table, prefix)
  else throw Error('Use extract or pack, then give an image directory')
}
