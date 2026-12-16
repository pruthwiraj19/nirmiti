const get=id=>document.getElementById(id)
const access=get('access')
async function request(path,body){
 const r=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+(sessionStorage.token||'')},body:JSON.stringify(body)})
 const data=await r.json()
 if(!r.ok)throw Error(data.error||'Try again later.')
 return data
}
function login(register=false){
 const fields=register?`
 <label>Full name<input name=fullName autocomplete=name required maxlength=90></label>
 <label>Building location<input name=town autocomplete=address-level2 required maxlength=80 placeholder="Village, town or city"></label>
 <div id=results></div>
 <label>PIN code<input name=pin inputmode=numeric autocomplete=postal-code required maxlength=6 pattern="[1-9][0-9]{5}" placeholder="6 digits"></label>
 <label>Contact number<input name=phone type=tel autocomplete=tel required maxlength=20 placeholder="10-digit Indian mobile number"></label>
 <label>Email address<input name=email type=email autocomplete=email required maxlength=254></label>${consentField}<p class=smsNotice>Checking SMS availability…</p>`:`
 <label>Email or existing username<input name=user required autocomplete=username autocapitalize=none maxlength=254></label>
 <label>Sign-in code or password<input type=password name=pw required maxlength=128 autocomplete=current-password></label>`
 access.innerHTML=`<span class=kicker>NIRMITI ACCOUNT</span><h2>${register?'Create your account':'Welcome back'}</h2><p>${register?'Enter your building site and contact details. We will save them with your project.':'Sign in to continue planning your home.'}</p>
 <form id=auth class="${register?'registration':''}">${fields}
 <p role=alert class=error></p><button type=submit class=primary>${register?'Create account':'Sign in'} &nbsp; →</button></form>
 <button class=text onclick="login(${!register})">${register?'Already registered? Sign in':'New to Nirmiti? Create account'}</button>
 <div class=divider>or</div><button class=alt onclick="location.hash='demo'">▷ &nbsp; Explore demo without signing in</button>`
 const f=get('auth'),submit=f.querySelector('[type=submit]')
 if(register){
 submit.disabled=true
 submit.textContent='Send SMS code'
 const notice=f.querySelector('.smsNotice')
 notice.setAttribute('role','status')
 f.prepend(notice)
 const paused='Registration is paused because SMS verification is unavailable. Please try again later or explore the demo.'
 mobileApi('sms-status').then(({enabled})=>{
 notice.textContent=enabled?'A mobile OTP is required to create your account.':paused
 submit.disabled=!enabled
 }).catch(()=>{notice.textContent=paused})
 const {town,pin,phone}=f.elements,out=get('results')
 for(const field of [pin,phone])field.oninput=()=>{field.value=field.value.replace(/[०-९০-৯૦-૯௦-௯౦-౯]/g,c=>String((c.charCodeAt(0)-6)%16))}
 let selected=''
 const suggest=()=>{
 if(selected&&town.value!==selected){pin.value='';selected=''}
 out.replaceChildren()
 const key=town.value.trim().toLowerCase()
 if(!places||key.length<2)return
 for(const [name,district,code] of places.filter(([n])=>n.toLowerCase().startsWith(key)).slice(0,6)){
 const b=document.createElement('button')
 b.type='button';b.textContent=name+' · '+district+' · '+code
 b.onclick=()=>{selected=town.value=name;pin.value=code;out.replaceChildren();phone.focus()}
 out.append(b)
 }
 }
 town.oninput=suggest
 if(!places)fetch('places.json').then(r=>r.json()).then(a=>{places=a;if(document.activeElement===town)suggest()}).catch(()=>{})
 f.addEventListener('focusin',e=>{if(e.target!==town&&!out.contains(e.target))out.replaceChildren()})
 }
 f.onsubmit=async e=>{
 e.preventDefault();if(submit.disabled)return;submit.disabled=true
 try{
 const fields=Object.fromEntries(new FormData(f))
 if(register)fields.whatsapp=f.elements.whatsapp.checked
 const send=otp=>request(register?'register':'login',{...fields,otp})
 const data=await send()
 if(!f.isConnected)return
 if(data.pending){
 const previous=[...access.children]
 previous.forEach(el=>el.hidden=true)
 codeStep(access,send,finish,()=>{previous.forEach(el=>el.hidden=false);submit.disabled=false})
 return
 }
 finish(data)
 }catch(err){f.querySelector('p').textContent=err.message;submit.disabled=false}
 }

 function finish(data){
 sessionStorage.token=data.token;sessionStorage.mode='user';sessionStorage.workspace=JSON.stringify(data.profile);sessionStorage.revision=data.revision
 if(!register){pickLocation('home',data.profile);return}
 access.innerHTML='<h2>Your sign-in code</h2><p>Save this private code now. You will need it with your email to sign in again. It is shown only once and cannot be recovered.</p><code id=secret data-original></code><button class=text id=copyCode>Copy code</button><button class=primary id=goHome>Continue to my project →</button>'
 get('secret').textContent=data.code
 get('tour').hidden=true
 get('copyCode').onclick=async()=>{try{await navigator.clipboard.writeText(data.code);get('copyCode').textContent='Copied'}catch{const range=document.createRange();range.selectNodeContents(get('secret'));window.getSelection().removeAllRanges();window.getSelection().addRange(range)}}
 get('goHome').onclick=()=>location.replace('/home.html')
 }
}
function startDemo(dest){
 sessionStorage.mode='demo';sessionStorage.workspace='{}';sessionStorage.removeItem('token')
 pickLocation(dest,{})
}
function pickLocation(dest,profile){
 get('welcome').hidden=false;get('demo').hidden=true
 get('tour').textContent='← Back';get('tour').onclick=()=>{sessionStorage.clear();route()}
 access.innerHTML=`<span class=kicker>PROJECT LOCATION</span><h2>Where do you want to build your house?</h2><p>Search Maharashtra postal areas. Confirm your PIN code before requesting delivery.</p>
 ${profile.town?'<button id=prior class=primary></button>':''}${searchForm}
 ${sessionStorage.mode==='demo'?'<button class=text id=sample>Try a sample site in Nashik →</button>':''}`
 function choose(town,pin){
 profile.town=town;profile.pin=pin
 sessionStorage.workspace=JSON.stringify(profile)
 location.replace('/home.html#'+dest)
 }
 if(get('prior')){get('prior').textContent='Continue in '+profile.town+' · '+profile.pin;get('prior').onclick=()=>choose(profile.town,profile.pin)}
 if(get('sample'))get('sample').onclick=()=>choose('Nashik','422001')
 setupSearch(choose);window.scrollTo(0,0)
}
function route(){
 const demo=location.hash==='#demo'
 get('demo').hidden=!demo;get('welcome').hidden=demo
 get('tour').textContent=demo?'Sign in':'▷  Explore demo'
 get('tour').onclick=()=>location.hash=demo?'login':'demo'
 if(!demo)login()
 window.scrollTo(0,0)
}
window.onhashchange=route
route()
