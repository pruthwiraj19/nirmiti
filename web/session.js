const demoMode=sessionStorage.mode==='demo'
if(!demoMode&&!sessionStorage.token)location.replace('/')
const profile=JSON.parse(sessionStorage.workspace||'{}')
let saving=false,changed=false
function storeProfile(){
 sessionStorage.workspace=JSON.stringify(profile)
 if(!demoMode&&sessionStorage.token){changed=true;syncProfile()}
}
const accountStore=new Proxy(profile,{
 get(obj,key){return key==='removeItem'?k=>{delete obj[k];storeProfile()}:obj[key]},
 set(obj,key,val){obj[key]=String(val);storeProfile();return true}
})
async function syncProfile(){
 if(saving||!changed)return
 saving=true
 const status=document.getElementById('saveState')
 try{
 while(changed){
 changed=false;status.textContent='Saving…'
 const r=await fetch('/api/save',{method:'POST',headers:{Authorization:'Bearer '+sessionStorage.token,'Content-Type':'application/json'},body:JSON.stringify({profile,revision:Number(sessionStorage.revision)})})
 if(!r.ok)throw Error(r.status===409?'Project changed elsewhere. Sign in again.':'Unable to save. Check connection or sign in again.')
 sessionStorage.revision=String((await r.json()).revision)
 status.textContent='Saved'
 }
 }catch(e){changed=true;status.textContent=e.message+' Retry'}
 finally{saving=false}
}
function exitProject(){
 if(!demoMode&&(saving||changed)&&!confirm(localized('Some changes have not been saved. Leave anyway?')))return
 if(!demoMode)fetch('/api/logout',{method:'POST',headers:{Authorization:'Bearer '+sessionStorage.token,'Content-Type':'application/json'},body:'{}',keepalive:true})
 sessionStorage.clear();location.replace('/')
}
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
document.getElementById('sessionBar').innerHTML=demoMode?'<span>Demo · Changes stay in this tab</span><button onclick="exitProject()">Exit demo & sign in →</button>':'<button onclick="mobileSettings()">Settings</button><button id=saveState onclick="syncProfile()">My account</button><button onclick="exitProject()">Sign out</button>'
