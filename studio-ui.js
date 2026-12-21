// Studio v8. No privileged keys are stored in the public project.
const localStudio = location.hostname==='127.0.0.1' && location.port==='4318'
const studioConfig=window.STUDIO_CONFIG||{}
const cloudStudio=!localStudio && /^https:\/\/[a-z0-9]+\.supabase\.co$/.test(studioConfig.url) && !!studioConfig.publishableKey
const studioBase=cloudStudio?studioConfig.url+'/functions/v1/studio':''
const studioDocs='https://github.com/s2aun/krucom-game-studio/blob/main/ADMIN.md'
// Dashboard recovery uses an implicit redirect. Keep it separate from ordinary sign-in.
const startOwnerRecovery=(()=>{
 if(!cloudStudio)return null
 const args=new URLSearchParams(location.hash.slice(1))
 if(args.get('type')!=='recovery'&&!args.has('error_code')&&!args.has('error'))return null
 const pair={access_token:args.get('access_token'),refresh_token:args.get('refresh_token')}
 const invalid=args.has('error')||args.has('error_code')||!pair.access_token||!pair.refresh_token
 history.replaceState(null,'',location.pathname+'#admin')
 return async function(){
   const dialog=$('#adminDialog'),body=$('#adminbody')
   body.innerHTML='<section class="studio-intro">'+loginPanel()+'</section>'
   const form=$('#studioLogin'),hint=$('#ownerHint'),title=$('#ownerTitle')
   title.textContent='ตั้งรหัสผ่านใหม่'
   form.hidden=true
   form.dataset.recovery='true'
   if(!dialog.open)dialog.showModal()
   const done=(label,description)=>{
     title.textContent=label;hint.textContent=description
     const back=document.createElement('button')
     back.type='button';back.className='button primary';back.textContent='กลับไปเข้าสู่ระบบ'
     back.onclick=()=>location.reload()
     form.replaceWith(back)
   }
   const expired=()=>done('ใช้ลิงก์นี้ไม่ได้','ลิงก์อาจหมดอายุหรือถูกใช้แล้ว กรุณาขอลิงก์กู้รหัสใหม่และเปิดเฉพาะอีเมลฉบับล่าสุด')
   if(invalid){expired();return}
   let client
   const clear=()=>{pair.access_token=pair.refresh_token='';form.reset();client=null}
   dialog.addEventListener('close',clear,{once:true})
   hint.textContent='กำลังตรวจสอบลิงก์และสิทธิ์เจ้าของเว็บไซต์…'
   try{
     const {createClient}=await import('https://esm.sh/@supabase/supabase-js@2.49.4')
     client=createClient(studioConfig.url,studioConfig.publishableKey,{auth:{
       storageKey:'kgs8-recovery',persistSession:false,detectSessionInUrl:false,autoRefreshToken:false
     }})
     const session=await client.auth.setSession(pair)
     pair.access_token=pair.refresh_token=''
     if(session.error||!session.data.session){clear();expired();return}
     const response=await fetch(studioBase+'/api/admin',{cache:'no-store',redirect:'error',
       headers:{apikey:studioConfig.publishableKey,Authorization:'Bearer '+session.data.session.access_token}})
     if(!response.ok){
       clear()
       if(response.status===401||response.status===403)expired()
       else done('ตรวจสอบสิทธิ์ไม่ได้','ระบบไม่พร้อม กรุณาลองใหม่จากลิงก์กู้รหัสฉบับใหม่')
       return
     }
     if(!dialog.open||!form.isConnected||!client)return
     hint.textContent='ตั้งรหัสใหม่สำหรับ '+session.data.session.user.email
     const primary=form.elements.password
     primary.autocomplete='new-password'
     primary.placeholder='รหัสผ่านใหม่'
     form.querySelector('label[for=ownerPassword]').textContent='รหัสผ่านใหม่'
     const repeat=form.querySelector('.owner-field')
     repeat.innerHTML='<label for="ownerRepeat">ยืนยันรหัสผ่านใหม่</label><input id="ownerRepeat" name="repeat" type="password" autocomplete="new-password" placeholder="กรอกรหัสผ่านอีกครั้ง" class="field" style="padding-left:16px" required>'
     primary.closest('.owner-field').after(repeat)
     const button=form.querySelector('[type=submit]'),status=form.querySelector('[role=status]')
     button.querySelector('span').textContent='บันทึกรหัสผ่านใหม่'
     form.onsubmit=async e=>{
       e.preventDefault()
       if(!client||button.disabled)return
       if(primary.value!==form.elements.repeat.value){status.textContent='รหัสผ่านทั้งสองช่องไม่ตรงกัน';return}
       button.disabled=true;status.textContent='กำลังบันทึก…'
       setPasswordVisibility(form,false)
       try{
         const result=await client.auth.updateUser({password:primary.value})
         if(result.error){
           if([401,403].includes(result.error.status)){clear();expired();return}
           status.textContent=result.error.code==='same_password'?'กรุณาใช้รหัสผ่านที่ต่างจากรหัสเดิม':
             result.error.code==='weak_password'?'รหัสผ่านไม่ผ่านเกณฑ์ กรุณาตั้งรหัสให้เดายากขึ้น':'บันทึกไม่สำเร็จ กรุณาลองอีกครั้ง'
           return
         }
         const used=client
         clear()
         try{sessionStorage.removeItem('kgs8-session')}catch{}
         done('เปลี่ยนรหัสผ่านแล้ว','เข้าสู่ระบบอีกครั้งด้วยรหัสผ่านใหม่ของคุณ')
         if(used)await used.auth.signOut({scope:'local'}).catch(()=>{})
       }catch{status.textContent='เชื่อมต่อไม่ได้ กรุณาตรวจสอบอินเทอร์เน็ตแล้วลองใหม่'}
       finally{button.disabled=false}
     }
     form.hidden=false;primary.focus()
   }catch{clear();done('เชื่อมต่อไม่ได้','ตรวจสอบอินเทอร์เน็ตแล้วขอลิงก์กู้รหัสใหม่')}
 }
})()

let studioClient,studioToken='',studioUid='',studioGuest=false
async function studioAuth(){
 if(!studioClient){
  const {createClient}=await import('https://esm.sh/@supabase/supabase-js@2.49.4')
  studioClient=createClient(studioConfig.url,studioConfig.publishableKey,{auth:{flowType:'pkce',storage:sessionStorage,storageKey:'kgs8-session',detectSessionInUrl:false}})
 }
 return studioClient
}
async function startStudio(){
 if(localStudio){
   if(/^#studio=[0-9a-f]{64}$/.test(location.hash)){
     studioToken=location.hash.slice(8)
     history.replaceState(null,'',location.pathname+'#admin')
     sessionStorage.setItem('studio-owner',studioToken)
   }else studioToken=sessionStorage.getItem('studio-owner')||''
 }else if(cloudStudio&&sessionStorage.getItem('kgs8-session')){
   await studioAuth()
   await currentStudioUser()
 }
}
async function currentStudioUser(){
 if(!studioClient)return
 const {data:{session}}=await studioClient.auth.getSession()
 studioToken=session?.access_token||''
 studioUid=session?.user?.id||''
 studioGuest=!!session?.user?.is_anonymous
}
const loginPanel=()=>`<div class="owner-entry">
 <div class="owner-art" aria-hidden="true">
   <div class="owner-brand"><span class="brandmark">K.</span><span class="brandname">KRUCOM<small>GAME STUDIO</small></span></div>
   <div class="owner-slogan">PLAY. LEARN.<br><span>LEVEL UP.</span></div>
 </div>
 <section class="owner-fields">
   <div class="owner-kicker" lang="en">STUDIO ADMIN</div>
   <h3 id="ownerTitle">เข้าสู่ระบบผู้ดูแล</h3>
   <p id="ownerHint">สำหรับเจ้าของเว็บไซต์เท่านั้น</p>
   <form id="studioLogin" aria-labelledby="ownerTitle" aria-describedby="ownerHint">
    <div class="owner-field">
     <label for="ownerEmail">อีเมลผู้ดูแล</label>
     <div class="owner-input">
      <svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><rect x="2.5" y="4.5" width="19" height="15" rx="3"/><path d="m4 7 8 6 8-6"/></svg>
      <input class="field" id="ownerEmail" type="email" name="email" autocomplete="username" inputmode="email" spellcheck="false" autocapitalize="none" placeholder="name@example.com" required>
     </div>
    </div>
    <div class="owner-field">
     <label for="ownerPassword">รหัสผ่าน</label>
     <div class="owner-input">
      <svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="11" rx="3"/><path d="M7.5 10V7a4.5 4.5 0 0 1 9 0v3M12 14.5v2"/></svg>
      <input class="field" id="ownerPassword" type="password" name="password" autocomplete="current-password" placeholder="กรอกรหัสผ่าน" required>
      <button id="ownerReveal" type="button" aria-label="แสดงรหัสผ่าน" aria-controls="ownerPassword" aria-pressed="false" title="แสดงรหัสผ่าน">
       <svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="M2 12Q6 5 12 5t10 7q-4 7-10 7T2 12Z"/><circle cx="12" cy="12" r="3"/><path class="owner-slash" d="m3 3 18 18"/></svg>
      </button>
     </div>
    </div>
    <button class="button primary owner-submit" type="submit"><span>เข้าสู่ระบบ</span><svg class="ico" aria-hidden="true" viewBox="0 0 24 24"><path d="M3 12h17m-7-7 7 7-7 7"/></svg></button>
    <p role="status" aria-live="polite"></p>
   </form>
 </section>
</div>`
function setPasswordVisibility(form,visible){
 const toggle=form.querySelector('#ownerReveal')
 form.elements.password.type=visible?'text':'password'
 toggle.setAttribute('aria-pressed',String(visible))
 toggle.title=visible?'ซ่อนรหัสผ่าน':'แสดงรหัสผ่าน'
}
document.addEventListener('click',e=>{
 const toggle=e.target.closest('#ownerReveal')
 if(toggle)setPasswordVisibility(toggle.form,toggle.getAttribute('aria-pressed')!=='true')
})
document.getElementById('adminDialog').addEventListener('close',()=>{
 const form=document.getElementById('studioLogin')
 if(form){
   form.elements.password.value=''
   setPasswordVisibility(form,false)
 }
})

document.addEventListener('submit',async e=>{
 const form=e.target
 if(form.id!=='studioLogin'||form.dataset.recovery)return
 e.preventDefault()
 const btn=form.querySelector('button[type=submit]'),msg=form.querySelector('[role=status]')
 if(btn.disabled)return
 setPasswordVisibility(form,false)
 btn.disabled=true;msg.textContent='กำลังตรวจสอบบัญชี…'
 try{
   const client=await studioAuth()
   const {error}=await client.auth.signInWithPassword({email:form.elements.email.value.trim(),password:form.elements.password.value})
   if(error){msg.textContent='ตรวจสอบอีเมลและรหัสผ่าน แล้วลองอีกครั้ง';return}
   await currentStudioUser()
   studioCommunity()
   await openAdmin()
 }catch{msg.textContent='เชื่อมต่อระบบบัญชีไม่ได้ กรุณาลองใหม่'}
 finally{form.elements.password.value='';btn.disabled=false}
})

async function studioRequest(url,options){
 if(!localStudio&&!cloudStudio)throw Error('ยังไม่ได้เชื่อมฐานข้อมูล')
 const headers=new Headers(options.headers)
 if(cloudStudio)headers.set('apikey',studioConfig.publishableKey)
 if(url.startsWith('/api/admin')||url==='/api/community'){
   await currentStudioUser()
   if(studioToken)headers.set('Authorization','Bearer '+studioToken)
 }
 const r=await fetch(studioBase+url,{...options,headers,redirect:'error',cache:'no-store'})
 return r
}
function studioAssets(data){
 if(cloudStudio)for(const g of data.games||[])for(const key of ['cover','guide','playUrl'])
   if(/^\/(media|gamefiles)\//.test(g[key]))g[key]=studioBase+g[key]
 return data
}
document.addEventListener('click',async event=>{
 const b=event.target.closest('[data-studio-auth]')
 if(!b)return
 const action=b.dataset.studioAuth
 try{
  if(action==='exit'){
    sessionStorage.removeItem('studio-owner')
    if(studioClient)await studioClient.auth.signOut({scope:'local'})
    studioToken=studioUid=''
    location.replace(location.pathname+'?signedout=1')
    return
  }
  if(action==='guest'){
    b.disabled=true
    const client=await studioAuth()
    const {error}=await client.auth.signInAnonymously()
    if(error)throw error
    await currentStudioUser()
    studioCommunity()
    $('#messageText').focus()
  }
 }catch{b.disabled=false;toast('เชื่อมต่อบัญชีไม่ได้ หรือมีผู้ใช้งานมาก กรุณาลองใหม่ภายหลัง')}
})

function studioAccess(error=''){
 let content=''
 if(cloudStudio){
  content=studioToken&&!studioGuest?`<h3>สิทธิ์ผู้ดูแล</h3><p>${safe(error)} · บัญชีนี้มีรหัส <code>${safe(studioUid)}</code></p><button class="button ghost" data-studio-auth="exit">ออกจากระบบ</button>`:
  loginPanel()
 }else if(localStudio){
  content='<h3>จัดการในเครื่อง</h3><p>เปิดลิงก์ส่วนตัวจากหน้าต่าง START-STUDIO.cmd อีกครั้ง</p><p>'+safe(error)+'</p>'
 }else{
  content=`<h3>คลังเกมบน GitHub Pages</h3><p>เปิดให้เล่น ${model.games.length} เกม · ดูได้อย่างเดียว</p>
  <div class="studio-list">${model.games.map(g=>`<div><img src="${safe(g.cover||'assets/cover.webp')}" alt=""><strong>${safe(g.title)}</strong></div>`).join('')}</div>
  <h3>สำหรับเจ้าของเว็บไซต์</h3><p>ระบบออนไลน์ยังไม่ได้เชื่อมต่อ หากต้องการจัดการเกมบน Windows ให้เปิด START-STUDIO.cmd ในโฟลเดอร์โปรเจกต์ แล้วใช้ลิงก์ส่วนตัวที่ปรากฏ</p>
  <a class="button primary" href="${studioDocs}" target="_blank" rel="noopener">วิธีเปิดระบบจัดการ</a>`
 }
 $('#adminbody').innerHTML='<section class="studio-intro">'+content+'</section>'
 if(!$('#adminDialog').open)$('#adminDialog').showModal()
}
function studioCommunity(){
 const form=$('#communityForm'),disabled=usingLocalDemo||!studioToken
 form.hidden=disabled
 form.style.display=disabled?'none':''
 $('#communityAccess').innerHTML=usingLocalDemo?'<p>ยังไม่ได้เชื่อมระบบรับข้อความออนไลน์ จึงยังส่งข้อความถึงครูไม่ได้</p>':!studioToken?
 (cloudStudio?'<p>ระบบจะสร้างบัญชีไม่ระบุชื่อสำหรับส่งข้อความ จำกัด 5 ข้อความต่อชั่วโมงต่อบัญชี คอมเมนต์จะขึ้นหลังครูตรวจแล้ว</p><button class="button primary" data-studio-auth="guest">เขียนข้อความโดยไม่ระบุชื่อ</button>':'<p>ใช้ลิงก์ส่วนตัวเพื่อทดสอบในเครื่อง</p>'):
 '<p>กรุณาอย่าใส่ชื่อจริง เบอร์โทร หรือข้อมูลนักเรียน</p><button class="pill" data-studio-auth="exit">ออกจากระบบ</button>'
}
function studioDesign(form){
 const s=model.settings
 form.querySelector('.formgrid').insertAdjacentHTML('beforeend',`
 <label class="full">ประกาศบนหน้าแรก<input name="banner" class="field" maxlength="140" value="${safe(s.banner||'')}"></label>
 <label class="full">คำแนะนำเว็บไซต์<textarea name="intro" class="field" maxlength="240">${safe(s.intro||'')}</textarea></label>
 <label class="full">ภาพพื้นหลังหลัก (JPG, PNG, WebP สูงสุด 1 MB)<input type="file" name="hero" class="field" accept="image/jpeg,image/webp,image/png"></label>
 <label class="full"><span><input name="resetHero" type="checkbox"> กลับไปใช้ภาพอัตโนมัติ</span></label>`)
}
async function readHero(f){
 if(f.get('resetHero'))return ''
 const file=f.get('hero')
 if(!file?.size)return model.settings.hero||''
 if(file.size>1000000||!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('กรุณาใช้ภาพ JPG, PNG หรือ WebP ไม่เกิน 1 MB')
 return new Promise((resolve,reject)=>{let reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('อ่านภาพไม่สำเร็จ'));reader.readAsDataURL(file)})
}
async function studioOverview(){
 const target=$('#adminbody'),tab=adminTab
 target.innerHTML=adminMenu()+'<section id="studioOverview" aria-live="polite">กำลังโหลด…</section>'
 const view=$('#studioOverview')
 try{
  if(tab==='log'){
   const {items}=await api('/api/admin/log')
   const labels={save:'บันทึกเกม',delete:'นำเกมออก',state:'เปลี่ยนสถานะ',community:'ตรวจข้อความ',settings:'ปรับเว็บไซต์',publish:'เผยแพร่',draft:'ฉบับร่าง',restore:'กู้คืน',published:'อนุมัติ',hidden:'ซ่อน',archived:'จัดเก็บ',read:'อ่านแล้ว'}
   view.innerHTML='<h3>ประวัติการจัดการ · ล่าสุด 100 รายการ</h3>'+ (items.map(i=>`<article class="studio-event"><time>${safe(thaiDate(i.created_at))}</time><strong>${safe(i.action.split('/').map(k=>labels[k]||k).join(' · '))}</strong><span>${safe(adminGames.find(g=>g.id===i.subject)?.title||i.subject)}</span></article>`).join('')||'<p>ยังไม่มีการเปลี่ยนแปลง</p>')
   return
  }
  const [a,{summary:m}]=await Promise.all([api('/api/admin/analytics?days=7'),api('/api/admin/community')])
  const high=Math.max(1,...a.daily.flatMap(d=>[d.visits,d.opens]))
  const bars=a.daily.map(d=>`<div class="studio-day"><time>${safe(d.day.slice(5).split('-').reverse().join('/'))}</time><div><i style="width:${100*d.visits/high}%"></i><i style="width:${100*d.opens/high}%"></i></div><b>${Number(d.visits)} / ${Number(d.opens)}</b></div>`).join('')
  const top=a.top.map((g,i)=>`<div class="studio-rank"><b>0${i+1}</b><strong>${safe(g.game_title)}</strong><span>${Number(g.opens)} ครั้ง</span></div>`).join('')
  const count=adminGames.filter(g=>adminStatus(g)[0]==='live').length
  view.innerHTML=`<div class="studio-head"><div><small>STUDIO / 08 &nbsp; • &nbsp; ${localStudio?'ข้อมูลในเครื่องเท่านั้น':'ออนไลน์'}</small><h3>ภาพรวม 7 วันล่าสุด</h3></div><button class="button primary" data-admin-tab="edit">+ เพิ่มเกม</button></div>
   ${statsCards([['เกมที่เผยแพร่ตอนนี้',count],['เบราว์เซอร์',a.summary.devices],['รอบเข้าชม',a.summary.sessions],['เปิดเกม',a.summary.game_opens]])}
   <div class="studio-panels"><article><h3>กิจกรรมรายวัน</h3><p><em>เข้าชม</em> / <span>เปิดเกม</span> · เฉพาะผู้ยินยอม</p>${bars||'ยังไม่มีข้อมูลในช่วงนี้'}</article><article><h3>เกมที่เปิดบ่อย</h3>${top||'<p>ยังไม่มีการเปิดเกมที่บันทึกไว้</p>'}<button class="pill" data-admin-tab="analytics">ดูประวัติการเข้าใช้ →</button></article></div>
   <div class="studio-head"><h3>กล่องข้อความทั้งหมด</h3><button class="pill" data-admin-tab="community">ตรวจข้อความ →</button></div>
   ${statsCards([['ข้อเสนอแนะใหม่',m.new_feedback||0],['รอตรวจ',m.pending_comments||0],['คะแนนเฉลี่ย',+m.rating_count?Number(m.average_rating).toFixed(1)+'/5':'—'],['ผู้ให้คะแนน (ครั้ง)',m.rating_count]])}`
 }catch(e){view.textContent=e.message}
}
