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
export default defineConfig({plugins:[botanicalArchive],base:'./',server:{watch:{ignored:['**/.cache/**','**/食趣园.html','**/design-plans/**']}},optimizeDeps:{entries:['index.html']},build:{target:'es2020',modulePreload:false,cssCodeSplit:false,assetsInlineLimit:0}})
