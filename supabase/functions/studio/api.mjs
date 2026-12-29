// Studio v8. The GitHub games remain in their original directories.
const initial={
  settings:{theme:'cyber',name:'KRUCOM GAME STUDIO',accent:'',featured:'word-battle-arena-3d'},
  games:[
    {
      id:'khaohom-world-3d',
      title:'KHAO HOM WORLD 3D',
      categories:['คณิตศาสตร์','ภาษาไทย','วิทยาศาสตร์','เทคโนโลยี','สังคมศึกษา','ภาษาอังกฤษ'],
      level:'ทุกระดับ',
      plays:0,
      description:'โลกผจญภัยการเรียนรู้ ป.1–ป.6 กับน้องข้าวหอม ตะลุย 5 โลก 6 วิชาหลัก สะสมดาว แต่งตัว 360° และรับเกียรติบัตร PNG',
      cover:'assets/khaohom-cover.jpg',
      guide:'assets/khaohom-guide.jpg',
      playUrl:'games/khaohom-world-3d/index.html',
      trusted:true
    },
    {
      id:'hot-keys-3d',
      title:'HOT KEYS 3D',
      categories:['คอมพิวเตอร์','ภาษาไทย','ภาษาอังกฤษ'],
      level:'ทุกระดับ',
      plays:2,
      description:'เกมฝึกพิมพ์ไทย–อังกฤษ WebGL 3D อัปเกรดใหม่ 4 โหมด พร้อมตารางคะแนน คำแปล 2 ภาษา คีย์บอร์ด 5 ธีม และไกด์ฝึกพิมพ์ 10 นิ้ว',
      cover:'assets/hot-keys-cover.webp',
      guide:'assets/hot-keys-guide.webp',
      playUrl:'games/hot-keys-3d/index.html',
      trusted:true
    },
    {
      id:'word-battle-arena-3d',
      title:'WORD BATTLE ARENA 3D',
      categories:['ภาษาอังกฤษ','คณิตศาสตร์'],
      level:'ทุกระดับ',
      plays:6,
      description:'ศึกประลองคำศัพท์ 1,000 คำและคณิตคิดเร็ว พร้อม 4 สนาม 3D เล่นกับเพื่อนหรือบอท และร่วมมือปราบบอส',
      cover:'assets/cover.webp',
      guide:'assets/guide.webp',
      playUrl:'games/word-battle-arena-3d/index.html',
      trusted:true
    }
  ]
};
const defaultSettings=initial.settings;
initial.games.push({
  "id": "nongphai-echo",
  "title": "โรงเรียนร้างบ้านหนองไผ่",
  "categories": [
    "สยองขวัญ",
    "สืบสวนไขปริศนา",
    "เกมเพื่อการศึกษา"
  ],
  "level": "ประถมปลาย–มัธยม",
  "plays": 0,
  "description": "คืนขานชื่อ — เงาฝน • คืนหนึ่งในปี พ.ศ. 2512 เกิดเพลิงไหม้โรงเรียนกลางพายุฝน ครูละเอียดขานชื่อนักเรียนได้เพียงสี่คน แล้วเด็กคนที่ห้าหายไปไหน ร่วมค้นหาความจริงที่ถูกปิดบังมานานหลายสิบปี • 26 ภารกิจ • 5 ตัวละคร • ป.4–ม.6",
  "cover": "assets/nongphai-echo-cover.svg",
  "playUrl": "games/nongphai-echo/index.html",
  "trusted": true,
  "createdAt": "2026-12-29T16:00:00Z",
  "deleted": false
});
const builtins=initial.games.map((g,i)=>({...g,createdAt:g.createdAt||'2026-12-19T0'+(3-i)+':00:00Z',prefix:'bundled'}));
const themes=new Set(['cyber','red','purple','emerald','gold','minimal']);
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json;charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const err=(msg,status)=>json({error:msg},status);
const asset=(data,type,extra={})=>new Response(data,{headers:{'Content-Type':type,'Cache-Control':'public, max-age=86400','X-Content-Type-Options':'nosniff',...extra}});
const gameHeaders={'Content-Security-Policy':"sandbox allow-scripts allow-forms allow-pointer-lock allow-modals; frame-ancestors 'self'","Cross-Origin-Resource-Policy":"cross-origin","Access-Control-Allow-Origin":"*"};
const fileTypes={html:'text/html;charset=utf-8',htm:'text/html;charset=utf-8',css:'text/css;charset=utf-8',js:'text/javascript;charset=utf-8',mjs:'text/javascript;charset=utf-8',json:'application/json',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',gif:'image/gif',svg:'image/svg+xml',avif:'image/avif',woff2:'font/woff2',woff:'font/woff',ttf:'font/ttf',mp3:'audio/mpeg',ogg:'audio/ogg',wav:'audio/wav',mp4:'video/mp4',webm:'video/webm',glb:'model/gltf-binary',gltf:'model/gltf+json',bin:'application/octet-stream',wasm:'application/wasm',txt:'text/plain',ico:'image/x-icon'};
const validPath=p=>typeof p==='string'&&p.length>0&&p.length<=220&&!/[<>:"|?*]/.test(p)&&!p.includes('\\')&&!p.includes('\0')&&p.split('/').every(x=>x&&x!=='.'&&x!=='..')&&Object.hasOwn(fileTypes,p.split('.').pop().toLowerCase());
const pathUrl=p=>p.split('/').map(encodeURIComponent).join('/');
function expose(g){
 const {prefix,entry,...rest}=g;
 return prefix==='bundled'?rest:{...rest,trusted:false,untrusted:true,playUrl:'/gamefiles/'+encodeURIComponent(g.id)+'/'+pathUrl(entry)};
}
async function rows(env){const r=await env.DB.prepare('SELECT id,data,deleted,plays FROM games').all();let all=r.results.map(x=>({...JSON.parse(x.data),id:x.id,deleted:!!x.deleted,plays:x.plays}));for(const base of builtins){if(!all.some(g=>g.id===base.id))all.push({...base,deleted:false})}return all.sort((a,b)=>(b.createdAt||'').localeCompare(a.createdAt||''))}
async function getSettings(env){const row=await env.DB.prepare("SELECT value FROM settings WHERE key = 'website'").first();return {...defaultSettings,...(row?JSON.parse(row.value):{})}}
const isPublished=g=>!g.deleted&&!g.draft&&(!g.publishedAt||Date.parse(g.publishedAt)<=Date.now());
// The transport authenticates each request. A browser header never defines identity.
function canAdmin(request,env){return !!env.owner && env.uid===env.owner}

async function imageUpload(file,env,key){if(!(file instanceof File)||file.size>5*1024*1024||!file.size)throw Error('ภาพต้องมีขนาดไม่เกิน 5 MB');const ab=await file.arrayBuffer(),b=new Uint8Array(ab);let ext=b[0]===0x89&&b[1]===0x50&&b[2]===0x4e&&b[3]===0x47?'png':b[0]===0xff&&b[1]===0xd8?'jpg':String.fromCharCode(...b.slice(0,4))==='RIFF'&&String.fromCharCode(...b.slice(8,12))==='WEBP'?'webp':null;if(!ext)throw Error('รองรับภาพ PNG JPEG WebP เท่านั้น');let path=key+'.'+ext;await env.BUCKET.put(path,ab,{httpMetadata:{contentType:fileTypes[ext]}});return '/media/'+pathUrl(path)}
function limitedString(x,n){return typeof x==='string'?x.trim().slice(0,n):''}
async function updateGame(req,env){if(Number(req.headers.get('content-length')||0)>32*1024*1024)return err('ไฟล์ใหญ่เกินกำหนด',413);let form=await req.formData(),m;try{m=JSON.parse(form.get('meta')||'{}')}catch{return err('ข้อมูลเกมไม่ถูกต้อง',400)}if(!m||typeof m!=='object'||Array.isArray(m))return err('ข้อมูลเกมไม่ถูกต้อง',400);let all=await rows(env),old=all.find(g=>g.id===m.id&&!g.deleted);if(m.id&&!old)return err('ไม่พบเกมที่ต้องการแก้ไข',404);let id=old?.id||crypto.randomUUID(),title=limitedString(m.title,100),description=limitedString(m.description,600),categories=Array.isArray(m.categories)?[...new Set(m.categories.map(c=>limitedString(c,32)).filter(Boolean))].slice(0,8):[];if(!title||!description||!categories.length)return err('กรอกชื่อเกม รายละเอียด และหมวดหมู่',400);let level=['ทุกระดับ','อนุบาล','ประถมต้น','ประถมปลาย','มัธยม','ประถมปลาย–มัธยม'].includes(m.level)?m.level:'ทุกระดับ';if(m.publishedAt&&!Number.isFinite(Date.parse(m.publishedAt)))return err('วันเผยแพร่ไม่ถูกต้อง',400);let g={...old,id,title,description,categories,level,draft:typeof m.draft==='boolean'?m.draft:!!old?.draft,publishedAt:m.publishedAt||'',createdAt:old?.createdAt||new Date().toISOString()};let files=form.getAll('files');
if(m.paths){
 if(!Array.isArray(m.paths)||files.length!==m.paths.length||m.paths.some(x=>!validPath(x)))return err('ตรวจสอบชื่อไฟล์ใน ZIP',400);
 files=files.map((f,i)=>new File([f],m.paths[i]));
}
if(files.length){if(files.length>200||!validPath(m.entry)||!m.entry.toLowerCase().match(/\.html?$/)||!files.some(f=>f.name===m.entry))return err('ไม่พบไฟล์ HTML หลักหรือชื่อไฟล์ไม่ถูกต้อง',400);let seen=new Set(),total=0;for(let f of files){if(!(f instanceof File)||!validPath(f.name)||seen.has(f.name))return err('ชื่อหรือชนิดไฟล์ไม่รองรับ: '+f.name,400);seen.add(f.name);total+=f.size}if(total>20*1024*1024)return err('ไฟล์เกมรวมเกิน 20 MB',413);const prefix='games/'+id+'/'+crypto.randomUUID();for(let f of files){const type=fileTypes[f.name.split('.').pop().toLowerCase()];await env.BUCKET.put(prefix+'/'+f.name,f.stream(),{httpMetadata:{contentType:type}})}g.entry=m.entry;g.prefix=prefix}else if(!old)return err('กรุณาเลือกไฟล์เกม',400);
if(form.get('cover')?.size)g.cover=await imageUpload(form.get('cover'),env,'images/'+id+'/'+crypto.randomUUID()+'-cover');if(form.get('guide')?.size)g.guide=await imageUpload(form.get('guide'),env,'images/'+id+'/'+crypto.randomUUID()+'-guide');const plays=old?.plays||0;delete g.plays;delete g.deleted;await env.DB.prepare('INSERT INTO games(id,data,deleted,plays) VALUES(?,?,0,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data,deleted=0').bind(id,JSON.stringify(g),plays).run();return json({game:expose({...g,plays})})}
// Community and opt-in, pseudonymous activity. Never collect IP, email, name or referrer.
const UUID=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const feedbackTopics=new Set(['suggestion','issue','praise','other']);
const feedbackStatuses={feedback:new Set(['new','read','archived']),comment:new Set(['pending','published','hidden'])};
const dateAgo=days=>new Date(Date.now()-days*86400000).toISOString();
const visitorCode=v=>'V-'+v.replace(/-/g,'').slice(0,12).toUpperCase();
const parsePage=v=>Math.min(10000,Math.max(1,Math.floor(Number(v)||1)));
const parseDays=v=>[1,7,30,90].includes(Number(v))?Number(v):30;
function boundedJson(request,max=8192){return (async()=>{if(Number(request.headers.get('content-length')||0)>max)return null;try{let raw=await request.text();if(raw.length>max)return null;let b=JSON.parse(raw);return b&&typeof b==='object'&&!Array.isArray(b)?b:null}catch{return null}})()}
async function recordActivity(request,env){
 
 const v=await boundedJson(request);
 if(!v||v.consent!==true||typeof v.visitorId!=='string'||typeof v.sessionId!=='string'||!UUID.test(v.visitorId)||!UUID.test(v.sessionId)||!['visit','game_open'].includes(v.type))return err('ข้อมูลการเข้าใช้ไม่ถูกต้อง',400);
 const visitor=v.visitorId.toLowerCase(),session=v.sessionId.toLowerCase(),type=v.type;
 let gameId='';
 if(type==='game_open'){
  if(typeof v.gameId!=='string'||typeof v.eventId!=='string'||!UUID.test(v.eventId))return err('ข้อมูลเกมไม่ถูกต้อง',400);
  const game=(await rows(env)).find(g=>g.id===v.gameId&&isPublished(g));if(!game)return err('ไม่พบเกม',404);gameId=game.id;
 }
 const count=await env.DB.prepare('SELECT COUNT(*) AS n FROM visitor_events WHERE visitor_id=? AND created_at>=?').bind(visitor,dateAgo(1)).first();
 if(Number(count?.n||0)>=120)return err('มีรายการบันทึกมากเกินกำหนด',429);
 // Retain history for up to 90 days while activity continues.
 await env.DB.prepare('DELETE FROM visitor_events WHERE created_at<?').bind(dateAgo(90)).run();
 const now=new Date().toISOString(),visitKey='visit:'+visitor+':'+session;
 await env.DB.prepare('INSERT INTO visitor_events(event_key,visitor_id,session_id,event_type,game_id,created_at) VALUES(?,?,?,?,?,?) ON CONFLICT(event_key) DO NOTHING').bind(visitKey,visitor,session,'visit','',now).run();
 if(type==='game_open')await env.DB.prepare('INSERT INTO visitor_events(event_key,visitor_id,session_id,event_type,game_id,created_at) VALUES(?,?,?,?,?,?) ON CONFLICT(event_key) DO NOTHING').bind('game:'+visitor+':'+v.eventId.toLowerCase(),visitor,session,'game_open',gameId,now).run();
 return json({ok:true});
}
async function eraseActivity(request,env){
 
 const v=await boundedJson(request);
 if(!v||typeof v.visitorId!=='string'||!UUID.test(v.visitorId))return err('ข้อมูลอุปกรณ์ไม่ถูกต้อง',400);
 await env.DB.prepare('DELETE FROM visitor_events WHERE visitor_id=?').bind(v.visitorId.toLowerCase()).run();return json({ok:true});
}
async function submitMessage(request,env){
 
 // Authentication is required for sending messages. No raw account identity is stored.
 const uid=env.uid;if(!uid)return err('กรุณาเข้าสู่ระบบก่อนส่งข้อความ',401);
 const v=await boundedJson(request);if(!v||!['feedback','comment'].includes(v.kind))return err('ประเภทข้อความไม่ถูกต้อง',400);
 const message=typeof v.message==='string'?v.message.trim():'',rating=Number(v.rating??0);
 if(message.length<3||message.length>1000||!Number.isInteger(rating)||rating<0||rating>5)return err('กรอกข้อความ 3–1,000 ตัวอักษร และเลือกคะแนน 0–5',400);
 const topic=v.kind==='feedback'?v.topic:'';
 if(v.kind==='feedback'&&!feedbackTopics.has(topic))return err('เลือกประเภทข้อเสนอแนะ',400);
 let gameId='';
 if(v.gameId){const game=(await rows(env)).find(g=>g.id===v.gameId&&isPublished(g));if(!game)return err('ไม่พบเกมที่เลือก',404);gameId=game.id}
 // Site-scoped hash is used only for throttling; never returned by API.
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('krucom-community-limit-v1:'+uid));
 const sender=Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('');
 const recent=await env.DB.prepare('SELECT COUNT(*) AS n FROM community_messages WHERE submitter_hash=? AND created_at>=?').bind(sender,new Date(Date.now()-3600000).toISOString()).first();
 if(Number(recent?.n||0)>=5)return err('ส่งข้อความได้สูงสุด 5 รายการต่อชั่วโมง กรุณาลองใหม่ภายหลัง',429);
 const id=crypto.randomUUID(),now=new Date().toISOString(),status=v.kind==='feedback'?'new':'pending';
 await env.DB.prepare('INSERT INTO community_messages(id,kind,game_id,topic,rating,message,status,submitter_hash,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?)').bind(id,v.kind,gameId,topic,rating,message,status,sender,now,now).run();
 return json({ok:true,status},201);
}
async function approvedComments(url,env){
 const gameId=url.searchParams.get('game')||'',published=(await rows(env)).filter(isPublished),allowed=new Set(published.map(g=>g.id));
 if(gameId&&!allowed.has(gameId))return json({comments:[],hasMore:false});
 const page=parsePage(url.searchParams.get('page')),size=12;
 // Filter to published games in bounded chunks via SQL EXISTS; builtin may only exist in bundled catalog.
 // The small filtered list below is parameterized; general website comments are always eligible.
 const gameFilter=gameId?['game_id=?',[gameId]]:null;
 let filter="kind='comment' AND status='published'",args=[];
 if(gameFilter){filter+=' AND '+gameFilter[0];args.push(...gameFilter[1])}
 else{const ids=[...allowed];filter+=" AND (game_id=''"+(ids.length?" OR game_id IN ("+ids.map(()=>'?').join(',')+")":'')+")";args.push(...ids)}
 // Cloudflare D1 limits SQL bind parameters. For larger catalogs, filter with game state from D1.
 if(!gameId&&args.length>75&&env.sqlite){const bundled=builtins.filter(g=>allowed.has(g.id)).map(g=>g.id);filter="kind='comment' AND status='published' AND (game_id='' OR game_id IN (SELECT id FROM games WHERE deleted=0 AND COALESCE(json_extract(data,'$.draft'),0)=0 AND (COALESCE(json_extract(data,'$.publishedAt'),'')='' OR json_extract(data,'$.publishedAt')<=?))"+(bundled.length?" OR game_id IN ("+bundled.map(()=>'?').join(',')+")":"")+")";args=[new Date().toISOString(),...bundled]}
 const result=await env.DB.prepare('SELECT id,game_id,rating,message,owner_reply,created_at FROM community_messages WHERE '+filter+' ORDER BY created_at DESC,id DESC LIMIT ? OFFSET ?').bind(...args,size+1,(page-1)*size).all();
 const names=new Map(published.map(g=>[g.id,g.title]));
 return json({comments:result.results.slice(0,size).map(m=>({...m,game_title:names.get(m.game_id)||''})),hasMore:result.results.length>size,page});
}
async function adminCommunity(url,env){
 const page=parsePage(url.searchParams.get('page')),size=20,kind=url.searchParams.get('kind')||'',status=url.searchParams.get('status')||'';
 if(kind&&!['feedback','comment'].includes(kind))return err('ประเภทข้อความไม่ถูกต้อง',400);
 if(status&&!['new','read','archived','pending','published','hidden'].includes(status))return err('สถานะไม่ถูกต้อง',400);
 let clauses=['1=1'],args=[];if(kind){clauses.push('kind=?');args.push(kind)}if(status){clauses.push('status=?');args.push(status)}
 const where=clauses.join(' AND ');
 const summary=await env.DB.prepare("SELECT COUNT(*) AS total,SUM(CASE WHEN kind='feedback' AND status='new' THEN 1 ELSE 0 END) AS new_feedback,SUM(CASE WHEN kind='comment' AND status='pending' THEN 1 ELSE 0 END) AS pending_comments,AVG(CASE WHEN kind='feedback' AND rating>0 THEN rating END) AS average_rating,COUNT(CASE WHEN kind='feedback' AND rating>0 THEN 1 END) AS rating_count FROM community_messages").first();
 const data=await env.DB.prepare('SELECT id,kind,game_id,topic,rating,message,status,owner_reply,created_at,updated_at FROM community_messages WHERE '+where+' ORDER BY created_at DESC,id DESC LIMIT ? OFFSET ?').bind(...args,size+1,(page-1)*size).all();
 const names=new Map((await rows(env)).map(g=>[g.id,g.title]));
 return json({summary,items:data.results.slice(0,size).map(m=>({...m,game_title:names.get(m.game_id)||m.game_id})),page,hasMore:data.results.length>size});
}
async function moderateMessage(request,env){
 const v=await boundedJson(request);if(!v||typeof v.id!=='string'||!UUID.test(v.id))return err('ไม่พบข้อความ',400);
 const old=await env.DB.prepare('SELECT kind,status,owner_reply FROM community_messages WHERE id=?').bind(v.id).first();
 if(!old)return err('ไม่พบข้อความ',404);
 let status=v.status??old.status,reply=old.owner_reply;
 if(!feedbackStatuses[old.kind].has(status))return err('สถานะไม่ตรงกับประเภทข้อความ',400);
 if(v.reply!==undefined){if(old.kind!=='comment'||typeof v.reply!=='string'||v.reply.length>1000)return err('คำตอบไม่ถูกต้อง',400);reply=v.reply.trim()}
 await env.DB.prepare('UPDATE community_messages SET status=?,owner_reply=?,updated_at=? WHERE id=?').bind(status,reply,new Date().toISOString(),v.id).run();
 return json({ok:true});
}
async function getAnalytics(url,env){
 await env.DB.prepare('DELETE FROM visitor_events WHERE created_at<?').bind(dateAgo(90)).run();
 const days=parseDays(url.searchParams.get('days')),page=parsePage(url.searchParams.get('page')),kind=url.searchParams.get('kind')||'',find=(url.searchParams.get('visitor')||'').trim().toLowerCase().replace(/^v-/,'').replace(/-/g,'');
 if(kind&&!['visit','game_open'].includes(kind))return err('ประเภทเหตุการณ์ไม่ถูกต้อง',400);
 if(find&&!/^[0-9a-f]{1,12}$/.test(find))return err('ค้นหาด้วยรหัส V- เท่านั้น',400);
 const since=dateAgo(days),args=[since],clauses=['created_at>=?'];
 if(kind){clauses.push('event_type=?');args.push(kind)}
 if(find){clauses.push("replace(visitor_id,'-','') LIKE ?");args.push(find+'%')}
 const where=clauses.join(' AND '),exportMode=url.searchParams.get('export')==='1',size=exportMode?1000:25;
 const summary=await env.DB.prepare("SELECT COUNT(DISTINCT visitor_id) AS devices,COUNT(DISTINCT visitor_id||':'||session_id) AS sessions,COUNT(CASE WHEN event_type='game_open' THEN 1 END) AS game_opens FROM visitor_events WHERE created_at>=?").bind(since).first();
 const dayExpr=env.sqlite?"date(created_at,'+7 hours')":"to_char(created_at::timestamptz AT TIME ZONE 'Asia/Bangkok','YYYY-MM-DD')";
 const daily=await env.DB.prepare("SELECT "+dayExpr+" AS day,COUNT(CASE WHEN event_type='visit' THEN 1 END) AS visits,COUNT(CASE WHEN event_type='game_open' THEN 1 END) AS opens FROM visitor_events WHERE created_at>=? GROUP BY day ORDER BY day").bind(since).all();
 const top=await env.DB.prepare("SELECT game_id,COUNT(*) AS opens FROM visitor_events WHERE created_at>=? AND event_type='game_open' GROUP BY game_id ORDER BY opens DESC,game_id LIMIT 5").bind(since).all();
 const found=await env.DB.prepare('SELECT visitor_id,event_type,game_id,created_at FROM visitor_events WHERE '+where+' ORDER BY created_at DESC,event_key DESC LIMIT ? OFFSET ?').bind(...args,size+1,exportMode?0:(page-1)*size).all();
 const names=new Map((await rows(env)).map(g=>[g.id,g.title]));
 return json({days,summary,daily:daily.results,top:top.results.map(t=>({...t,game_title:names.get(t.game_id)||t.game_id})),events:found.results.slice(0,size).map(e=>({visitor:visitorCode(e.visitor_id),type:e.event_type,game_id:e.game_id,game_title:names.get(e.game_id)||e.game_id,created_at:e.created_at})),hasMore:found.results.length>size,page});
}

async function route(request,env){const url=new URL(request.url),p=url.pathname,m=request.method;try{
if(p==='/api/catalog'&&m==='GET'){let games=await rows(env);return json({bundledIds:builtins.map(g=>g.id),games:games.filter(isPublished).map(expose),settings:await getSettings(env)})}
if(p.startsWith('/media/')){let key=decodeURIComponent(p.slice(7));if(!key.startsWith('images/')||!validPath(key))return err('ไม่พบภาพ',404);let object=await env.BUCKET.get(key);if(!object)return err('ไม่พบภาพ',404);return asset(object.body,object.httpMetadata?.contentType||'application/octet-stream',{'Content-Security-Policy':"default-src 'none'; sandbox"})}
if(p.startsWith('/gamefiles/')&&(m==='GET'||m==='HEAD')){let [, ,encoded,...rest]=p.split('/'),id=decodeURIComponent(encoded),rel=rest.map(decodeURIComponent).join('/');if(!validPath(rel))return err('ไม่พบไฟล์เกม',404);let g=(await rows(env)).find(x=>x.id===id);if(!g||g.prefix==='bundled'||!isPublished(g))return err('ไม่พบเกม',404);let object=await env.BUCKET.get(g.prefix+'/'+rel);if(!object)return err('ไม่พบไฟล์เกม',404);return asset(m==='HEAD'?null:object.body,fileTypes[rel.split('.').pop().toLowerCase()]||'application/octet-stream',{...gameHeaders,'Cache-Control':'no-store'})}
if(p==='/api/play'&&m==='POST'){const {id}=await request.json(),g=(await rows(env)).find(x=>x.id===id&&isPublished(x));if(!g)return err('ไม่พบเกม',404);const {plays,deleted,...data}=g;await env.DB.prepare('INSERT INTO games(id,data,deleted,plays) VALUES(?,?,0,?) ON CONFLICT(id) DO UPDATE SET plays=games.plays+1').bind(id,JSON.stringify(data),plays+1).run();return json({ok:true})}
if(p==='/api/activity'&&m==='POST')return await recordActivity(request,env);
if(p==='/api/activity/erase'&&m==='POST')return await eraseActivity(request,env);
if(p==='/api/community'&&m==='POST')return await submitMessage(request,env);
if(p==='/api/comments'&&m==='GET')return await approvedComments(url,env);
if(p.startsWith('/api/admin')){if(!await canAdmin(request,env))return err('เข้าสู่ระบบด้วยบัญชีเจ้าของเว็บไซต์ก่อน',403);if(p==='/api/admin'&&m==='GET')return json({games:(await rows(env)).map(expose),settings:await getSettings(env)});if(p==='/api/admin/community'&&m==='GET')return await adminCommunity(url,env);
if(p==='/api/admin/community'&&m==='POST')return await moderateMessage(request,env);
if(p==='/api/admin/analytics'&&m==='GET')return await getAnalytics(url,env);if(m!=='POST'&&p!=='/api/admin/log')return err('ไม่รองรับคำขอนี้',405);
if(p==='/api/admin/save')return await updateGame(request,env);
if(p==='/api/admin/log'&&m==='GET')return json({items:(await env.DB.prepare('SELECT action,subject,created_at FROM studio_log ORDER BY created_at DESC LIMIT 100').all()).results});
if(p==='/api/admin/settings'){let v=await boundedJson(request,1450000);if(!v)return err('ภาพใหญ่เกินไป',400);let name=limitedString(v.name,60);if(!name||!themes.has(v.theme)||v.accent&&!/^#[0-9a-f]{6}$/i.test(v.accent))return err('การตั้งค่าไม่ถูกต้อง',400);let settings={name,theme:v.theme,accent:v.accent||'',featured:limitedString(v.featured,100),intro:limitedString(v.intro,240),banner:limitedString(v.banner,140),hero:typeof v.hero==='string'&&/^data:image\/(jpeg|png|webp);base64,[a-zA-Z0-9+/=]{1,1400000}$/.test(v.hero)?v.hero:''};await env.DB.prepare("INSERT INTO settings(key,value) VALUES('website',?) ON CONFLICT(key) DO UPDATE SET value=excluded.value").bind(JSON.stringify(settings)).run();return json({settings})}
if(p==='/api/admin/state'){let v;try{v=await request.json()}catch{return err('คำขอไม่ถูกต้อง',400)}const {id,action}=v||{},g=(await rows(env)).find(x=>x.id===id);if(!g)return err('ไม่พบเกม',404);if(!['draft','publish','restore'].includes(action))return err('สถานะไม่ถูกต้อง',400);if(action==='restore'&&!g.deleted)return err('เกมยังอยู่ในคลัง',409);if(action!=='restore'&&g.deleted)return err('กรุณากู้คืนเกมก่อน',409);const {plays,deleted,...data}=g;if(action==='draft')data.draft=true;if(action==='publish'){data.draft=false;data.publishedAt=''}await env.DB.prepare('INSERT INTO games(id,data,deleted,plays) VALUES(?,?,0,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data,deleted=0').bind(id,JSON.stringify(data),plays).run();return json({game:expose({...data,deleted:false,plays})})}
if(p==='/api/admin/delete'){let {id}=await request.json(),g=(await rows(env)).find(x=>x.id===id);if(!g)return err('ไม่พบเกม',404);const {plays,deleted,...data}=g;await env.DB.prepare('INSERT INTO games(id,data,deleted,plays) VALUES(?,?,1,?) ON CONFLICT(id) DO UPDATE SET deleted=1').bind(id,JSON.stringify(data),plays).run();return json({ok:true})}}
return err('ไม่พบหน้า',404)
}catch(e){console.error(e?.message);return err('ดำเนินการไม่สำเร็จ กรุณาตรวจสอบข้อมูลและลองใหม่',500)}}

export async function handle(request,env){
 const path=new URL(request.url).pathname;
 if(request.method!=='GET'&&request.method!=='HEAD'&&request.headers.get('origin')!==env.origin)
   return err('ที่มาของคำขอไม่ถูกต้อง',403);
 if(path.startsWith('/api/admin')&&!canAdmin(request,env))return err('เฉพาะผู้ดูแลเว็บไซต์',403);
 const log=path.startsWith('/api/admin/')&&request.method==='POST';
 const copy=log&&path!=='/api/admin/save'?request.clone():null;
 const result=await route(request,env);
 if(log&&result.ok){
   const body=copy?await copy.json().catch(()=>({})):{};
   const saved=await result.clone().json().catch(()=>({}));
   await env.DB.prepare('INSERT INTO studio_log(id,action,subject,created_at) VALUES(?,?,?,?)')
    .bind(crypto.randomUUID(),path.split('/').pop()+(body.action||body.status?'/'+(body.action||body.status):''),String(saved.game?.title||body.id||body.name||'').slice(0,100),new Date().toISOString()).run();
 }
 return result;
}
