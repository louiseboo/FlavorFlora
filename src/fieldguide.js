import { esc, link } from './ui'
import { url } from './data'
import { picture } from './folios'

const cache = new Map()
const registry = /^[a-z][0-9a-f]{18}$/
const types = {
  w: '共享图像', i: '自然观察', h: '馆藏标本', g: '馆藏资料', l: '观察记录',
}
const attached = new WeakSet()
let observer

// One cached request serves nearby thumbnails. Only the visible images acquire
// a data URI, which is released with their DOM nodes. No third-party requests.
function requestPack(name) {
  if (!registry.test(name)) return Promise.reject(Error('无效的图片编号'))
  if (cache.has(name)) {
    const entry = cache.get(name)
    cache.delete(name)
    cache.set(name, entry)
    return entry
  }
  const pending = fetch('./roll/' + name + '.bin')
    .then(r => {
      if (!r.ok) throw Error(String(r.status))
      return r.arrayBuffer()
    })
    .catch(e => {
      if (cache.get(name) === pending) cache.delete(name)
      throw e
    })
  cache.set(name, pending)
  if (cache.size > 24) cache.delete(cache.keys().next().value)
  return pending
}

async function materialise(img) {
  const key = img.dataset.plate
  if (!img.isConnected || !key || attached.has(img)) return
  attached.add(img)
  const [pack, off, size] = key.split(' ')
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const whole = await requestPack(pack)
      if (!img.isConnected || key !== img.dataset.plate) { attached.delete(img); return }
      const piece = new Uint8Array(whole, Number(off), Number(size))
      if (piece[0] !== 82 || piece[8] !== 87 || piece[11] !== 80) throw Error('图片不完整')
      let bytes = ''
      for (let i = 0; i < piece.length; i += 4096) bytes += String.fromCharCode(...piece.subarray(i, i + 4096))
      img.classList.remove('retryPicture')
      img.src = 'data:image/webp;base64,' + btoa(bytes)
      delete img.dataset.plate
      return
    } catch {
      if (!img.isConnected) { attached.delete(img); return }
      cache.delete(pack)
      if (!attempt) await new Promise(resolve => setTimeout(resolve, 320))
    }
  }
  attached.delete(img)
  img.classList.add('retryPicture')
  img.alt = '图像暂时无法加载'
}

export function observePlates() {
  if (observer || globalThis.FLORA_INDEX || !globalThis.MutationObserver) return
  const visible = globalThis.IntersectionObserver && new IntersectionObserver(items => {
    for (const e of items) {
      if (!e.isIntersecting) continue
      visible.unobserve(e.target)
      materialise(e.target)
    }
  }, { rootMargin: '360px' })
  function scan(node, remove = false) {
    if (node.nodeType !== 1) return
    const images = node.matches('img[data-plate]') ? [node] : node.querySelectorAll('img[data-plate]')
    for (const img of images) {
      if (remove) visible?.unobserve(img)
      else if (!visible || img.closest('dialog')) materialise(img)
      else visible.observe(img)
    }
  }
  observer = new MutationObserver(records => {
    for (const change of records) {
      for (const node of change.removedNodes) scan(node, true)
      for (const node of change.addedNodes) scan(node)
    }
  })
  observer.observe(document.body, { childList: true, subtree: true })
  window.addEventListener('online', () => scan(document.body))
  scan(document.body)
}

export function rollImage(db, id, alt = '', className = 'recordPhoto') {
  const entry = db?.media[id]
  let attribute
  if (!entry) attribute = 'src="' + esc(picture(id)) + '"'
  else if (globalThis.FLORA_INDEX) attribute = 'src="' + url('specimens/' + id + '.webp') + '"'
  else attribute = 'data-plate="' + entry.slice(0, 3).join(' ') + '"'
  return '<img class="' + className + '" loading="lazy" decoding="async" alt="' + esc(alt) + '" ' + attribute + '>'
}

export function guideThumb(db, name) {
  const row = db.portraits?.subjects[name]
  if (!row) return ''
  const [id, other, mode] = row
  const img = rollImage(db.portraits, id, other ? '图中用名 ' + other : '', 'botany fieldThumb')
  if (mode !== 'group') return img
  return '<span class="groupExample">' + img + '<small>属内示例</small></span>'
}

function guideFigure(db, name, parent = false) {
  const table = db.portraits
  const row = table?.subjects[name]
  if (!row || row[2] === 'existing' && !parent) return ''
  const [id, stated, mode] = row
  const meta = table.media[id]
  const credit = meta ? meta.slice(4) :
    db.plateCredits?.[id] || (id[0] === 'b' && db.credits?.[id.slice(1)])
  if (!credit) return ''
  const [title, author, licence, terms, source] = credit
  const kind = meta?.[3] || id[0]
  const label = parent ? '亲本参照' : mode === 'group' ? '属内示例' : mode === 'synonym' ? '异名对照' : types[kind] || '资料图'
  const subject = stated || name
  const detail = stated || parent ? '<i lang="la">' + esc(subject) + '</i>' : ''
  const comparison = mode === 'group' ? '<p>图中是该属的一种，仅作举例。</p>' :
    mode === 'synonym' ? '<p>按同一接受名关联，原表记录分别保留。</p>' : ''
  const print = rollImage(table, id, subject + ' · ' + label, 'fieldPlate')
  return '<figure class="guidePicture"><details class="plateSize"><summary>' + print +
    '<span class="printLarge">放大看图</span><span class="printSmall">收回图版</span></summary></details>' +
    '<figcaption><strong>' + label + '</strong>' + detail + comparison +
    '<div>' + link(source, title) + '</div><div>' + esc(author || 'Wikimedia Commons') +
    '</div>' + link(terms, licence) + ' · 缩放转 WebP</figcaption></figure>'
}

export function guideImages(db, name) {
  if (!db.portraits) return ''
  const primary = guideFigure(db, name)
  const parents = (db.portraits.parents[name] || []).map(n => guideFigure(db, n, true)).join('')
  const cited = db.portraits.citations[name]
  const sources = cited?.length ? '<p class="fieldRefs">原图请到资料馆查阅 ' +
    cited.map(n => link('https://www.gbif.org/occurrence/' + n, 'GBIF ' + n)).join(' · ') + '</p>' : ''
  return primary + parents + sources
}
