import { btn, esc, icon, toast } from './ui'
import { languageQuery } from './i18n/locale'
import { wordmark } from './journal'

export const repository = 'https://github.com/louiseboo/FlavorFlora'
export const website = 'https://louiseboo.github.io/FlavorFlora/'

export const githubLink = (label = 'GitHub', className = 'sourceLink') =>
  `<a class="${className}" href="${repository}" target="_blank" rel="noopener noreferrer" aria-label="${esc(label)} · 查看食趣园开源项目（在新窗口打开）" title="在 GitHub 上查看食趣园">${icon('Star', 17)}<span>${label}</span></a>`

export function foreword(close) {
  return `<article class="letter">${close}
    <div class="letterPlate" aria-hidden="true">${wordmark}</div>
    <div class="letterText">
      <small>卷首语</small>
      <h2 id="dialogTitle">写给大人和孩子</h2>
      <p>香菜和芫荽籽，闻起来为什么这么不像？</p>
      <p>一把鲜叶切开，有青草气。把香料罐里的芫荽籽轻轻压碎，闻到的却是温暖的柑橘香。它们长在同一株植物上。那颗圆圆的「籽」，其实还是一枚果实。</p>
      <p>我做食品研发，最喜欢这样的时刻。一个再熟悉不过的味道，忽然有了新鲜的来历。</p>
      <p>小朋友可以从数一数八角的角开始。大人也可以试着说说，一碗汤里，哪一缕香气来自叶子，哪一缕来自种子。我们每天都要吃饭，都值得认识餐桌上的食物。</p>
      <blockquote>懂得吃，也是一种高级的审美。</blockquote>
      <p>愿我们都能尝出细微的差别，也说得出自己为什么喜欢这一口。</p>
      <div class="signed">Louise Lu</div>
      <p class="editionLocal editionCredit">关于译名与原文</p>
      <div class="actions">${btn('item:1', '从香菜开始 ' + icon('ArrowRight', 16), 'pill on')}${btn('go:board', '看看标本桌', 'pill')}${githubLink('Star on GitHub')}</div>
    </div>
  </article>`
}

export const shareLink = (p) =>
  btn(
    (p.key ? 'copyFolio:' : 'copyPlate:') + p.id,
    icon('Link2', 16) + '复制链接',
    'shareLink',
    '复制链接 · ' + p.name + '图鉴',
  )

export async function copyPlate(p, button, sample = '') {
  const link = website + languageQuery() + (p.key ? '#folio/' : '#food/') + p.id + sample
  if (button.dataset.copying) return
  button.dataset.copying = 'true'
  const initial = button.innerHTML
  const aria = button.getAttribute('aria-label')
  const kind = button.classList.contains('copyForms') ? '形态图册' : button.classList.contains('copyStudy') ? '双图' : button.dataset.act?.startsWith('shareBlend:') ? '配料图' : button.dataset.act==='shareScan' ? '切面' : button.classList.contains('nutShare') ? '小坚果对照' : '图鉴'
  try {
    await navigator.clipboard.writeText(link)
    button.innerHTML = icon('Check', 16) + '已复制'
    button.setAttribute('aria-label', '已复制 · ' + p.name + kind + '链接')
    toast('已复制' + p.name + '的' + kind + '链接')
    setTimeout(() => {
      delete button.dataset.copying
      button.innerHTML = initial
      if (aria) button.setAttribute('aria-label', aria)
      else button.removeAttribute('aria-label')
    }, 1800)
  } catch {
    delete button.dataset.copying
    const host = button.closest('.right, .folioSpread, .studyRoom, .formSheet')
    if (!host) return
    let input = host.querySelector('.shareAddress')
    if (!input) {
      const label = esc('选择并复制' + p.name + '的' + kind + '链接')
      host
        .querySelector('.eyebrow, .folioTop, .studyTools, .sheetTools')
        .insertAdjacentHTML(
          'afterend',
          `<input class="shareAddress" readonly aria-label="${label}" value="${esc(link)}">`,
        )
      input = host.querySelector('.shareAddress')
    }
    input.value = link
    input.focus()
    input.select()
  }
}
