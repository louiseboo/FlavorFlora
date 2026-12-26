import fs from 'node:fs'
import {build} from 'vite'

// The downloadable image directory is independent of the main offline book.
// Pack the same language controls, translations, fonts and font notices in it.
export async function photoDirectory() {
  const result = await build({
    logLevel:'error',
    build:{
      lib:{entry:'src/i18n/photos.js',formats:['iife'],name:'PhotoDirectory'},
      write:false,copyPublicDir:false,emptyOutDir:false,cssCodeSplit:false
    }
  })
  const {output} = Array.isArray(result) ? result[0] : result
  const js = output.find(f => f.type === 'chunk').code.replaceAll('</script','<\\/script')
  const css = output.find(f => f.fileName.endsWith('.css')).source.replace(
    /url\((?:["'])?[^)]*?fonts\/([a-z]+\.woff2)(?:["'])?\)/g,
    (_,file) => 'url(data:font/woff2;base64,' + fs.readFileSync('public/fonts/'+ file).toString('base64') + ')')
  if (/url\(["']?(?!data:)[^)]*fonts\//.test(css)) throw Error('Unbundled photo directory font')
  const licenses = ['NotoSansJP','NotoSerifJP','NotoSansKR','NotoSerifKR'].map(key =>
    key+'\n'+fs.readFileSync('public/licenses/'+key+'.txt','utf8').replaceAll('&','&amp;').replaceAll('<','&lt;')).join('\n')
  const file = 'dist/photographs.html'
  const page = fs.readFileSync('public/photographs.html','utf8')
    .replace('</pre></details>', () => '\n'+licenses+'</pre></details>')
    .replace('</head>', () => `<style>${css}</style></head>`)
    .replace('</body>', () => `<script>${js}</script></body>`)
  fs.writeFileSync(file,page)
}
