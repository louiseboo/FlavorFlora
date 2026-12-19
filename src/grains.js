// Hand-drawn count markers in the coordinate system of the beam, unrelated to photo scale.
const kernel=(body,fill,edge,mark='',accent='#ffefd0')=>'<path d="'+body+'" fill="'+fill+'" stroke="'+edge+'" stroke-width="2.2"/><path d="'+mark+'" stroke="'+accent+'" fill="none" stroke-linecap="round" stroke-width="4"/>'
const round='M-27 0Q-26-27-3-27Q25-28 27-2Q30 23 4 26Q-24 31-27 0Z'
const oval='M-18 0C-18-34 4-33 12-19C22-6 19 23 3 28Q-18 30-18 0Z'
const shapes={
 43:kernel('M-16-3Q-11-24 1-29Q18-17 18 7C17 36-22 38-16-3Z','#382e2d','#1a2318','M-9-1Q-9-8-2-16','#827367'),
 42:kernel(round,'#f0b74e','#bc7226','M-18-8Q-15-17-3-19','#ffeaac')+'<path fill="#ac6428" d="M10-9Q19-13 17-2Q15 12 8 12C0 12 1 4 10-9Z"/><path stroke="#fbd37f" stroke-width="2" fill="none" stroke-linecap="round" d="M7 8L13-5"/>',
 33:kernel(oval,'#b58043','#653518','M-5-19Q-13 0-3 20M3-18Q-1-1 4 21','#eed595'),
 44:kernel('M-26-15Q-23-28-1-27Q29-27 27-14Q26 6 15 23Q4 31-5 26Q-26 11-26-15Z','#ffbb12','#cc7d1e','M-17-15Q-6-21 8-18','#ffe983')+'<path fill="#fff0a7" d="M-6 22Q-15-4 3-4Q21-9 11 23Q5 28-6 22"/>',
 7:kernel(oval,'#292b25','#141617','M-9 1Q-9-11-3-17','#929785'),
 40:kernel(oval,'#a9b16c','#555e36','M-1-23C6-4-9 7-1 24','#64612a'),
 15:kernel(round,'#d9b985','#865d35','M-19 0Q-19-13-6-18','#ffe8b2'),
 70:kernel('M-15 1Q-21-29-2-30Q22-32 16 1Q20 27 5 29Q-19 31-15 1Z','#c5563e','#923e2c','M-8-12Q-6-18 0-20','#ed957a'),
 9:kernel('M-22 2Q-25-26-2-25Q20-22 22 5Q23 21 7 25Q-16 27-22 2Z','#d39c51','#865830','M-12-4Q-3-21 7-7Q17 4 1 19','#ffe698'),
 75:kernel('M-19 5Q-19-11-2-29Q21-10 20 8Q15 31-4 27Q-19 26-19 5Z','#793f27','#482c1b','M-10 11Q-15 4-7-9','#c58046'),
 2:kernel('M-23 1Q-27-24-2-26Q22-26 24-4Q27 18 15 20L7 14Q4 29-12 23Q-25 17-23 1Z','#f3cd7b','#a66f2f','M-12-7Q-4-23 11-10','#fff2c6'),
 71:kernel(oval,'#c68b40','#925220','M-1-20Q6-10 0 22','#8a5122')
}
const neutral=kernel(oval,'#966342','#583618','M-9 11Q-15 2-6-11','#e4b776')
export const symbol=(item,id)=>'<g id="'+id+'">'+(shapes[item.plate?.id]||neutral)+'</g>'
export const unit=(id,x,y,size,angle)=>'<use href="#'+id+'" transform="translate('+x+' '+y+') rotate('+angle+') scale('+size/30+')"/>'
// Fill the bottom of the pan first, with shorter rows towards the suspension point.
function locations(radius){
 const list=[]
 const step=2*radius
 for(let y=183-radius, j=0;y>76+radius;y-=step*.86,j++){
   const width=(y-56)*.7-radius*.95
   for(let i=0;i<40;i++){
    const side=i%2?1:-1
    const x=(Math.floor((i+1)/2)-(j%2)*.5)*step*side
    if(i===0&&j%2)continue
    if(Math.abs(x)>width)break
    list.push([x,y])
   }
 }
 return list
}
export function pile(maximum){
 let r=24,positions=locations(r)
 const visible=Math.min(420,maximum)
 while(positions.length<visible&&r>1.5){r*=.935;positions=locations(r)}
 return positions.slice(0,visible).map(([x,y],i)=>unit('grainA',120+x,y,r*.94,(i*137.508)%180-90))
}
