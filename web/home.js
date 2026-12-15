const money=n=>'₹'+Math.round(n).toLocaleString('en-IN')
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const state=JSON.parse(accountStore.nirmitiProject||'{"entries":[]}')
const persist=()=>accountStore.nirmitiProject=JSON.stringify(state)
const packs=[['Economy',1550,'Ceramic floor tiles, basic sanitary fittings and a simple painted finish.'],['Standard',1900,'Vitrified floor tiles, modular switches and washable interior paint.'],['Premium',2450,'Large-format tiles, upgraded fixtures and custom interior finishes.']]
const notes=['Confirm the engineer’s grade, bar diameter and quantity schedule before buying.','These are planning estimates. Local rates, soil conditions, openings and structural design can change quantities.']
const units=['Cement · 50 kg bags','Reinforcement · kg','Bricks · pieces','Sand · ft³','Aggregate · ft³']
const factors=[0.4,4,8,1.8,1.35]
const phases=['Site preparation & foundations','Structure & masonry','Plumbing & electrical','Finishes & handover']
const field=(caption,key,val,opts='')=>`<label>${caption}<input name="${key}" value="${esc(val)}" ${opts}></label>`
const selectField=(caption,key,items,val)=>`<label>${caption}<select name="${key}">${items.map((v,i)=>`<option value="${i}" ${i==val?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`
const rows=items=>items.map(([a,b])=>`<div class=row><span>${a}</span><b>${b}</b></div>`).join('')
const formValues=f=>Object.fromEntries(new FormData(f))
const whatsapp=text=>window.open('https://wa.me/?text='+encodeURIComponent(text),'_blank','noopener,noreferrer')
const wide=(title,html)=>show(title,'<div class=wide>'+html+'</div>')
const lang=byId('language')
lang.value=accountStore.homeLang||'en'
function tr(en,mr,hi){return lang.value==='mr'?mr:lang.value==='hi'?hi:en}
byId('packages').innerHTML=packs.map(([name,rate,desc],i)=>`<div><h3>${name}</h3><strong>${money(rate)} / sq ft</strong><p>${desc}</p><button class=dark onclick="planner(${i})">Plan with ${name} →</button></div>`).join('')
byId('workers').innerHTML=roles.map((name,i)=>`<div><img loading=lazy src="pro${i}.jpg" alt=""><h3>${name}</h3><p>${tasks[i].slice(i===2?0:1).join(' · ')}</p><button class=dark onclick="service(${i})">${i===2?'Request labour':'Request free consultation'} →</button></div>`).join('')
function filterShop(type){cat=type;q.value='';render();byId('products').scrollIntoView()}
let draft
function planner(chosen=null,boq=false,area=null){
 const p=draft||state.plan||{},tier=chosen??p.tier??1
 wide(boq?tr('Bill of quantities','साहित्याचा अंदाज','सामग्री का अनुमान'):tr('Plan my home','घराचे नियोजन','घर की योजना'),`<form id=planForm>
 <div class=duo>
 ${field(tr('Built-up area per floor (sq ft)','प्रति मजला क्षेत्रफळ (चौ. फूट)','प्रति मंज़िल क्षेत्रफल (वर्ग फुट)'),'area',area??p.area??1000,'type=number min=1 max=100000 required')}
 ${field(tr('Number of equal floors','मजल्यांची संख्या','मंज़िलों की संख्या'),'floors',p.floors??1,'type=number min=1 max=10 required')}
 ${selectField(tr('Finish package','फिनिशिंग पॅकेज','फिनिशिंग पैकेज'),'tier',packs.map(x=>x[0]),tier)}
 ${field(tr('Rate per sq ft (₹)','प्रति चौ. फूट दर (₹)','प्रति वर्ग फुट दर (₹)'),'rate',chosen===null&&p.rate?p.rate:packs[tier][1],'type=number min=1 max=100000 required')}
 ${field(tr('Budget (₹, optional)','बजेट (₹, ऐच्छिक)','बजट (₹, वैकल्पिक)'),'budget',p.budget,'type=number min=1 max=99999999999')}
 ${field(tr('Village or city','गाव किंवा शहर','गाँव या शहर'),'city',accountStore.town||p.city,'maxlength=70')}
 </div>
 <p class=advice>${tr('Sample rates include materials and labour. Land, permissions, professional fees and taxes are excluded. Use your local quote.','नमुना दरात साहित्य व मजुरी समाविष्ट आहे. जमीन, परवाने, तज्ज्ञ शुल्क व कर वेगळे आहेत. स्थानिक दर वापरा.','उदाहरण दर में सामग्री और मज़दूरी शामिल हैं। ज़मीन, अनुमति, पेशेवर शुल्क और कर अलग हैं। स्थानीय दर भरें।')}</p>
 <details ${boq?'open':''}><summary>Material assumptions per sq ft</summary><p>Edit these rough allowances with your engineer. Quantities are included in the cost estimate.</p><div class=duo>${units.map((u,i)=>field(u,'factor'+i,p['factor'+i]??factors[i],'type=number step=0.001 min=0 max=500 required')).join('')}</div></details>
 <button class=orange>${tr('Calculate estimate','अंदाज पहा','अनुमान देखें')} →</button></form>`)
 const f=byId('planForm')
 f.elements.tier.onchange=()=>f.elements.rate.value=packs[f.elements.tier.value][1]
 f.onsubmit=e=>{e.preventDefault();draft=formValues(f);report()}
}
function estimate(p){
 const area=p.area*p.floors,total=area*p.rate
 const quantities=units.map((u,i)=>[u,Math.ceil(area*Number(p['factor'+i]??factors[i]))])
 const stages=phases.map((name,i)=>[name,money(total*[.18,.42,.15,.25][i])])
 return {area,total,quantities,stages}
}
function report(){
 const p=draft,{area,total,quantities,stages}=estimate(p)
 wide(tr('Home estimate','घराचा अंदाज','घर का अनुमान'),`<div id=report class=result><strong>${money(total)}</strong><p>${esc(p.city)} · ${packs[p.tier][0]} · ${area} sq ft × ${money(p.rate)}</p>
 ${p.budget?rows([[total>p.budget?'Over budget':'Budget left',money(Math.abs(p.budget-total))]]):''}</div>
 <h3>Illustrative stage costs</h3><div class=panel>${rows(stages)}</div>
 <h3>Preliminary bill of quantities</h3><div class=panel>${rows(quantities)}</div>
 <p>${notes.join(' ')} Land, permissions, professional fees and taxes excluded.</p>
 <div class=row><button onclick="planner()">Edit inputs</button><button onclick="exportPlan()">Download CSV</button><button onclick="window.print()">Print / PDF</button><button class=dark onclick="savePlan()">Save to My project</button></div>
 <div class=row><button onclick="service(0)">Ask an engineer</button><button onclick="d.close();filterShop(0)">Shop materials →</button></div>`)
}
function savePlan(){state.plan={...draft};persist();project()}
function downloadCSV(name,lines){
 const csv=lines.map(r=>r.map(v=>'"'+String(v).replace(/^[\s]*[=+@-]/,"'$&").replaceAll('"','""')+'"').join(',')).join('\r\n')
 const a=document.createElement('a');a.href='data:text/csv;charset=utf-8,'+encodeURIComponent('\uFEFF'+csv);a.download=name+'.csv';a.click()
}
function exportPlan(){
 const p=draft,{area,total,quantities,stages}=estimate(p)
 downloadCSV('Nirmiti-estimate',[['Nirmiti preliminary estimate',p.city],['Package',packs[p.tier][0]],['Total area in sq ft',area],['Rate in INR',p.rate],['Estimated total in INR',total],['Budget in INR',p.budget],...stages,...quantities,['Excludes land, permissions, professional fees and taxes'],[notes.join(' ')]])
}
function layouts(i=1){
 const rooms=['Living & dining','Kitchen','Bath','Bedroom 1','Bedroom 2','Bedroom 3']
 wide('Sample house plans',`<div class=row>${[0,1,2].map(n=>`<button class="${i===n?'active':''}" onclick="layouts(${n})">${n+1} BHK</button>`).join('')}</div>
 <div class=layout>${rooms.slice(0,i+4).map(x=>'<span>'+x+'</span>').join('')}</div>
 <p>Room arrangement concept only. An architect must adapt it to your plot, access, ventilation and local rules.</p>
 <div class=row><button onclick="state.layout=${i};persist();project()">Save layout</button><button class=dark onclick="planner(null,false,${600+i*300})">Estimate ${600+i*300} sq ft</button></div>`)
}
function compare(type=1,first=null){
 const ids=brands.filter(b=>b.type===type).flatMap(b=>b.ids)
 if(first!==null)ids.unshift(...ids.splice(ids.indexOf(first),1))
 wide('Compare products',`<div class=row>${cats.slice(1).map((c,i)=>`<button class="${type===i+1?'active':''}" onclick="compare(${i+1})">${c}</button>`).join('')}</div><form id=pair class=duo>${[0,1].map(i=>selectField('Product '+(i+1),'item'+i,ids.map(n=>data[n].slice(0,3).join(' · ')),i)).join('')}</form><div class=duo id=versus></div><p>Ask your supplier for delivered prices and availability.</p>`)
 const f=byId('pair')
 f.onchange=()=>{byId('versus').innerHTML=Array.from(f.elements).map(el=>{
 const i=ids[el.value]
 return `<div class=panel>${guide(i)}<p>${data[i][2]}</p><button class=dark onclick="add(${i});if(byId('pair')) byId('pair').onchange()">${cart[i]?'View basket':'Add to basket'}</button></div>`}).join('')}
 f.onchange()
}
const logs=['Expense','Order','Invoice','Labour attendance','Consultation','Materials needed']
function project(){
 const p=state.plan,spent=state.entries.filter(x=>x.kind==='0').reduce((s,x)=>s+Number(x.cost),0)
 const limit=p&&(Number(p.budget)||estimate(p).total)
 wide('My project',`<p>${demoMode?'Demo changes stay in this tab.':'Your project syncs to your account.'} Log expenses once. Other records do not change the balance.</p>
 <div class=result>${p?`<strong>${money(limit-spent)} remaining</strong><p>${esc(p.city)} · ${p.budget?'Budget':'Estimate'} ${money(limit)} · Spent ${money(spent)}</p><button onclick="draft={...state.plan};report()">Open saved estimate →</button>`:`<p>Expenses so far · ${money(spent)}</p><button class=dark onclick="planner()">Create a plan</button>`}
 <label>Construction progress · <b id=percent>${state.progress||0}%</b><input type=range min=0 max=100 value="${state.progress||0}" oninput="state.progress=+this.value;byId('percent').textContent=this.value+'%';persist()"></label></div>
 <div class=row><button onclick="layouts(state.layout??1)">${state.layout==null?'Explore layouts':'Saved '+(state.layout+1)+' BHK plan'}</button><button onclick="basket()">Open basket</button></div>
 <h3>Project log</h3><form id=record><div class=duo>${selectField('Record type','kind',logs,0)}${field('Date','day',new Date().toLocaleDateString('sv-SE'),'type=date required')}</div>
 ${field('Details','text','','maxlength=140 required')}${field('Expense (₹)','cost','','type=number step=0.01 min=0.01 max=999999999 required')}
 <button class=dark>Add record</button></form>
 ${state.entries.map((x,i)=>`<div class=panel><div class=row><b>${logs[x.kind]} · ${esc(x.day)}</b><button onclick="state.entries.splice(${i},1);persist();project()">Remove</button></div>${esc(x.text)} ${x.cost?money(x.cost):''}</div>`).join('')}
 ${state.entries.length?'<button onclick="exportLog()">Download project log ↓</button>':''}`)
 const f=byId('record')
 f.elements.kind.onchange=()=>{const a=f.elements.cost;a.disabled=a.parentElement.hidden=f.elements.kind.value!=='0'}
 f.onsubmit=e=>{e.preventDefault();state.entries.unshift(formValues(f));persist();project()}
}
function exportLog(){downloadCSV('Nirmiti-project',[['Type','Date','Details','Expense INR'],...state.entries.map(x=>[logs[x.kind],x.day,x.text,x.cost||''])])}
function feedback(){
 wide('Share your experience','<form id=story>'+field('What helped with your project?','message','','required maxlength=500')+'<p>Choose your contact on WhatsApp. Sending feedback does not publish it.</p><button class=dark>Share on WhatsApp ↗</button></form>')
 byId('story').onsubmit=e=>{e.preventDefault();whatsapp(formValues(e.target).message)}
}
const translations={
 mr:['मोफत सेवा','साहित्य','तज्ज्ञ','माझा प्रकल्प','महाराष्ट्रात घर बांधणी','विश्वासाने बांधा','तुमचे घर','खर्चाचा अंदाज घ्या, मोफत मार्गदर्शन मिळवा आणि बांधकामासाठी साहित्य व तज्ज्ञ शोधा.','मोफत नियोजन करा','साहित्य पहा','मोफत अंदाज','मोफत पहिला सल्ला','खर्चाचा अंदाज','बजेट ठरवा','साहित्याची यादी','प्रमाणाचा अंदाज घ्या','घराचे आराखडे','१ ते ३ बीएचके नमुने','अभियंत्यांना विचारा','सल्ला मागवा','अंतर्गत सजावट','खोल्यांची मांडणी','उत्पादनांची तुलना','वैशिष्ट्ये तपासा','मोफत'],
 hi:['मुफ़्त सेवाएँ','सामग्री','विशेषज्ञ','मेरा प्रोजेक्ट','महाराष्ट्र में गृह निर्माण','भरोसे के साथ','अपना घर बनाएँ','बजट बनाएँ, मुफ़्त सलाह लें और निर्माण के लिए सामग्री और विशेषज्ञ खोजें।','मुफ़्त योजना बनाएँ','सामग्री देखें','मुफ़्त अनुमान','पहली सलाह मुफ़्त','लागत का अनुमान','बजट बनाएँ','सामग्री की सूची','मात्रा का अनुमान लें','घर के नक्शे','१ से ३ बीएचके विकल्प','इंजीनियर से पूछें','सलाह का अनुरोध करें','इंटीरियर डिज़ाइन','कमरों की योजना','उत्पादों की तुलना','खूबियाँ देखें','मुफ़्त']
}
function translateHome(){
 const t=translations[lang.value]
 if(!t)return
 document.querySelectorAll('.links>*').forEach((a,i)=>a.textContent=t[i])
 document.querySelector('article small').textContent=t[4]
 document.querySelector('h1').innerHTML=t[5]+'<br><em>'+t[6]+'</em>'
 document.querySelector('article p').textContent=t[7]
 document.querySelector('.buttons button').textContent=t[8]
 document.querySelector('.buttons a').textContent=t[9]
 document.querySelector('.checks').textContent='✓ '+t[10]+' · ✓ '+t[11]
 document.querySelector('#free h2').textContent=t[0]
 document.querySelectorAll('.tiles button').forEach((el,i)=>{
 el.querySelector('strong').textContent=t[12+i*2]
 el.querySelector('i').textContent=t[13+i*2]
 el.querySelector('b').textContent=t[24]
 })
 document.querySelector('article').lang=lang.value
}
lang.onchange=()=>{accountStore.homeLang=lang.value;location.reload()}
translateHome()
function detail(id,i){
 const [brand,name,size]=data[i],b=brands[id]
 const other=brands.filter(x=>x.type===b.type).flatMap(x=>x.ids).filter(n=>n!==i&&guideKey(n)===n&&guideKey(n)!==guideKey(i))
 const suggestions=[...other.filter(n=>data[n][0]!==brand).slice(0,1),...other.filter(n=>data[n][0]===brand).slice(0,2)]
 wide(brand,`<button class=edit onclick="browse(${id})">← All ${brand} products</button>${guide(i)}
 <div class=panel><b>${size}</b><p>Confirm stock, grade and delivered price with your supplier.</p>
 <form id=quantity><div class=duo>${field('Quantity','qty',cart[i]||1,'required type=number min=1 max=99999')}${field('Supplier price per unit (₹)','price','','type=number min=0.01 step=0.01 max=9999999')}</div>
 <p id=costLine></p><div class=row><button class=dark>${cart[i]?'Update':'Add to'} basket</button><button type=button id=quoteItem>Request bulk quote ↗</button></div></form></div>
 <h3>Explore related options</h3><p>Confirm suitability before switching products.</p>${suggestions.map(n=>`<button class=edit onclick="detail(${brands.findIndex(x=>x.ids.includes(n))},${n})">${data[n][0]} · ${data[n][1]} →</button>`).join('')}<button class=dark onclick="compare(${b.type},${i})">Compare products</button>`)
 const f=byId('quantity'),qty=f.elements.qty,price=f.elements.price
 f.oninput=()=>{byId('costLine').textContent=price.value&&f.checkValidity()?'Estimated subtotal '+(qty.value*price.value).toLocaleString('en-IN',{style:'currency',currency:'INR'}):'Enter a quoted unit price to calculate your subtotal.'}
 f.oninput()
 f.onsubmit=e=>{e.preventDefault();cart[i]=+qty.value;render();basket()}
 byId('quoteItem').onclick=()=>{if(f.reportValidity())whatsapp('Please quote your delivered price and availability for '+qty.value+' × '+brand+' '+name+' · '+size+(accountStore.town?' at '+siteName():''))}
}

if(demoMode&&location.hash==='#plan'){planner();history.replaceState(null,'','/home.html')}
