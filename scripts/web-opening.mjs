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
  const pictures = {}
  for (const story of stories) {
    const files = ['journal/' + story.shots[0] + '.webp', ...stops[story.id].map(([id]) => picturePath(id))]
    for (const file of files) pictures['./' + file] = await miniature(file, 136, 46)
  }

  // The first paint uses the same type and geometry as the printed cover.
  // Do not show a picture before the selected plant is known.
  const styles = web(`<style>
    .bookOpening{padding-top:68px}
    .bookOpening .folioMast{position:relative}
    .bookOpening .folioMast::after{content:'';display:block;height:1px;background:var(--ink);transform:scaleX(.12);transform-origin:center}
    @media(max-width:815px){.bookOpening{padding-top:96px}}
    @media(prefers-reduced-motion:no-preference){.bookOpening .folioMast::after{animation:openPrint 1.4s ease-in-out 3 alternate}}
    @keyframes openPrint{from{transform:scaleX(.12)}to{transform:scaleX(.6)}}
    @media(scripting:none){.bookOpening{display:none}}
  </style>`)
  const title = web(
    '<div role="status" aria-busy="true" class="bookOpening wrap"><div class="folioMast"><div class="masthead"><span class="wordmark" lang="en">Flavor<wbr>Flora</span></div></div></div>',
  )
  const preview = web(`<script>window.FLORA_PREVIEWS=${JSON.stringify(pictures)}</script>`)
  const result = html
    .replace('</head>', () => styles + '</head>')
    .replace('<noscript>', () => title + '<noscript>')
    .replace('</body>', () => preview + '</body>')
  if (!result.includes('class="bookOpening wrap"') || withoutOpening(result) !== html)
    throw Error('Web opening markup')
  if (Buffer.byteLength(result) > 250 * 1024) throw Error('Opening exceeds 250 KiB')
  return result
}
