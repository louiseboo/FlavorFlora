// A comparative engraving, constructed from the published lengths, widths
// and descriptions. The cell patterns are illustrative, never pixel data.
const outlines = {
  spindle:'M52 0C62 0 100 22 100 50S68 100 49 100S0 74 0 50S36 0 52 0Z',
  taper:'M35 0C81 0 100 16 100 29C100 45 97 77 64 100H31Q0 72 0 20Q0 0 35 0Z',
  beak:'M51 0C35 0 26 10 40 27L49 52C50 58 0 68 0 77S24 100 58 100Q100 100 100 74C100 55 70 49 62 33Q43 5 59 3L90 1Z',
  cup:'M0 4L23 17L34 0L51 14L77 1L83 15L100 3L90 65Q75 100 50 100Q25 100 10 68Z',
  bud:'M50 0Q83 0 84 10L100 8L78 32L59 97Q55 100 49 100Q44 100 37 97L21 32L0 9L16 10Q19 0 50 0Z',
  curl:'M58 0C79 0 100 17 100 45Q94 55 87 47Q70 22 51 33C21 51 36 78 76 87Q87 90 87 100Q0 100 0 50Q0 0 58 0Z',
  round: 'M50 0C78 0 100 21 100 50S79 100 50 100S0 78 0 50S22 0 50 0Z',
  oval: 'M50 0C79 0 100 25 100 49C100 77 79 100 50 100C21 100 0 77 0 49C0 24 24 0 50 0Z',
  pear: 'M50 0C80 0 100 17 100 42C100 66 76 100 50 100C24 100 0 66 0 42C0 17 20 0 50 0Z',
  shield: 'M50 0C87 0 100 6 100 22C100 51 84 76 62 95Q56 100 50 100C43 100 36 94 28 86Q0 55 0 21C0 5 14 0 50 0Z',
}
const draw = (n, fn) => Array.from({length:n}, (_, i)=>fn(i)).join('')
const f = n => Math.round(n*10)/10
const path = (d, c, w, a=1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${a}" stroke-linejoin="round"/>`
const light = '#fff7d8'
const dark = '#263e2e'

function relief(code, surface) {
  let state = Number(code)*7+5
  const noise = () => (state = (state*16807)%2147483647)/2147483647
  const jitter = m => (noise()-.5)*m
  const wash = (d, w) => path(d, dark, w, .52) +
    `<g transform="translate(-.6 -1)">${path(d,light,w*.56,.7)}</g>`
  let lines = ''
  if (['steps','waves','folds'].includes(surface)) {
    const rung = surface==='steps'
    lines = draw(rung?3:1, col=>draw(rung?15:13, row=>{
      const x = rung ? col*33-1: -12
      const y = row*(rung?7:9)+jitter(4)
      const dx = (rung?36:124)/3
      return 'M'+x+' '+f(y)+draw(3,i=>'q'+f(dx*.5)+' '+f(jitter(rung?8:15))+' '+f(dx)+' '+f(jitter(4)))
    }))
    if (rung) lines+='M31 -3 Q40 35 30 70T34 107 M68 -4 Q60 40 68 70T66 102'
    if (surface==='folds') lines+='M9 40 Q13 72 30 93 M85 26 Q98 62 64 92 M35 16 Q55 28 44 47'
    return wash(lines,rung?1.65:2.65)
  }
  if (['hollows','pits'].includes(surface)){
    const hollows = surface==='hollows'
    return draw(8,row=>draw(8,col=>{
      const x=f(13.4*col+row%2*6+jitter(4)), y=f(row*13.6+jitter(3))
      const r=f(5+jitter(1.8))
      return `<g transform="translate(${x} ${y})">
        <circle r="${r}" fill="#27372a" opacity=".3"/>
        ${path('M-'+r+' 0 A'+r+' '+r+' 0 0 0 '+r+' 0',light,1,.78)}
        ${hollows?'<circle r="1.8" fill="#f9e7bb"/>':''}</g>`
    }))
  }
  // Adjacent hexagons share their vertices. Vary the mesh between species.
  const uneven = surface==='cells'
  const points = Array.from({length:11},(_,j)=>Array.from({length:15},(_,i)=>[
    f(i*8-6+jitter(uneven?7:surface==='net'?4.8:3.5)), f(12*j-10+(i%2? -2:2)*(j%2?-1:1)+jitter(uneven?6:surface==='net'?4.2:3))
  ].join(' ')))
  let nodes=''
  points.forEach((row,j)=>{
    lines+='M'+row.join('L')
    if(!j)return
    row.forEach((point,i)=>{
      if((i+j)%2===0)return
      lines+='M'+point+'L'+points[j-1][i]
      if(surface==='nodes')nodes+='M'+point+'h.1'
    })
  })
  return wash(lines,1.6)+(nodes?`<g fill="none" stroke-linecap="round">
    <path d="${nodes}" stroke="${dark}" stroke-width="5" opacity=".74"/>
    <path transform="translate(-.9 -1.1)" d="${nodes}" stroke="${light}" stroke-width="3.25"/>
  </g>`:'')
}

// Accession records provide two measurements. Neutral hatching is a
// graphic convention, not a claim about colour or microscopic structure.
function measuringMarks(w,h,x,y) {
  const sides = `M${x-5} ${y}h-7v${h}h7 M${x} ${y-5}v-6h${w}v6`
  return path(sides,'#836c45',1.2,.9)
}
function cut(prefix,code,row,x,close,units) {
  const [,,,length,width,,,,shape,surface]=row
  const scale=close?156/Math.max(length,width):units
  const w=width*scale, h=length*scale
  const ink=prefix+'-'+code
  const outline=outlines[shape]
  const gauge = row.length===10
  const hatch = gauge ? draw(21,i=>'M'+(i*10-100)+' 100l100 -100') : ''
  return `${gauge?measuringMarks(w,h,x-w/2,close?110-h/2:195-h):''}<g data-print="${code}" transform="translate(${x-w/2} ${close?110-h/2:195-h}) scale(${w/100} ${h/100})">
    <defs>
      <clipPath id="${ink}-cut"><path d="${outline}"/></clipPath>
      <radialGradient id="${ink}-shade" cx=".32" cy=".27" r=".77">
        <stop stop-color="#f5e6be"/><stop offset=".55" stop-color="#bfa475"/>
        <stop offset="1" stop-color="#53634c"/>
      </radialGradient>
    </defs>
    <path d="${outline}" fill="url(#${ink}-shade)"/>
    <g clip-path="url(#${ink}-cut)">
      ${gauge?path(hatch,dark,.85,.43):relief(code,surface)}
      ${path(draw(7,i=>'M'+(87+i*2)+' 23Q'+(108+i)+' 85 '+(38+i*5)+' 104'),dark,.8,.33)}
    </g>${path(outline,dark,1.05,.9)}
  </g>`
}

export function silhouettes(scope,codes,rows,close) {
  const extent=Math.max(...rows.flatMap(r=>r.slice(3,5)))
  const [max,step]=[[1,.5],[2,1],[3,1],[5,1],[8,2],[10,2],[15,5],[20,5],[30,10],[40,10],[50,10],[80,20],[100,20]].find(([limit])=>limit>=extent)
  const units=172/max, steps=max/step
  const grid=draw(10*steps+1,i=>{
    const y=f(195-i*step*units/10)
    return path('M12 '+y+'H200 M240 '+y+'H428',i%10?'#998562':dark,i%5?.6:1,i%10?.24:.55)
  })+draw(steps+1,i=>`<text x="220" y="${f(201-i*step*units)}">${i*step}</text>`)
  return `<svg class="nutDrawing" viewBox="0 0 440 230" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <g fill="${dark}" text-anchor="middle" font-family="Georgia,serif" font-size="19">
    ${close?path('M220 14V203','#9e875c',1,.55):grid+'<text x="220" y="222" font-size="17">mm</text>'}
    </g>
    ${cut(scope,codes[0],rows[0],106,close,units)}
    ${cut(scope,codes[1],rows[1],334,close,units)}
  </svg>`
}
