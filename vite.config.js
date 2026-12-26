import {readFileSync} from 'node:fs'
import {defineConfig} from 'vite'
import {inEdition} from './src/medicine-csv.js'

// Official positions are used by study links. The public bundles can keep
// those positions without distributing the out-of-scope dossiers.
const botanicalArchive = {
  name: 'botanical-archive',
  enforce: 'pre',
  apply: 'build',
  load(id) {
    if (!id.endsWith('/src/regulations.json')) return null
    const archive = JSON.parse(readFileSync(id, 'utf8'))
    archive.entries = archive.entries.map(row => inEdition(row) ? row : null)
    return JSON.stringify(archive)
  }
}
// Development uses the same entry that the release build inlines for offline use.
const photoDirectory = {
  name:'photo-directory-dev',
  apply:'serve',
  configureServer(server) {
    server.middlewares.use((req,res,next)=>{
      if(req.url?.split('?')[0] !== '/photographs.html') return next()
      res.setHeader('Content-Type','text/html; charset=utf-8')
      res.end(readFileSync('public/photographs.html','utf8').replace('</body>',
        '<script type="module" src="/src/i18n/photos.js"></script></body>'))
    })
  }
}
export default defineConfig({plugins:[botanicalArchive,photoDirectory],base:'./',server:{watch:{ignored:['**/.cache/**','**/食趣园.html','**/design-plans/**']}},optimizeDeps:{entries:['index.html']},build:{target:'es2020',modulePreload:false,cssCodeSplit:false,assetsInlineLimit:0}})
