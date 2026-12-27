// UI sounds, synthesised so there is nothing to download. They only ever follow a tap, and never carry
// information that isn't also on screen.
const SOUND_KEY='cafe-sound'
// tone: a note that glides from one pitch to another. noise: a filtered puff of air.
function soundKit(ctx,out){
 const at=t=>ctx.currentTime+t
 function shape(node,t,length,gain,attack=.004){
  const g=ctx.createGain()
  g.gain.setValueAtTime(.0001,at(t));g.gain.exponentialRampToValueAtTime(gain,at(t+attack));g.gain.exponentialRampToValueAtTime(.0001,at(t+length))
  node.connect(g).connect(out)
 }
 function tone(from,to,length,gain,t=0,type='sine'){
  const o=ctx.createOscillator();o.type=type
  o.frequency.setValueAtTime(from,at(t));o.frequency.exponentialRampToValueAtTime(to,at(t+length*.7))
  shape(o,t,length,gain);o.start(at(t));o.stop(at(t+length+.02))
 }
 function noise(from,to,length,gain,t=0){
  const n=Math.ceil(ctx.sampleRate*length),buffer=ctx.createBuffer(1,n,ctx.sampleRate),data=buffer.getChannelData(0)
  for(let i=0;i<n;i++)data[i]=Math.random()*2-1
  const s=ctx.createBufferSource(),f=ctx.createBiquadFilter()
  s.buffer=buffer;f.type='bandpass';f.Q.value=1.2
  f.frequency.setValueAtTime(from,at(t));f.frequency.exponentialRampToValueAtTime(to,at(t+length))
  s.connect(f);shape(f,t,length,gain,length*.3);s.start(at(t))
 }
 const bell=(hz,t,gain=.16)=>{tone(hz,hz,.7,gain,t);tone(hz*2.01,hz*2.01,.35,gain*.35,t)}
 return {
  tap(){tone(420,260,.07,.22)},
  press(){tone(230,120,.12,.4);tone(900,600,.03,.06)},
  // Four answers climb a little scale, so the form sounds finished when it is.
  answer(step=0){const hz=[523,587,659,784][step]||523;tone(hz*.97,hz,.16,.24);tone(hz*2,hz*2,.07,.05)},
  hop(){tone(210,620,.2,.3);tone(520,260,.16,.14,.24)},
  swap(){tone(340,1150,.11,.24);tone(1400,900,.06,.07,.08)},
  spring(){tone(300,480,.09,.18);tone(480,360,.09,.12,.09);tone(360,410,.1,.07,.18)},
  stick(){tone(180,85,.1,.42);noise(2400,900,.05,.16)},
  reveal(){noise(350,3600,.42,.2);[659,784,988,1319].forEach((hz,i)=>bell(hz,.3+i*.075))},
  done(){bell(784,0,.13);bell(1047,.09,.13)},
  oops(){tone(260,215,.13,.26);tone(215,165,.18,.26,.12)}
 }
}
const sound=(()=>{
 let ctx,kit,on=true
 try{on=localStorage.getItem(SOUND_KEY)!=='off'}catch{}
 // Browsers only allow audio to start inside a tap.
 function wake(){
  if(!on)return
  try{
   if(!ctx){
    ctx=new (window.AudioContext||window.webkitAudioContext)()
    const master=ctx.createGain();master.gain.value=.5;master.connect(ctx.destination)
    kit=soundKit(ctx,master)
   }
   if(ctx.state!=='running')ctx.resume().catch(()=>{})
  }catch{}
 }
 for(const type of ['pointerup','click'])document.addEventListener(type,wake,true)
 return {
  get on(){return on},
  play(name,...args){if(on&&kit)try{kit[name](...args)}catch{}},
  toggle(){on=!on;try{localStorage.setItem(SOUND_KEY,on?'on':'off')}catch{};wake();return on}
 }
})()
// Every button gets a quiet click. Stickers and the sound switch make their own.
document.addEventListener('click',e=>{
 const b=e.target.closest?.('button')
 if(b&&!b.closest('.rail,.sound'))sound.play(b.matches('.primary')?'press':'tap')
},true)
