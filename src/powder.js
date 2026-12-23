import { link } from './ui'
import './powder.css'

// Guo et al. Foods 15 (2026), 584. The colour measurements in Table 5
// refer to powders. Table 4 gives a single sensory description per round
// for the rhizomes. Never duplicate those descriptions as species scores.
// Mean lightness (C, S), odour, taste, texture. Keep the published precision.
export const stages = [
  ['80.11', '68.57', '气味很淡', '涩，麻感强', '质硬，难折断'],
  ['70.18', '61.57', '稍有香气', '有一点麻', '硬而脆'],
  ['61.99', '56.84', '稍有香气', '微甜，仍有涩感', '硬度适中'],
  ['55.45', '54.20', '能闻到香气', '甜，略涩', '变软'],
  ['52.92', '50.627', '有香气', '甜，涩感消退', '软，仍有韧性'],
  ['51.94', '49.77', '香气较浓', '甜里带一点苦', '软而黏'],
  ['49.94', '49.30', '明显的焦香', '甜里带一点苦', '柔软，有弹性'],
  ['50.64', '48.82', '带焦香', '微甜，也有些苦', '柔软，有弹性'],
  ['49.25', '48.04', '轻微焦糊味', '酸、苦', '柔软，有弹性'],
  ['49.42', '47.47', '轻微焦糊味', '酸涩明显，余味有焦糊感', '柔软，有弹性'],
]

const point = n => n ? '第 ' + n + ' 轮' : '生样'
const names = ['多花黄精', '黄精']
const article = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC12896846/'
const start = 4

// Keep the 740 × 193 source plate intact. The two rows of five discs in
// each half become one continuous strip. Only the CSS viewport changes.
function spot(src, group, step) {
  const x = [[33, 93, 153, 214, 274], [471, 530, 589, 648, 707]][group][step % 5]
  const y = step < 5 ? 36 : 109
  return `<span class="powderChip"><img alt="" loading="lazy" src="${src}" style="left:${50 - x * 2}%;top:${50 - y * 2}%"></span>`
}

function note(i) {
  const [c, s, odour, taste, texture] = stages[i]
  return `<div class="powderResult">${[c,s].map((value, j) =>
    `<span>${names[j]} <b>${j ? 'S' : 'C'}${i}</b>　L* <strong>${value}</strong></span>`).join('')}</div>
    <p><strong>${point(i)} · 根茎品评</strong>　${odour}。${texture}，${taste}。</p>`
}

export function changePowder(control) {
  const index = Number(control.value)
  const out = control.closest('.powder').querySelector('output')
  if (Number.isInteger(index) && stages[index]) out.innerHTML = note(index)
}

export function powderStudy(key, picture) {
  if (key !== 'M66') return ''
  const src = picture('jmedpsealcolor')
  return `<section class="powder" aria-labelledby="powderTitle">
    <h3 id="powderTitle">黄精越蒸越甜吗？</h3>
    <p>研究者每轮酒蒸、干燥后都留下一份样品。点一列，看看粉末的颜色，再读同一轮的根茎品评。</p>
    <fieldset><legend>上排为多花黄精 C，下排为黄精 S</legend>
      <div class="powderRounds">${stages.map((_,i) => `<label>
        <input type="radio" data-powder name="powder-rounds" value="${i}" ${i === start ? 'checked' : ''} aria-label="${point(i)}">
        <span>${i || '生'}${spot(src,0,i)}${spot(src,1,i)}</span>
      </label>`).join('')}</div>
    </fieldset>
    <output aria-live="polite" aria-atomic="true">${note(start)}</output>
    <details><summary>怎样读这两行颜色？</summary>
      <p>明度 L* 从黑到白为 0 到 100。两种粉末在头几轮都明显变暗，后面变化变小。到第八轮，品评记录里已经出现酸味和苦味。</p>
      <p>明度取三次测量的平均值。根茎品评按轮次合记，不能据此判断两种黄精哪种更甜。图中只比较本研究样品，屏幕颜色仅供观察。</p>
      <p>${link(article+'#foods-15-00584-t004','Guo 等（2026）· 表 4、5')} · ${link(article+'figure/foods-15-00584-f007/','图 7 · 按轮次排版')} · ${link('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0')}</p>
    </details>
  </section>`
}
