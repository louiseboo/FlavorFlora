import values from './folios/water.json'
import { sampleBasis } from './sample-basis'
import { esc } from './ui'

// The same ID can mean fish in Taiwan and bean paste in Japan.
// A source with no reported water value is different from a printed zero.
export const waterValue = (tab, id) => values[tab + '/' + id]

const format = raw => {
  if (raw == null) return '未列'
  if (raw === 'Tr') return '微量 Tr'
  return raw.startsWith('(') ? raw.slice(1,-1) + ' g（推定）' : raw + ' g'
}

function scale(raw) {
  if (raw == null || raw === 'Tr') return ''
  const width = Number(raw.replace(/[()]/g, ''))
  if (!(width >= 0 && width <= 100)) return ''
  return `<div class="waterScale" aria-hidden="true"><span style="width:${width}%"></span></div>`
}

export function waterLine(tab, id) {
  const raw = waterValue(tab, id)
  if (raw === undefined) return ''
  return `<div class="waterLine" data-water="${esc(tab+'/'+id)}">每 100 克${esc(sampleBasis(id))}中${raw==null?'水分':'含水'} <b>${esc(format(raw))}</b>
      ${scale(raw)}</div>`
}

export function waterChart(samples) {
  return `<figure class="waterChart"><figcaption>两份样本各有多少水？<small>每 100 克</small></figcaption>
    ${samples.map(([tab,id], index) => {
      const raw = waterValue(tab,id)
      return `<div data-water="${esc(tab+'/'+id)}">
        <span>${index?'B':'A'}　${esc(sampleBasis(id))}</span>
        <b>${esc(format(raw))}</b>${scale(raw)}
      </div>`
    }).join('')}
  </figure>`
}
