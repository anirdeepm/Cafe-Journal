// Run: node --test tests/store.test.js
const test=require('node:test'),assert=require('node:assert')
const {createStore,fromV1,isVisit,localDay,V1_KEY,V2_KEY,ASIDE_PREFIX}=require('../store.js')
function fake(initial={},failWrites=false){
 const m=new Map(Object.entries(initial))
 return {m,getItem:k=>m.has(k)?m.get(k):null,setItem(k,v){if(failWrites)throw Error('quota');m.set(k,String(v))},key:i=>[...m.keys()][i],get length(){return m.size}}
}
const row=(o={})=>({name:'Sunday Press',area:'Hindustan Park, Kolkata',time:1798020000000,answers:['Good','Quiet','Work','Definitely'],...o})
const open=s=>createStore(()=>s,name=>name==='Sunday Press')

test('maps all twelve labels',()=>{
 const labels=[['Okay','Good','Excellent'],['Quiet','Buzzing','Loud'],['Work','Catching up','Both'],['No','Maybe','Definitely']]
 const codes=[['okay','good','excellent'],['quiet','buzzing','loud'],['work','social','both'],['no','maybe','yes']]
 for(const i of [0,1,2]){
  const v=fromV1(row({answers:labels.map(l=>l[i])}))
  assert.deepEqual(Object.values(v.answers),codes.map(c=>c[i]));assert.ok(isVisit(v))
 }
})
test('migrates count and values, leaves v1 byte-identical, runs once',()=>{
 const raw=JSON.stringify([row({time:1798020500000,name:'Mine & <b>'}),row()]),s=fake({[V1_KEY]:raw})
 const a=open(s).list()
 assert.equal(a.length,2);assert.equal(a[0].name,'Mine & <b>');assert.equal(a[0].source,'manual');assert.equal(a[1].source,'sample')
 assert.equal(a[1].day,localDay(1798020000000));assert.notEqual(a[0].id,a[1].id)
 assert.equal(s.getItem(V1_KEY),raw)
 assert.deepEqual(open(s).list(),a)
})
test('deleted visits do not come back from v1',()=>{
 const s=fake({[V1_KEY]:JSON.stringify([row()])}),st=open(s)
 st.remove(st.list()[0].id);assert.equal(open(s).list().length,0)
})
test('unreadable v1 rows are surfaced and good rows kept',()=>{
 const raw=JSON.stringify([row(),row({answers:['Superb','Quiet','Work','No']}),null]),s=fake({[V1_KEY]:raw}),st=open(s)
 assert.equal(st.list().length,1);assert.equal(st.unreadable()[V1_KEY],raw);assert.equal(s.getItem(V1_KEY),raw)
})
test('corrupt v1 survives a new save',()=>{
 const s=fake({[V1_KEY]:'{broken'}),st=open(s)
 assert.equal(st.list().length,0);st.upsert(fromV1(row()))
 assert.equal(s.getItem(V1_KEY),'{broken');assert.equal(open(s).list().length,1)
})
test('corrupt v2 is copied aside exactly, then v1 is used',()=>{
 const s=fake({[V1_KEY]:JSON.stringify([row()]),[V2_KEY]:'{"version":2,"vis'}),st=open(s)
 assert.equal(st.list().length,1)
 const kept=Object.entries(st.unreadable());assert.equal(kept.length,1)
 assert.ok(kept[0][0].startsWith(ASIDE_PREFIX));assert.equal(kept[0][1],'{"version":2,"vis')
})
test('one bad v2 record does not lose the others',()=>{
 const good=fromV1(row()),raw=JSON.stringify({version:2,visits:[good,{id:'x'}]}),s=fake({[V2_KEY]:raw}),st=open(s)
 assert.deepEqual(st.list(),[good]);assert.equal(Object.values(st.unreadable())[0],raw)
})
test('damaged data is never overwritten when it cannot be copied',()=>{
 const s=fake({[V2_KEY]:'broken'},true),st=open(s)
 st.list();st.upsert(fromV1(row()))
 assert.equal(s.getItem(V2_KEY),'broken');assert.ok(st.isSessionOnly());assert.equal(st.list().length,1)
})
test('failed migration still shows visits for the session',()=>{
 const st=open(fake({[V1_KEY]:JSON.stringify([row()])},true))
 assert.equal(st.list().length,1);assert.ok(st.isSessionOnly())
})
test('edit replaces, same place twice stays distinct, two tabs both survive',()=>{
 const s=fake(),a=open(s),b=open(s),v=fromV1(row()),w=fromV1(row({time:1798020900000}))
 a.upsert(v);b.upsert(w);a.upsert({...v,answers:{...v.answers,taste:'okay'}})
 assert.equal(b.list().length,2);assert.equal(b.get(v.id).answers.taste,'okay');assert.equal(b.get(w.id).answers.taste,'good')
})
test('card numbers follow age, and survive edits, deletes and undo',()=>{
 const s=fake({[V1_KEY]:JSON.stringify([row({time:3e12}),row({time:2e12}),row({time:1e12})])}),st=open(s)
 const [c,b,a]=st.list().map(v=>st.get(v.id));assert.deepEqual([a,b,c].map(v=>v.number),[1,2,3])
 st.remove(a.id);assert.equal(open(s).get(b.id).number,2);assert.equal(open(s).get(c.id).number,3)
 st.upsert(a);assert.equal(open(s).get(a.id).number,1)
 const d=fromV1(row({time:4e12}));st.upsert(d);assert.equal(st.get(d.id).number,4)
 st.upsert({...st.get(d.id),answers:{...d.answers,taste:'okay'}});assert.equal(st.get(d.id).number,4)
})
test('sticker choice is stored with the visit, and an odd value never costs the visit',()=>{
 const s=fake(),v=fromV1(row());open(s).upsert({...v,sticker:11,sx:200,sy:300})
 const {sticker,sx,sy}=open(s).get(v.id);assert.deepEqual([sticker,sx,sy],[11,200,300])
 open(s).upsert({...v,sticker:'x'});assert.equal(open(s).list().length,1);assert.deepEqual(open(s).unreadable(),{})
})
