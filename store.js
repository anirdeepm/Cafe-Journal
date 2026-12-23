// Stored visits. No view code here. v1 is only ever read, so it stays available for rollback.
const V1_KEY='cafe-visits-v1', V2_KEY='cafe-visits-v2', ASIDE_PREFIX='cafe-visits-v2-unreadable-'
const V1_ANSWERS=[
 ['taste',{Okay:'okay',Good:'good',Excellent:'excellent'}],
 ['atmosphere',{Quiet:'quiet',Buzzing:'buzzing',Loud:'loud'}],
 ['purpose',{Work:'work','Catching up':'social',Both:'both'}],
 ['returnIntent',{No:'no',Maybe:'maybe',Definitely:'yes'}]]
const SOURCES=['sample','manual','matched']

const newId=()=>Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,12)
const localDay=time=>{const d=new Date(time);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
const hasText=s=>typeof s==='string'&&s.trim()!==''
const validTime=t=>typeof t==='number'&&!Number.isNaN(new Date(t).getTime())

function fromV1(r,isSample=()=>false){
 if(!r||!hasText(r.name)||!hasText(r.area)||!validTime(r.time)||!Array.isArray(r.answers))return null
 const answers={}
 for(const [i,[field,codes]] of V1_ANSWERS.entries()){
  if(!Object.hasOwn(codes,r.answers[i]))return null
  answers[field]=codes[r.answers[i]]
 }
 return {id:newId(),name:r.name,area:r.area,time:r.time,day:localDay(r.time),source:isSample(r.name,r.area)?'sample':'manual',answers}
}
function isVisit(v){
 return !!v&&typeof v.id==='string'&&/^[\w-]+$/.test(v.id)&&hasText(v.name)&&hasText(v.area)&&validTime(v.time)&&
  typeof v.day==='string'&&/^\d{4}-\d\d-\d\d$/.test(v.day)&&SOURCES.includes(v.source)&&!!v.answers&&
  V1_ANSWERS.every(([field,codes])=>Object.values(codes).includes(v.answers[field]))
}
// Card numbers: oldest is 1, and a number never changes once written. Any write saves them.
const hasNumber=v=>Number.isInteger(v.number)&&v.number>0
function numbered(list){
 let last=Math.max(0,...list.filter(hasNumber).map(v=>v.number))
 const added=new Map([...list].filter(v=>!hasNumber(v)).sort((a,b)=>a.time-b.time).map(v=>[v,++last]))
 return list.map(v=>added.has(v)?{...v,number:added.get(v)}:v)
}
const newestFirst=list=>[...list].sort((a,b)=>b.time-a.time)

// getStorage is a function because reading window.localStorage can itself throw.
function createStore(getStorage,isSample){
 let memory=[],sessionOnly=false
 const write=list=>{
  const text=JSON.stringify({version:2,visits:list})
  getStorage().setItem(V2_KEY,text)
  if(getStorage().getItem(V2_KEY)!==text)throw Error('Write not verified')
 }
 function readV1(){
  const raw=getStorage().getItem(V1_KEY)
  if(raw===null)return {visits:[],unreadable:0}
  let rows
  try{rows=JSON.parse(raw)}catch{}
  if(!Array.isArray(rows))return {visits:[],unreadable:1}
  const visits=rows.map(r=>fromV1(r,isSample)).filter(Boolean)
  return {visits,unreadable:rows.length-visits.length}
 }
 function read(){
  const raw=getStorage().getItem(V2_KEY)
  if(raw===null){
   const {visits}=readV1()
   memory=visits // still shown if the write below fails
   if(visits.length)write(visits)
   return visits
  }
  let rows
  try{const data=JSON.parse(raw);if(data.version===2)rows=data.visits}catch{}
  if(Array.isArray(rows)&&rows.every(isVisit))return rows
  // Keep an exact copy before anything can replace the damaged data.
  const kept=Array.isArray(rows)?rows.filter(isVisit):readV1().visits
  memory=kept
  const aside=ASIDE_PREFIX+newId()
  getStorage().setItem(aside,raw)
  if(getStorage().getItem(aside)!==raw)throw Error('Copy not verified')
  write(kept)
  return kept
 }
 function list(){
  if(!sessionOnly)try{memory=read()}catch{sessionOnly=true}
  return newestFirst(memory)
 }
 // Re-read first so a second tab's visits are not overwritten.
 function change(edit){
  memory=numbered(edit(numbered(list())))
  if(!sessionOnly)try{write(memory)}catch{sessionOnly=true}
 }
 return {
  list,
  get:id=>numbered(list()).find(v=>v.id===id),
  upsert(visit){
   if(!isVisit(visit))throw Error('Invalid visit')
   const copy=structuredClone(visit)
   change(all=>[copy,...all.filter(v=>v.id!==copy.id)])
  },
  remove(id){change(all=>all.filter(v=>v.id!==id))},
  isSessionOnly:()=>sessionOnly,
  // Original text of anything that could not be read, for the person to download.
  unreadable(){
   try{
    const s=getStorage(),out={}
    if(readV1().unreadable)out[V1_KEY]=s.getItem(V1_KEY)
    for(let i=0;i<s.length;i++){const k=s.key(i);if(k.startsWith(ASIDE_PREFIX))out[k]=s.getItem(k)}
    return out
   }catch{return {}}
  }
 }
}
if(typeof module!=='undefined')module.exports={createStore,fromV1,isVisit,localDay,newId,V1_KEY,V2_KEY,ASIDE_PREFIX}
