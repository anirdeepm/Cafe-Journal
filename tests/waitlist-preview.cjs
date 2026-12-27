// Local preview for the static site served on port 8123. Never sends mail.
// Run with @electric-sql/pglite installed outside the public web root.
const {PGlite}=require('@electric-sql/pglite')
const {readFileSync}=require('node:fs')
const {createServer}=require('node:http')
const assert=require('node:assert/strict')
const migration=readFileSync(__dirname+'/../supabase/migrations/20261227000000_waitlist.sql','utf8')

async function main(){
  const db=new PGlite()
  await db.exec('create role anon; create role authenticated;')
  await db.exec(migration)
  await db.exec('set role anon')
  const save=async email=>(await db.query('select public.join_waitlist($1) as joined',[email])).rows[0].joined
  assert.equal(await save(' Test@EXAMPLE.com '),true)
  assert.equal(await save('test@example.com'),true)
  await assert.rejects(save('not-an-email'),{code:'22023'})
  await assert.rejects(db.query('select * from public.app_waitlist'),{code:'42501'})
  await assert.rejects(db.query("insert into public.app_waitlist(email) values ('test2@example.com')"),{code:'42501'})
  await db.exec('reset role')
  assert.deepEqual((await db.query('select email from public.app_waitlist')).rows,[{email:'test@example.com'}])
  await db.exec('truncate public.app_waitlist; set role anon;')
  console.log('Passed duplicate, invalid email and table isolation tests.')
  if(process.argv.includes('--test')) return db.close()
  createServer(async(req,res)=>{
    const origin=req.headers.origin
    if(!['http://127.0.0.1:8123','http://localhost:8123'].includes(origin) ||
       req.url!='/rest/v1/rpc/join_waitlist') return res.writeHead(403).end()
    res.setHeader('Access-Control-Allow-Origin',origin)
    res.setHeader('Access-Control-Allow-Headers','content-type')
    res.setHeader('Access-Control-Allow-Methods','POST')
    res.setHeader('Content-Type','application/json')
    if(req.method==='OPTIONS') return res.writeHead(204).end()
    if(req.method!=='POST') return res.writeHead(405).end()
    try{
      let payload=''
      for await(const chunk of req){
        payload+=chunk
        if(payload.length>2048) return res.writeHead(413).end()
      }
      const {p_email}=JSON.parse(payload)
      if(typeof p_email!=='string') return res.writeHead(400).end()
      res.end(JSON.stringify(await save(p_email)))
    }catch(err){
      res.writeHead(400).end(JSON.stringify({code:err.code}))
    }
  }).listen(8124,'127.0.0.1',()=>console.log('Local in-memory test list ready.'))
}
main().catch(e=>{console.error(e);process.exitCode=1})
