(() => {
  const find = selector => document.querySelector(selector)
  const book = find('.book'), volume = find('.volume'), hinge = find('.hinge')
  const scene = find('.scene'), shine = find('.gloss span'), hint = find('.hint span')
  const foil = find('.reflection')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const mouse = matchMedia('(hover:hover) and (pointer:fine)')
  const gs = window.gsap
  const moves = () => gs && !reduced.matches
  const clamp = n => Math.max(0, Math.min(1, n))
  let open = false, drag = null, suppressClick = false
  const turn = {progress:0}
  const toggle = find('.book-toggle'), coils = find('.coils')
  const sticker = find('.star'), artwork = sticker.querySelector('img')
  const tray = find('#sticker-tray'), choices = [...tray.children]
  const preference = 'cafe-time-cover'
  function changeSticker(choice){
    const name = choice.getAttribute('aria-label')
    artwork.src = choice.querySelector('img').src
    sticker.setAttribute('aria-label','Change cover sticker, currently '+name)
    for(const item of choices) item.setAttribute('aria-pressed',String(item===choice))
  }
  function showTray(show){
    sticker.setAttribute('aria-expanded',String(show))
    tray.hidden = !show
    if(show && moves()) gs.fromTo(tray,{opacity:0,y:-8},{opacity:1,y:0,duration:.18,overwrite:true})
  }
  let saved
  try{saved = localStorage.getItem(preference)}catch{}
  changeSticker(choices.find(item=>item.getAttribute('aria-label')===saved) || choices[0])
  sticker.onclick = e=>{
    e.stopPropagation()
    showTray(tray.hidden)
    if(!tray.hidden && !e.detail) tray.querySelector('[aria-pressed=true]').focus()
  }
  for(const item of choices) item.onclick = ()=>{
    changeSticker(item)
    try{localStorage.setItem(preference,item.getAttribute('aria-label'))}catch{}
    showTray(false)
    sticker.focus({preventScroll:true})
    if(moves()){
      gs.fromTo(artwork,{scale:.45,rotation:-28,y:-28},{scale:1,rotation:0,y:0,
        duration:.45,ease:'back.out(2)',overwrite:true,clearProps:'transform'})
      scatter()
    }
  }
  // A tilted cover can hit the book underneath the raised sticker.
  function hitsSticker(e){
    if(open || !book.contains(e.target)) return false
    const rect = sticker.getBoundingClientRect()
    return e.clientX >= rect.left && e.clientX <= rect.right &&
      e.clientY >= rect.top && e.clientY <= rect.bottom
  }
  function outside(e){
    if(e.type==='pointerdown' && hitsSticker(e)) return
    if(!tray.hidden && !tray.contains(e.target) && !sticker.contains(e.target)) showTray(false)
  }
  document.addEventListener('pointerdown',outside)
  document.addEventListener('focusin',outside)
  scene.addEventListener('keydown',e=>{
    if(e.key==='Escape' && !tray.hidden){
      showTray(false)
      sticker.focus({preventScroll:true})
    }
  })
  const sparks = [...scene.querySelectorAll('.burst i')]
  // Start behind the spine and let the glints clear the pages as they open.
  function scatter(){
    const radius = scene.clientWidth
    sparks.forEach((spark,i)=>{
      const angle = Math.PI*2*(i+.4)/sparks.length
      const x = Math.cos(angle)*radius*.49, y = Math.sin(angle)*radius*.42
      gs.fromTo(spark,{x:x*.62,y:y*.62,scale:.9,opacity:0,rotation:-24},{
        x,y,rotation:45,delay:.18+i*.015,duration:.5,ease:'power3.out',
        keyframes:{opacity:[0,1,1,0],scale:[.9,1.15,.94,.6]}
      })
    })
  }
  function clearSparks(){
    gs?.killTweensOf(sparks)
    for(const spark of sparks) spark.removeAttribute('style')
  }
  function pose(){
    const t = turn.progress
    coils.style.setProperty('--spread',clamp((t-.55)*5))
    hinge.style.transform = 'rotateY('+(-155*t)+'deg)'
    book.style.transform = 'translateX('+(31*t)+'%) rotate('+(10-13*t)+'deg) scale('+(1-.23*t)+')'
  }
  function settle(next, animate = true){
    clearSparks()
    if(next && !open && animate && moves()) scatter()
    open = next
    showTray(false)
    sticker.disabled = open
    toggle.setAttribute('aria-expanded', String(open))
    toggle.setAttribute('aria-label',open ? 'Close sample journal' : 'Open sample journal')
    hint.textContent = open ? 'Close me!' : 'Flip me!'
    gs?.killTweensOf(turn)
    if(!moves() || !animate){
      turn.progress = Number(open)
      pose()
      return
    }
    gs.to(turn,{progress:Number(open),duration:.82,ease:'sine.inOut',onUpdate:pose})
  }
  function rest(){
    if(!moves()) return
    gs.to(volume,{rotationX:6,rotationY:-9,duration:.5,ease:'back.out(1.5)',overwrite:true})
    gs.to(foil,{xPercent:-9,opacity:.7,duration:.5,ease:"power3.out",overwrite:true})
    gs.to(shine,{opacity:0,xPercent:-48,duration:.5,overwrite:true})
  }
  scene.addEventListener('pointermove',e=>{
    if(drag || !tray.hidden || !mouse.matches || e.pointerType!=='mouse' || !moves()) return
    const rect = scene.getBoundingClientRect()
    const x = (e.clientX-rect.left)/rect.width, y = (e.clientY-rect.top)/rect.height
    gs.to(volume,{rotationY:(x-.5)*24,rotationX:(.5-y)*20,duration:.2,overwrite:true})
    const light = (x-.5)*54 + (y-.5)*18
    gs.to(foil,{xPercent:light,opacity:.83,duration:.2,overwrite:true})
    gs.to(shine,{opacity:1,xPercent:light,duration:.2,overwrite:true})
  })
  scene.addEventListener('pointerleave',rest)
  book.addEventListener('pointerdown',e=>{
    if(sticker.contains(e.target) || !e.isPrimary || e.button!==0) return
    suppressClick = false
    drag = {id:e.pointerId,x:e.clientX,y:e.clientY,start:turn.progress,width:book.offsetWidth}
    book.setPointerCapture(e.pointerId)
  })
  book.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId) return
    const dx = drag.x-e.clientX
    if(!suppressClick && (Math.abs(dx)<8 || Math.abs(dx)<Math.abs(drag.y-e.clientY))) return
    suppressClick = true
    drag.delta = dx/drag.width
    if(moves()){
      gs.killTweensOf(turn)
      turn.progress = clamp(drag.start + drag.delta)
      gs.set(foil,{xPercent:-9+turn.progress*60,overwrite:true})
      pose()
    }
  })
  function release(e){
    if(drag?.id!==e.pointerId) return
    if(suppressClick) settle(e.type==='pointerup' && Math.abs(drag.delta)>.18 ? drag.delta>0 : open)
    drag = null
    rest()
  }
  for(const event of ['pointerup','pointercancel','lostpointercapture']) book.addEventListener(event,release)
  book.onclick = e=>{
    if(!suppressClick && e.detail && hitsSticker(e)){
      showTray(tray.hidden)
      return
    }
    if(!suppressClick || e.detail===0) settle(!open, e.detail!==0)
    suppressClick = false
  }
  book.onkeydown = e=>{ if(open && e.key==='Escape') settle(false,false) }
  for(const print of document.querySelectorAll('.print')){
    const title = print.querySelector('strong').textContent
    const note = print.querySelector('.note')
    function flip(show){
      print.setAttribute('aria-expanded',String(show))
      print.setAttribute('aria-label',show ? 'Show photo for '+title : 'Read '+title)
      if(show) print.setAttribute('aria-description',Array.from(note.children,n=>n.textContent.replace(/\.$/,'')).join('. '))
      else print.removeAttribute('aria-description')
    }
    print.onclick = ()=>flip(print.getAttribute('aria-expanded')!=='true')
    print.onkeydown = e=>{if(e.key==='Escape') flip(false)}
  }
  // One clear play button first; the browser's own controls take over once it starts.
  const video = find('#film video'), play = find('.play')
  video.controls = false
  play.hidden = false
  function showControls(){
    video.controls = true
    play.hidden = true
  }
  video.addEventListener('play',showControls)
  play.onclick = ()=>{
    showControls()
    video.focus({preventScroll:true})
    video.play().catch(()=>{})
  }
  if(!gs) return
  // Keep the entrance separate from the interactive hinge and tilt transforms.
  gs.matchMedia().add('(prefers-reduced-motion: no-preference)',()=>{
    // Same compression and release as the journal keys.
    const keys = gs.context(()=>{})
    keys.add('press',el=>gs.to(el,{scale:.955,duration:.1,ease:'power2.out',overwrite:'auto'}))
    keys.add('release',el=>gs.to(el,{scale:1,duration:.55,ease:'elastic.out(1.1,.45)',clearProps:'transform',overwrite:'auto'}))
    const listeners = new AbortController()
    let held = null
    function releaseKey(){
      if(held) keys.release(held)
      held = null
    }
    // Preserve native link cancellation when a pointer leaves the target.
    document.addEventListener('pointerdown',e=>{
      if(!e.isPrimary || e.button!==0) return
      releaseKey()
      held = e.target.closest('.button')
      if(held) keys.press(held)
    },{signal:listeners.signal})
    for(const event of ['pointerup','pointercancel','blur']){
      window.addEventListener(event,releaseKey,{signal:listeners.signal})
    }
    const intro = gs.timeline({defaults:{ease:'power3.out',duration:.5}})
    intro.from('.scene',{y:36,opacity:0,rotation:5})
      .from('.flight img',{xPercent:-95,yPercent:75,rotation:24,opacity:0,duration:.85},.08)
      .from('.flight svg',{opacity:0,duration:.6},.25)
      .from('.starlight i',{scale:.9,opacity:0,rotation:40,stagger:.07},.15)
      .from('.ink',{scaleX:.05,opacity:0},.12)
      .from('.decal',{scale:.9,opacity:0,y:-24,stagger:.06,ease:'back.out(1.5)'},.18)
      .from('.rays,.twinkle,.hint',{opacity:0,scale:.9,stagger:.06},.35)
    gs.fromTo(foil,{x:0,xPercent:-30},{x:0,xPercent:-9,duration:.95,delay:.18,ease:'power2.out',overwrite:'auto'})
    // Let the slip land before pressing the stamp into the paper.
    const reveal = gs.context(()=>{})
    reveal.add('show',target=>{
      if(target.matches('.slip')){
        gs.timeline()
          .from(target,{y:-28,rotation:4,duration:.55,ease:'power3.out'})
          .from('.ink-stamp',{scale:1.6,opacity:0,duration:.18,ease:'power2.in'},.4)
          .fromTo(target,{y:3},{y:0,duration:.2,ease:'power2.out'},.58)
      }else{
        gs.from(target,{rotation:-12,y:24,scale:.9,duration:.5,ease:'back.out(1.5)',clearProps:'transform'})
      }
    })
    const observer = new IntersectionObserver(entries=>{
      for(const item of entries) if(item.isIntersecting){
        observer.unobserve(item.target)
        if(moves()) reveal.show(item.target)
      }
    },{threshold:.25})
    document.querySelectorAll('.slip,.prints figure').forEach(el=>observer.observe(el))
    return ()=>{
      observer.disconnect()
      reveal.revert()
      listeners.abort()
      keys.revert()
      gs.killTweensOf([volume,shine,foil,turn])
      for(const el of [volume,shine]) el.style.removeProperty('transform')
      shine.style.removeProperty('opacity')
      foil.removeAttribute('style')
      settle(open,false)
    }
  })
})()
