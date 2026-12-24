import { printAttrs } from './print'
import { coverPhoto } from './portraits'
import {
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  Search,
  Heart,
  X,
  BookOpen,
  Globe2,
  FlaskConical,
  Dices,
  SlidersHorizontal,
  ChevronRight,
  ChevronDown,
  ChevronLeft,
  Check,
  RotateCcw,
  Shuffle,
  Sprout,
  Wind,
  Plus,
  ZoomIn,
  Scale,
  Eye,
  EyeOff,
  Download,
  Bookmark,
  Trophy,
  Orbit,
  MoveRight,
  Shapes,
  ArrowUp,
  Link2,
  Star,
} from 'lucide'
import { url, photoInfo } from './data'
const icons = {
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  Search,
  Heart,
  X,
  BookOpen,
  Globe2,
  FlaskConical,
  Dices,
  SlidersHorizontal,
  ChevronRight,
  ChevronDown,
  ChevronLeft,
  Check,
  RotateCcw,
  Shuffle,
  Sprout,
  Wind,
  Plus,
  ZoomIn,
  Scale,
  Eye,
  EyeOff,
  Download,
  Bookmark,
  Trophy,
  Orbit,
  MoveRight,
  Shapes,
  ArrowUp,
  Link2,
  Star,
}
export function icon(name, size = 20) {
  return (
    '<svg width="' +
    size +
    '" height="' +
    size +
    '" class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    icons[name]
      .map(
        ([el, attrs]) =>
          '<' +
          el +
          ' ' +
          Object.keys(attrs)
            .map((k) => k + '="' + attrs[k] + '"')
            .join(' ') +
          '/>',
      )
      .join('') +
    '</svg>'
  )
}
export const $ = (q, el = document) => el.querySelector(q)
export const esc = (s) =>
  String(s ?? '').replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  )
export const link = (u, t) =>
  '<a class="out" target="_blank" rel="noopener noreferrer" href="' +
  esc(u) +
  '">' +
  esc(t) +
  icon('ArrowUpRight', 15) +
  '</a>'
export const btn = (a, body, cls = '', title = '') =>
  '<button type="button" data-act="' +
  esc(a) +
  '" class="' +
  cls +
  '" ' +
  (title ? 'aria-label="' + esc(title) + '" title="' + esc(title) + '"' : '') +
  '>' +
  body +
  '</button>'
export const tags = (p) =>
  '<div class="tags">' + p.notes.map((x) => '<span>' + x + '</span>').join('') + '</div>'
export const option = (v, t, selected) =>
  '<option value="' +
  esc(v) +
  '" ' +
  (String(v) === String(selected) ? 'selected' : '') +
  '>' +
  esc(t) +
  '</option>'
export const select = (id, title, items, value, all = true) =>
  '<label class="select"><span class="sr">' +
  title +
  '</span><select id="' +
  id +
  '" aria-label="' +
  title +
  '">' +
  (all ? option('', title, value) : '') +
  items.map((x) => (Array.isArray(x) ? option(x[0], x[1], value) : option(x, x, value))).join('') +
  '</select>' +
  icon('ChevronDown', 16) +
  '</label>'
export const image = (p, cl = '', lazy = true) =>
  '<img src="' +
  url(p.image) +
  '" alt="' +
  esc(p.name) +
  '示意图" class="' +
  cl +
  '" ' +
  (lazy ? 'loading="lazy"' : '') +
  ' draggable="false">'
// Keep the print and attribution on the same plate, whichever page opens it.
export function portrait(p, lazy = true) {
  const key = coverPhoto(p)
  const label = esc(p.name + ' · ' + photoInfo[key][0])
  return `<img ${printAttrs('p'+key)} alt="${label}" src="${url('photos/' + key + '.webp')}" ${lazy ? 'loading="lazy"' : ''} draggable="false">`
}
export const rnd = (arr) => arr[Math.floor(Math.random() * arr.length)]
export function shuffle(arr) {
  const copy = arr.slice()
  for (let i = copy.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
let timer
export function toast(s) {
  let el = $('.toast')
  el.textContent = s
  el.classList.add('show')
  clearTimeout(timer)
  timer = setTimeout(() => el.classList.remove('show'), 2300)
}
export function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem('flora:' + key)) ?? fallback
  } catch {
    return fallback
  }
}
export function save(key, v) {
  try {
    localStorage.setItem('flora:' + key, JSON.stringify(v))
    return true
  } catch {
    return false
  }
}
export function topHero(p, eyebrow, title, sub) {
  const number = String(p.id).padStart(2, '0')
  return `<section class="subhero">
    <div><small lang="en">${eyebrow}</small><h1>${title}</h1><p>${sub}</p></div>
    <figure class="subart">
      ${btn('item:' + p.id, portrait(p, false), 'pressPhoto', '看' + p.name + '的图鉴与署名')}
      <figcaption><span>Nº ${number}</span> ${esc(p.name)}</figcaption>
    </figure>
  </section>`
}
export const empty = (title, why, actions) =>
  '<div class="empty"><img src="' +
  url('sprout.svg') +
  '" alt=""><h3>' +
  title +
  '</h3><p>' +
  why +
  '</p><div class="actions">' +
  actions +
  '</div></div>'
