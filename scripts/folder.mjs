import fs from 'node:fs'
import path from 'node:path'

// The folder edition uses the exact same metadata and plates as the single
// HTML. Keeping WebPs separate also lets slower file:// parsers seek straight
// to a requested image. No web server, JS imports or local fetch required.
export function folder() {
  const root = fs.mkdtempSync('.cache/desktop-')
  const output = path.join(root, 'FlavorFlora')
  function pack(name, source) {
    const file = path.join(output, name)
    fs.mkdirSync(path.dirname(file), {recursive:true})
    if (typeof source === 'string') fs.copyFileSync(source, file, fs.constants.COPYFILE_FICLONE)
    else fs.writeFileSync(file, source)
  }
  function write(_, html, data, js) {
    // Empty index selects direct, local specimen files rather than fetch().
    const setup = 'window.FLORA_INDEX={};window.FLORA=' + JSON.stringify(data)
    const app = '<script type="module">' + setup + ';\n' + js.replaceAll('</script','<\\/script') + '</script>'
    fs.writeFileSync(path.join(output,'index.html'),html.replace('</body>',()=>app+'</body>'))
    console.log(output)
  }
  return {pack,bookmark(){},write}
}
