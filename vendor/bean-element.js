// Load rig.min.js once, then this file. Mount one <cafe-companion> at a time.
// The component does not import global styles or depend on reference/app.js.
if (!customElements.get('cafe-companion')) {
  customElements.define('cafe-companion', class extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) { window.BeanRig?.attach(this.base); return }
      const root = this.attachShadow({mode:'open'})
      root.innerHTML = `<style>
        :host{display:inline-block;width:min(70vw,288px);aspect-ratio:1}
        button{border:0;padding:0;display:block;background:none;width:100%;height:100%;touch-action:pinch-zoom;position:relative;user-select:none;cursor:pointer}
        button:focus-visible{outline:3px solid #5633cc;outline-offset:3px;border-radius:24px}
        .base,img,canvas{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:contain;margin:0}
        img{pointer-events:none}.live img,.base:not(.live) canvas{display:none}
      </style><button type="button" aria-label="Play with the coffee bean"><span class="base"><img alt="" draggable="false"></span></button>`
      this.base=root.querySelector('.base')
      const el=root.querySelector('button')
      root.querySelector('img').src=this.getAttribute('poster')||'../assets/art/wave.webp'
      window.BeanRig?.attach(this.base)
      let id=null,x=0,y=0,moved=false,step=0
      const clamp=n=>Math.min(1,Math.max(-1,n))
      el.onpointerdown=e=>{
        if(!e.isPrimary||e.button!==0)return
        id=e.pointerId;x=e.clientX;y=e.clientY;moved=false
        el.setPointerCapture(id)
        el.onpointermove(e)
      }
      el.onpointermove=e=>{
        if(e.pointerId!==id)return
        const r=el.getBoundingClientRect()
        moved ||= Math.hypot(e.clientX-x,e.clientY-y)>10
        window.BeanRig?.look(clamp((e.clientX-r.x)/r.width*2-1),clamp((e.clientY-r.y)/r.height*2-1))
      }
      el.onpointerup=el.onlostpointercapture=el.onpointercancel=e=>{
        if(e.pointerId!==id)return
        id=null;window.BeanRig?.look(0,0)
      }
      el.onclick=e=>{
        if(moved&&e.detail)return
        window.BeanRig?.hop()
        const line=['That’s my good side.','Is my foam crooked?','One tiny latte, please.'][step++%3]
        this.dispatchEvent(new CustomEvent('bean-tap',{bubbles:true,composed:true,detail:{line}}))
      }
    }
    disconnectedCallback(){window.BeanRig?.detach()}
  })
}
