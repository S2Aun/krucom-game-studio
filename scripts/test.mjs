import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {mkdtempSync,rmSync,cpSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'
const tmp=mkdtempSync(join(tmpdir(),'krucom-'))
const env={...process.env,STUDIO_DATA:join(tmp,'data'),STUDIO_PORT:'14318'}
const child=spawn(process.execPath,['scripts/studio.mjs'],{env,stdio:['ignore','pipe','inherit']})
try{
 const [data]=await once(child.stdout,'data')
 const [origin,key]=String(data).trim().split('\n').pop().split('/#studio=')
 let tests=0
 async function call(path,body,code=200,auth=true,from=origin){
  const form=body instanceof FormData
  const res=await fetch(origin+path,{method:body?'POST':'GET',headers:{Origin:from,...(auth?{Authorization:'Bearer '+key}:{'X-User-Id':'local-owner'}),...(!form&&body?{'Content-Type':'application/json'}:{})},body:form?body:JSON.stringify(body)})
  assert.equal(res.status,code,path+' returned '+res.status);tests++
  return res.headers.get('content-type')?.includes('application/json')?res.json():res.text()
 }
 const catalog=()=>call('/api/catalog',undefined,200,false)
 const admin='/api/admin'
 await call(admin,undefined,403,false)
 await call(admin+'/delete',{id:'x'},403,true,'https://example.com')
 const seed=await catalog();assert.equal(seed.games.length,3)
 const id=seed.games[0].id
 await call('/api/play',{id},200,false)
 assert.equal((await catalog()).games[0].plays,1)
 const f=new FormData()
 f.append('meta',JSON.stringify({entry:'abc/index.html',paths:['abc/index.html','abc/main.js'],title:'ทดสอบ',description:'เกมใหม่',categories:['ไทย'],draft:true}))
 f.append('files',new Blob(['<p>hello</p>']),'index.html')
 f.append('files',new Blob(['test']),'main.js')
 const {game}=await call(admin+'/save',f)
 assert.equal((await catalog()).games.length,3)
 await call(game.playUrl,undefined,404,false)
 await call(admin+'/state',{id:game.id,action:'publish'})
 assert.equal(await call(game.playUrl),'<p>hello</p>')
 assert.equal(await call(game.playUrl.replace('index.html','main.js')),'test')
 await call(admin+'/delete',{id:game.id})
 assert.equal((await catalog()).games.length,3)
 await call(admin+'/state',{id:game.id,action:'restore'})
 assert.equal((await call(admin)).games.find(g=>g.id===game.id).deleted,false)
 await call(admin+'/settings',{...seed.settings,banner:'เปิดเทอม'})
 assert.equal((await catalog()).settings.banner,'เปิดเทอม')
 const payload={kind:'comment',message:'สนุกมากครับ',rating:5,gameId:id}
 await call('/api/community',payload,401,false)
 await call('/api/community',payload,201)
 await call('/api/community',{...payload,kind:'feedback',topic:'suggestion',message:'ข้อความส่วนตัว'},201)
 assert.equal((await call('/api/comments')).comments.length,0)
 const messages=await call(admin+'/community')
 assert.equal(messages.summary.new_feedback,1)
 assert.equal(messages.summary.pending_comments,1)
 const msg=messages.items.find(i=>i.kind==='comment')
 await call(admin+'/community',{id:msg.id,status:'published',reply:'ขอบคุณ'})
 const pub=await call('/api/comments')
 assert.equal(pub.comments.length,1);assert.equal(pub.comments[0].owner_reply,'ขอบคุณ')
 await call(admin+'/community',{id:messages.items.find(i=>i.kind==='feedback').id,status:'published'},400)
 const activity={type:'game_open',visitorId:crypto.randomUUID(),sessionId:crypto.randomUUID(),eventId:crypto.randomUUID(),gameId:id}
 await call('/api/activity',activity,400,false)
 for(let i=0;i<2;i++)await call('/api/activity',{...activity,consent:true},200,false)
 const a=await call(admin+'/analytics?days=7')
 assert.equal(a.summary.game_opens,1);assert.equal(a.daily[0].visits,1)
 await call('/api/activity/erase',{visitorId:activity.visitorId},200,false)
 assert.equal((await call(admin+'/analytics')).events.length,0)
 assert.ok((await call(admin+'/log')).items.length>=6)
 await call(admin+'/state',{id:game.id,action:'publish'})
 await call(admin+'/state',{id,action:'draft'})
 const copy=join(tmp,'repo')
 for(const dir of ['scripts','supabase'])cpSync(dir,join(copy,dir),{recursive:true})
 execFileSync(process.execPath,['scripts/studio.mjs','--export'],{cwd:copy,env})
 const out=readFileSync(join(copy,'studio-catalog.json'),'utf8')
 assert.ok(!out.includes('ข้อความส่วนตัว')&&!out.includes(key))
 const arr=JSON.parse(out).games
 assert.ok(!arr.some(x=>x.id===id))
 assert.equal(readFileSync(join(copy,arr.find(x=>x.id===game.id).playUrl),'utf8'),'<p>hello</p>')
 console.log(tests,'HTTP checks passed + export')
}finally{child.kill();await once(child,'exit');rmSync(tmp,{recursive:true,force:true})}
