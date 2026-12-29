import sharp from 'sharp'
import { stories } from '../src/stories.js'
import { stops } from '../src/garden-stops.js'
import { picturePath } from '../src/picture-path.js'

// Tiny same-frame previews belong only to the hosted copy. Both file://
// editions already have the full plates at hand. A reused dist must yield
// the same folder edition as a fresh build.
const start = '<!-- web-opening -->'
const end = '<!-- /web-opening -->'
const web = (markup) => start + markup + end
export const withoutOpening = (html) =>
  html.replace(/<!-- web-opening -->[\s\S]*?<!-- \/web-opening -->/g, '')

async function miniature(path, width, quality) {
  const bytes = await sharp('dist/' + path)
    .resize({ width, withoutEnlargement: true })
    .webp({ quality })
    .toBuffer()
  return 'data:image/webp;base64,' + bytes.toString('base64')
}

export async function webOpening(html) {
  const scene = await miniature('art/promenade.webp', 690, 72)
  const pictures = {}
  for (const story of stories) {
    const files = ['journal/' + story.shots[0] + '.webp', ...stops[story.id].map(([id]) => picturePath(id))]
    for (const file of files) pictures['./' + file] = await miniature(file, 136, 46)
  }

  const styles = web(`<style>
    .gardenArt,.bookOpening::after{background:url("${scene}") center/100% 100% no-repeat}
    .bookOpening{margin:auto;display:grid;justify-items:center;align-content:center;min-height:80vh;gap:clamp(20px,5vw,48px);background:#f9f7ef;color:#133e30}
    .bookOpening::after{content:'';width:min(580px,85vw);aspect-ratio:3;mix-blend-mode:multiply}
    .bookOpening span{font:normal min(12vw,86px)/1.1 Georgia,serif;letter-spacing:-.05em}
    .bookOpening b{width:min(110px,21vw);height:2px;background:#d3c7ae;overflow:hidden;order:1}
    .bookOpening b::before{content:'';display:block;width:55%;height:100%;background:#795522}
    @media(prefers-reduced-motion:no-preference){.bookOpening b::before{animation:openPrint 1.4s ease-in-out 3 alternate}}
    @keyframes openPrint{from{transform:translateX(-90%)}to{transform:translateX(175%)}}
    @media(scripting:none){.bookOpening{display:none}}
  </style>`)
  const title = web(
    '<div role="status" aria-busy="true" class="bookOpening"><span lang="en">FlavorFlora</span><b aria-hidden="true"></b></div>',
  )
  const preview = web(`<script>window.FLORA_PREVIEWS=${JSON.stringify(pictures)}</script>`)
  const result = html
    .replace('</head>', () => styles + '</head>')
    .replace('<noscript>', () => title + '<noscript>')
    .replace('</body>', () => preview + '</body>')
  if (!result.includes('class="bookOpening"') || withoutOpening(result) !== html)
    throw Error('Web opening markup')
  if (Buffer.byteLength(result) > 250 * 1024) throw Error('Opening exceeds 250 KiB')
  return result
}
