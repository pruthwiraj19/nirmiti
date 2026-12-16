(()=>{
const languages={en:'English',hi:'हिन्दी',mr:'मराठी',bn:'বাংলা',te:'తెలుగు',ta:'தமிழ்',gu:'ગુજરાતી'}
const select=document.getElementById('language')
select.replaceChildren(...Object.entries(languages).map(([code,label])=>new Option(label,code)))
const original=new WeakMap(),attributes=new WeakMap(),cache={en:{}}
let dict={},current='en',sequence=0
const clean=s=>s.trim().replace(/\s+/g,' ')
const get=s=>Object.hasOwn(dict,s)?dict[s]:s
function local(s){
 if(current==='en'||!s||!/[a-z]/i.test(s))return s
 const key=clean(s).replace(/^[✓▷←＋+·\s]+|[↗→↓·\s]+$/g,'')
 if(!key)return s
 if(/^₹|^\d+ (?:A|mm|kg)\b/.test(key)&&!key.endsWith('Details')&&!key.endsWith('remaining'))return s
 let value=get(key),m
 if((m=key.match(/^View (\d+) (?:option|match)/)))value=get('View')+' '+m[1]+' '+get(key.includes('match')?'matches':'options')
 else if((m=key.match(/^(Steel|Electrical|Cement) · (\d+) of (\d+) options/)))value=get(m[1])+' · '+m[2]+' / '+m[3]+' '+get('options')
 else if(key.endsWith(' · Details'))value=key.slice(0,-7)+get('Details')
 else if(key.endsWith(' · Edit'))value=key.slice(0,-4)+get('Edit')
 else if(/^All .+ products$/.test(key))value=get('See all products')
 else if(key.startsWith('Continue in '))value=get('Continue in')+key.slice(11)
 else if(key.startsWith('Open ')&&/(PhonePe|Paytm|Google Pay|UPI app)/.test(key))value=get('Open')+' '+get(key.slice(5))
 else if(key.startsWith('Or scan with '))value=get('Or scan with')+' '+get(key.slice(13,-' on another device.'.length))+' '+get('on another device.')
 else if(key.startsWith('Estimated subtotal '))value=get('Estimated subtotal')+key.slice(18)
 else if(key.startsWith('Saved ')&&key.endsWith('BHK plan'))value=get('Saved')+' '+key.split(' ')[1]+' '+get('BHK plan')
 else if(key.startsWith('Expenses so far'))value=get('Expenses so far')+key.slice(15)
 else if(key.startsWith('₹')&&key.endsWith('remaining'))value=key.split(' ')[0]+' '+get('remaining')
 else if(key.endsWith('m³ of concrete before wastage'))value=key.split(' ')[0]+' '+get('m³ of concrete before wastage')
 else if(key==='Basket (')value=get('Basket')+' ('
 else if(/^(Budget|Estimate) ₹/.test(key))value=key.replace(/Budget|Estimate|Spent/g,get)
 else if(key.includes('sq ft ×'))value=key.replace(/Economy|Standard|Premium/g,get)
 else if(key.includes(' · ')&&value===key)value=key.split(' · ').map(get).join(' · ')
 if(value===key)return s
 return s.match(/^[✓▷←＋+·\s]*/)[0]+value+s.match(/[↗→↓·\s]*$/)[0]
}
window.localized=local
const skip='script,style,svg,#language,.brandname,.sample,.mark,.logo,.learn h3,#pair select,#recipient,#results button,[data-original]'
function apply(node){
 if(node.nodeType===3){
  if(!node.parentElement||node.parentElement.closest(skip))return
  const old=original.get(node)
  const source=old&&old.last===node.data?old.value:node.data
  const text=local(source)
  if(node.data!==text){original.set(node,{value:source,last:text});node.data=text}
  return
 }
 if(node.nodeType!==1||node.matches(skip))return
 for(const key of ['placeholder','aria-label','title']){
  if(!node.hasAttribute(key))continue
  let prev=attributes.get(node)||{}
  if(!prev[key])prev[key]=node.getAttribute(key)
  attributes.set(node,prev)
  node.setAttribute(key,local(prev[key]))
 }
 for(const child of node.childNodes)apply(child)
}
new MutationObserver(changes=>{
 for(const change of changes){
  if(change.type==='characterData')apply(change.target)
  else for(const node of change.addedNodes)apply(node)
 }
}).observe(document.body,{childList:true,subtree:true,characterData:true})
const title=document.title
async function switchLanguage(code){
 if(!Object.hasOwn(languages,code))code='en'
 const id=++sequence
 select.value=code
 try{
 if(!cache[code])cache[code]=await (await fetch('locale/'+code+'.json')).json()
 if(id!==sequence)return
 current=code;dict=cache[code]
 document.documentElement.lang=code
 document.documentElement.dir='ltr'
 localStorage.nirmitiLanguage=code
 document.title=title.replace('Welcome to Nirmiti',get('Welcome to Nirmiti')).replace('Building materials for Maharashtra',get('Building materials for Maharashtra'))
 apply(document.body)
 select.title=get('Select language')+' · '+languages[code];select.setAttribute('aria-label',get('Select language'));document.getElementById('languageError').textContent=''
 }catch(e){select.value=current;document.getElementById('languageError').textContent='Language unavailable. Please retry.'}
}
select.onchange=()=>switchLanguage(select.value)
switchLanguage(localStorage.nirmitiLanguage||'en')
})()
