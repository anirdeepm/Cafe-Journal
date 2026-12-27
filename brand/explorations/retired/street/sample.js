// Keep card.js and its root-relative project assets unchanged.
const fields = [
 ['How was the coffee or food?', 'Taste', ['Okay','Good','Excellent'],1],
 ['How did it feel?', 'Atmosphere', ['Quiet','Buzzing','Loud'],0],
 ['Best for what?', 'Best for', ['Work','Catching up','Both'],0],
 ['Would you go back?', 'Return visit', ['No','Maybe','Definitely'],2]
]
const form=document.querySelector('form'), canvas=document.querySelector('#result canvas')
const ctx=canvas.getContext('2d'), download=document.querySelector('#download')
const photo='../assets/photos/window.webp'
const mini=document.querySelector('.pages canvas')
const tray=document.querySelector('.tray')
const stickers=[0,1,2,3,6,7]
let chosen=0
const stickerPath=id=>'../'+stickerSrc(id)
tray.innerHTML=stickers.map(id=>`<button aria-label="${STICKERS[id]} sticker" aria-pressed="${id===0}" data-id="${id}"><img src="${stickerPath(id)}" alt=""></button>`).join('')
function selectSticker(id){
 chosen=id
 for(const button of tray.children) button.setAttribute('aria-pressed',String(+button.dataset.id===id))
 paint()
}
tray.onclick=e=>{
 const button=e.target.closest('button')
 if(button) selectSticker(+button.dataset.id)
}
CARD_ART.forEach((path,i)=>CARD_ART[i]='../'+path)
form.innerHTML=fields.map(([ask,label,values,selected],i)=>`<fieldset><legend>${ask}</legend><div>${values.map((v,j)=>`<label><input type="radio" name="q${i}" value="${v}" ${selected===j?'checked':''}><span>${v}</span></label>`).join('')}</div></fieldset>`).join('')+'<button type="reset">Reset answers</button><a class="jump" href="#result">View card ↓</a>'
function paint(){
 const rows=fields.map(([,label],i)=>({label,value:form.elements['q'+i].value}))
 drawPlate(ctx,{name:'Sunday Press',area:'Hindustan Park, Kolkata',date:'23 Dec 2026',photo,rows})
 const sticker=art(stickerPath(chosen))
 if(sticker.naturalWidth){
  ctx.save();ctx.translate(866,411);ctx.rotate(.16);ctx.shadowColor='#19112b55';ctx.shadowBlur=21;ctx.shadowOffsetY=12
  ctx.drawImage(sticker,-130,-130,260,260);ctx.restore()
 }
 const summary=rows.map(r=>r.value).join(' · ')
 canvas.setAttribute('aria-label','Sunday Press, Hindustan Park, Kolkata. '+rows.map(r=>r.label+' '+r.value).join('. '))
 mini.getContext('2d').drawImage(canvas,0,0,mini.width,mini.height)
 document.querySelector('.inside strong').textContent={
   Definitely:'Worth a second cup.',Maybe:'Maybe another time.',No:'Once was enough.'
 }[rows[3].value]
 document.querySelector('.inside img:last-child').src=stickerPath(chosen)
 document.querySelector('figcaption').textContent=summary
 document.querySelector('.book').setAttribute('aria-description',canvas.getAttribute('aria-label'))
}
form.onchange=paint
form.onreset=()=>requestAnimationFrame(()=>selectSticker(0))
Promise.allSettled([...CARD_ART,photo,...stickers.map(stickerPath)].map(s=>art(s).decode()).concat(CARD_FONTS.map(f=>document.fonts.load(f)))).then(()=>{
 paint()
 try {canvas.toDataURL();download.hidden=false} catch { /* local file restrictions */ }
})
download.onclick=()=>{
 const a=document.createElement('a')
 a.href=canvas.toDataURL();a.download='Cafe-Time-sample.png';a.click()
}
