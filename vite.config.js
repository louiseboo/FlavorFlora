import {defineConfig} from 'vite'
export default defineConfig({base:'./',server:{watch:{ignored:['**/.cache/**','**/食趣园.html','**/design-plans/**']}},optimizeDeps:{entries:['index.html']},build:{target:'es2020',modulePreload:false,cssCodeSplit:false,assetsInlineLimit:0}})
