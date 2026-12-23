// The collectible card: drawing, foil tilt and the sticker. Knows nothing about storage or screens.
const CARD_W=1080,CARD_H=1320
// Position in this list is the saved sticker ID. Append only; never reorder.
const STICKERS=['Mug','Star','Croissant','Cherries','Yum','Cake','Matcha','Heart','Sun','Headphones','Beans','Cloud']
const stickerSrc=id=>`assets/stickers/${id}.webp`
const REACH={x:[161,919],y:[235,473]}
const within=(n,[low,high])=>Math.min(high,Math.max(low,Math.round(n)))
const stillMotion=matchMedia('(prefers-reduced-motion: reduce)')
function animate(el,frames,duration,easing='ease-out'){if(el&&!stillMotion.matches)el.animate(frames,{duration,easing})}

const artCache={}
function art(src){
 if(!artCache[src]){artCache[src]=new Image();artCache[src].src=src}
 return artCache[src]
}
const CARD_ART=['assets/art/sky.webp','assets/art/cheer.webp']
const CARD_FONTS=['84px Big','700 40px DM']
function preloadCard(){CARD_ART.forEach(art);CARD_FONTS.forEach(f=>document.fonts?.load(f).catch(()=>{}))}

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

// Everything except the sticker. c is the shared card model from app.js.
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
 const [sky,bean]=CARD_ART.map(art)
 if(sky.naturalWidth)ctx.drawImage(sky,0,320,sky.naturalWidth,sky.naturalWidth*.55,36,36,1008,556)
 else{ctx.fillStyle='#ddd9ff';ctx.fillRect(36,36,1008,556)}
 ctx.fillStyle='#ffffff44';ctx.fillRect(36,36,1008,556)
 ctx.fillStyle='#ffffffaa'
 for(let i=0;i<34;i++){
  const x=60+(i*131)%946,y=72+(i*97)%460
  if((x>240&&x<760)||y<140)continue
  ctx.beginPath();ctx.moveTo(x,y-13)
  for(const [cx,cy,ex,ey] of [[2,-2,11,0],[2,2,0,13],[-2,2,-11,0],[-2,-2,0,-13]])ctx.quadraticCurveTo(x+cx,y+cy,x+ex,y+ey)
  ctx.fill()
 }
 if(bean.naturalWidth)ctx.drawImage(bean,253,86,512,512)
 text('any good?',LEFT,120,42,TITLE)
 if(c.number)text('Nº '+String(c.number).padStart(3,'0'),RIGHT,118,38,TITLE,true)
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
 function render(){
  ctx.drawImage(plate,0,0)
  const image=art(stickerSrc(look.sticker))
  if(!image.naturalWidth)return
  ctx.save();ctx.translate(look.sx,look.sy);ctx.rotate(.16)
  ctx.shadowColor='#19112b55';ctx.shadowBlur=21;ctx.shadowOffsetY=12
  ctx.drawImage(image,-130,-130,260,260);ctx.restore()
 }
 function paint(){drawPlate(plate.getContext('2d'),c);render()}
 function move(x,y){look.sx=within(x,REACH.x);look.sy=within(y,REACH.y);render()}
 paint()
 const assets=[...CARD_ART,stickerSrc(look.sticker)].map(src=>art(src).decode()).concat(CARD_FONTS.map(f=>document.fonts?.load(f)))
 // A slow or missing file must not hold the card hostage; late arrivals repaint it.
 const settled=Promise.allSettled(assets).then(()=>{if(box.isConnected)paint()})
 const ready=Promise.race([settled,new Promise(done=>setTimeout(done,4000))])

 let contact=null,from,start,dragging=false
 const point=e=>{const r=canvas.getBoundingClientRect();return [(e.clientX-r.x)*CARD_W/r.width,(e.clientY-r.y)*CARD_H/r.height]}
 function release(){contact=null;dragging=false;box.removeAttribute('style')}
 canvas.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||contact!==null)return
  contact=e.pointerId;from=point(e);start={...look}
  dragging=!!onChange&&Math.hypot(from[0]-look.sx,from[1]-look.sy)<153
  box.classList.add('handled');canvas.setPointerCapture(contact)
 }
 canvas.onpointermove=e=>{
  if(e.pointerId!==contact)return
  const [x,y]=point(e)
  if(dragging)return move(start.sx+x-from[0],start.sy+y-from[1])
  if(stillMotion.matches)return
  const tilt=(n,limit)=>Math.min(limit,Math.max(-limit,n))
  box.style.setProperty('--light',(100-x/10.8)+'%')
  box.style.setProperty('--x',tilt((660-y)/65,11)+'deg')
  box.style.setProperty('--y',tilt((x-540)/48,12)+'deg')
 }
 canvas.onpointerup=e=>{
  if(e.pointerId!==contact)return
  const [x,y]=point(e),tapped=Math.hypot(from[0]-x,from[1]-y)<20
  if(onChange&&!dragging&&tapped&&y>=150&&y<=592)move(x,y)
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
  async pick(id){
   look.sticker=id;onChange()
   await art(stickerSrc(id)).decode().catch(()=>{})
   if(box.isConnected&&look.sticker===id)render()
  }
 }
}
