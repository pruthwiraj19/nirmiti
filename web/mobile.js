const consentField='<label class="waChoice"><input type="checkbox" name="whatsapp"><span>I agree to receive WhatsApp updates from Nirmiti about my quotes, orders and consultations. Optional. I can withdraw consent in Settings.</span></label>'
const smsOff='SMS verification is unavailable. Your number will remain unverified.'
const smsError='SMS verification is temporarily unavailable. Try again later.'
async function mobileApi(path,body={}){
 const r=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+(sessionStorage.token||'')},body:JSON.stringify(body)})
 const data=await r.json()
 if(!r.ok)throw Error(data.error||smsError)
 return data
}
function codeStep(parent,send,finish,back){
 const el=document.createElement('form')
 el.className='otpForm'
 el.innerHTML='<h3>Verify mobile number</h3><label>Enter the one-time code sent by SMS.<input name=otp inputmode=numeric autocomplete=one-time-code required minlength=4 maxlength=10 pattern="[0-9]{4,10}"></label><p role=alert class=error></p><button class="primary dark" type=submit>Verify and continue</button><button type=button class=text>Resend code</button><button type=button class=text>Back</button>'
 parent.append(el)
 const [verify,resend,cancel]=el.querySelectorAll('button'),input=el.elements.otp,err=el.querySelector('p')
 const digits=()=>{input.value=input.value.replace(/[०-९০-৯૦-૯௦-௯౦-౯]/g,c=>String((c.charCodeAt(0)-6)%16))}
 input.oninput=digits
 let wait=0
 function cooldown(){
 wait=Date.now()+60000
 resend.disabled=true
 setTimeout(()=>{if(el.isConnected)resend.disabled=false},60000)
 }
 async function attempt(code){
 verify.disabled=resend.disabled=cancel.disabled=true
 err.textContent=''
 try{
 const data=await send(code)
 if(data.pending){input.value='';input.focus();cooldown()}
 else finish(data)
 }catch(e){err.textContent=e.message}
 finally{verify.disabled=cancel.disabled=false;resend.disabled=Date.now()<wait}
 }
 el.onsubmit=e=>{e.preventDefault();attempt(input.value)}
 resend.onclick=()=>attempt()
 cancel.onclick=()=>{el.remove();back()}
 cooldown();input.focus()
}
async function mobileSettings(notice=''){
 if(window.astryxForms)return window.astryxForms.openSettings({profile,call:(path,body)=>{if(saving||changed)throw Error('Saving…');return mobileApi(path,body)},onSaved:data=>{Object.assign(profile,data.profile);sessionStorage.workspace=JSON.stringify(profile);sessionStorage.revision=data.revision}})
 show('Settings','<div id=mobilePanel></div>')
 const panel=byId('mobilePanel')
 const canVerify=!!profile.phone&&!profile.verifiedAt
 panel.innerHTML='<p>'+ (profile.verifiedAt?'Mobile verified':'Mobile unverified')+'</p><div id=mobileAction></div><form id=pref>'+consentField+'<button class=dark>Save preference</button></form><p role=status id=preferenceState></p>'
 const form=byId('pref'),status=byId('preferenceState'),slot=byId('mobileAction')
 status.textContent=notice
 form.elements.whatsapp.checked=profile.whatsappConsent===true
 const save=data=>{
 Object.assign(profile,data.profile)
 sessionStorage.workspace=JSON.stringify(profile)
 sessionStorage.revision=data.revision
 mobileSettings('Preference saved')
 }
 const call=(path,body)=>{
 if(saving||changed)throw Error('Saving…')
 return mobileApi(path,body)
 }
 form.onsubmit=async e=>{
 e.preventDefault()
 form.querySelector('button').disabled=true
 try{save(await call('preference',{whatsapp:form.elements.whatsapp.checked}))}
 catch(error){status.textContent=error.message;form.querySelector('button').disabled=false}
 }
 if(!canVerify)return
 try{
 if(!(await mobileApi('sms-status')).enabled){slot.textContent=smsOff;return}
 slot.innerHTML='<button class=dark>Send SMS code</button>'
 const btn=slot.querySelector('button')
 btn.onclick=async()=>{
 btn.disabled=true
 try{
 await call('verify',{})
 panel.hidden=true
 codeStep(d,otp=>call('verify',{otp}),save,()=>{panel.hidden=false;btn.disabled=false})
 }catch(error){status.textContent=error.message;btn.disabled=false}
 }
 }catch{slot.textContent=smsError}
}
