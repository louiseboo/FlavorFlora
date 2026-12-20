import { photoInfo, url } from './data'
import { btn, esc, icon, link } from './ui'

// The opening feature uses one photo series, plus the existing cross-section
// from plate 37. The numbers in the Commons filenames belong to the series.
const sicily = (file, description, original) => ({
  src: 'journal/' + file + '.webp',
  description,
  original,
  author: 'Laila Pozzo',
  license: 'CC BY 3.0',
  licenseUrl: 'https://creativecommons.org/licenses/by/3.0/',
  source: 'https://commons.wikimedia.org/wiki/File:' + original.replaceAll(' ', '_'),
})
const [, original, author, license, licenseUrl, source] = photoInfo['37-g3']
const photos = [
  sicily('lemon', '枝头的柠檬和一朵白花', 'Limone di Siracusa IGP 3.jpg'),
  sicily('baskets', '采摘篮', 'Limone di Siracusa IGP 4.jpg'),
  sicily('orchard', '西西里的柠檬园', 'Limone di Siracusa IGP 8.png'),
  {
    src: 'photos/37-g3.webp',
    description: '透光看柠檬的横切面',
    original,
    author,
    license,
    licenseUrl,
    source,
  },
]

const plate = (i) => String(i + 1).padStart(2, '0')
const photo = (i, cls) => {
  const shot = photos[i]
  return btn(
    'print:' + i,
    `<img src="${url(shot.src)}" alt="${esc(shot.description)}" ${i === 0 ? 'fetchpriority="high"' : ''}>`,
    cls + ' pressPhoto',
    '放大查看' + shot.description,
  )
}
const credit = (p) =>
  link(p.source, p.original) + ' · ' + esc(p.author) + ' · ' + link(p.licenseUrl, p.license)
export const journalCredits = () =>
  `<h3>食材特写 · 柠檬皮</h3><p>西西里叙拉古的柠檬、采摘篮和果园由 Laila Pozzo 拍摄。横切面由 Neil Lloyd 拍摄，亦见柠檬图鉴。图片按版面裁切显示，转为 WebP。点开图片可查看完整画面和署名。</p>${photos.map((p) => `<p class="credit">${credit(p)}</p>`).join('')}`

export const movePrint = (i, d) => (i + d + photos.length) % photos.length
export function printZoom(i) {
  const p = photos[i]
  return (
    btn('unzoom', icon('X'), 'circle close', '关闭大图') +
    `<div class="zoomview">
      ${btn('print:' + movePrint(i, -1), icon('ChevronLeft'), 'circle', '上一张')}
      <img src="${url(p.src)}" alt="${p.description}">
      ${btn('print:' + movePrint(i, 1), icon('ChevronRight'), 'circle', '下一张')}
    </div><strong>${plate(i)}　${p.description}</strong><div class="credit">${credit(p)} · 转为 WebP</div>`
  )
}

// A single upright nameplate. Kerning and the two capital F's are set in CSS.
export const wordmark = '<span class="wordmark" lang="en">Flavor<wbr>Flora</span>'
const lead = '烤鱼用掉了半只柠檬。<br>最香的那一层，还在案板上。'
export function cover() {
  return `<section class="hero wrap" aria-label="食趣园 · 食材特写">
    <div class="masthead">${wordmark}</div>
    <div class="coverSpread">
      <figure class="openingPhoto">
        ${photo(0, 'coverPhoto')}
        <figcaption><span><span class="photoNumber">01</span>摄影　<a href="${photos[0].source}" target="_blank" rel="noopener noreferrer" lang="en">Laila Pozzo</a></span><span lang="it">Siracusa, Sicilia</span></figcaption>
      </figure>
      <div class="coverCopy">
        <div>
          <p class="featureLabel">食材特写 <span lang="en">Nº 37</span></p>
          <h1>柠檬皮</h1>
          <p class="deck">${lead}</p>
          ${btn('go:journal', '读这篇 ' + icon('MoveRight', 26), 'readFeature', '读这篇 · 柠檬皮')}
        </div>
        <figure class="basketPhoto">
          ${photo(1, 'pickers')}
          <figcaption><span>02</span> 采摘篮</figcaption>
        </figure>
      </div>
    </div>
  </section>`
}

function illustration(i) {
  return `<figure>${photo(i, 'storyPhoto')}<figcaption><span>${plate(i)}</span> ${photos[i].description}　摄影 ${photos[i].author}</figcaption></figure>`
}
export function feature() {
  return `<article class="wrap feature">
    <div class="runningTitle">
      ${btn('go:home', icon('ArrowLeft', 18) + ' 返回封面', 'textbutton')}
      <span>食材特写　Nº 37</span>
    </div>
    <div class="featureHead">
      <h1>柠檬皮</h1>
      <p>${lead}</p>
    </div>
    <section class="featureRow">
      <div><h2>先刨皮，再挤汁。</h2>
        <p>在窗边转一转柠檬。黄皮上有许多针尖大的小点，底下藏着挥发油。掰弯一小片果皮，手指上就沾了香。</p>
        <p>把皮屑刨在盘子的一边，另一边滴几滴汁。分开闻，再各尝一点。黄皮的清香里有柠檬烯和柠檬醛，果汁的酸味主要来自柠檬酸。</p>
      </div>
      ${illustration(2)}
    </section>
    <section class="featureRow reverse">
      <div><h2>白色那层呢？</h2>
        <p>黄色外皮下面，紧贴着一层白瓤。它的味道有些苦。刨皮的时候，刀口刚碰到白色，手就该转一转，换个地方了。</p>
        <p>鱼端上桌，先挤几滴汁，尝一口。再撒上一撮刚才留下的黄皮屑，尝第二口。你更喜欢哪一口？</p>
        <div class="actions">
          ${btn('item:37', '看柠檬图鉴 ' + icon('MoveRight', 23), 'readFeature')}
          ${btn('compare:37', '对比风味', 'textbutton')}
        </div>
      </div>
      ${illustration(3)}
    </section>
    <div class="featureEnd">
      ${btn('about', '摄影与资料来源', 'textbutton')}
      ${btn('browse', '翻阅全部食材 ' + icon('MoveRight', 24), 'textbutton')}
    </div>
  </article>`
}
