import fs from 'node:fs'
import { Script } from 'node:vm'

// The browser can parse a large file:// page much more slowly than it can
// render the catalogue. Launch on the cover and the first two spreads, then
// keep filing plates in the background. No fetch, worker or service required.
function openLibrary(total, preview) {
  const vault = window.FLORA_BIN = document.createDocumentFragment()
  const bar = document.getElementById('archiveDesk')
  const count = document.getElementById('archiveRead')
  const meter = document.getElementById('archiveMeter')
  const pending = new Map()
  meter.max = total
  bar.hidden = false

  // A URL identifies ONE exact source, never a card position or a DOM node.
  // If a reader navigates or changes the image before the bytes arrive,
  // the old request cannot replace the new image.
  window.FLORA_PENDING = (block, offset, size) => {
    const src = preview + '#' + block + '-' + offset
    pending.set(src, [block, offset, size])
    return src
  }
  function reveal(img) {
    const pos = pending.get(img.getAttribute('src'))
    if (!pos) return
    const [block, offset, size] = pos
    const part = vault.getElementById('ff' + block)
    if (part) img.src = part.textContent.slice(offset, offset + size)
  }
  window.FLORA_SHELVE = n => {
    for (const part of document.querySelectorAll('script[type="application/octet-stream"]')) vault.append(part)
    if (pending.size) {
      // Include lazy images below the fold as well as open dialogs.
      for (const img of document.querySelectorAll('img[src^="data:image/svg+xml;"]')) reveal(img)
      for (const [src, [block]] of pending) if (block < n) pending.delete(src)
    }
    meter.value = n
    count.textContent = Math.floor(100 * n / total) + '%'
    if (n === total) {
      bar.remove()
      delete window.FLORA_PENDING
      delete window.FLORA_SHELVE
    }
  }
}

const status = `<style>
 #archiveDesk:not([hidden]){display:flex;align-items:center;gap:12px;padding:7px max(16px,4vw);font:13px/1.5 "PingFang SC",system-ui,sans-serif;font-variant-numeric:tabular-nums;color:#274934;background:#eef1eb;border-bottom:1px solid #dfe2d9}
 #archiveMeter{min-width:24px;flex:1;height:4px;border:0;color:#1b5e3a;background:#d8dcd2;accent-color:#1b5e3a}
 #archiveMeter::-webkit-progress-bar{background:#d8dcd2}
 #archiveMeter::-webkit-progress-value{background:#1b5e3a}
 #archiveMeter::-moz-progress-bar{background:#1b5e3a}
 #archiveRead{min-width:4ch;text-align:right}
</style>`
const bar = `<aside id="archiveDesk" aria-label="离线图鉴" hidden>
 <label for="archiveMeter">正在读取本地图版</label>
 <progress id="archiveMeter" value="0"></progress>
 <span id="archiveRead">0%</span>
</aside>`
const preview = 'data:image/svg+xml;base64,' + Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="360" height="280" viewBox="0 0 360 280">
 <rect width="360" height="280" fill="#f4f2ec"/>
 <path fill="none" stroke="#476451" stroke-width="2" d="M159 146l37-40m-30 32Q141 103 207 93Q201 148 166 138Z"/>
 <text x="180" y="183" font-family="sans-serif" font-size="17" text-anchor="middle" fill="#3e4e44">正在读取图版</text>
</svg>`).toString('base64')

const mime = 'data:image/webp;base64,'
export function library() {
  const blocks = [], index = Object.create(null)
  let length = 0
  function pack(path, source) {
    const bytes = typeof source === 'string' ? fs.statSync(source).size : source.length
    const size = mime.length + Math.ceil(bytes / 3) * 4
    if (!length || length + size > 512 * 1024) {
      blocks.push([])
      length = 0
    }
    if (index[path]) throw Error('Duplicate offline plate ' + path)
    index[path] = [blocks.length - 1, length, size]
    blocks.at(-1).push({ source, path })
    length += size
  }
  // Finish the front section on a block boundary.
  let start
  function bookmark() {
    start = blocks.length
    length = 0
  }
  function write(out, html, data, js) {
    if (!start || !html.includes('<header></header>')) throw Error('Missing opening plates or header')
    const [intro, outro] = html.split('</body>')
    const app = `(() => {"use strict";\n${js.replaceAll('</script','<\\/script')}\n})();`
    // Fail the build if a future bundle needs module-only syntax. A module
    // script would defer interaction until the end of the file.
    new Script(app)
    fs.writeFileSync(out, intro.replace('</head>',status+'</head>').replace('</header>','</header>'+bar))
    const script = body => fs.appendFileSync(out, '<script>' + body + '\ndocument.currentScript.remove()</script>\n')
    script(`(${openLibrary})(${blocks.length},"${preview}");`)
    for (const [i, group] of blocks.entries()) {
      let text = ''
      for (const { source, path } of group) {
        const buffer = typeof source === 'string' ? fs.readFileSync(source) : source
        const src = mime + buffer.toString('base64')
        if (src.length !== index[path][2]) throw Error('Plate changed while building ' + path)
        text += src
      }
      fs.appendFileSync(out, `<script type="application/octet-stream" id="ff${i}">${text}</script>\n`)
      const n = i + 1
      if (n === start || n === blocks.length || n % 16 === 0) script(`window.FLORA_SHELVE(${n});`)
      if (n === start) {
        script('window.FLORA=' + JSON.stringify(data) + ';\nwindow.FLORA_INDEX=' + JSON.stringify(index) + ';')
        script(app)
      }
    }
    fs.appendFileSync(out, '</body>' + outro)
  }
  return { pack, bookmark, write }
}
