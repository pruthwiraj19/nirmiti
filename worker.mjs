const enc=new TextEncoder()
const hex=buf=>Array.from(new Uint8Array(buf),n=>n.toString(16).padStart(2,'0')).join('')
const hash=async s=>hex(await crypto.subtle.digest('SHA-256',enc.encode(s)))
async function derive(pw,salt){
 const key=await crypto.subtle.importKey('raw',enc.encode(pw),'PBKDF2',false,['deriveBits'])
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:100000,hash:'SHA-256'},key,256))
}
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}})
const fail=(error,status=400)=>reply({error},status)
async function api(req,db,path){
 if(req.method!=='POST'||!req.headers.get('content-type')?.startsWith('application/json'))return fail('Invalid request')
 if(!db)return fail('Accounts are temporarily unavailable.',503)
 const raw=await req.text()
 if(raw.length>250000)return fail('Project size limit reached.')
 let body
 try{body=JSON.parse(raw)}catch{return fail('Invalid request')}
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
 if(!/\p{L}/u.test(fullName)||fullName.length>90||!/[\p{L}\p{N}]/u.test(town)||town.length>80||!/^([1-9]\d{5})$/.test(pin)||!/^([6-9]\d{9})$/.test(phone)||name.length>254||!/^\S+@[^\s@]+\.[^\s@]+$/.test(name)||name.split('@').length!==2)return fail('Check your name, location, PIN code, mobile number and email.')
 const code=hex(crypto.getRandomValues(new Uint8Array(12)))
 const salt=crypto.randomUUID(),digest=await derive(code,salt)
 const profile={fullName,town,pin,phone,email:name}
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
 if(path==='save'){
 const {profile,revision}=body
 if(!profile||typeof profile!=='object'||!Number.isInteger(revision))return fail('Invalid project')
 const r=await db.prepare('UPDATE members SET project=?,rev=rev+1 WHERE session=? AND expiry>? AND rev=?').bind(JSON.stringify(profile),session,now,revision).run()
 return r.meta.changes?reply({revision:revision+1}):fail('Sign in again.',409)
 }
 return fail('Unknown request',404)
}
export default {async fetch(req,env){
 const path=new URL(req.url).pathname
 if(path.startsWith('/api/'))return api(req,env.DB,path.slice(5))
 const asset=assets[path==='/'?'index.html':path.slice(1)]
 if(!Array.isArray(asset))return new Response('Not found',{status:404})
 return new Response(Uint8Array.from(atob(asset[1]),c=>c.charCodeAt(0)),{headers:{'Content-Type':asset[0],'Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'}})
}}
