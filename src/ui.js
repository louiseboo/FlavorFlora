import {
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  Search,
  Heart,
  X,
  BookOpen,
  Leaf,
  Globe2,
  FlaskConical,
  Dices,
  SlidersHorizontal,
  ChevronRight,
  ChevronDown,
  ChevronLeft,
  Check,
  ScanSearch,
  Gamepad2,
  RotateCcw,
  Microscope,
  Sparkles,
  Maximize2,
  Shuffle,
  RefreshCw,
  Sprout,
  Wind,
  MapPin,
  Images,
  Info,
  Plus,
  ZoomIn,
  Scale,
  Eye,
  EyeOff,
  Download,
  Menu,
  Wheat,
  Timer,
  Bookmark,
  Flower2,
  Trophy,
  LibraryBig,
  ChefHat,
  Orbit,
  ScanLine,
  Camera,
  MoveRight,
  Utensils,
  Shapes,
  AudioLines,
  BookMarked,
  ArrowUp,
  LayoutGrid,
  Flame,
  Carrot,
  Apple,
  Waves,
  Coffee,
  Fish,
  Beaker,
  Link2,
  Star,
} from 'lucide'
import { url } from './data'
const icons = {
  ArrowRight,
  ArrowLeft,
  ArrowUpRight,
  Search,
  Heart,
  X,
  BookOpen,
  Leaf,
  Globe2,
  FlaskConical,
  Dices,
  SlidersHorizontal,
  ChevronRight,
  ChevronDown,
  ChevronLeft,
  Check,
  ScanSearch,
  Gamepad2,
  RotateCcw,
  Microscope,
  Sparkles,
  Maximize2,
  Shuffle,
  RefreshCw,
  Sprout,
  Wind,
  MapPin,
  Images,
  Info,
  Plus,
  ZoomIn,
  Scale,
  Eye,
  EyeOff,
  Download,
  Menu,
  Wheat,
  Timer,
  Bookmark,
  Flower2,
  Trophy,
  LibraryBig,
  ChefHat,
  Orbit,
  ScanLine,
  Camera,
  MoveRight,
  Utensils,
  Shapes,
  AudioLines,
  BookMarked,
  ArrowUp,
  LayoutGrid,
  Flame,
  Carrot,
  Apple,
  Waves,
  Coffee,
  Fish,
  Beaker,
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
export const bg = () => '#F3F1EA'
export const tile = (p) => 'style="--tint:' + bg(p) + '"'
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
export const topHero = (pic, eyebrow, title, sub) =>
  '<section class="subhero"><div><small>' +
  eyebrow +
  '</small><h1>' +
  title +
  '</h1><p>' +
  sub +
  '</p></div><div class="subart">' +
  pic.map((p) => image(p, '', false)).join('') +
  '</div></section>'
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
