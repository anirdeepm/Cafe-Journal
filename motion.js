// All GSAP motion. Decorative only: every helper is a no-op when GSAP is missing or motion is reduced,
// and nothing here delays a tap, a save or a screen change.
const stillMotion=matchMedia('(prefers-reduced-motion: reduce)')
const moves=()=>!!window.gsap&&!stillMotion.matches
const all=s=>[...document.querySelectorAll(s)]

let loops=[]
const motion={
 // Things already on screen settle into place. They stay tappable throughout.
 rise(targets,{y=14,stagger=.04,duration=.38,delay=0}={}){
  if(moves()&&targets.length)gsap.from(targets,{y,opacity:0,duration,delay,stagger,ease:'power3.out',clearProps:'transform,opacity'})
 },
 // A sticker being slapped onto the page.
 slap(el,rotation,delay=0){
  if(moves()&&el)gsap.fromTo(el,{scale:1.5,rotation:rotation-10,opacity:0},{scale:1,rotation,opacity:1,duration:.5,delay,ease:'back.out(2.2)',clearProps:'transform,opacity'})
 },
 pop(el,from=.6){
  if(moves()&&el)gsap.fromTo(el,{scale:from},{scale:1,duration:.5,ease:'elastic.out(1,.55)',clearProps:'transform',overwrite:true})
 },
 welcome(){
  if(!moves())return
  motion.slap(document.querySelector('.stage .sticker-type'),-4)
  // Each sticker drops in once its picture is ready.
  all('.float').forEach((el,i)=>{
   gsap.set(el,{scale:0})
   el.firstElementChild.decode().catch(()=>{}).then(()=>gsap.fromTo(el,{scale:0,y:-60,rotation:gsap.utils.random(-140,140)},{scale:1,y:0,rotation:0,duration:.8,delay:.08+i*.06,ease:'back.out(1.9)'}))
  })
  motion.drift()
  gsap.from('.stage .say',{scale:0,duration:.5,delay:.35,ease:'back.out(2)',clearProps:'transform'})
 },
 // Home stickers: the wrapper is what gets thrown, the picture inside drifts by itself.
 drift(){
  loops=all('.float img').map(img=>gsap.to(img,{x:'random(-9,9)',y:'random(-14,14)',rotation:'random(-12,12)',duration:'random(2.2,3.6)',ease:'sine.inOut',repeat:-1,yoyo:true,repeatRefresh:true}))
 },
 // Stop by reference: a selector can miss loops that haven't drawn their first frame.
 leave(){loops.forEach(t=>t.kill());loops=[]},
 // Drag to throw, let go to spring home, tap to swap.
 toy(el,swap){
  let id=null,x=0,y=0,far=false
  el.onpointerdown=e=>{
   if(!e.isPrimary||e.button!==0)return
   id=e.pointerId;x=e.clientX;y=e.clientY;far=false;el.setPointerCapture(id)
   if(moves())gsap.to(el,{scale:1.18,duration:.15,overwrite:true})
  }
  el.onpointermove=e=>{
   if(e.pointerId!==id)return
   const dx=e.clientX-x,dy=e.clientY-y
   far||=Math.hypot(dx,dy)>8
   if(far&&moves())gsap.to(el,{x:dx,y:dy,rotation:dx*.15,scale:1.18,duration:.18,ease:'power2.out',overwrite:true})
  }
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=e=>{
   if(e.pointerId!==id)return
   id=null
   const tapped=e.type==='pointerup'&&!far
   if(tapped)swap();else sound.play('spring')
   if(!moves())return
   if(tapped)gsap.fromTo(el,{scale:.2,rotation:-120},{scale:1,rotation:0,x:0,y:0,duration:.7,ease:'back.out(2.2)',overwrite:true})
   else gsap.to(el,{x:0,y:0,rotation:0,scale:1,duration:1.1,ease:'elastic.out(1,.4)',overwrite:true})
  }
 },
 // The bean's hop knocks the stickers outward.
 scatter(bean){
  if(!moves())return
  const b=bean.getBoundingClientRect(),cx=b.x+b.width/2,cy=b.y+b.height/2
  for(const el of all('.float')){
   const r=el.getBoundingClientRect(),dx=r.x+r.width/2-cx,dy=r.y+r.height/2-cy,d=Math.hypot(dx,dy)||1
   gsap.timeline().to(el,{x:dx/d*16,y:dy/d*34,rotation:gsap.utils.random(-30,30),duration:.2,delay:.12,ease:'power3.out',overwrite:true}).to(el,{x:0,y:0,rotation:0,scale:1,duration:1,ease:'elastic.out(1,.35)'})
  }
 },
 hop(el){if(moves()&&el)gsap.timeline().to(el,{y:-16,duration:.18,ease:'power2.out'}).to(el,{y:0,duration:.45,ease:'bounce.out',clearProps:'transform'})},
 shake(targets){if(moves()&&targets.length)gsap.fromTo(targets,{x:-7},{x:0,duration:.5,ease:'elastic.out(1.2,.25)',clearProps:'transform'})},
 // The marker slides over from the other tab and the bean hops in under it.
 changeTab(toRight){
  if(!moves())return
  const tab=document.querySelector('#tabs [aria-current]')
  gsap.from(tab.querySelector('.marker'),{x:(toRight?-1:1)*tab.offsetWidth,duration:.45,ease:'power3.out',clearProps:'transform'})
  gsap.from(tab.querySelector('img'),{y:22,scale:.3,rotation:toRight?-30:30,duration:.55,delay:.08,ease:'back.out(2.4)',clearProps:'transform'})
 },
 // The collectible moment. big: just saved.
 reveal(stage,big){
  if(!moves())return
  const card=stage.querySelector('.card')
  if(!big)return void gsap.from(card.parentNode,{rotationY:-18,y:14,opacity:0,transformPerspective:900,duration:.45,ease:'power3.out',clearProps:'transform,opacity'})
  gsap.timeline()
   .fromTo(stage,{rotationY:-95,y:70,scale:.8,opacity:0,transformPerspective:900},{rotationY:0,y:0,scale:1,opacity:1,duration:.64,ease:'back.out(1.5)',clearProps:'transform,opacity'})
   .add(()=>motion.burst(stage),.3)
  motion.slap(document.querySelector('main .sticker-type'),-3,.28)
  motion.rise(all('.rail button'),{y:26,stagger:.035,delay:.35})
 },
 burst(stage){
  const glints=Array.from({length:14},()=>{const i=document.createElement('i');i.className='glint';stage.prepend(i);return i})
  const angle=i=>i/glints.length*Math.PI*2
  gsap.timeline({onComplete:()=>glints.forEach(g=>g.remove())})
   .fromTo(glints,{x:0,y:0,scale:0},{x:i=>Math.cos(angle(i))*gsap.utils.random(130,200),y:i=>Math.sin(angle(i))*gsap.utils.random(150,230),scale:'random(.5,1.3)',rotation:'random(-90,90)',duration:.7,ease:'power3.out'})
   .to(glints,{scale:0,duration:.4,stagger:{amount:.2,from:'random'},ease:'power2.in'},.45)
 }
}

// Buttons give under the thumb and spring back.
const pressable='button:not(:disabled),.pick'
let pressed=null
function letGo(){
 if(pressed)gsap.to(pressed,{scale:1,duration:.55,ease:'elastic.out(1.1,.45)',clearProps:'transform',overwrite:'auto'})
 pressed=null
}
document.addEventListener('pointerdown',e=>{
 const el=e.target.closest?.(pressable)
 if(!el||!e.isPrimary||!moves())return
 letGo();pressed=el
 gsap.to(el,{scale:el.matches('.entry')?.98:.955,duration:.1,ease:'power2.out',overwrite:'auto'})
})
for(const type of ['pointerup','pointercancel'])document.addEventListener(type,()=>{if(window.gsap)letGo()})
