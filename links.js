// Share links. Uploads one chosen visit, never the journal. No view code here.
const LINKS_KEY='cafe-links-v1'
const randomToken=()=>[...crypto.getRandomValues(new Uint8Array(22))].map(n=>'abcdefghijklmnopqrstuvwxyz234567'[n&31]).join('')

function createLinks({url,key,getStorage,fetch}){
 // {visitId:{id,key,removing?}}. The key lets only this browser change or remove the card.
 let saved={}
 function load(){
  try{const data=JSON.parse(getStorage().getItem(LINKS_KEY)||'{}');if(data&&typeof data==='object'&&!Array.isArray(data))saved=data}catch{}
  return saved
 }
 function put(visitId,link){
  load()
  if(link)saved[visitId]=link;else delete saved[visitId]
  try{getStorage().setItem(LINKS_KEY,JSON.stringify(saved));return true}catch{return false}
 }
 async function call(name,body){
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),10000)
  try{
   const r=await fetch(`${url}/rest/v1/rpc/${name}`,{method:'POST',headers:{apikey:key,'Content-Type':'application/json'},body:JSON.stringify(body),signal:abort.signal})
   if(!r.ok)throw Error('Request failed '+r.status)
   return await r.json()
  }finally{clearTimeout(timer)}
 }
 const own=visitId=>Object.hasOwn(load(),visitId)?saved[visitId]:undefined
 return {
  enabled:!!(url&&key),
  find(visitId){const link=own(visitId);return link&&!link.removing&&link.live?link:undefined},
  // Remembers the link before sending, so a lost reply can never leave a card nobody can remove.
  async save(v){
   if(own(v.id)?.removing)await this.remove(v.id)
   let link=own(v.id)
   if(!link)link={id:randomToken(),key:randomToken()}
   if(!put(v.id,link))throw Error('Link could not be remembered')
   await call('save_card',{p_id:link.id,p_key:link.key,p_name:v.name,p_area:v.area,p_day:v.day,p_taste:v.answers.taste,p_atmosphere:v.answers.atmosphere,p_purpose:v.answers.purpose,p_return_intent:v.answers.returnIntent})
   link={...link,live:true};put(v.id,link)
   return link
  },
  // Marked first and retried on the next visit if offline.
  async remove(visitId){
   const link=own(visitId)
   if(!link)return
   put(visitId,{...link,removing:true})
   await call('remove_card',{p_id:link.id,p_key:link.key})
   if(own(visitId)?.id===link.id)put(visitId,null)
  },
  async retryRemovals(){for(const [visitId,link] of Object.entries(load()))if(link.removing)await this.remove(visitId)},
  async open(id){
   const [c]=await call('get_card',{p_id:id})
   return c?{name:c.name,area:c.area,day:c.day,answers:{taste:c.taste,atmosphere:c.atmosphere,purpose:c.purpose,returnIntent:c.return_intent}}:null
  }
 }
}
if(typeof module!=='undefined')module.exports={createLinks,LINKS_KEY}
