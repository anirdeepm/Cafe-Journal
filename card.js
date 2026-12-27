// The collectible card: drawing, foil tilt and the sticker. Knows nothing about storage or screens.
const CARD_W=1080,CARD_H=1320
// Position in this list is the saved sticker ID. Append only; never reorder.
const STICKERS=['Mug','Star','Croissant','Cherries','Yum','Cake','Matcha','Heart','Sun','Headphones','Beans','Cloud']
const stickerSrc=id=>`assets/stickers/${id}.webp`
const REACH={x:[161,919],y:[235,473]}
const within=(n,[low,high])=>Math.min(high,Math.max(low,Math.round(n)))

const artCache={}
function art(src){
 if(!artCache[src]){artCache[src]=new Image();artCache[src].src=src}
 return artCache[src]
}
const CARD_ART=['assets/art/sky.webp','assets/art/cheer.webp']
const CARD_FONTS=['84px Big','700 40px DM']
function preloadCard(photo){[photo,...CARD_ART].forEach(art);CARD_FONTS.forEach(f=>document.fonts?.load(f).catch(()=>{}))}

// Placeholder café photos, not the real cafés. Real photos can replace this one function.
// The same café always gets the same photo, here and on a friend's phone, so nothing extra is stored.
const PHOTOS=['window','brick','bar','cups','sign','garden']
function photoSrc({name,area}){
 let n=7
 for(const ch of (name+'|'+area).toLowerCase())n=(n*31+ch.codePointAt(0))%9973
 return `assets/photos/${PHOTOS[n%PHOTOS.length]}.webp`
}

// A saved sticker, or a stable default for visits that never chose one.
function lookOf(v){
 const ok=Number.isInteger(v.sticker)&&v.sticker>=0&&v.sticker<STICKERS.length
 return {
  sticker:ok?v.sticker:(v.number||1)%STICKERS.length,
  sx:within(Number.isFinite(v.sx)?v.sx:866,REACH.x),
  sy:within(Number.isFinite(v.sy)?v.sy:411,REACH.y)
 }
}

const graphemes=text=>typeof Intl!=='undefined'&&Intl.Segmenter?[...new Intl.Segmenter().segment(text)].map(s=>s.segment):[...text]
function wrap(ctx,text,width){
 const lines=[''],fits=t=>ctx.measureText(t).width<=width
 for(const word of text.split(/\s+/)){
  const joined=(lines.at(-1)+' '+word).trim()
  if(fits(joined)){lines[lines.length-1]=joined;continue}
  if(lines.at(-1))lines.push('')
  for(const ch of graphemes(word)){if(!fits(lines.at(-1)+ch))lines.push('');lines[lines.length-1]+=ch}
 }
 return lines
}

// Everything except the sticker. c is the shared card model from app.js. Without c.photo the sky is drawn.
function drawPlate(ctx,c){
 const INK='#16141c',LEFT=80,RIGHT=994
 const TITLE='Big,"Arial Black",system-ui,sans-serif',BODY='DM,system-ui,sans-serif'
 const face=(size,family)=>ctx.font=(family===BODY?'700 ':'')+size+'px '+family
 const text=(t,x,y,size,family=BODY,right=false)=>{ctx.fillStyle=INK;ctx.textAlign=right?'right':'left';face(size,family);ctx.fillText(t,x,y)}
 // Shrink, then wrap to two lines, so long names stay legible instead of being squeezed.
 function fit(t,family,sizes,width){
  let lines
  for(const [size,max] of sizes){face(size,family);lines=wrap(ctx,t,width);if(lines.length<=max)return {size,lines}}
  return {size:sizes.at(-1)[0],lines}
 }
 const foil=ctx.createLinearGradient(0,120,1080,1160)
 ;['#f7afd8','#fff9d8','#9ef1ff','#b498fb','#fff','#b1ffdf','#f2b6e9','#ffe186','#a8ceff','#fdfaff'].forEach((color,i)=>foil.addColorStop(i/9,color))
 ctx.fillStyle=foil;ctx.fillRect(0,0,CARD_W,CARD_H)
 ctx.save();ctx.beginPath()
 if(ctx.roundRect)ctx.roundRect(36,36,1008,1248,45);else ctx.rect(36,36,1008,1248)
 ctx.clip()
 ctx.fillStyle='#ffffffea';ctx.fillRect(0,0,CARD_W,CARD_H)
 const [sky,bean]=CARD_ART.map(art),photo=c.photo&&art(c.photo)
 if(photo?.naturalWidth)ctx.drawImage(photo,36,36,1008,556)
 else if(sky.naturalWidth)ctx.drawImage(sky,0,320,sky.naturalWidth,sky.naturalWidth*.55,36,36,1008,556)
 else{ctx.fillStyle='#ddd9ff';ctx.fillRect(36,36,1008,556)}
 // A light iris and pink wash ties any photo to the palette.
 const wash=ctx.createLinearGradient(36,36,1044,592)
 wash.addColorStop(0,'#c0a0ff4d');wash.addColorStop(.5,'#ffffff00');wash.addColorStop(1,'#ffbbfa40')
 ctx.fillStyle=wash;ctx.fillRect(36,36,1008,556)
 if(bean.naturalWidth)ctx.drawImage(bean,40,292,310,310)
 const name=fit(c.name,TITLE,[[84,1],[76,1],[68,1],[60,2],[52,2],[44,2],[36,2],[30,2]],RIGHT-LEFT)
 const two=name.lines.length>1
 name.lines.forEach((t,i)=>text(t,LEFT-3,(two?722:704)-(name.lines.length-1-i)*name.size*1.06,name.size,TITLE))
 const area=fit(c.area,BODY,[[39,1],[34,1],[30,1],[27,2],[23,2],[18,2]],590)
 area.lines.forEach((t,i)=>text(t,LEFT+2,(area.lines.length>1?765:774)+i*area.size*1.15,area.size))
 text(c.date,RIGHT,774,36,BODY,true)
 c.rows.forEach((r,j)=>{
  const y=827+j*106
  ctx.fillStyle='#d4d2dd';ctx.fillRect(LEFT,y,RIGHT-LEFT,2)
  text(r.label,LEFT,y+69,41);text(r.value,RIGHT,y+69,42,TITLE,true)
 })
 ctx.restore()
}

// Puts a live card in box. look is changed in place; onChange runs once per finished move.
// Without onChange the card can be tilted but not redecorated.
function mountCard(box,c,look,onChange){
 const canvas=box.querySelector('canvas'),ctx=canvas.getContext('2d'),plate=document.createElement('canvas')
 plate.width=canvas.width=CARD_W;plate.height=canvas.height=CARD_H
 // held: how far the sticker is lifted off the card, 0 when stuck down. Only ever non-zero mid-gesture.
 const lift={held:0},pose={x:0,y:0,light:90}
 function render(){
  ctx.drawImage(plate,0,0)
  const image=art(stickerSrc(look.sticker))
  if(!image.naturalWidth)return
  ctx.save();ctx.translate(look.sx,look.sy);ctx.rotate(.16-lift.held*.12);ctx.scale(1+lift.held*.14,1+lift.held*.14)
  ctx.shadowColor='#19112b55';ctx.shadowBlur=21+lift.held*22;ctx.shadowOffsetY=12+lift.held*20
  ctx.drawImage(image,-130,-130,260,260);ctx.restore()
 }
 function raise(held,{from,...how}){
  if(!moves()){lift.held=0;return render()}
  if(from!==undefined)lift.held=from
  gsap.to(lift,{held,overwrite:true,onUpdate:render,...how})
 }
 const stick=()=>raise(0,{duration:.45,ease:'back.out(2.5)'})
 // Tilt follows the finger with a little weight, then rocks back to rest.
 function lean(to,how,done){
  const apply=()=>{box.style.setProperty('--x',pose.x+'deg');box.style.setProperty('--y',pose.y+'deg');box.style.setProperty('--light',pose.light+'%')}
  if(moves())gsap.to(pose,{...to,overwrite:true,onUpdate:apply,onComplete:done,...how})
 }
 function paint(){drawPlate(plate.getContext('2d'),c);render()}
 function move(x,y){look.sx=within(x,REACH.x);look.sy=within(y,REACH.y);render()}
 paint()
 const assets=[c.photo,...CARD_ART,stickerSrc(look.sticker)].filter(Boolean).map(src=>art(src).decode()).concat(CARD_FONTS.map(f=>document.fonts?.load(f)))
 // A slow or missing file must not hold the card hostage; late arrivals repaint it.
 const settled=Promise.allSettled(assets).then(()=>{if(box.isConnected)paint()})
 const ready=Promise.race([settled,new Promise(done=>setTimeout(done,4000))])

 let contact=null,from,start,dragging=false
 const point=e=>{const r=canvas.getBoundingClientRect();return [(e.clientX-r.x)*CARD_W/r.width,(e.clientY-r.y)*CARD_H/r.height]}
 function release(){
  if(dragging){stick();sound.play('stick')}
  else lean({x:0,y:0,light:90},{duration:.9,ease:'elastic.out(1,.4)'},()=>box.removeAttribute('style'))
  contact=null;dragging=false
 }
 canvas.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||contact!==null)return
  contact=e.pointerId;from=point(e);start={...look}
  dragging=!!onChange&&Math.hypot(from[0]-look.sx,from[1]-look.sy)<153
  if(dragging)raise(1,{duration:.18,ease:'power2.out'})
  box.classList.add('handled');canvas.setPointerCapture(contact)
 }
 canvas.onpointermove=e=>{
  if(e.pointerId!==contact)return
  const [x,y]=point(e)
  if(dragging)return move(start.sx+x-from[0],start.sy+y-from[1])
  const tilt=(n,limit)=>Math.min(limit,Math.max(-limit,n))
  lean({x:tilt((660-y)/65,11),y:tilt((x-540)/48,12),light:100-x/10.8},{duration:.25,ease:'power2.out'})
 }
 canvas.onpointerup=e=>{
  if(e.pointerId!==contact)return
  const [x,y]=point(e),tapped=Math.hypot(from[0]-x,from[1]-y)<20
  if(onChange&&!dragging&&tapped&&y>=150&&y<=592){move(x,y);sound.play('stick');raise(0,{from:2.4,duration:.45,ease:'back.out(2)'})}
  const changed=look.sx!==start.sx||look.sy!==start.sy
  release()
  if(changed)onChange()
 }
 // An interrupted touch puts the sticker back where it was.
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(e.pointerId!==contact)return
  if(dragging)move(start.sx,start.sy)
  release()
 }
 if(onChange)canvas.onkeydown=e=>{
  const step={ArrowLeft:[-32,0],ArrowRight:[32,0],ArrowUp:[0,-32],ArrowDown:[0,32]}[e.key]
  if(!step)return
  e.preventDefault();move(look.sx+step[0],look.sy+step[1]);onChange()
 }
 return {
  ready,
  // The PNG always shows the sticker stuck down, even if shared mid-animation.
  image(){
   if(window.gsap)gsap.killTweensOf(lift)
   lift.held=0;render()
   return canvas.toDataURL('image/png')
  },
  async pick(id){
   look.sticker=id;onChange()
   await art(stickerSrc(id)).decode().catch(()=>{})
   if(box.isConnected&&look.sticker===id)raise(0,{from:3,duration:.5,ease:'back.out(1.8)'})
  }
 }
}
