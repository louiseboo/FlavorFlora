import { plates, photoInfo } from './data'
import { folios } from './folios'
import { issues } from './journal'
import { website } from './edition'
import { steps, addressFor } from './plant-map'

// Keep every use of a plate. Labels may differ between dossiers that cite the
// same archival image. Quote external metadata as text for spreadsheet readers.
function quote(value) {
  const raw = String(value ?? '')
    .replace(/[\r\n]+/g, ' ')
    .trim()
  const plain = /^[=+@\-]/.test(raw) ? "'" + raw : raw
  return '"' + plain.replaceAll('"', '""') + '"'
}
export function sourceList(book, registry) {
  const lines = []
  const put = (...cols) => lines.push(cols.map(quote).join(','))
  put(
    '栏目',
    '主题',
    '图像编号',
    '图注',
    '原作名',
    '署名',
    '许可',
    '许可说明',
    '来源页',
    '图鉴链接',
    '分步图版',
  )
  for (const p of folios) {
    const byId = new Map(steps(p.key).map((f) => [f.id, website + addressFor(p.key, f.stage)]))
    for (const [id, , caption] of book[p.key].photos) {
      put(
        '主题图册',
        p.name,
        id,
        caption,
        ...registry[id].slice(0, 5),
        website + '#folio/' + p.key + '?image=' + encodeURIComponent(id),
        byId.get(id),
      )
    }
  }
  for (const p of plates)
    for (const key of p.gallery) {
      put('初版详卡', p.name, 'p' + key, ...photoInfo[key].slice(0, 6), website + '#food/' + p.id, '')
    }
  for (const issue of issues)
    issue.photos.forEach((shot, index) => {
      put(
        '食材特写',
        issue.title,
        issue.id + '-' + (index + 1),
        shot.description,
        shot.original,
        shot.author,
        shot.license,
        shot.licenseUrl,
        shot.source,
        website + '#journal/' + issue.id,
        '',
      )
    })
  return '\uFEFF' + lines.join('\r\n') + '\r\n'
}

export function downloadSources(book, registry) {
  const file = new Blob([sourceList(book, registry)], { type: 'text/csv;charset=utf-8' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(file)
  link.download = '食趣园-图册与特写署名.csv'
  document.body.append(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
}
