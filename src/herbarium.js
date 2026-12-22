import models from './folios/model-viewers.json'
import { link } from './ui'
import specimens from './folios/vouchers.json'

// Keep the specimen numbers identical in the reading pane and the gallery.
// An accession may have public metadata without a viewable specimen sheet.
export function herbarium(key) {
  return (specimens[key] || []).map(([code, name, part, sci, sub, place]) => {
    const plant = code.startsWith('GB')
    const route = plant ? 'plant/plant/0/' : 'medicine/medicine/1/'
    const url = 'https://www.cmherbarium.gov.hk/#/product_detail/' + route + code
    const catalogOnly = code === 'GB0000049a00'
    const label = catalogOnly ? '馆藏记录' : plant ? '腊叶标本' : '药材标本'
    return { code, name, part, sci, sub, place, url, label, catalogOnly }
  })
}

// Link to the museum's own viewer. No assets are embedded or fetched on open.
export function specimenModel(key) {
  const model = models[key]
  if (!model) return ''
  const [name, file] = model
  const remote = encodeURIComponent('/api/public/file/download.zip?fileId=' + file + '&documentType=3DModel')
  const museum = 'https://www.cmherbarium.gov.hk/#/'
  const viewer = link(museum + '3d_cmm_newpage?url=' + remote, '旋转看' + name)
  const catalog = link(museum + '3d_cmm', '馆方目录')
  return `<div class="museumModel">
    <div><span>3D 标本</span>${viewer}</div>
    <p>香港卫生署 · 在馆方网页拖动旋转、缩放。加载较慢时，可在${catalog}搜「${name}」。</p>
  </div>`
}
