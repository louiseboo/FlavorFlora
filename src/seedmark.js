// A small ink study for the running title. The figures on the rim are the
// same seed, shoot and compound umbel that appear in the coriander chapter.
const leaf = `<path d="M0 0C3-8 10-14 23-12C19-2 10 1 0 0ZM0 0Q10-6 20-11M7-4l3-6M7-4l6 .2M13-7l2-4M13-7l4-.3"/>`
const grain = `<path d="M-6-1Q-6-6 0-7Q6-6 6 0C6 5 2 7 0 7C-4 7-7 3-6-1ZM-1-6Q-7 1-1 6M0-6Q-1 2 0 6M1-6Q7 1 1 6M-2-7l.4-1.6M1-7l1-1.8"/>`
const umbel =
  `<path d="M0 0L-7-4M0 0L-4-7M0 0L0-8M0 0L4-7M0 0L7-4"/>` +
  [
    [-7, -4],
    [-4, -7],
    [0, -8],
    [4, -7],
    [7, -4],
  ]
    .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.25"/>`)
    .join('')
export const seedmark = `<svg class="seedmark" viewBox="0 0 178 74" aria-hidden="true" fill="none" stroke="currentColor" stroke-width=".9" stroke-linecap="round" stroke-linejoin="round">
 <g transform="translate(13,51) rotate(39) scale(1.14)">${grain}</g>
 <path d="M31 53h9m-3-2 3 2-3 2M66 58C65 47 73 38 67 29M66 58c1 5 5 8 3 13m-2-11-5 6m6-3 5 3"/>
 <g transform="translate(68 34) rotate(-8) scale(.9)">${leaf}</g>
 <g transform="translate(68 33) scale(-.94 .94) rotate(14)">${leaf}</g>
 <path d="M68 34q1-12-6-14q0 7 6 12M68 32q7-7 6-13q-6 1-6 13M92 53h10m-3-2 3 2-3 2"/>
 <path d="M139 68C144 44 140 39 139 31M141 50q-4-6-13-8m13 12c6-9 11-21 13-26M139 31l-15-10m15 10-6-16m6 16 5-19m-5 19 15-11"/>
 <g transform="translate(124 21) rotate(-47)">${umbel}</g><g transform="translate(133 15) rotate(-21)">${umbel}</g><g transform="translate(144 13) rotate(12)">${umbel}</g><g transform="translate(154 20) rotate(38)">${umbel}</g>
 <g transform="translate(154 28) rotate(31) scale(.65)">${umbel}</g>
 <path d="M139 64l-18-13m5 4q-11 1-14-4 5-3 14 4M122 51q-12-2-14-8 9 1 14 8M128 55q-6-7-5-11 5 2 5 11M130 57q-11-1-14 2 7 3 14-2M141 60q10-4 17-13m-10 9q1-10 6-12 0 7-6 12m5-5q9-10 19-9-6 6-19 9m-2 2q9-2 13 1-7 3-13-1M128 42q-8 1-13-5 8-1 13 5M133 44q-6-9-3-12 3 4 3 12M146 53q12 0 16 5-7 1-16-5"/>
</svg>`
