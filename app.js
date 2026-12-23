const main=document.querySelector('main'), notice=document.querySelector('#notice')
const questions=[
 {field:'taste',ask:'How was the coffee or food?',label:'Taste',options:{okay:'Okay',good:'Good',excellent:'Excellent'},say:{okay:'Tastes okay.',good:'Tastes good.',excellent:'Tastes excellent.'}},
 {field:'atmosphere',ask:'How did it feel?',label:'Atmosphere',options:{quiet:'Quiet',buzzing:'Buzzing',loud:'Loud'},say:{quiet:'Quiet.',buzzing:'Buzzing.',loud:'Loud.'}},
 {field:'purpose',ask:'Best for what?',label:'Best for',options:{work:'Work',social:'Catching up',both:'Both'},say:{work:'Best for work.',social:'Best for catching up.',both:'Work or catching up.'}},
 {field:'returnIntent',ask:'Would you go back?',label:'Return visit',options:{no:'No',maybe:'Maybe',yes:'Definitely'},say:{no:'Wouldn’t go back.',maybe:'Maybe again.',yes:'Definitely again.'}}]
const places=[['Sunday Press','Hindustan Park, Kolkata'],['Paper Cup','Ballygunge, Kolkata'],['North Window','Park Street, Kolkata']]
const isSample=(name,area)=>places.some(p=>p[0]===name&&p[1]===area)
const store=createStore(()=>localStorage,isSample)
const links=createLinks({url:SUPABASE_URL,key:SUPABASE_KEY,getStorage:()=>localStorage,fetch:(...a)=>window.fetch(...a)})
// draft: the visit being added or edited. deleted: last removed visit, kept for Undo.
let draft=null,editing=false,active,deleted=null,saving=false,sharing=false
function warnIfSessionOnly(){
 if(store.isSessionOnly())document.querySelector('footer').textContent='Session only · Storage unavailable. Download your card before leaving.'
}
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const date=v=>{const [y,m,d]=v.day.split('-');return new Date(y,m-1,d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}
// Which of the three positions was chosen, one per question. This is the punch pattern.
const position=(v,q)=>Object.keys(q.options).indexOf(v.answers[q.field])
const answer=(v,q)=>q.options[v.answers[q.field]]
// The only visit details that leave the app: preview, PNG and text all use this.
const card=v=>({name:v.name,area:v.area,date:date(v),rows:questions.map(q=>({label:q.label,value:answer(v,q),say:q.say[v.answers[q.field]],position:position(v,q)}))})
// Small punched card. Without a visit, every hole is still empty.
function punchCard(v,width){
 const holes=questions.map((q,j)=>[0,1,2].map(i=>{const on=v&&position(v,q)===i;return `<circle cx="${11+i*11}" cy="${13+j*10.5}" r="${on?4.2:v?1.3:3.2}" ${on||v?'fill="var(--accent)"':'fill="none" stroke="var(--accent)"'}/>`}).join('')).join('')
 return `<svg class="punch" width="${width}" height="${Math.round(width*56/44)}" viewBox="0 0 44 56" aria-hidden="true"><path d="M2 2H32L42 12V54H2Z" fill="var(${v?'--wash':'--surface'})"/>${holes}</svg>`
}
function show(html){main.innerHTML=html;notice.textContent='';main.focus({preventScroll:true});window.scrollTo(0,0)}
function home(arrival=true){
 draft=null;editing=false
 const visits=store.list(),unreadable=Object.keys(store.unreadable()).length
 show((deleted?`<div class="row bar"><span id="deleted">Deleted ${escapeText(deleted.name)}</span><button class="link" id="undo" aria-describedby="deleted" onclick="undoDelete()">Undo</button></div>`:'')+
 (arrival? `<section class="hero"><div class="row"><span class="eyebrow">Sample arrival</span>
 ${punchCard(null,44)}</div>
 <h1>At Sunday Press?</h1><p>Hindustan Park, Kolkata · Today</p>
 <button class="primary" onclick="start()">Check in →</button>
 <div class="row"><button class="link" onclick="choose()">Different café</button><button class="link" onclick="home(false)">Not now</button></div></section>`:'')+
 `<div class="row"><h2>My visits</h2><button class="link" onclick="choose()">＋ Add visit</button></div>`+
 (visits.length? visits.map(v=>`<button class="entry" onclick="detail('${v.id}')">${punchCard(v,36)}<span>${escapeText(v.name)}<small>${escapeText(v.area)}</small><small>${date(v)} · ${answer(v,questions[1])} · ${answer(v,questions[2])}</small></span>→</button>`).join(''):'<p>Your first check-in will appear here.</p>')+
 (unreadable?'<p style="margin-top:18px">Some saved data couldn’t be read. The original is kept in this browser.</p><button class="link" onclick="downloadUnreadable()">Download a copy</button>':'')+
 (arrival?'':'<button class="link" onclick="home()">Simulate arrival</button>'))
 warnIfSessionOnly()
}
function choose(){
 show('<h1>Which café?</h1><p>Sample cafés in Kolkata</p>'+places.map(([name,area],i)=>`<button class="entry" onclick="start(${i})"><span>${name}<small>${area}</small></span>→</button>`).join('')+
 `<form><h2 style="margin-top:24px">Add another café</h2><label>Café name<input required maxlength="44" name="cafe" pattern=".*\\S.*"></label><label>Area and city<input required maxlength="56" name="area" pattern=".*\\S.*"></label><button class="primary">Continue</button></form><button class="link" onclick="home(false)">${draft?(editing?'Back to editing':'Back to check-in'):'Cancel'}</button>`)
 if(draft)main.lastElementChild.onclick=()=>start(-1,[draft.name,draft.area])
 const f=main.querySelector('form')
 if(editing&&!isSample(draft.name,draft.area)){f.cafe.value=draft.name;f.area.value=draft.area}
 f.onsubmit=e=>{e.preventDefault();start(-1,[e.target.cafe.value.trim(),e.target.area.value.trim()])}
}
function start(i=0,[name,area]=places[i]){
 if(!draft){const time=Date.now();draft={id:newId(),time,day:localDay(time),answers:{}}}
 Object.assign(draft,{name,area,source:isSample(name,area)?'sample':'manual'})
 show(`<div class="row"><span class="eyebrow">${editing?'Edit visit':'Check-in'}</span><button class="link" onclick="choose()">Change café</button></div><h1>${escapeText(name)}</h1><p>${escapeText(area)} · ${date(draft)}</p>
 <form novalidate>${questions.map((q,j)=>`<fieldset aria-describedby="hint${j}"><legend>${q.ask}</legend><p class="hint" id="hint${j}"></p><div class="row">${Object.entries(q.options).map(([code,label])=>`<label class="pick"><input type="radio" required name="q${j}" value="${code}" ${draft.answers[q.field]===code?'checked':''}>${label}</label>`).join('')}</div></fieldset>`).join('')}
 <button class="primary">${editing?'Save changes':'Save visit'}</button></form><button class="link" onclick="${editing?`detail('${draft.id}')`:'home(false)'}">Cancel</button>`)
 const f=main.querySelector('form'),groups=[...f.querySelectorAll('fieldset')]
 saving=false
 const unanswered=()=>questions.map((_,j)=>j).filter(j=>!draft.answers[questions[j].field])
 function mark(missing){
 groups.forEach((g,j)=>{const on=missing.includes(j);g.classList.toggle('missing',on);g.querySelector('.hint').textContent=on?'Choose one answer':''})
 notice.textContent=missing.length?`${missing.length} left to answer: ${missing.map(j=>questions[j].label).join(', ')}`:''
 }
 f.onchange=()=>{
 questions.forEach((q,j)=>draft.answers[q.field]=f.elements['q'+j].value)
 // Only clear existing markers; never flag questions before a save attempt.
 if(f.querySelector('.missing'))mark(unanswered())
 }
 f.onsubmit=e=>{
 e.preventDefault()
 if(saving)return
 const missing=unanswered()
 mark(missing)
 if(missing.length){f.elements['q'+missing[0]][0].focus();return}
 saving=true
 const {id}=draft,done=editing?'Changes saved':'Visit saved'
 if(!editing)deleted=null
 store.upsert(draft);detail(id,done)
 // Keep an existing link in step with the edit.
 if(links.find(id))links.save(active).catch(()=>say('Saved here, but the shared link still shows the old answers. Edit and save again when you’re online.'))
 }
}
function detail(id,saved=''){
 draft=null;editing=false
 const v=store.get(id)
 if(!v)return home(false)
 active=v
 show(`<h2>${saved?saved+(store.isSessionOnly()?' for this session':''):'Visit details'}</h2><canvas width="1080" height="1080" role="img" aria-label="${escapeText(summary(v))}"></canvas>
 <button class="primary" onclick="shareCard()">Share card</button><div class="row"><button onclick="download()">Save PNG</button><button onclick="copyText()">Copy text</button></div>
 ${links.enabled?'<section class="linkbox" id="linkbox"></section>':''}
 <div class="row"><button class="link" onclick="home(false)">← All visits</button><span><button class="link" onclick="editVisit()">Edit</button><button class="link" onclick="deleteVisit()">Delete</button></span></div>`)
 warnIfSessionOnly()
 renderLink()
 drawWhenReady(v)
}
function drawWhenReady(v){
 draw(v)
 // Draw again once the brand font has arrived, if this card is still open.
 document.fonts?.load('800 60px "Bricolage Grotesque"').then(()=>{if(active===v&&main.querySelector('canvas'))draw(v)}).catch(()=>{})
}
function cardUrl(link){return location.href.split('#')[0]+'#card='+link.id}
function renderLink(){
 const box=main.querySelector('#linkbox')
 if(!box)return
 const link=links.find(active.id)
 box.innerHTML=link?`<label>Anyone with this link can see this card<input readonly value="${escapeText(cardUrl(link))}" onfocus="this.select()"></label>
 <div class="row"><button onclick="sendLink()">${navigator.share?'Send link':'Copy link'}</button><button onclick="stopSharing()">Stop sharing</button></div>`
 :'<p>Or put just this card online, so a friend can open it.</p><button id="makelink" onclick="makeLink()">Create link</button>'
}
async function makeLink(){
 const v=active,button=main.querySelector('#makelink')
 button.disabled=true;button.textContent='Creating link…'
 let failed=false
 try{await links.save(v)}catch{failed=true}
 // Ignore the reply if another screen is open by now.
 if(active!==v||!main.querySelector('#linkbox'))return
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
 const v=active
 let message='Link removed. It no longer opens.'
 try{await links.remove(v.id)}catch{message='You seem to be offline. The link will be removed next time you open the app online.'}
 if(active!==v||!main.querySelector('#linkbox'))return
 renderLink();say(message)
}
function sharedId(){return location.hash.match(/^#card=([a-z0-9]{22})$/)?.[1]}
function leaveSharedCard(){if(location.hash)history.replaceState(null,'',location.pathname+location.search)}
// What a friend sees: one card, nothing from this browser's journal.
async function openShared(id){
 draft=null;editing=false;active=null
 show('<p>Opening card…</p>')
 let v,failed=false
 try{v=await links.open(id)}catch{failed=true}
 if(sharedId()!==id)return
 const own='<button class="link" onclick="leaveSharedCard();home()">Start your own journal</button>'
 if(failed||!v)return show(failed?`<h1>Couldn’t open this card</h1><p>Check your connection and try again.</p><button class="primary" onclick="route()">Try again</button>${own}`:`<h1>This card isn’t available</h1><p>It may have been removed by the person who shared it.</p>${own}`)
 active=v
 show(`<h2>A friend’s café visit</h2><canvas width="1080" height="1080" role="img" aria-label="${escapeText(summary(v))}"></canvas>
 <div class="row"><button onclick="download()">Save PNG</button><button onclick="copyText()">Copy text</button></div>${own}`)
 drawWhenReady(v)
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
 deleted=active;store.remove(active.id);links.remove(active.id).catch(()=>{});home(false)
 document.querySelector('#undo').focus()
}
function undoDelete(){
 const v=deleted
 deleted=null;store.upsert(v);home(false);notice.textContent=`Restored ${v.name}.`
}
function summary(v){const c=card(v);return [c.name,c.area,c.date,...c.rows.map(r=>r.label+' · '+r.value)].join('\n')}
function wrap(ctx,text,width){
 const lines=[''],fits=t=>ctx.measureText(t).width<=width
 for(const word of text.split(/\s+/)){
 const joined=(lines.at(-1)+' '+word).trim()
 if(fits(joined)){lines[lines.length-1]=joined;continue}
 if(lines.at(-1))lines.push('')
 for(const ch of word){if(!fits(lines.at(-1)+ch))lines.push('');lines[lines.length-1]+=ch}
 }
 return lines
}
function draw(v){
 const canvas=main.querySelector('canvas'),c=card(v),ctx=canvas.getContext('2d'),css=getComputedStyle(document.documentElement)
 const token=k=>css.getPropertyValue('--'+k).trim()
 const LEFT=96,RIGHT=984
 const font=(size,style)=>ctx.font=(style==='display'?token('display-weight')+' ':'')+size+'px '+token(style)
 function line(t,x,y,size,style='body',right=false){
 ctx.fillStyle=token('ink');ctx.textAlign=right?'right':'left';font(size,style);ctx.fillText(t,x,y)}
 // Shrink, then wrap to two lines, so long names stay legible instead of being squeezed.
 function fit(t,style,sizes,width=RIGHT-LEFT){
 let lines
 for(const [size,max] of sizes){
 font(size,style);lines=wrap(ctx,t,width)
 if(lines.length<=max)return {size,lines}
 }
 return {size:sizes.at(-1)[0],lines}
 }
 // Card stock with a clipped corner, on the accent colour.
 ctx.fillStyle=token('accent');ctx.fillRect(0,0,1080,1080)
 ctx.fillStyle=token('wash');ctx.beginPath()
 for(const [x,y] of [[40,40],[930,40],[1040,150],[1040,1040],[40,1040]])ctx.lineTo(x,y)
 ctx.fill()
 line('any good?',LEFT,142,50,'display');line(c.date,RIGHT,142,32,'body',true)
 const name=fit(c.name,'display',[[124,1],[106,1],[90,1],[70,2],[58,2],[46,2],[36,2],[28,2]])
 name.lines.forEach((t,i)=>line(t,LEFT,316-(name.lines.length-1-i)*name.size,name.size,'display'))
 const area=fit(c.area,'body',[[42,1],[36,1],[32,1],[28,2]])
 area.lines.forEach((t,i)=>line(t,LEFT,(area.lines.length>1?356:378)+i*34,area.size))
 // One row per question: the verdict in words, and the hole in the same position as the form.
 const size=Math.min(...c.rows.map(r=>fit(r.say,'display',[[66,1],[60,1],[56,1],[52,1],[48,1],[44,1]],590).size))
 c.rows.forEach((r,j)=>{
 const top=424+j*148,mid=top+74
 ctx.fillStyle=token('accent');ctx.fillRect(LEFT,top,RIGHT-LEFT,3)
 line(r.say,LEFT,mid+size*.35,size,'display')
 for(let i=0;i<3;i++){
 ctx.beginPath();ctx.arc(742+i*102,mid,i===r.position?41:39,0,Math.PI*2)
 if(i===r.position){ctx.fillStyle=token('accent');ctx.fill()}
 else{ctx.strokeStyle=token('accent');ctx.lineWidth=4;ctx.stroke()}
 }
 })
}
function download(){
 const a=document.createElement('a');a.download='cafe-visit.png';a.href=main.querySelector('canvas').toDataURL();a.click()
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
 if(!navigator.share){download();say('Sharing isn’t available here. Send the downloaded PNG, or copy these details\n'+text);return}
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
