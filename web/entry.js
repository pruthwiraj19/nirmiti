const get=id=>document.getElementById(id)
const access=get('access')
async function request(path,body){
 const r=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+(sessionStorage.token||'')},body:JSON.stringify(body)})
 const data=await r.json()
 if(!r.ok)throw Error(data.error||'Try again later.')
 return data
}
function login(register=false){
 access.innerHTML=`<span class=kicker>NIRMITI ACCOUNT</span><h2>${register?'Create your account':'Welcome back'}</h2><p>${register?'Choose a username and password to save your project. Keep them safe. Password recovery is unavailable.':'Sign in to continue planning your home.'}</p>
 <form id=auth><label>Username<input name=user required autocomplete=username placeholder="Your username" pattern="[a-zA-Z0-9_]{3,30}" title="3–30 letters, digits or underscores" maxlength=30></label>
 <label>Password<input type=password name=pw required minlength=10 maxlength=128 autocomplete="${register?'new':'current'}-password" placeholder="${register?'At least 10 characters':'Your password'}"></label>
 <p role=alert class=error></p><button class=primary>${register?'Create account':'Sign in'} &nbsp; →</button></form>
 <button class=text onclick="login(${!register})">${register?'Already registered? Sign in':'New to Nirmiti? Create account'}</button>
 <div class=divider>or</div><button class=alt onclick="location.hash='demo'">▷ &nbsp; Explore demo without signing in</button>`
 const f=get('auth')
 f.onsubmit=async e=>{
 e.preventDefault();f.querySelector('button').disabled=true
 try{
 const data=await request(register?'register':'login',Object.fromEntries(new FormData(f)))
 sessionStorage.token=data.token;sessionStorage.mode='user';sessionStorage.workspace=JSON.stringify(data.profile);sessionStorage.revision=data.revision
 pickLocation('home',data.profile)
 }catch(err){f.querySelector('p').textContent=err.message;f.querySelector('button').disabled=false}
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
