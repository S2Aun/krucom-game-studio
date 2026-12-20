import {DatabaseSync} from 'node:sqlite'
import {createServer} from 'node:http'
import {readFileSync,writeFileSync,mkdirSync,existsSync,copyFileSync,cpSync} from 'node:fs'
import {resolve,dirname,sep,extname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {randomBytes} from 'node:crypto'
import {homedir} from 'node:os'
import {handle} from '../supabase/functions/studio/api.mjs'
const project=fileURLToPath(new URL('../',import.meta.url))
const dir=resolve(process.env.STUDIO_DATA||resolve(homedir(),'.krucom-studio-v8'))
mkdirSync(dir,{recursive:true,mode:0o700})
const db=new DatabaseSync(resolve(dir,'studio.db'))
db.exec(readFileSync(resolve(project,'scripts/local.sql'),'utf8'))
const DB={prepare(q){const stmt=db.prepare(q);let args=[];return {
 bind(...a){args=a;return this},first(){return stmt.get(...args)},all(){return {results:stmt.all(...args)}},run(){return stmt.run(...args)}
}}}
function resolveUnder(root,name){const path=resolve(root,name);if(!path.startsWith(resolve(root)+sep))throw Error('Invalid path');return path}
const mime={'.html':'text/html;charset=utf-8','.js':'application/javascript','.css':'text/css','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.png':'image/png','.json':'application/json','.svg':'image/svg+xml','.woff2':'font/woff2','.ico':'image/x-icon','.mp3':'audio/mpeg'}
const BUCKET={
 async put(k,data){const file=resolveUnder(dir,k);mkdirSync(dirname(file),{recursive:true});writeFileSync(file,new Uint8Array(await new Response(data).arrayBuffer()))},
 get(k){const f=resolveUnder(dir,k);if(!existsSync(f))return null;return {body:readFileSync(f),httpMetadata:{contentType:mime[extname(f)]}}}
}
const port=Number(process.env.STUDIO_PORT||4318),host='127.0.0.1:'+port,origin='http://'+host
const token=randomBytes(32).toString('hex')
const env={DB,BUCKET,owner:'local-owner',sqlite:true,origin}
if(process.argv.includes('--export')){
 const data=await (await handle(new Request(origin+'/api/catalog'),env)).json()
 if(!data.games)throw Error('Catalog unavailable')
 // Export the selected published games. Review all HTML before publishing to a shared origin.
 for(const g of data.games){
  for(const prop of ['cover','guide'])if(g[prop]?.startsWith('/media/')){
    const k=decodeURIComponent(g[prop].slice(7)),to=resolveUnder(project,'published/'+k)
    mkdirSync(dirname(to),{recursive:true});copyFileSync(resolveUnder(dir,k),to);g[prop]='published/'+k
  }
  if(g.playUrl.startsWith('/gamefiles/')){
   const info=JSON.parse(db.prepare('SELECT data FROM games WHERE id=?').get(g.id).data)
   if(!/\.html?$/i.test(info.entry))throw Error('Invalid HTML')
   const path='published/'+info.prefix
   cpSync(resolveUnder(dir,info.prefix),resolveUnder(project,path),{recursive:true})
   g.playUrl=path+'/'+info.entry.split('/').map(encodeURIComponent).join('/')
   g.untrusted=true
  }
 }
 writeFileSync(resolve(project,'studio-catalog.json'),JSON.stringify(data,null,2)+'\n')
 console.log('Exported',data.games.length,'published games to studio-catalog.json. Review trusted assets before publishing.')
 process.exit(0)
}
createServer(async (req,res)=>{
 try{
  if(req.headers.host!==host||!req.url.startsWith('/')||req.url.startsWith('//')){res.writeHead(403).end();return}
  const url=new URL(req.url,origin),path=url.pathname
  if(url.origin!==origin){res.writeHead(403).end();return}
  if(path.startsWith('/api/')||path.startsWith('/gamefiles/')||path.startsWith('/media/')){
   const opts={method:req.method,headers:req.headers}
   if(req.method==='POST'){
    if(req.headers.origin!==origin){res.writeHead(403).end();return}
    const blocks=[];let n=0
    for await(const chunk of req){n+=chunk.length;if(n>33554432){res.writeHead(413).end();return}blocks.push(chunk)}
    opts.body=Buffer.concat(blocks)
   }
   const uid=req.headers.authorization==='Bearer '+token?env.owner:''
   const r=await handle(new Request(url,opts),{...env,uid})
   res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));return
  }
  if(!/^\/(?:index\.html|studio-config\.js|studio-ui\.js|assets\/.+|games\/.+)?$/.test(path)){res.writeHead(404).end();return}
  const file=resolveUnder(project,path==='/'?'index.html':decodeURIComponent(path.slice(1)))
  const data=readFileSync(file)
  res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream','Cache-Control':'no-store','Referrer-Policy':'no-referrer'});res.end(data)
 }catch{res.writeHead(404).end()}
}).listen(port,'127.0.0.1',()=>console.log('Open this private local link in your browser. Do not share it.\n'+origin+'/#studio='+token))
