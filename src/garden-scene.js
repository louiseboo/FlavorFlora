import { stops } from './garden-stops'
import { esc } from './ui'

const play = '<path d="M9 6.3v11.4L18 12z"/>'
const pause = '<path d="M8 6h3v12H8zM14 6h3v12h-3z"/>'
const labels = { play: '连续看图', pause: '暂停', resume: '接着看图', again: '再看一遍' }
function tourLabel(state) {
  return `<svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10.8" stroke="currentColor" stroke-width="1" fill="none"/>${state === 'pause' ? pause : play}</svg><span>${labels[state]}</span>`
}
export function playButton(state = 'play', sequence) {
  const home = !sequence
  const position = home ? '' : ` data-at="${sequence.at}" data-last="${sequence.last}"`
  const name = home ? 'gardenPlay' : 'plantPlay'
  const cls = home ? 'tourPlay' : 'plantFilm'
  return `<button type="button" class="${cls}" data-act="${name}"${position} aria-label="${labels[state]}" title="${labels[state]}">${tourLabel(state)}</button>`
}
export function updatePlay(button, state) {
  button.innerHTML = tourLabel(state)
  button.setAttribute('aria-label', labels[state])
  button.title = labels[state]
}
export function tourControls({ id, coverLabel }) {
  const names = [coverLabel, ...stops[id].map(([, , name]) => name)]
  return `<figcaption class="gardenScene">
    <div class="plateNames" role="group" aria-label="切换图版">
      ${names
        .map(
          (name, n) =>
            `<button type="button" class="${n ? 'gardenStop' : 'tourHome'}" data-act="gardenStop:${n}" aria-pressed="${!n}"${n ? '' : ' title="回到封面"'}><span data-plate-name>${esc(name)}</span></button>`,
        )
        .join('')}
    </div>
    ${playButton()}
  </figcaption>`
}
