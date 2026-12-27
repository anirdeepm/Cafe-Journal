const $=s=>document.querySelector(s)
const app=$('#app'),main=$('main'),topBar=$('#top'),notice=$('#notice'),actions=$('#actions'),tabs=$('#tabs')
const questions=[
 {field:'taste',ask:'How was the coffee or food?',label:'Taste',options:{okay:'Okay',good:'Good',excellent:'Excellent'}},
 {field:'atmosphere',ask:'How did it feel?',label:'Atmosphere',options:{quiet:'Quiet',buzzing:'Buzzing',loud:'Loud'}},
 {field:'purpose',ask:'Best for what?',label:'Best for',options:{work:'Work',social:'Catching up',both:'Both'}},
 {field:'returnIntent',ask:'Would you go back?',label:'Return visit',options:{no:'No',maybe:'Maybe',yes:'Definitely'}}]
const places=[['Sunday Press','Hindustan Park, Kolkata'],['Paper Cup','Ballygunge, Kolkata'],['North Window','Park Street, Kolkata']]
const isSample=(name,area)=>places.some(p=>p[0]===name&&p[1]===area)
const store=createStore(()=>localStorage,isSample)
const links=createLinks({url:SUPABASE_URL,key:SUPABASE_KEY,getStorage:()=>localStorage,fetch:(...a)=>window.fetch(...a)})
// draft: the visit being added or edited. deleted: last removed visit, kept for Undo.
// live: the card on screen. onHome: which home screen to return to. journalScroll: where the list was left.
let draft=null,editing=false,active,look,deleted=null,saving=false,sharing=false,onHome=true,journalScroll=0,live
function warnIfSessionOnly(){
 if(store.isSessionOnly())$('#warning').textContent='Session only · Storage unavailable. Download your card before leaving.'
}
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
// Wonder Icons, drawn separately at 16 and 20px.
const icon=(name,size=20)=>`<i class="icon" style="--size:${size}px;--src:url(assets/icons/${size}/${name}.svg)"></i>`
const date=v=>{const [y,m,d]=v.day.split('-');return new Date(y,m-1,d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}
const answer=(v,q)=>q.options[v.answers[q.field]]
// The only visit details that leave the app: preview, PNG and text all use this.
const card=v=>({name:v.name,area:v.area,date:date(v),photo:photoSrc(v),rows:questions.map(q=>({label:q.label,value:answer(v,q)}))})

// The open tab shows the bean itself; the other shows an outline icon.
const tab=(label,action,open,pose,symbol)=>`<button ${open?'aria-current="page"':''} onclick="${action}">${open?`<span class="marker"></span><img alt="" src="assets/art/${pose}.webp">`:icon(symbol,24)}${label}</button>`
// The loader ships in index.html so it can run before this file arrives.
const loaderHtml=main.innerHTML
// If it is already on screen it keeps moving and only the words change.
function wait(text){
 if(!main.querySelector('.loader'))show('card',loaderHtml)
 const h=main.querySelector('.loader h1')
 h.className='sticker-type';h.textContent=text
}
// The same hopping bean, small enough for a button.
const waiting=text=>`<img class="hopper tiny" alt="" src="assets/loader/bean.webp">${text}`
// One place builds every screen. tone picks the backdrop: home, focus, journal or card.
function show(tone,html,{top='',bottom='',nav=false}={}){
 if(app.dataset.tone==='journal')journalScroll=main.scrollTop
 motion.leave()
 app.dataset.tone=tone
 topBar.innerHTML=top;main.innerHTML=html;actions.innerHTML=bottom;say('')
 tabs.innerHTML=nav?tab('Home','home()',onHome,'wave','emoji')+tab('Journal','home(false)',!onHome,'peek','book'):''
 main.focus({preventScroll:true});main.scrollTop=0;window.scrollTo(0,0)
 warnIfSessionOnly()
}
const bar=(label,action,symbol='arrow-left')=>`<button class="round" aria-label="${label}" onclick="${action}">${icon(symbol)}</button>`

function home(atHome=true){
 const moved=onHome!==atHome&&tabs.innerHTML!==''
 draft=null;editing=false;onHome=atHome
 if(moved)queueMicrotask(()=>motion.changeTab(!atHome))
 if(atHome)return welcome()
 const visits=store.list(),unreadable=Object.keys(store.unreadable()).length
 show('journal',(deleted?`<div class="row bar"><span id="deleted">Deleted ${escapeText(deleted.name)}</span><button class="link" id="undo" aria-describedby="deleted" onclick="undoDelete()">${icon('undo',16)}Undo</button></div>`:'')+
 '<h1>My visits</h1>'+
 (visits.length?visits.map(({id})=>{const v=store.get(id);return `<button class="entry" onclick="detail('${v.id}')"><span class="mini"><span style="background-image:url(${photoSrc(v)})"><img alt="" src="${stickerSrc(lookOf(v).sticker)}"></span></span><span>${escapeText(v.name)}<small>${escapeText(v.area)}</small><small>${date(v)} · ${answer(v,questions[1])} · ${answer(v,questions[2])}</small></span></button>`}).join('')
 :'<div class="empty"><img alt="" src="assets/art/peek.webp"><h2>Pencil ready.</h2><p>Your visits will appear here, saved only in this browser.</p></div>')+
 (unreadable?`<div class="aside"><p>Some saved data couldn’t be read. The original is kept in this browser.</p><button class="link" onclick="downloadUnreadable()">${icon('download',16)}Download a copy</button></div>`:''),
 {bottom:`<button class="primary" onclick="choose()">${icon('plus')}Add visit</button>`,nav:true})
 main.scrollTop=journalScroll
 motion.rise(all('.entry,.empty>*').slice(0,8))
}

// Stickers around the bean: ID, left %, top %, width %, tilt. They ring its face, the headline and the bubble.
const floating=[[1,4,15,18,-14],[0,79,18,18,16],[2,3,69,20,-12],[9,77,66,18,12],[3,41,17,13,10],[7,2,41,12,-18],[11,84,40,14,8],[6,43,76,14,-8]]
// Home: the one screen with the live 3D bean. Nothing here assumes where the person is.
function welcome(){
 const last=store.list()[0],again=last?.answers.returnIntent==='yes'
 show('home',`<div class="stage"><h1 class="sticker-type">Cafe Time</h1><button class="round sound" aria-label="Sounds" aria-pressed="${sound.on}" onclick="toggleSound(this)">${icon(sound.on?'bell':'bell-muted')}</button>
 ${floating.map(([id,x,y,w,r])=>`<span class="float" aria-hidden="true" style="left:${x}%;top:${y}%;width:${w}%;--r:${r}deg"><img draggable="false" decoding="async" fetchpriority="low" alt="" src="${stickerSrc(id)}"></span>`).join('')}
 <cafe-companion poster="assets/art/wave.webp"><img alt="" src="assets/art/wave.webp"></cafe-companion>
 <span class="say" role="status">${!last?'Psst… where are we?':again?`Can we go back to ${escapeText(last.name)}?`:'Where to next?'}</span></div>
`,{bottom:`<button class="primary" onclick="choose()">Check in</button>`,nav:true})
 const bean=main.querySelector('cafe-companion')
 let taps=0
 all('.float').forEach(el=>motion.toy(el,()=>{
  // Swap for a sticker that isn't already floating.
  const shown=all('.float img').map(i=>i.getAttribute('src')),rest=STICKERS.map((_,id)=>stickerSrc(id)).filter(src=>!shown.includes(src))
  sound.play('swap')
  el.firstElementChild.src=rest[Math.floor(Math.random()*rest.length)]
 }))
 function react(){
  const lines=['That’s my good side.','Is my foam crooked?','One tiny latte, please.']
  main.querySelector('.say').textContent=lines[taps++%3]
  motion.pop(main.querySelector('.say'),.8);motion.scatter(bean);sound.play('hop')
  // The poster hops when 3D isn't running; the rig handles its own hop.
  if(!bean.base?.classList.contains('live'))motion.hop(bean)
 }
 motion.welcome()
 bean.addEventListener('bean-tap',react)
 bean.addEventListener('click',()=>{if(!bean.shadowRoot)react()})
 loadBean()
}
function toggleSound(button){
 const on=sound.toggle()
 button.setAttribute('aria-pressed',on);button.innerHTML=icon(on?'bell':'bell-muted')
 sound.play('done')
}
// Three.js loads after the screen is usable. If it fails, the poster stays.
let beanLoading
function loadBean(){
 const add=src=>new Promise(done=>{const s=document.createElement('script');s.src=src;s.onload=s.onerror=done;document.body.append(s)})
 beanLoading??=new Promise(done=>document.readyState==='complete'?done():addEventListener('load',done,{once:true}))
  .then(()=>add('vendor/rig.min.js')).then(()=>add('vendor/bean-element.js'))
}

function leaveChoose(){if(draft)start(-1,[draft.name,draft.area]);else home(onHome)}
function choose(){
 const back=draft?(editing?'Back to editing':'Back to check-in'):'Cancel'
 show('focus','<h1>Which café?</h1><p>Sample cafés in Kolkata</p>'+places.map(([name,area],i)=>`<button class="entry" onclick="start(${i})"><span>${name}<small>${area}</small></span></button>`).join('')+
 `<form><h2>Add another café</h2><label>Café name<input required maxlength="44" name="cafe" autocomplete="off" pattern=".*\\S.*" title="Type a café name"></label><label>Area and city<input required maxlength="56" name="area" autocomplete="off" pattern=".*\\S.*" title="Type an area and city"></label><button class="primary">Continue</button></form>`,
 {top:bar(back,'leaveChoose()')})
 motion.rise(all('main .entry'))
 const f=main.querySelector('form')
 if(editing&&!isSample(draft.name,draft.area)){f.cafe.value=draft.name;f.area.value=draft.area}
 f.onsubmit=e=>{e.preventDefault();start(-1,[f.cafe.value.trim(),f.area.value.trim()])}
}

function start(i=0,[name,area]=places[i]){
 if(!draft){const time=Date.now();draft={id:newId(),time,day:localDay(time),answers:{}}}
 Object.assign(draft,{name,area,source:isSample(name,area)?'sample':'manual'})
 show('focus',`<div class="row venue"><div><h1>${escapeText(name)}</h1><p>${escapeText(area)}${editing?' · '+date(draft):''}</p></div><button class="link" aria-label="Change café" onclick="choose()">Change</button></div>
 <form novalidate id="capture">${questions.map((q,j)=>`<fieldset aria-describedby="hint${j}"><legend>${q.ask}</legend><p class="hint" id="hint${j}"></p><div class="row">${Object.entries(q.options).map(([code,label])=>`<label class="pick"><input type="radio" required name="q${j}" value="${code}" ${draft.answers[q.field]===code?'checked':''}>${label}</label>`).join('')}</div></fieldset>`).join('')}</form>`,
 {top:bar(editing?'Cancel editing':'Cancel check-in',editing?`detail('${draft.id}')`:'home(onHome)','close'),
 bottom:`<button class="primary" form="capture">${editing?'Save changes':'Save visit'}</button>`})
 preloadCard(photoSrc(draft))
 const f=main.querySelector('form'),groups=[...f.querySelectorAll('fieldset')]
 saving=false
 motion.rise(groups,{y:10,stagger:.03,duration:.3})
 const unanswered=()=>questions.map((_,j)=>j).filter(j=>!draft.answers[questions[j].field])
 function mark(missing){
  groups.forEach((g,j)=>{const on=missing.includes(j);g.classList.toggle('missing',on);g.querySelector('.hint').textContent=on?'Choose one answer':''})
  say(missing.length?`${missing.length} left to answer`:'')
 }
 f.onchange=()=>{
  const before=unanswered().length
  questions.forEach((q,j)=>draft.answers[q.field]=f.elements['q'+j].value)
  // Only clear existing markers; never flag questions before a save attempt.
  if(f.querySelector('.missing'))mark(unanswered())
  sound.play('answer',3-unanswered().length)
  // The last answer nudges Save, so the eye knows where to go next.
  if(before&&!unanswered().length)motion.pop(actions.querySelector('.primary'),.94)
 }
 f.onsubmit=e=>{
  e.preventDefault()
  if(saving)return
  const missing=unanswered()
  mark(missing)
  if(missing.length){sound.play('oops');motion.shake(missing.map(j=>groups[j]));f.elements['q'+missing[0]][0].focus();groups[missing[0]].scrollIntoView({block:'nearest'});return}
  saving=true
  const {id}=draft,done=editing?'Changes saved':'Card collected!'
  try{store.upsert(draft)}catch{saving=false;return say('Your answers are still here. Try saving again.')}
  if(!editing){deleted=null;journalScroll=0}
  onHome=false
  detail(id,done)
  // Keep an existing link in step with the edit.
  if(links.find(id))links.save(active).catch(()=>say('Saved here, but the shared link still shows the old answers. Edit and save again when you’re online.'))
 }
}

const cardHtml=(v,editable)=>`<div class="card-stage"><div class="card"><canvas width="1080" height="1320" role="img" aria-label="${escapeText(summary(v))}" ${editable?'tabindex="0" aria-describedby="place"':''}></canvas></div></div>`
// Reveal the card, then unlock the actions. After a save they wait for the flip,
// so a double tap on Save can't also press Share.
function reveal(big){
 motion.reveal(main.querySelector('.card-stage'),big)
 if(big)sound.play('reveal')
 const {ready}=live
 const buttons=[...actions.querySelectorAll('[disabled]')]
 Promise.all([ready,new Promise(done=>setTimeout(done,big?640:0))]).then(()=>buttons.forEach(b=>b.disabled=false))
}


function detail(id,saved=''){
 draft=null;editing=false
 const v=store.get(id)
 if(!v)return home(false)
 active=v;look=lookOf(v)
 show('card',`<h1 class="${saved?'sticker-type':'sr'}">${saved?(store.isSessionOnly()?'Saved for now':saved):'Your café card'}</h1>${cardHtml(v,true)}
 <p>Pick a sticker, then drag it on the card</p><span class="sr" id="place">Arrow keys move the sticker.</span>
 <div class="rail" role="group" aria-label="Stickers">${STICKERS.map((label,j)=>`<button aria-label="${label}" aria-pressed="${look.sticker===j}"><img draggable="false" alt="" loading="lazy" src="${stickerSrc(j)}"></button>`).join('')}</div>
 <div id="linkbox"></div>
 <div class="row manage"><button class="link" onclick="editVisit()">${icon('pencil',16)}Edit</button><button class="link danger" onclick="deleteVisit()">${icon('trash',16)}Delete</button></div>`,
 {top:bar('All visits','home(false)'),bottom:`<button class="primary" disabled onclick="shareCard()">${icon('share')}Share card</button><div class="row"><button class="soft" disabled onclick="download()">${icon('download')}Save PNG</button>${links.enabled?'<button class="soft" id="link" disabled></button>':''}</div>`})
 renderLink()
 live=mountCard(main.querySelector('.card'),card(v),look,saveLook)
 const rail=main.querySelector('.rail'),buttons=[...rail.children],chosen=buttons[look.sticker]
 rail.scrollLeft=chosen.offsetLeft-rail.offsetLeft-rail.clientWidth/2+chosen.offsetWidth/2
 buttons.forEach((b,k)=>b.onclick=()=>{
  buttons.forEach((other,j)=>other.setAttribute('aria-pressed',j===k))
  live.pick(k);sound.play('swap')
  motion.pop(b.firstElementChild,1.35)
 })
 reveal(saved==='Card collected!')
}
// Saves the sticker onto the stored visit, unless it was deleted in another tab.
function saveLook(){
 const stored=store.get(active.id)
 if(stored){active={...stored,...look};store.upsert(active)}
 warnIfSessionOnly()
}

// The sticker travels in the link itself, so the shared card matches without storing more online.
function cardUrl(link){return location.href.split('#')[0]+'#card='+[link.id,look.sticker,look.sx,look.sy].join('-')}
// One button makes the link, then sends it. Turning it off sits with the card.
function renderLink(){
 const button=actions.querySelector('#link'),link=links.find(active.id)
 if(!button)return
 button.innerHTML=icon('link')+(link?(navigator.share?'Send link':'Copy link'):'Create link')
 button.onclick=link?sendLink:makeLink
 main.querySelector('#linkbox').innerHTML=link?`<div class="row bar"><span>Anyone with the link can see this card</span><button class="link" onclick="stopSharing()">Stop sharing</button></div>`:''
}
async function makeLink(){
 const {id}=active,button=actions.querySelector('#link')
 button.disabled=true;button.innerHTML=waiting('Creating link…')
 let failed=false
 try{await links.save(active)}catch{failed=true}
 // Ignore the reply if another screen is open by now.
 if(active?.id!==id||!button.isConnected)return
 button.disabled=false
 renderLink()
 if(failed)return say('Couldn’t create the link. Check your connection and try again. Your visit is still saved.')
 button.focus();say('Link ready');sound.play('done')
}
async function sendLink(){
 if(sharing)return
 const url=cardUrl(links.find(active.id))
 sharing=true
 try{
  if(navigator.share)await navigator.share({title:active.name,url})
  else{await navigator.clipboard.writeText(url);say('Link copied');sound.play('done')}
 }catch(e){if(e.name!=='AbortError')say(url,true)}
 finally{sharing=false}
}
async function stopSharing(){
 const {id}=active,button=actions.querySelector('#link'),stop=main.querySelector('#linkbox button')
 button.disabled=stop.disabled=true;stop.innerHTML=waiting('Removing…');say('')
 let message='Link removed. It no longer opens.'
 try{await links.remove(id)}catch{message='You seem to be offline. The link will be removed next time you open the app online.'}
 if(active?.id!==id||!button.isConnected)return
 button.disabled=false
 renderLink();say(message)
}
// #card=<id>, optionally followed by -sticker-x-y.
const sharedCard=()=>location.hash.match(/^#card=([a-z0-9]{22})(?:-(\d{1,2})-(\d{1,3})-(\d{1,3}))?$/)
const sharedId=()=>sharedCard()?.[1]
function leaveSharedCard(){if(location.hash)history.replaceState(null,'',location.pathname+location.search)}
// What a friend sees: one card, nothing from this browser's journal.
async function openShared(id){
 draft=null;editing=false;active=null
 const [,,sticker,sx,sy]=sharedCard()
 const own=`<button class="primary" onclick="leaveSharedCard();home()">Start your own journal</button>`
 const message=(title,text,bottom)=>show('journal',`<div class="empty"><img alt="" src="assets/art/peek.webp"><h1>${title}</h1><p>${text}</p></div>`,{bottom})
 wait('Opening card…')
 let v,failed=false
 try{v=await links.open(id)}catch{failed=true}
 if(sharedId()!==id)return
 if(failed)return message('Couldn’t open this card','Check your connection and try again.',`<button class="primary" onclick="route()">${icon('refresh')}Try again</button><div class="row"><button class="soft" onclick="leaveSharedCard();home()">Start your own journal</button></div>`)
 if(!v)return message('This card isn’t available','It may have been removed by the person who shared it.',own)
 if(sticker)Object.assign(v,{sticker:+sticker,sx:+sx,sy:+sy})
 active=v;look=lookOf(v)
 show('card',`<h1 class="sticker-type">A friend’s café visit</h1>${cardHtml(v,false)}`,{bottom:own})
 // Links never carry a photo, so a friend sees the brand sky rather than a picture of some other café.
 live=mountCard(main.querySelector('.card'),{...card(v),photo:null},look)
 reveal(true)
}
function route(){
 const id=links.enabled&&sharedId()
 if(id)openShared(id);else home()
}
function editVisit(){
 draft=structuredClone(active);editing=true
 start(-1,[draft.name,draft.area])
}
function deleteVisit(){
 deleted=store.get(active.id)||active;store.remove(active.id);links.remove(active.id).catch(()=>{});home(false)
 main.scrollTop=0;$('#undo').focus()
}
function undoDelete(){
 const v=deleted
 deleted=null;store.upsert(v);home(false);say(`Restored ${v.name}`)
}
function summary(v){const c=card(v);return [c.name,c.area,c.date,...c.rows.map(r=>r.label+' · '+r.value)].join('\n')}
function download(){
 try{const a=document.createElement('a');a.download='cafe-visit.png';a.href=live.image();a.click();return true}
 catch{say('This browser couldn’t make the image. If you opened the app as a file, open it from a web address instead.')}
}
function downloadUnreadable(){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(store.unreadable(),null,1)],{type:'application/json'}))
 a.download='cafe-journal-unreadable.json';a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
// A short message that clears itself. stay keeps it up, for text someone needs to copy.
let noticeTimer
function say(text,stay=false){
 clearTimeout(noticeTimer)
 notice.textContent=text;notice.classList.toggle('stay',stay)
 if(!text)return
 motion.rise([notice],{y:10,duration:.25})
 notice.scrollIntoView({block:'nearest'})
 if(!stay)noticeTimer=setTimeout(()=>notice.textContent='',text.length>60?7000:3500)
}
// Synchronous on purpose: phones may refuse to share if the tap has to wait for the image.
function cardFile(){
 const bytes=Uint8Array.from(atob(live.image().split(',')[1]),ch=>ch.charCodeAt(0))
 return new File([bytes],'cafe-visit.png',{type:'image/png'})
}
// Without a share sheet, mostly on computers: copy the picture, or download it if that is refused.
async function copyCard(){
 try{
  const file=cardFile()
  await navigator.clipboard.write([new ClipboardItem({[file.type]:file})])
  say('Card copied. Paste it into a chat.');sound.play('done')
 }catch{if(download())say('Card downloaded. Send it to a friend.')}
}
async function shareCard(){
 if(sharing)return
 if(!navigator.share)return copyCard()
 sharing=true
 try{const files=[cardFile()];await navigator.share(navigator.canShare?.({files})?{files}:{text:summary(active)})}
 catch(e){if(e.name!=='AbortError')say('Couldn’t open sharing. Try Save PNG instead.')}
 finally{sharing=false}
}
window.addEventListener('hashchange',route)
if(links.enabled)links.retryRemovals().catch(()=>{})
route()
