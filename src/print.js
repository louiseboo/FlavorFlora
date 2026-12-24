import tones from './folios/light.json'

// These settings apply to the illustration on a page. Detail viewers, scans,
// drawings and reference plates keep the underlying capture, including scale.
// Each replacement stays within its own credited album. Use its stable ID
// when opening the reader, including from the medicine directory.
export const frontPlates = {
  M79: ['wceabab9085d90', '芦苇根茎'],
  M87: ['we0b1a50d89cd0', '当归干片'],
  M95: ['i334757777', '铁皮石斛的花'],
  M104: ['i774090522', '天冬的花'],
  C35: ['i594117745', '单瓣茉莉'],
  C222: ['wf6994af23614d', '花'],
  K170: ['wd4c98ddaa1765', '干酵母'],
  G72: ['wf56174c138aa6', '五香粉与原料'],
}
const framing = {
  'journal/lemon.webp': '49% 60%',
  'journal/baskets.webp': '47% 59%',
  'journal/1-7.webp': '48% 49%',
  'journal/73-10.webp': '52% 46%',
  'journal/54-5.webp': '55% 48%',
  'journal/2-22.webp': '51% 60%',
  'journal/38-36.webp': '48% 46%',
  'journal/39-29.webp': '50% 45%',
  'p1-0': '48% 43%',
  'p7-1': '52% 64%',
  'p4-4': '49% 42%',
  'p5-8': '52% 49%',
  'p9-29': '43% 50%',
  'p23-6': '60% 50%',
  'p39-5': '49% 59%',
  'p11-4': '53% 47%',
}
export function printAttrs(id) {
  const tone = tones[id]
  if (!tone) return ''
  const focal = framing[id]
  return `data-print="${tone}"${focal ? ' style="--focal:' + focal + '"' : ''}`
}
export const profileFor = (id) => tones[id] || ''
