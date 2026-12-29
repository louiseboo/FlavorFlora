import { folioFromPlate, picture } from './folios'
import { printAttrs } from './print'
import { btn, esc, toast } from './ui'
import { coverSource, upgradeCover } from './cover-preview'
import { stops } from './garden-stops'
import { tourLabel } from './garden-scene'

// A guided reading is opt-in. Manual navigation, backgrounding the tab,
// scrolling past the plate and opening a detail all give control back.
const dwell = 6600
let timer,
  watch,
  sequence = 0
let playing = false
const redraw = () => {
  const hero = document.querySelector('.hero[data-issue]')
  if (hero) {
    const at = Number(hero.dataset.stop)
    hero.classList.toggle('isPlaying', playing)
    hero.querySelector('.tourPlay').innerHTML = tourLabel(state(at, 3))
  }
  const film = document.querySelector('.plantFilm')
  if (film) {
    const mode = state(+film.dataset.at, +film.dataset.last)
    const label = filmLabels[mode]
    film.innerHTML = tourLabel(mode, label)
    film.setAttribute('aria-label', label)
    film.title = label
    film.closest('.growingSheet').classList.toggle('isPlaying', playing)
  }
}
const state = (at, last) => (playing ? 'pause' : !at ? 'play' : at === last ? 'again' : 'resume')
const filmLabels = { play: '连续看图', pause: '暂停', resume: '接着看图', again: '再看一遍' }
export function filmButton(at, last) {
  const mode = state(at, last)
  const label = filmLabels[mode]
  return `<button type="button" class="plantFilm" data-act="plantPlay" data-at="${at}" data-last="${last}" aria-label="${label}" title="${label}">${tourLabel(mode, label)}</button>`
}

export function pauseTour() {
  sequence++
  clearTimeout(timer)
  watch?.disconnect()
  watch = undefined
  if (playing) {
    playing = false
    redraw()
  }
}
function start(node) {
  pauseTour()
  playing = true
  redraw()
  if ('IntersectionObserver' in window) {
    watch = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.target.isConnected && !entry.isIntersecting)) pauseTour()
    })
    watch.observe(node)
  }
}
export function installTour() {
  if (globalThis.FLORA_PREVIEWS) {
    // New covers are inserted by the initial render and by the shuffle action.
    document.addEventListener('load', event => {
      if (event.target?.matches?.('.coverPhoto img[data-cover-source]')) upgradeCover(event.target)
    }, true)
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) pauseTour()
  })
  window.addEventListener('pagehide', pauseTour)
  document.addEventListener('focusin', (e) => {
    if (playing && !e.target.closest('.tourPlay,.plantFilm')) pauseTour()
  })
}

function arrive(node, direction = 1) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !node?.animate) return
  node.animate(
    [
      { opacity: 0.28, transform: 'translateX(' + direction * 10 + 'px)' },
      { opacity: 1, transform: 'none' },
    ],
    { duration: 420, easing: 'cubic-bezier(.22,.61,.36,1)' },
  )
}

export function revealStage(direction) {
  arrive(document.querySelector('.growingPrint img'), direction)
  arrive(document.querySelector('.plantNarrative'), direction)
}

// Keep the current photograph, caption and zoom target together until the next
// photograph is decoded. Ignore late arrivals after a rapid tap or a new cover.
export async function visit(hero, at, original, automatic = false) {
  if (!automatic) pauseTour()
  const previous = Number(hero.dataset.stop)
  const page = stops[hero.dataset.issue]
  if (!page || at < 0 || at > page.length) return
  const key = folioFromPlate(Number(hero.dataset.issue))
  const [id, caption] = page[at - 1] || []
  const slot = hero.querySelector('.openingPhoto')
  const request = ++sequence
  slot.dataset.request = request
  const next = document.createElement('div')
  next.innerHTML = at
    ? btn(
        'openGrowth:' + key + ':' + id,
        `<img ${printAttrs(id)} alt="${esc(caption)}" ${coverSource(picture(id))}>`,
        'coverPhoto pressPhoto',
        '放大查看',
      )
    : original.photo
  const replacement = next.firstElementChild
  const image = replacement.querySelector('img')
  slot.setAttribute('aria-busy', 'true')
  try {
    if (image.decode) await image.decode()
  } catch {
    if (sequence === request && hero.isConnected) {
      pauseTour()
      toast('这张图暂时打不开，请再试一次。')
    }
    return
  } finally {
    if (Number(slot.dataset.request) === request) {
      delete slot.dataset.request
      slot.removeAttribute('aria-busy')
    }
  }
  if (request !== sequence || !hero.isConnected) return
  const old = hero.querySelector('.coverPhoto')
  const home = hero.querySelector('.tourHome')
  const focus = old.matches(':focus')
  if (!at && home.matches(':focus')) hero.querySelector('.tourPlay').focus({ preventScroll: true })
  home.hidden = !at
  old.replaceWith(replacement)
  upgradeCover(image)
  if (focus) replacement.focus({ preventScroll: true })
  hero.dataset.stop = at
  const deck = hero.querySelector('.deck')
  deck.innerHTML = at ? esc(caption) : original.lead
  hero.querySelectorAll('.gardenStop').forEach((el, i) => el.setAttribute('aria-pressed', i + 1 === at))
  hero.querySelectorAll('.tourProgress i').forEach((el, i) => {
    el.classList.toggle('visited', i < at)
    el.classList.toggle('here', i + 1 === at)
  })
  arrive(image, at < previous ? -1 : 1)
  arrive(deck, at < previous ? -1 : 1)
  if (at === page.length) pauseTour()
  redraw()
  if (playing) timer = setTimeout(() => visit(hero, at + 1, original, true), dwell)
}

export function playCover(hero, original) {
  if (playing) return pauseTour()
  const at = Number(hero.dataset.stop)
  start(hero.querySelector('.openingPhoto'))
  visit(hero, at === 3 ? 1 : at + 1, original, true)
}

export function playPlates(host, at, path, step) {
  if (playing) return pauseTour()
  if (path.length < 2) return
  const photo = host.querySelector('.growingPrint')
  const rect = photo.getBoundingClientRect()
  if (rect.bottom < 56 || rect.top >= innerHeight)
    photo.scrollIntoView({ block: 'start', behavior: 'instant' })
  start(photo)
  const advance = async (pos) => {
    const request = sequence
    const frame = new Image()
    frame.src = picture(path[pos][1])
    try {
      await frame.decode()
    } catch {
      if (request === sequence) {
        pauseTour()
        toast('这张图暂时打不开，请再试一次。')
      }
      return
    }
    if (request !== sequence || !host.isConnected) return
    const focused = document.activeElement?.matches('.plantFilm')
    step(pos, null, true)
    if (pos === path.length - 1) pauseTour()
    else {
      redraw()
      watch?.disconnect()
      watch?.observe(host.querySelector('.growingPrint'))
      timer = setTimeout(() => advance(pos + 1), dwell)
    }
    if (focused) host.querySelector('.plantFilm')?.focus({ preventScroll: true })
  }
  advance(at === path.length - 1 ? 0 : at + 1)
}
