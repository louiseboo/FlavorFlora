import { originalName } from './catalog'
import { languagePicker, installLanguages } from './locale'
import './languages.css'
import './photos.css'

// The credits document keeps its own offline photo database. Only its UI
// and headings are translated. Byline strings and the source CSV stay intact.
window.photoName = originalName
document.querySelector('header nav').insertAdjacentHTML('beforeend', languagePicker())
installLanguages('body > .wrap, head > title')
