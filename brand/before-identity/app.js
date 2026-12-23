const main=document.querySelector('main'), notice=document.querySelector('#notice')
const questions=[
 {field:'taste',ask:'How was the coffee or food?',label:'Taste',options:{okay:'Okay',good:'Good',excellent:'Excellent'}},
 {field:'atmosphere',ask:'How did it feel?',label:'Atmosphere',options:{quiet:'Quiet',buzzing:'Buzzing',loud:'Loud'}},
 {field:'purpose',ask:'Best for what?',label:'Best for',options:{work:'Work',social:'Catching up',both:'Both'}},
 {field:'returnIntent',ask:'Would you go back?',label:'Return visit',options:{no:'No',maybe:'Maybe',yes:'Definitely'}}]
const places=[['Sunday Press','Hindustan Park, Kolkata'],['Paper Cup','Ballygunge, Kolkata'],['North Window','Park Street, Kolkata']]
const isSample=(name,area)=>places.some(p=>p[0]===name&&p[1]===area)
const store=createStore(()=>localStorage,isSample)
// draft: the visit being added or edited. deleted: last removed visit, kept for Undo.
let draft=null,editing=false,active,deleted=null,saving=false,sharing=false
function warnIfSessionOnly(){
 if(store.isSessionOnly())document.querySelector('footer').textContent='Session only · Storage unavailable. Download your card before leaving.'
}
const escapeText=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const date=v=>{const [y,m,d]=v.day.split('-');return new Date(y,m-1,d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}
const answer=(v,q)=>q.options[v.answers[q.field]]
// The only visit details that leave the app: preview, PNG and text all use this.
const card=v=>({name:v.name,area:v.area,date:date(v),rows:questions.map(q=>[q.label,answer(v,q)])})
function show(html){main.innerHTML=html;notice.textContent='';main.focus({preventScroll:true});window.scrollTo(0,0)}
function home(arrival=true){
 draft=null;editing=false
 const visits=store.list(),unreadable=Object.keys(store.unreadable()).length
 show((deleted?`<div class="row bar"><span id="deleted">Deleted ${escapeText(deleted.name)}</span><button class="link" id="undo" aria-describedby="deleted" onclick="undoDelete()">Undo</button></div>`:'')+
 (arrival? `<section class="hero"><div class="row"><span class="eyebrow">Sample arrival</span>
 <svg width="61" height="52" viewBox="0 0 64 54" fill="none" stroke="var(--accent)" stroke-width="2.5" stroke-linecap="round"><path d="M8 21h37v5q0 18-18 18T8 26Z M46 24q18-3 10 8-3 4-13 4M5 48h48M20 15c6-6-6-6 0-12m12 12c6-6-6-6 0-12"/></svg></div>
 <h1>At Sunday Press?</h1><p>Hindustan Park, Kolkata · Today</p>
 <button class="primary" onclick="start()">Check in →</button>
 <div class="row"><button class="link" onclick="choose()">Different café</button><button class="link" onclick="home(false)">Not now</button></div></section>`:'')+
 `<div class="row"><h2>My visits</h2><button class="link" onclick="choose()">＋ Add visit</button></div>`+
 (visits.length? visits.map(v=>`<button class="entry" onclick="detail('${v.id}')"><span>${escapeText(v.name)}<small>${escapeText(v.area)}</small><small>${date(v)} · ${answer(v,questions[1])} · ${answer(v,questions[2])}</small></span>→</button>`).join(''):'<p>Your first check-in will appear here.</p>')+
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
 }
}
function detail(id,saved=''){
 draft=null;editing=false
 const v=store.get(id)
 if(!v)return home(false)
 active=v
 show(`<h2>${saved?saved+(store.isSessionOnly()?' for this session':''):'Visit details'}</h2><canvas width="1080" height="1080" role="img" aria-label="${escapeText(summary(v))}"></canvas>
 <button class="primary" onclick="shareCard()">Share card</button><div class="row"><button onclick="download()">Save PNG</button><button onclick="copyText()">Copy text</button></div>
 <div class="row"><button class="link" onclick="home(false)">← All visits</button><span><button class="link" onclick="editVisit()">Edit</button><button class="link" onclick="deleteVisit()">Delete</button></span></div>`)
 warnIfSessionOnly()
 draw(v)
}
function editVisit(){
 draft=structuredClone(active);editing=true
 start(-1,[draft.name,draft.area])
}
function deleteVisit(){
 deleted=active;store.remove(active.id);home(false)
 document.querySelector('#undo').focus()
}
function undoDelete(){
 const v=deleted
 deleted=null;store.upsert(v);home(false);notice.textContent=`Restored ${v.name}.`
}
function summary(v){const c=card(v);return [c.name,c.area,c.date,...c.rows.map(r=>r.join(' · '))].join('\n')}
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
 const c=card(v),ctx=main.querySelector('canvas').getContext('2d'),css=getComputedStyle(document.documentElement)
 const token=k=>css.getPropertyValue('--'+k).trim()
 ctx.fillStyle=token('wash');ctx.fillRect(0,0,1080,1080)
 function line(t,x,y,size,style='body',right=false){
 ctx.fillStyle=token('ink');ctx.textAlign=right?'right':'left';ctx.font=size+'px '+token(style);ctx.fillText(t,x,y,right?550:920)}
 line('CAFÉ JOURNAL',76,108,34);line(c.date,1004,108,34,'body',true)
 // Shrink, then wrap to two lines, so long names stay legible instead of being squeezed.
 function fit(t,style,sizes){
 let lines
 for(const [size,max] of sizes){
 ctx.font=size+'px '+token(style);lines=wrap(ctx,t,928)
 if(lines.length<=max)return {size,lines}
 }
 return {size:sizes.at(-1)[0],lines}
 }
 const name=fit(c.name,'display',[[94,1],[80,1],[68,2],[56,2],[44,2],[36,2]])
 name.lines.forEach((t,i)=>line(t,76,275-(name.lines.length-1-i)*name.size*1.1,name.size,'display'))
 const area=fit(c.area,'body',[[42,1],[36,1],[32,2],[28,2]])
 area.lines.forEach((t,i)=>line(t,76,(area.lines.length>1?338:349)+i*area.size*1.25,area.size))
 c.rows.forEach(([label,value],j)=>{let y=444+j*143;ctx.fillStyle=token('muted');ctx.fillRect(76,y,928,2);line(label,76,y+85,40);line(value,1004,y+85,52,'display',true)})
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
home()
