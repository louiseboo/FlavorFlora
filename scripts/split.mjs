import sharp from 'sharp'
const [,,num,input]=process.argv
const {width,height}=await sharp(input).metadata()
for(let i=0;i<12;i++){
 const x=i%4,y=i>>2,w=width/4,h=height/3
 await sharp(input).extract({left:Math.round(x*w),top:Math.round(y*h),width:Math.floor(w),height:Math.floor(h)}).resize(360,360,{fit:'contain',background:'#0000'}).webp({quality:92,alphaQuality:96}).toFile('public/art/'+((num-1)*12+i+1)+'.webp')
}
