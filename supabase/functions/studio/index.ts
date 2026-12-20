// Public gateway. Auth is verified by Supabase Auth here, not by trusting a browser-supplied user id.
import postgres from 'npm:postgres@3.4.5'
import {handle} from './api.mjs'
const get=(name:string)=>Deno.env.get(name)||''
const origin=get('STUDIO_ORIGIN')||'https://s2aun.github.io'
const base=get('SUPABASE_URL'),key=get('SUPABASE_SERVICE_ROLE_KEY')
const sql=postgres(get('SUPABASE_DB_URL'),{max:2,prepare:false,idle_timeout:10})
const cors={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Headers':'authorization,content-type,apikey','Access-Control-Allow-Methods':'GET, HEAD, POST, OPTIONS','Vary':'Origin'}
const db={prepare(query:string){
 let n=0,args:unknown[]=[]
 const statement=query.replaceAll('?',()=>'$'+(++n))
 async function run(){
   return await sql.begin(async tx=>{
    await tx.unsafe('SET LOCAL search_path TO studio, pg_catalog')
    const rows=await tx.unsafe(statement,args as never[])
    return rows.map(row=>Object.fromEntries(Object.entries(row).map(([key,value])=>
      [key,value!=null&&['total','new_feedback','pending_comments','average_rating','rating_count','visits','opens','devices','sessions','game_opens'].includes(key)?Number(value):value])))
   })
 }
 return {bind(...values:unknown[]){args=values;return this},async first(){return (await run())[0]},async all(){return {results:await run()}},run}
}}
const storage=(k:string)=>base+'/storage/v1/object/studio-assets/'+k.split('/').map(encodeURIComponent).join('/')
const auth={Authorization:'Bearer '+key,apikey:key}
const bucket={
 async put(k:string,data:BodyInit,options:{httpMetadata:{contentType:string}}){
   const res=await fetch(storage(k),{method:'POST',headers:{...auth,'Content-Type':options.httpMetadata.contentType},body:data})
   if(!res.ok)throw Error('Storage upload failed')
   await res.body?.cancel()
 },
 async get(k:string){
   const res=await fetch(storage(k),{headers:auth})
   if(!res.ok)return null
   return {body:res.body,httpMetadata:{contentType:res.headers.get('content-type')}}
 }
}
Deno.serve(async req=>{
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors})
 const url=new URL(req.url)
 url.pathname=url.pathname.replace(/^\/(?:functions\/v1\/)?studio(?=\/)/,'')
 let uid='',owner=get('STUDIO_OWNER_ID')
 const bearer=req.headers.get('Authorization')
 if(bearer&&(url.pathname.startsWith('/api/admin')||url.pathname==='/api/community')){
   const user=await fetch(base+'/auth/v1/user',{headers:{apikey:key,Authorization:bearer}})
   if(user.ok){
     const u=await user.json()
     if(u.is_anonymous===true && url.pathname==='/api/community')uid=u.id
     if(!u.is_anonymous&&u.email_confirmed_at&&['google','email'].includes(u.app_metadata?.provider)){
       uid=u.id
       const email=get('STUDIO_OWNER_EMAIL').trim().toLowerCase()
       if(!owner&&email&&u.email?.trim().toLowerCase()===email)owner=uid
     }
   }
 }
 try{
  const response=await handle(new Request(url,req),{DB:db,BUCKET:bucket,uid,owner,origin})
  const headers=new Headers(response.headers)
  for(const [k,v] of Object.entries(cors))headers.set(k,v)
  if(url.pathname.startsWith('/gamefiles/')){
    headers.set('Access-Control-Allow-Origin','*')
    if(/\.html?$/i.test(url.pathname))headers.set('Content-Type','text/plain;charset=utf-8')
  }
  return new Response(response.body,{status:response.status,headers})
 }catch{return Response.json({error:'เชื่อมต่อฐานข้อมูลไม่สำเร็จ'},{status:503,headers:cors})}
})
