// Capture the actual page at fixed time steps. No production requests leave Chromium.
const {chromium}=require('playwright')
const fs=require('fs'), path=require('path')
const root=path.resolve(__dirname,'../..')
const full=process.argv[2]==='full', dir='/tmp/cafefilm/site'
fs.mkdirSync(dir,{recursive:true})
;(async()=>{
const browser=await chromium.launch({executablePath:process.env.CHROME})
const page=await browser.newPage({viewport:{width:1440,height:810},deviceScaleFactor:full?4/3:1/3})
page.on('pageerror',e=>console.error(e.message))
let release
const hold=new Promise(resolve=>release=resolve)
await page.route('**/*',async route=>{
  const req=route.request(),u=new URL(req.url())
  if(u.pathname==='/rest/v1/rpc/join_waitlist'){
    if(req.method()==='POST'){
      if(req.postDataJSON().p_email!=='maya@example.com') throw Error('Unexpected address')
      await hold
    }
    return route.fulfill({json:true, headers:{'access-control-allow-origin':'*','access-control-allow-headers':'apikey,content-type'}})
  }
  if(u.hostname!=='demo.test')return route.abort()
  const file=path.join(root,u.pathname)
  if(!fs.existsSync(file)||file.endsWith('.mp4'))return route.abort()
  return route.fulfill({path:file})
})
await page.goto('https://demo.test/landing/index.html')
await page.addStyleTag({content:`
html{overflow:hidden;scroll-behavior:auto}
main{transform-origin:0 0}
*{transition:none!important;animation:none!important;caret-color:transparent}
:focus-visible{outline:none}
#pointer{margin:0;position:fixed;inset:0 auto auto 0;overflow:visible;background:transparent;border:0;padding:0;pointer-events:none}
#pointer svg{filter:drop-shadow(1px 2px 2px #28150c60);transform-origin:3px 3px}
#pointer i{position:absolute;left:-22px;top:-22px;width:50px;height:50px;border:3px solid white;box-shadow:0 0 0 2px #67392060;border-radius:50%}
#waitlist::backdrop{opacity:var(--show,1)}
`})
await page.evaluate(async()=>{
  await Promise.all([...document.images].map(i=>i.decode()))
  await document.fonts.ready
  const $=s=>document.querySelector(s)
  const tl=gsap.globalTimeline
  gsap.to({},{duration:40})
  tl.pause()
  const base=tl.time()+1.6
  tl.time(base)
  const hero=$('.book'),story=$('.print'),nav=$('nav a'),btn=$('#how button'),dialog=$('dialog')
  const center=el=>{const b=el.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]}
  const [bx,by]=center(hero),[nx,ny]=center(nav),[px,py]=center(story),[cx,cy]=center(btn)
  const sy=center($('#stories'))[1]-405,hy=center($('#how'))[1]-405
  nav.onclick=e=>e.preventDefault()
  document.body.insertAdjacentHTML('beforeend','<div popover="manual" id="pointer"><i></i><svg width="31" height="38" viewBox="0 0 31 38"><path d="M3 3L27 21 16 22 22 33 16 36 10 24 3 31Z" fill="#321d17" stroke="white" stroke-width="2.5" stroke-linejoin="round"/></svg></div>')
  const mouse=$('#pointer')
  mouse.showPopover()
  const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>x*x*x*(10+x*(-15+6*x))
  let last=-1,input,submit,choicePoint
  window.frame=t=>{
    const r=(a,b)=>ease(clamp((t-a)/(b-a))), hit=a=>last<a&&t>=a
    tl.time(base+t)
    if(hit(.74))$('.star').click()
    if(hit(1.62)){
      const heart=$('#sticker-tray [aria-label="Heart"]')
      choicePoint=center(heart)
      heart.click()
    }
    if(hit(2.32))hero.dispatchEvent(new MouseEvent('click',{detail:1}))
    if(hit(4.6))nav.click()
    if(hit(6.65))story.click()
    if(hit(14.8)){
      btn.click()
      if(!dialog.open)throw Error('Dialog did not open')
      mouse.hidePopover();mouse.showPopover()
      input=center($('#email'));submit=center($('#signup button'))
    }
    if(dialog.open){
      const show=r(14.8,15.16)
      dialog.style.setProperty('--show',show)
      dialog.style.opacity=show
      dialog.style.transform='scale('+(.92+.22*show+.065*r(15.4,17.35))+')'
      if(t<17.95)$('#email').value='maya@example.com'.slice(0,Math.floor(clamp((t-15.75)/1.56)*16))
      if(hit(17.95))$('#signup button').click()
    }
    const book=r(.38,2.85)-r(3.66,4.58),read=r(5.78,7.62)-r(9.46,10.68)
    const receipt=r(10.1,11.8)-r(12.4,13.9),cta=r(12.6,14.63)
    const scroll=sy*r(4.62,5.85)+(hy-sy)*r(9.74,10.98)
    const z=1+.78*book+.87*read+.24*receipt+.32*cta
    const dx=-1118*book-38*read-206*receipt-24*cta
    const dy=-320*book-449*read-97*receipt-195*cta
    $('main').style.transform='translate('+dx+'px,'+(dy-scroll*z)+'px) scale('+z+')'
    const flip=r(6.65,7.39)
    story.style.transform='rotateY('+(180*flip)+'deg) rotate('+(-6*(1-flip))+'deg)'
    $('.reflection').style.transform='translateX('+(-28+52*r(.32,1.83))+'%)'
    const coords=(x,y)=>[dx+x*z,dy+(y-scroll)*z]
    const [x,y]=coords(bx+70,by+95),[p,q]=coords(px+58,py+70),[c,d]=coords(cx+36,cy)
    let mx=576,my=585
    function go(a,b,u,v){const k=r(a,b);mx+=(u-mx)*k;my+=(v-my)*k}
    if(t<1.62){
      go(.15,.71,...center($('.star')))
      if(t>=.74)go(.97,1.55,...center($('#sticker-tray [aria-label="Heart"]')))
    }else{
      go(0,1,...choicePoint)
      go(1.62,2.27,x,y)
    }
    go(2.38,3.12,1320,663);go(3.66,4.55,nx,ny)
    go(4.8,5.7,636,412);go(5.74,6.55,p,q);go(6.84,7.73,623,655)
    go(9.72,11.37,1295,579);go(12.28,14.61,c,d)
    if(input){
      const k=1.205
      go(14.92,15.65,720-135*k,405+(input[1]-405)*k)
      go(17.15,17.86,720+59,405+(submit[1]-405)*k)
      go(18.12,18.9,1020,628)
    }
    mouse.style.transform='translate('+mx+'px,'+my+'px)'
    mouse.style.opacity=r(.1,.4)*(1-r(18.3,19))
    const dt=t-Math.max(-1,...[.74,1.62,2.32,4.6,6.65,14.8,15.7,17.95].filter(v=>v<=t))
    $('#pointer i').style.cssText='opacity:'+(1-clamp(dt/.4))+';transform:scale('+(.23+1.08*clamp(dt/.4))+')'
    $('#pointer svg').style.transform='scale('+(1-.22*Math.sin(Math.PI*clamp(dt/.23)))+')'
    last=t
  }
})
if(full){
  const poster=await page.addStyleTag({content:`
    .sky{height:810px}.hero{display:block;padding:0}
    header,.intro,.hint,.twinkle,.rays,#pointer{display:none!important}
    .scene{width:875px;margin:auto;left:-27px;top:-18px}
    .book{transform:rotate(6deg)}
  `})
  await page.screenshot({path:root+'/landing/cafe-time.jpg',quality:95,type:'jpeg'})
  await poster.evaluate(el=>el.remove())
}
const times=full?Array.from({length:1200},(_,i)=>i/60):[0,0.74,1.1,1.55,1.62,2,2.32,2.65,2.74,2.85,3.3,4.6,5.8,6.65,7,7.7,9.4,10.8,11.9,14.6,14.8,15.75,17.5,17.95,18.6,19.9]
for(const [i,t] of times.entries()){
  if(t>=18.35&&release){release();release=null;await page.waitForSelector('.done:visible',{timeout:4000})}
  await page.evaluate(t=>window.frame(t),t)
  await page.screenshot({path:dir+'/'+(full?'f'+String(i).padStart(4,'0'):'p'+t)+'.jpg',type:'jpeg',quality:95})
}
await browser.close()
})().catch(e=>{console.error(e);process.exit(1)})
