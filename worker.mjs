const consent=(yes,now)=>({whatsappConsent:yes===true,consentAt:now,consentVersion:'project-updates-v1'})
const unavailable=()=>fail('SMS verification is temporarily unavailable. Try again later.',503)
async function verifySms(req,env,phone,otp,now){
 const db=env.DB
 if(!env.TWILIO_ACCOUNT_SID||!env.TWILIO_AUTH_TOKEN||!env.TWILIO_VERIFY_SERVICE_SID)return unavailable()
 const checking=otp!==undefined
 if(checking&&!/^\d{4,10}$/.test(String(otp)))return fail('The code is incorrect or expired. Please try again.')
 await db.prepare('CREATE TABLE IF NOT EXISTS sms_limits (id TEXT PRIMARY KEY, start INTEGER, hits INTEGER)').run()
 const ip=req.headers.get('CF-Connecting-IP')||'unknown'
 const limits=checking?[[phone,600000,6],[ip,600000,30]]:[[ip,3600000,15],[phone,60000,1],[phone,3600000,5]]
 for(const [value,period,max] of limits){
 const id=await hash([checking,value,period].join(':'))
 const r=await db.prepare('INSERT INTO sms_limits VALUES(?,?,1) ON CONFLICT(id) DO UPDATE SET hits=CASE WHEN start<=? THEN 1 ELSE hits+1 END,start=CASE WHEN start<=? THEN ? ELSE start END RETURNING hits').bind(id,now,now-period,now-period,now).first()
 if(r.hits>max)return fail('Please wait before requesting another code.',429)
 }
 await db.prepare('DELETE FROM sms_limits WHERE start<?').bind(now-86400000).run()
 try{
 const to='+91'+phone
 const url='https://verify.twilio.com/v2/Services/'+encodeURIComponent(env.TWILIO_VERIFY_SERVICE_SID)+(checking?'/VerificationCheck':'/Verifications')
 const result=await fetch(url,{method:'POST',headers:{Authorization:'Basic '+btoa(env.TWILIO_ACCOUNT_SID+':'+env.TWILIO_AUTH_TOKEN),'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams(checking?{To:to,Code:String(otp)}:{To:to,Channel:'sms'})})
 if(result.status===429)return fail('Please wait before requesting another code.',429)
 if(checking&&[400,404].includes(result.status))return fail('The code is incorrect or expired. Please try again.')
 if(!result.ok)return unavailable()
 const payload=await result.json()
 if(payload.to!==to)return unavailable()
 if(!checking)return payload.status==='pending'?reply({pending:true}):unavailable()
 if(payload.status!=='approved'||payload.valid!==true)return fail('The code is incorrect or expired. Please try again.')
 return null
 }catch{return unavailable()}
}
const enc=new TextEncoder()
const hex=buf=>Array.from(new Uint8Array(buf),n=>n.toString(16).padStart(2,'0')).join('')
const hash=async s=>hex(await crypto.subtle.digest('SHA-256',enc.encode(s)))
async function derive(pw,salt){
 const key=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits'])
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:100000,hash:'SHA-256'},key,256))
}
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}})
const fail=(error,status=400)=>reply({error},status)
async function api(req,env,path){
 const db=env.DB
 const enabled=Boolean(env.TWILIO_ACCOUNT_SID&&env.TWILIO_AUTH_TOKEN&&env.TWILIO_VERIFY_SERVICE_SID)
 if(path==='sms-status')return reply({enabled})
 if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return fail('Invalid request')
 if(!db)return fail('Accounts are temporarily unavailable.',503)
 const raw=await req.text()
 if(raw.length>250000)return fail('Project size limit reached.')
 let body
 try{body=JSON.parse(raw)}catch{return fail('Invalid request')}
 if(!body||typeof body!=='object'||Array.isArray(body))return fail('Invalid request')
 await db.prepare('CREATE TABLE IF NOT EXISTS members (name TEXT PRIMARY KEY,salt TEXT,digest TEXT,session TEXT,expiry INTEGER,project TEXT,rev INTEGER,attempts INTEGER,reset_at INTEGER)').run()
 const now=Date.now()
 if(path==='register'||path==='login'){
 const register=path==='register'
 const text=v=>typeof v==='string'?v.trim():''
 const name=text(register?body.email:body.user).toLowerCase()
 const token=crypto.randomUUID()+crypto.randomUUID(),session=await hash(token),expiry=now+86400000
 if(register){
 const fullName=text(body.fullName),town=text(body.town),pin=text(body.pin)
 const phone=text(body.phone).replace(/[ ()-]/g,'').replace(/^(?:\+91|91|0)(?=\d{10}$)/,'')
 if(!/\p{L}/u.test(fullName)||fullName.length>90)return fail('Enter your full name.')
 if(!/[\p{L}\p{N}]/u.test(town)||town.length>80)return fail('Enter your village, town or city.')
 if(!/^[1-9]\d{5}$/.test(pin))return fail('Enter a six-digit PIN code.')
 if(!/^[6-9]\d{9}$/.test(phone))return fail('Enter a valid 10-digit Indian mobile number.')
 if(name.length>254||!/^[-a-z0-9.!#$%&'*+/=?^_`{|}~]+@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i.test(name))return fail('Enter a valid email address.')
 if(!enabled)return unavailable()
 if(await db.prepare('SELECT name FROM members WHERE name=?').bind(name).first())return fail('This email is already registered. Please sign in.',409)
 const gate=await verifySms(req,env,phone,body.otp,now)
 if(gate)return gate
 const code=hex(crypto.getRandomValues(new Uint8Array(12)))
 const salt=crypto.randomUUID(),digest=await derive(code,salt)
 const profile={fullName,town,pin,phone,email:name,verifiedAt:now,...consent(body.whatsapp===true,now)}
 const r=await db.prepare("INSERT OR IGNORE INTO members VALUES(?,?,?,?,?,?,0,0,0)").bind(name,salt,digest,session,expiry,JSON.stringify(profile)).run()
 if(!r.meta.changes)return fail('This email is already registered. Please sign in.',409)
 return reply({token,profile,revision:0,code})
 }
 const pw=body.pw
 if(!name||name.length>254||typeof pw!=='string'||!pw||pw.length>128)return fail('Check your email and sign-in code or your existing username and password.')
 const row=await db.prepare('SELECT * FROM members WHERE name=?').bind(name).first()
 if(row&&row.attempts>=8&&row.reset_at>now)return fail('Please try again in 15 minutes.',429)
 const digest=await derive(pw,row?.salt||crypto.randomUUID())
 if(!row||row.digest!==digest){
 if(row)await db.prepare('UPDATE members SET attempts=CASE WHEN reset_at>? THEN attempts+1 ELSE 1 END,reset_at=CASE WHEN reset_at>? THEN reset_at ELSE ? END WHERE name=?').bind(now,now,now+900000,name).run()
 return fail('Check your email and sign-in code or your existing username and password.',401)
 }
 await db.prepare('UPDATE members SET session=?,expiry=?,attempts=0 WHERE name=?').bind(session,expiry,name).run()
 return reply({token,profile:JSON.parse(row.project),revision:row.rev})
 }
 const token=req.headers.get('Authorization')?.slice(7)
 if(!token)return fail('Sign in again.',401)
 const session=await hash(token)
 if(path==='logout'){await db.prepare('UPDATE members SET session=NULL WHERE session=?').bind(session).run();return reply({ok:true})}
 if(['save','preference','verify'].includes(path)){
 const row=await db.prepare('SELECT project,rev FROM members WHERE session=? AND expiry>?').bind(session,now).first()
 if(!row)return fail('Sign in again.',401)
 const prior=JSON.parse(row.project)
 if(path!=='save'){
 if(path==='verify'){
 if(!prior.phone||!/^([6-9]\d{9})$/.test(prior.phone))return fail('Check your name, location, PIN code, mobile number and email.')
 const gate=await verifySms(req,env,prior.phone,body.otp,now)
 if(gate)return gate
 prior.verifiedAt=now
 }else{
 if(typeof body.whatsapp!=='boolean')return fail('Invalid preference')
 Object.assign(prior,consent(body.whatsapp,now))
 }
 const update=await db.prepare('UPDATE members SET project=?,rev=rev+1 WHERE session=? AND rev=?').bind(JSON.stringify(prior),session,row.rev).run()
 if(!update.meta.changes)return fail('Sign in again.',409)
 return reply({profile:prior,revision:row.rev+1})
 }

 const {profile,revision}=body
 if(!profile||typeof profile!=='object'||!Number.isInteger(revision))return fail('Invalid project')
 if(Array.isArray(profile))return fail('Invalid project')
 for(const k of ['fullName','email','phone','verifiedAt','whatsappConsent','consentAt','consentVersion'])profile[k]=prior[k]
 const r=await db.prepare('UPDATE members SET project=?,rev=rev+1 WHERE session=? AND expiry>? AND rev=?').bind(JSON.stringify(profile),session,now,revision).run()
 return r.meta.changes?reply({revision:revision+1}):fail('Sign in again.',409)
 }
 return fail('Unknown request',404)
}
export default {async fetch(req,env){
 const path=new URL(req.url).pathname
 if(path.startsWith('/api/'))return api(req,env,path.slice(5))
 const asset=assets[path==='/'?'index.html':path.slice(1)]
 if(!Array.isArray(asset))return new Response('Not found',{status:404})
 return new Response(Uint8Array.from(atob(asset[1]),c=>c.charCodeAt(0)),{headers:{'Content-Type':asset[0],'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'}})
}}
