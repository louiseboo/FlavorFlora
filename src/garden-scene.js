import { url } from './data'

// The vignette is a still print. Its projected mill shaft, chimney and citrus
// blossom anchor independently drawn moving parts in the same coordinates.
const sail = `<path d="M-6 -8L-9 -283L4 -286L10 -8Z" fill="#654832" stroke="#392d20" stroke-width="3"/>
 <path d="M-6 -278L-48 -269L-65 -88L-6 -105Z" fill="#f8ebcf" stroke="#63442c" stroke-width="5"/>
 <path d="M-6 -278L-8 -103L-46 -94L-38 -267Z" fill="#e4c497" opacity=".42"/>
 <path d="M-29 -272L-37 -96M-50 -245L-4 -258M-52 -221L-4 -232M-55 -192L-4 -204M-58 -167L-4 -179M-61 -140L-4 -152M-63 -113L-4 -125" fill="none" stroke="#705236" stroke-width="4"/>
 <path d="M1 -279L3 -25" stroke="#d6ae75" stroke-width="3"/>`

const butterfly = `<path class="flightWing" d="M0 0C-17 -39 -44 -32 -29 -10C-47 1 -18 14 0 0Z" fill="#c85723" stroke="#653414" stroke-width="4"/>
 <path class="flightWing far" d="M0 0C-5 -51 31 -52 22 -21C44 -24 30 2 0 0Z" fill="#f0ab36" stroke="#653414" stroke-width="4"/>
 <path d="M-6 5L9 -8" stroke="#431e0e" stroke-width="6" stroke-linecap="round"/>`

const stop = (
  n,
  label,
) => `<button type="button" class="gardenStop" data-act="gardenStop:${n}" aria-pressed="false">
 <span>${label}</span><svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M1 6H10M6 2l4 4-4 4" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>
</button>`

export function gardenScene() {
  return `<div class="gardenScene" role="group" aria-label="点选园景，看看这味食材的来路">
  <svg class="gardenArt" viewBox="0 0 2172 724" aria-hidden="true" focusable="false">
    <image href="${url('art/promenade.webp')}" width="2172" height="724"/>
    <g transform="translate(1131 190) rotate(-32)">
     <g class="millSails">
       ${[0, 90, 180, 270].map((angle) => `<g transform="rotate(${angle})">${sail}</g>`).join('')}
       <circle r="24" fill="#503427" stroke="#352517" stroke-width="4"/>
       <circle r="15" fill="#cd954b" stroke="#f6ddac" stroke-width="4"/>
       <circle r="6" fill="#55351f"/>
     </g>
    </g>
    <g transform="translate(214 119)">
     <g class="gardenFlight"><g transform="rotate(-18)">${butterfly}</g></g>
    </g>
    <g transform="translate(1973 120)" fill="none" stroke="#887056" stroke-width="10" stroke-linecap="round">
      <path class="gardenSteam" d="M0 0C-4 -30 28 -29 10 -62S-34 -87 -20 -126"/>
      <path class="gardenSteam second" d="M-9 -4C-16 -40 -49 -45 -41 -70S-70 -106 -67 -123"/>
    </g>
  </svg>
  ${stop(1, '温室')}${stop(2, '工坊')}${stop(3, '厨房')}
 </div>`
}

const play = '<path d="M9 6.3v11.4L18 12z"/>'
const pause = '<path d="M8 6h3v12H8zM14 6h3v12h-3z"/>'
export function tourLabel(state, label) {
  return `<svg aria-hidden="true" width="30" height="30" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="11.3" stroke="currentColor" stroke-width=".95" fill="none"/>${state === 'pause' ? pause : play}</svg><span>${label || { play: '游园', pause: '暂停', resume: '继续游园', again: '再逛一遍' }[state]}</span>`
}

export const tourControls = () => `<div class="tourDock">
 <button type="button" class="tourPlay" data-act="gardenPlay">${tourLabel('play')}</button>
 <div class="tourProgress" aria-hidden="true"><i></i><i></i><i></i></div>
 <button type="button" class="tourHome" data-act="gardenStop:0" hidden>回到封面</button>
</div>`
