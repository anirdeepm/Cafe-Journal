const $=s=>document.querySelector(s)
const app=$('#app'),main=$('main'),topBar=$('#top'),notice=$('#notice'),actions=$('#actions'),tabs=$('#tabs')
const questions=[
 {field:'taste',ask:'How was the coffee or food?',label:'Taste',options:{okay:'Okay',good:'Good',excellent:'Excellent'},remark:{okay:'Okay is allowed.',good:'Good. Noted.',excellent:'Ooh. Underlined.'}},
 {field:'atmosphere',ask:'How did it feel?',label:'Atmosphere',options:{quiet:'Quiet',buzzing:'Buzzing',loud:'Loud'},remark:{quiet:'Shh. Got it.',buzzing:'Buzzy. Noted.',loud:'LOUD. GOT IT.'}},
 {field:'purpose',ask:'Best for what?',label:'Best for',options:{work:'Work',social:'Catching up',both:'Both'},remark:{work:'Laptop spot.',social:'Gossip spot.',both:'Two in one.'}},
 {field:'returnIntent',ask:'Would you go back?',label:'Return visit',options:{no:'No',maybe:'Maybe',yes:'Definitely'},remark:{no:'Fair enough.',maybe:'We’ll see.',yes:'Bring me too.'}}]
const places=[['Sunday Press','Hindustan Park, Kolkata'],['Paper Cup','Ballygunge, Kolkata'],['North Window','Park Street, Kolkata']]
const isSample=(name,area)=>places.some(p=>p[0]===name&&p[1]===area)
const store=createStore(()=>localStorage,isSample)
const links=createLinks({url:SUPABASE_URL,key:SUPABASE_KEY,getStorage:()=>localStorage,fetch:(...a)=>window.fetch(...a)})
// draft: the visit being added or edited. deleted: last removed visit, kept for Undo.
// onArrival: which home screen to return to. journalScroll: where the list was left.
let draft=null,editing=false,active,look,deleted=null,saving=false,sharing=false,onArrival=true,journalScroll=0
function warnIfSessionOnly(){
 if(store.isSessionOnly())$('#warning').textContent='Session only · Storage unavailable. Download your card before leaving.'
}
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const icon=name=>`<i class="icon" style="--src:url(assets/icons/${name}.svg)"></i>`
const date=v=>{const [y,m,d]=v.day.split('-');return new Date(y,m-1,d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}
const answer=(v,q)=>q.options[v.answers[q.field]]
// The only visit details that leave the app: preview, PNG and text all use this.
const card=v=>({name:v.name,area:v.area,date:date(v),number:v.number,rows:questions.map(q=>({label:q.label,value:answer(v,q)}))})

// One place builds every screen. tone picks the backdrop: arrival, focus, journal or card.
function show(tone,html,{top='',bottom='',nav=false}={}){
 if(app.dataset.tone==='journal')journalScroll=main.scrollTop
 app.dataset.tone=tone
 topBar.innerHTML=top;main.innerHTML=html;actions.innerHTML=bottom;notice.textContent=''
 tabs.innerHTML=nav?`<button ${onArrival?'aria-current="page"':''} onclick="home()">Check in</button><button ${onArrival?'':'aria-current="page"'} onclick="home(false)">Journal · ${store.list().length}</button>`:''
 main.focus({preventScroll:true});main.scrollTop=0;window.scrollTo(0,0)
 warnIfSessionOnly()
}
const bar=(title,label,action,symbol='arrow-left')=>`<button class="round" aria-label="${label}" onclick="${action}">${icon(symbol)}</button><span>${title}</span>`
const brand=(note='')=>`<strong class="brand">any good?</strong>${note&&`<small>${note}</small>`}`

function home(arrival=true){
 draft=null;editing=false;onArrival=arrival
 if(arrival)return arrive()
 const visits=store.list(),unreadable=Object.keys(store.unreadable()).length
 show('journal',(deleted?`<div class="row bar"><span id="deleted">Deleted ${escapeText(deleted.name)}</span><button class="link" id="undo" aria-describedby="deleted" onclick="undoDelete()">Undo</button></div>`:'')+
 '<h1>My visits</h1>'+
 (visits.length?visits.map(({id})=>{const v=store.get(id);return `<button class="entry" onclick="detail('${v.id}')"><span class="mini"><span><img alt="" src="${stickerSrc(lookOf(v).sticker)}"></span></span><span>${escapeText(v.name)}<small>${escapeText(v.area)}</small><small>${date(v)} · ${answer(v,questions[1])} · ${answer(v,questions[2])}</small></span>${icon('arrow-right')}</button>`}).join('')
 :'<div class="empty"><img alt="" src="assets/art/peek.webp"><h2>Pencil ready.</h2><p>Save your first café to start your collection.</p></div>')+
 (unreadable?`<div class="aside"><p>Some saved data couldn’t be read. The original is kept in this browser.</p><button class="link" onclick="downloadUnreadable()">${icon('download')}Download a copy</button></div>`:''),
 {top:brand('Saved in this browser'),bottom:`<button class="primary" onclick="choose()">${icon('add')}Add visit</button>`,nav:true})
 main.scrollTop=journalScroll
}

// Arrival: the one screen with the live 3D bean.
function arrive(){
 const [name,area]=places[0],known=store.list().some(v=>v.name===name&&v.area===area)
 show('arrival',`<div class="stage"><p class="sticker-type">Café spotted!</p>
 ${[[1,''],[0,'b'],[2,'c']].map(([id,at])=>`<img class="float ${at}" alt="" src="${stickerSrc(id)}">`).join('')}
 <cafe-companion poster="assets/art/wave.webp"><img alt="" src="assets/art/wave.webp"></cafe-companion>
 <span class="say" role="status">${known?'Oh, we know this one!':'Psst… are we stopping?'}</span></div>
 <section class="place"><p class="micro">Sample arrival · Today</p><h1>${name}</h1><p>${area}</p>
 <button class="primary" onclick="start()">Check in${icon('arrow-right')}</button>
 <div class="row"><button class="link" onclick="choose()">Different café</button><button class="link" onclick="home(false)">Not now</button></div></section>`,
 {top:brand(),nav:true})
 const bean=main.querySelector('cafe-companion')
 let taps=0
 function react(){
  const lines=known?['Same table as last time?','Is my foam crooked?','One tiny latte, please.']:['That’s my good side.','Is my foam crooked?','One tiny latte, please.']
  main.querySelector('.say').textContent=lines[taps%3]
  // The poster hops when 3D isn't running; the rig handles its own hop.
  if(!bean.base?.classList.contains('live'))animate(bean,[{translate:'0 0'},{translate:'0 -14px'},{translate:'0 0'}],420)
  const floater=main.querySelector('.float.b')
  floater.src=stickerSrc([3,5,0][taps++%3])
  animate(floater,[{transform:'scale(.1) rotate(-40deg)'},{transform:'scale(1.2)'},{transform:'none'}],500)
 }
 bean.addEventListener('bean-tap',react)
 bean.addEventListener('click',()=>{if(!bean.shadowRoot)react()})
 loadBean()
}
// Three.js loads after the screen is usable. If it fails, the poster stays.
let beanLoading
function loadBean(){
 const add=src=>new Promise(done=>{const s=document.createElement('script');s.src=src;s.onload=s.onerror=done;document.body.append(s)})
 beanLoading??=new Promise(done=>document.readyState==='complete'?done():addEventListener('load',done,{once:true}))
  .then(()=>add('vendor/rig.min.js')).then(()=>add('vendor/bean-element.js'))
}

function leaveChoose(){if(draft)start(-1,[draft.name,draft.area]);else home(onArrival)}
function choose(){
 const back=draft?(editing?'Back to editing':'Back to check-in'):'Cancel'
 show('focus','<h1>Which café?</h1><p>Sample cafés in Kolkata</p>'+places.map(([name,area],i)=>`<button class="entry" onclick="start(${i})">${icon('pin')}<span>${name}<small>${area}</small></span>${icon('arrow-right')}</button>`).join('')+
 `<form><h2>Add another café</h2><label>Café name<input required maxlength="44" name="cafe" autocomplete="off" pattern=".*\\S.*" title="Type a café name"></label><label>Area and city<input required maxlength="56" name="area" autocomplete="off" pattern=".*\\S.*" title="Type an area and city"></label><button class="primary">Continue</button></form><button class="link" onclick="leaveChoose()">${back}</button>`,
 {top:bar('Choose a café',back,'leaveChoose()')})
 const f=main.querySelector('form')
 if(editing&&!isSample(draft.name,draft.area)){f.cafe.value=draft.name;f.area.value=draft.area}
 f.onsubmit=e=>{e.preventDefault();start(-1,[f.cafe.value.trim(),f.area.value.trim()])}
}

function start(i=0,[name,area]=places[i]){
 if(!draft){const time=Date.now();draft={id:newId(),time,day:localDay(time),answers:{}}}
 Object.assign(draft,{name,area,source:isSample(name,area)?'sample':'manual'})
 show('focus',`<div class="note"><img class="writer" alt="" src="assets/art/write.webp"><span class="say" aria-hidden="true">${editing?'Eraser ready.':'Four quick taps.'}</span><button class="link" onclick="choose()">${icon('edit')}Change café</button></div>
 <h1>${escapeText(name)}</h1><p>${escapeText(area)} · ${date(draft)}</p>
 <form novalidate id="capture">${questions.map((q,j)=>`<fieldset aria-describedby="hint${j}"><legend>${q.ask}</legend><p class="hint" id="hint${j}"></p><div class="row">${Object.entries(q.options).map(([code,label])=>`<label class="pick"><input type="radio" required name="q${j}" value="${code}" ${draft.answers[q.field]===code?'checked':''}>${label}</label>`).join('')}</div></fieldset>`).join('')}</form>`,
 {top:bar(editing?'Edit visit':'Your visit',editing?'Cancel editing':'Cancel check-in',editing?`detail('${draft.id}')`:'home(onArrival)','close'),
 bottom:`<button class="primary" form="capture">${editing?'Save changes':'Save visit'}</button>`})
 preloadCard()
 const f=main.querySelector('form'),groups=[...f.querySelectorAll('fieldset')]
 saving=false
 const unanswered=()=>questions.map((_,j)=>j).filter(j=>!draft.answers[questions[j].field])
 function mark(missing){
  groups.forEach((g,j)=>{const on=missing.includes(j);g.classList.toggle('missing',on);g.querySelector('.hint').textContent=on?'Choose one answer':''})
  notice.textContent=missing.length?`${missing.length} left to answer: ${missing.map(j=>questions[j].label).join(', ')}`:''
 }
 f.onchange=e=>{
  questions.forEach((q,j)=>draft.answers[q.field]=f.elements['q'+j].value)
  // Only clear existing markers; never flag questions before a save attempt.
  if(f.querySelector('.missing'))mark(unanswered())
  main.querySelector('.say').textContent=questions[e.target.name.slice(1)].remark[e.target.value]
  animate(main.querySelector('.writer'),[{rotate:'0deg'},{rotate:'-14deg',translate:'0 -7px'},{rotate:'7deg'},{rotate:'-5deg'},{rotate:'0deg'}],420)
 }
 f.onsubmit=e=>{
  e.preventDefault()
  if(saving)return
  const missing=unanswered()
  mark(missing)
  if(missing.length){f.elements['q'+missing[0]][0].focus();groups[missing[0]].scrollIntoView({block:'nearest'});return}
  saving=true
  const {id}=draft,done=editing?'Changes saved':'Card collected!'
  try{store.upsert(draft)}catch{saving=false;return say('Your answers are still here. Try saving again.')}
  if(!editing){deleted=null;journalScroll=0}
  onArrival=false
  detail(id,done)
  // Keep an existing link in step with the edit.
  if(links.find(id))links.save(active).catch(()=>say('Saved here, but the shared link still shows the old answers. Edit and save again when you’re online.'))
 }
}

const cardHtml=(v,editable)=>`<div class="card"><canvas width="1080" height="1320" role="img" aria-label="${escapeText(summary(v))}" ${editable?'tabindex="0" aria-describedby="place"':''}></canvas></div>`
// Reveal the card, then unlock the actions. After a save they wait for the flip,
// so a double tap on Save can't also press Share.
function reveal(live,big){
 const box=main.querySelector('.card')
 animate(box,big?[{opacity:0,transform:'perspective(800px) rotateY(-60deg) translateY(60px)'},{opacity:1,transform:'perspective(800px) rotateY(12deg) translateY(-4px)'},{transform:'none'}]
 :[{opacity:0,transform:'perspective(800px) rotateY(-16deg)'},{opacity:1,transform:'none'}],big?640:320)
 const buttons=[...actions.querySelectorAll('[disabled]')]
 Promise.all([live.ready,new Promise(done=>setTimeout(done,big?640:0))]).then(()=>buttons.forEach(b=>b.disabled=false))
}
const exportButtons=`<div class="row"><button class="soft" disabled onclick="download()">${icon('download')}Save PNG</button><button class="soft" disabled onclick="copyText()">${icon('copy')}Copy text</button></div>`

function detail(id,saved=''){
 draft=null;editing=false
 const v=store.get(id)
 if(!v)return home(false)
 active=v;look=lookOf(v)
 show('card',`<h1 class="sticker-type">${saved?(store.isSessionOnly()?'Saved for now':saved):'Your café card'}</h1>${cardHtml(v,true)}
 <b>Pick a sticker</b><p>Swipe for more. Tap the art to place it.</p><span class="sr" id="place">Arrow keys move the sticker.</span>
 <div class="rail" role="group" aria-label="Stickers">${STICKERS.map((label,j)=>`<button aria-label="${label}" aria-pressed="${look.sticker===j}"><img draggable="false" alt="" loading="lazy" src="${stickerSrc(j)}"></button>`).join('')}</div>
 ${links.enabled?'<section class="linkbox" id="linkbox" aria-label="Share link"></section>':''}
 <div class="row manage"><button class="link" onclick="editVisit()">${icon('edit')}Edit visit</button><button class="link danger" onclick="deleteVisit()">Delete</button></div>`,
 {top:bar('My journal','All visits','home(false)'),bottom:`<button class="primary" disabled onclick="shareCard()">${icon('share')}Share card</button>${exportButtons}`})
 renderLink()
 const live=mountCard(main.querySelector('.card'),card(v),look,saveLook)
 const rail=main.querySelector('.rail'),buttons=[...rail.children],chosen=buttons[look.sticker]
 rail.scrollLeft=chosen.offsetLeft-rail.offsetLeft-rail.clientWidth/2+chosen.offsetWidth/2
 buttons.forEach((b,k)=>b.onclick=()=>{
  buttons.forEach((other,j)=>other.setAttribute('aria-pressed',j===k))
  live.pick(k)
  animate(b.firstElementChild,[{scale:1},{scale:1.28,rotate:'12deg'},{scale:1}],320)
 })
 reveal(live,saved==='Card collected!')
}
// Saves the sticker onto the stored visit, unless it was deleted in another tab.
function saveLook(){
 const stored=store.get(active.id)
 if(stored){active={...stored,...look};store.upsert(active)}
 warnIfSessionOnly()
 const input=main.querySelector('#linkbox input'),link=links.find(active.id)
 if(input&&link)input.value=cardUrl(link)
}

// The sticker travels in the link itself, so the shared card matches without storing more online.
function cardUrl(link){return location.href.split('#')[0]+'#card='+[link.id,look.sticker,look.sx,look.sy].join('-')}
function renderLink(){
 const box=main.querySelector('#linkbox')
 if(!box)return
 const link=links.find(active.id)
 box.innerHTML=link?`<label>Anyone with this link can see this card<input readonly value="${escapeText(cardUrl(link))}" onfocus="this.select()"></label>
 <div class="row"><button class="soft" onclick="sendLink()">${navigator.share?'Send link':'Copy link'}</button><button class="soft" onclick="stopSharing()">Stop sharing</button></div>`
 :'<p>Or put just this card online for a friend.</p><button class="soft" id="makelink" onclick="makeLink()">Create link</button>'
}
async function makeLink(){
 const {id}=active,button=main.querySelector('#makelink')
 button.disabled=true;button.textContent='Creating link…'
 let failed=false
 try{await links.save(active)}catch{failed=true}
 // Ignore the reply if another screen is open by now.
 if(active?.id!==id||!main.querySelector('#linkbox'))return
 renderLink()
 if(failed)return say('Couldn’t create the link. Check your connection and try again. Your visit is still saved.')
 main.querySelector('#linkbox button').focus();say('Link ready.')
}
async function sendLink(){
 if(sharing)return
 const url=cardUrl(links.find(active.id))
 sharing=true
 try{
  if(navigator.share)await navigator.share({title:active.name,url})
  else{await navigator.clipboard.writeText(url);say('Link copied.')}
 }catch(e){if(e.name!=='AbortError'){main.querySelector('#linkbox input')?.focus();say('Select and copy the link above.')}}
 finally{sharing=false}
}
async function stopSharing(){
 const {id}=active
 let message='Link removed. It no longer opens.'
 try{await links.remove(id)}catch{message='You seem to be offline. The link will be removed next time you open the app online.'}
 if(active?.id!==id||!main.querySelector('#linkbox'))return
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
 const message=(title,text,bottom='',busy=false)=>show('journal',`<div class="empty"><img alt="" src="assets/art/${busy?'write':'peek'}.webp"><h1>${title}</h1><p>${text}</p></div>`,{top:brand(),bottom})
 message('Opening card…','One café visit, coming up.','',true)
 let v,failed=false
 try{v=await links.open(id)}catch{failed=true}
 if(sharedId()!==id)return
 if(failed)return message('Couldn’t open this card','Check your connection and try again.',`<button class="primary" onclick="route()">${icon('retry')}Try again</button><div class="row"><button class="soft" onclick="leaveSharedCard();home()">Start your own journal</button></div>`)
 if(!v)return message('This card isn’t available','It may have been removed by the person who shared it.',own)
 if(sticker)Object.assign(v,{sticker:+sticker,sx:+sx,sy:+sy})
 active=v;look=lookOf(v)
 show('card',`<h1 class="sticker-type">A friend’s café visit</h1>${cardHtml(v,false)}<p>Press and slide the card to catch the light.</p>`,{top:brand(),bottom:own+exportButtons})
 reveal(mountCard(main.querySelector('.card'),card(v),look),true)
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
 deleted=null;store.upsert(v);home(false);notice.textContent=`Restored ${v.name}.`
}
function summary(v){const c=card(v);return [c.name,c.area,c.date,...c.rows.map(r=>r.label+' · '+r.value)].join('\n')}
function download(){
 try{const a=document.createElement('a');a.download='cafe-visit.png';a.href=main.querySelector('canvas').toDataURL();a.click();return true}
 catch{say('This browser couldn’t make the image. If you opened the app as a file, open it from a web address instead. You can still copy the text.')}
}
function downloadUnreadable(){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(store.unreadable(),null,1)],{type:'application/json'}))
 a.download='cafe-journal-unreadable.json';a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
}
function say(text){notice.textContent=text;notice.scrollIntoView({block:'nearest'})}
// Synchronous on purpose: phones may refuse to share if the tap has to wait for the image.
function cardFile(){
 const bytes=Uint8Array.from(atob(main.querySelector('canvas').toDataURL('image/png').split(',')[1]),ch=>ch.charCodeAt(0))
 return new File([bytes],'cafe-visit.png',{type:'image/png'})
}
async function shareCard(){
 if(sharing)return
 const text=summary(active)
 if(!navigator.share){if(download())say('Sharing isn’t available here. Send the downloaded PNG, or copy these details\n'+text);return}
 sharing=true
 try{const files=[cardFile()];await navigator.share(navigator.canShare?.({files})?{files}:{text})}
 catch(e){if(e.name!=='AbortError')say('Couldn’t open sharing. Choose Save PNG, or copy these details\n'+text)}
 finally{sharing=false}
}
async function copyText(){
 const text=summary(active)
 try{await navigator.clipboard.writeText(text);say('Copied visit details.')}catch{say('Select and copy these details\n'+text)}
}
window.addEventListener('hashchange',route)
if(links.enabled)links.retryRemovals().catch(()=>{})
route()
