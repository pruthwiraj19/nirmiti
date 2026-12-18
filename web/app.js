const data=[
['UltraTech','UltraTech Cement','50 kg bag',0],
['Tata Steel','Tata Tiscon 550SD','12 mm · 12 m bar',3],
['Polycab','FR House Wire','1.5 mm² · 90 m coil',4],
['Ambuja','Ambuja Cement','50 kg bag',1],
['ACC','ACC Cement','50 kg bag',2],
['JSW Steel','JSW Neosteel Fe 550D','10 mm · 12 m bar',3],
['Havells','Crabtree Athena Switch','6 A · 1-way',5],
['Finolex','FR House Wire','2.5 mm² · 90 m coil',4],
['SAIL','SAIL SeQR TMT','16 mm · 12 m bar',3]]
// The original nine IDs are retained for saved baskets.
const brands=data.map(([name,,,img],id)=>({name,id,img,type:img<3?1:img===3?2:3,ids:[id]}))
function range(id,products){
 const b=brands[id]
 for(const [name,size] of products)b.ids.push(data.push([b.name,name,size,b.img])-1)
}
const bags=names=>names.map(name=>[name,'50 kg bag'])
const bars=(name,sizes)=>sizes.map(mm=>[name,mm+' mm · 12 m bar'])
const wires=(name,sizes)=>sizes.map(mm=>[name,mm+' mm² · 90 m coil'])
range(0,bags(['UltraTech Weather Plus','UltraTech Super','UltraTech Premium','UltraTech OPC 53 Grade','UltraTech Portland Pozzolana Cement (PPC)','UltraTech Portland Slag Cement (PSC)']))
range(1,[...bars('Tata Tiscon 550SD',[8,10,16,20]),...bars('Tata Tiscon CRS 550D',[10,12,16]),['Tata Tiscon Superlinks','Stirrups · specify dimensions in request']])
range(2,[...wires('FR House Wire',[1,2.5,4]),...wires('Green Wire+',[1.5,2.5]),...wires('Optima+ House Wire',[1.5,2.5]),...wires('Etira House Wire',[1.5,2.5])])
range(3,bags(['Ambuja Plus Roof Special','Ambuja Kawach','Ambuja Compocem','Ambuja Powercem']))
range(4,bags(['ACC Gold Water Shield','ACC Concrete Plus','ACC Suraksha Power','ACC F2R Superfast']))
range(5,[...bars('JSW Neosteel Fe 550D',[8,12,16,20]),...bars('JSW Neosteel CRS',[10,12,16]),...bars('JSW Neosteel 600',[12,16])])
range(6,[['Crabtree Athena Switch','6 A · 2-way'],['Crabtree Athena Socket','6 A · 3-pin'],...wires('Life Line Plus S3 House Wire',[1,1.5,2.5,4]),['DH MCB','16 A · single pole']])
range(7,[...wires('FR House Wire',[1,1.5,4]),...wires('FRLS House Wire',[1.5,2.5,4]),...wires('FinoUltra House Wire',[1.5,2.5])])
range(8,[...bars('SAIL SeQR TMT',[8,10,12,20,25]),...bars('SAIL TMT Fe 500D',[10,12,16])])
const normal=s=>s.toLowerCase().replace(/²/g,'2').replace(/[^\p{L}\p{M}0-9.]/gu,'')
const sources={
 ut:'https://www.ultratechcement.com/for-homebuilders/products/overview',
 www:'https://www.tatatiscon.co.in/',
 js:'https://www.jswneosteel.in/products',
 ac:'https://www.acchelp.in/all-products/cement',
 fin:'https://finolex.com/ProductPage/SubCat/House-Wires',
 p123:'https://polycab.com/wires/polycab-green-wireplus/c',
 p223:'https://polycab.com/wires/polycaboptima-plus/c',
 p323:'https://polycab.com/wires/etira-house-wires/c'
}
const guides={
0:['ut23','Cement binds sand and stone as the mix hardens. Check the bag for the cement type.','General building work, from mortar to concrete, depending on the grade.'],
1:['www11','The ribbed surface grips concrete. The 550SD grade combines strength with the ability to bend before breaking.','Reinforced beams, columns and slabs specified for 550SD.'],
2:['','FR means flame retardant. The insulation limits flame spread along the wire.','Indoor lighting and power circuits sized by an electrician.'],
3:['','A general cement listing. The bag marking identifies the exact blend.','Brickwork, plaster or concrete when the specified type matches the bag.'],
4:['','The cement type determines how quickly the mix gains strength. Ask for the grade before ordering.','General building work where the supplier can match the project specification.'],
5:['js12','Fe 550D combines a high yield strength with extra ductility, allowing the bar to stretch under load.','Concrete foundations, beams and columns designed for Fe 550D.'],
6:['','A one-way switch controls a light from one place. A pair of two-way switches lets you control it from two places.','One-way for a room entrance or two-way for stairs and long hallways.'],
7:['fin5','Flame-retardant insulation helps slow the spread of flame along the cable.','Fixed indoor wiring in conduits for lights and sockets.'],
8:['','Thermo-mechanical treatment gives these ribbed bars a hard outer layer and a more flexible core.','Reinforcing concrete in house foundations, beams and slabs. Confirm the steel grade.'],
9:['ut27','Water-repellent properties help reduce moisture entering the concrete.','Roofs and exterior work exposed to monsoon rain. Follow the roof waterproofing plan as well.'],
10:['ut29','This blended cement produces a workable mix that is easier to spread and finish.','Brick joints, plaster and general concrete work where blended cement is specified.'],
11:['ut31','A blended cement designed for long-term durability and a dense concrete mix.','Foundations and other concrete elements where the design calls for this blend.'],
12:['','Ordinary Portland cement develops strength relatively quickly. The number 53 refers to a standard mortar strength test.','Structural concrete and precast work where early strength matters.'],
13:['','Pozzolanic materials react over time, helping reduce heat build-up and water penetration.','Masonry, plaster and concrete with adequate curing time.'],
14:['','Ground blast-furnace slag helps reduce permeability and improve resistance to some salts.','Foundations and coastal structures where the engineer specifies slag cement.'],
19:['www13','CRS means corrosion-resistant steel. The alloy helps slow rust in demanding conditions.','Concrete exposed to coastal air, humidity or saline soil.'],
22:['www12','Pre-bent steel stirrups surround the main reinforcement and help resist shear forces.','Beam and column reinforcement cages. Include the link dimensions from your drawing.'],
26:['p123','A house wire range with insulation designed to limit fire and smoke hazards.','Concealed residential circuits where the wiring plan calls for enhanced fire performance.'],
28:['p223','The LF FR marking indicates lead-free, flame-retardant insulation.','Fixed wiring for home lighting and power points.'],
30:['p323','A single-core house wire supplied in coils with different conductor sizes.','Indoor conduit runs. Match the conductor size to the approved circuit plan.'],
32:['','A roof-focused cement blend designed to produce a dense concrete slab.','Casting roof slabs. Drainage and waterproofing still need separate planning.'],
33:['','Water-repellent cement helps limit moisture absorption in the finished material.','Rain-exposed walls and other areas prone to dampness.'],
34:['','Composite cement combines clinker with supplementary materials such as fly ash and slag.','General concrete and masonry where a composite blend is allowed.'],
35:['','A Portland cement range designed for early strength development. Confirm the grade on the bag.','Concrete or precast work with an early strength requirement.'],
36:['ac31','Water-repellent particles help limit moisture absorption.','Exterior walls and roof work exposed to rain and dampness.'],
37:['ac32','Performance additives help the mix bond and develop strength in concrete.','Reinforced roof slabs, beams and columns.'],
38:['ac33','The blend is designed for continued strength gain as the cement cures.','General house construction, including foundations and masonry.'],
39:['ac29','Finely ground cement with a fast-setting formulation gives crews less time to place the mix.','Reinforced concrete work where the team has planned for a shorter setting window.'],
44:['js16','Corrosion-resistant reinforcement helps slow rust from salt and moisture exposure.','Coastal buildings and concrete in damp or aggressive environments.'],
47:['js15','A higher yield strength grade that resists permanent deformation under load.','Heavily loaded structural elements specifically designed for grade 600.'],
50:['','A three-pin socket includes an earth contact and accepts compatible 6 A plugs.','Low-load devices such as lamps and chargers. Check the plug and appliance rating.'],
51:['','Insulated single-core wire comes in several conductor sizes. Check the fire and temperature ratings on the pack.','Concealed home wiring where the electrician specifies this insulation type.'],
55:['','A miniature circuit breaker trips during overloads or short circuits. It does not provide earth-leakage protection.','A distribution board circuit designed for a 16 A single-pole breaker.'],
59:['fin6','Flamegard insulation limits flame spread and reduces smoke compared with ordinary PVC insulation.','Indoor wiring where smoke reduction is important, including shared corridors.'],
62:['fin7','A premium insulated house wire range. Verify the insulation class and conductor size on the coil.','Fixed wiring in new homes or replacement circuits specified by your electrician.'],
69:['','Fe 500D is a ductile steel grade. It can stretch under load before breaking.','Reinforced concrete frames designed for Fe 500D.']
}
function guideKey(i){return data.findIndex(x=>x[0]===data[i][0]&&x[1]===data[i][1])}
function productImage(i){
 const key=guideKey(i),pic=guides[key][0]
 if(pic)return {url:`products/${pic}.webp`,source:sources[pic]||sources[pic.replace(/\d+$/,'')]}
 const fallback=key===50?'products/illustration-socket.png':key===55?'products/illustration-breaker.png':`p${key===51?4:data[i][3]}.jpg`
 return {url:fallback,illustrative:true}
}
function guide(i){
 const [,feature,use]=guides[guideKey(i)],image=productImage(i)
 const picture=`<img loading="lazy" src="${image.url}" alt="${image.illustrative?'Illustrative image of ':''}${data[i][1]}">`
 const visual=image.illustrative?`<div class=shot>${picture}<span>Illustrative image</span></div>`:`<a class=shot href="${image.source}" target="_blank" rel="noopener">${picture}<span>Manufacturer ↗</span></a>`
 return `<div class=learn>${visual}<div><h3>${data[i][1]}</h3><p><b>Key feature</b> ${feature}</p><p><b>Typical use</b> ${use}</p></div></div>`
}
function cover(ids,b){
 const selected=ids.find(i=>guides[guideKey(i)][0])??ids[0],image=productImage(selected)
 return `<img src="${image.url}" alt="">${image.illustrative?'<span class=image-note>Illustrative image</span>':''}`
}
function matches(b){
 const terms=q.value.trim().split(/\s+/).map(normal)
 return b.ids.filter(i=>{
 const label=normal([...data[i].slice(0,3),cats[b.type],localized(cats[b.type]),b.type===2?'TMT rebar':''].join(' '))
 return terms.every(word=>label.includes(word))
 })
}
let cart=JSON.parse(accountStore.nirmiti||'{}'),cat=0
const cats=['All','Cement','Steel','Electrical'],icons=['M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z','M6 3h12l-1 3q5 7 2 15H5Q2 13 7 6zM7 6h10M5 11h14M5 16h14','M3 4h18v4h-7v8h7v4H3v-4h7V8H3z','M14 2 4 14h7l-1 8 10-13h-7z']
function render(){
accountStore.nirmiti=JSON.stringify(cart)
count.textContent=Object.keys(cart).length
document.querySelector('nav').innerHTML=cats.map((c,i)=>`<button class="${cat===i?'active':''}" onclick="cat=${i};q.value='';render()"><svg viewBox="0 0 24 24"><path d="${icons[i]}"/></svg>${c}</button>`).join('')
grid.innerHTML=brands.map(b=>{
 const ids=matches(b)
 if((cat&&cat!==b.type)||!ids.length)return ''
 const samples=[...new Set(ids.map(i=>data[i][1].replace(b.name+' ','')))].slice(0,3)
 const label=q.value.trim()?'match':'option'
 return `<button class="card brand" onclick="browse(${b.id})"><span class=pic>${cover(ids,b)}</span><span class=info><strong>${cats[b.type]}</strong><span class=brandname>${b.name}</span><span class=sample>${samples.join(' · ')}</span><span class=explore>View ${ids.length} ${label}${ids.length===1?'':label==='match'?'es':'s'} <span>→</span></span></span></button>`
}).join('')||'<p>No matches. Try another brand or material.</p>'
}
function browse(id,all=false){
 const b=brands[id],ids=all?b.ids:matches(b)
 const groups=new Map()
 for(const i of ids){
 const name=data[i][1]
 if(!groups.has(name))groups.set(name,[])
 groups.get(name).push(i)
 }
 show(b.name,`<p>${cats[b.type]} · ${ids.length} of ${b.ids.length} options</p><p class=advice>${b.type===3?"Have an electrician confirm ratings and wire sizes.":"Follow your engineer’s specified grade and dimensions."} Illustrative images are labelled. Check the selected size below.</p>
 ${ids.length<b.ids.length?'<button class=edit onclick="browse('+id+',true)">Show full range →</button>':''}
 ${Array.from(groups,([name,variants])=>`<div class=family>${guide(variants[0])}${variants.map(i=>`<div class="row variant"><button class=spec onclick="detail(${id},${i})">${data[i][2]} · Details ↗</button><button class="${cart[i]?'dark':''}" onclick="pick(${i},this)">${cart[i]?'✓ In basket':'+ Add'}</button></div>`).join('')}</div>`).join('')}
 <div class="row actions"><button onclick="d.close()">Keep browsing</button><button class=dark onclick="basket()">Basket (<span id=total>${count.textContent}</span>)</button></div>`)
 d.scrollTop=0
}
function pick(i,button){
 if(cart[i])return basket()
 add(i)
 button.textContent='✓ In basket'
 button.className='dark'
 byId('total').textContent=count.textContent
}
q.oninput=()=>{cat=0;render();if(q.value)window.scrollTo(0,products.offsetTop-document.querySelector("header").offsetHeight)}
function add(i){if(cart[i])return basket();cart[i]=1;render()}
function show(title,body){if(window.showAstryxDialog)return window.showAstryxDialog(title,body);d.innerHTML=`<div class=row><h2>${title}</h2><button aria-label="Close" onclick="d.close()">✕</button></div>${body}`;if(!d.open)d.showModal();d.scrollTop=0}
function basket(){
let ids=Object.keys(cart)
if(window.astryxForms)return window.astryxForms.openBasket({items:ids.map(id=>({id,name:data[id][1].startsWith(data[id][0])?data[id][1]:data[id][0]+' · '+data[id][1],size:data[id][2],quantity:cart[id]})),site:siteName(),onQuantity:(id,value)=>{cart[id]=value;render()},onRemove:id=>{delete cart[id];render()},onEdit:()=>locationForm(basket),onShare:shareList,onDownload:downloadList,onPay:payment,onBrowse:()=>{d.close();products.scrollIntoView()}})
show('Your basket',ids.length?'<button class=edit id=siteEdit onclick="locationForm(basket)"></button>'+ids.map(i=>`<div class="row item"><div>${data[i][1].startsWith(data[i][0])?"":data[i][0]+" · "}${data[i][1]}<br><small style="margin-top:6px;letter-spacing:0">${data[i][2]}</small></div><input type=number aria-label="Quantity" min=1 max=99999 value="${cart[i]}" onchange="this.value=cart[${i}]=Math.min(99999,Math.max(1,Math.floor(+this.value)));render()"><button aria-label="Remove" onclick="delete cart[${i}];render();basket()">✕</button></div>`).join('')+'<p>Share your list with a supplier to request current prices and delivery charges.</p><button class=orange onclick="shareList()">Share via WhatsApp ↗</button><button onclick="downloadList()">Download list ↓</button><button class=dark onclick="payment()">Pay a quote</button>':'<p>Your basket is empty.</p><button class=orange onclick="d.close();products.scrollIntoView()">Browse materials →</button>');if(ids.length)document.getElementById('siteEdit').textContent=siteName()+' · Edit'}
function list(){return localized('Please quote these materials including delivery.')+'\n'+(accountStore.town?localized('Site')+' '+siteName()+'\n':'')+Object.keys(cart).map(i=>cart[i]+' × '+data[i].slice(0,3).join(' · ')).join('\n')}
function shareList(){if(!accountStore.town)return locationForm(basket);window.open('https://wa.me/?text='+encodeURIComponent(list()),'_blank','noopener')}
function downloadList(){let a=document.createElement('a');a.href='data:text/plain;charset=utf-8,'+encodeURIComponent(list());a.download='Nirmiti-quote.txt';a.click()}
function calc(){if(window.astryxForms)return window.astryxForms.openCalculator();show('Concrete volume','<p>Estimate concrete for a rectangular slab using dimensions from your engineer.</p><form onsubmit="event.preventDefault();result.textContent=(lengthM.value*widthM.value*depthMM.value/1000).toFixed(3)+\' m³ of concrete before wastage\'">'+['Length (m)','Width (m)','Thickness (mm)'].map((s,i)=>s+'<input required type=number min=0.001 step=any aria-label="'+s+'" id="'+['lengthM','widthM','depthMM'][i]+'">').join('')+'<button class=dark>Calculate volume</button><br><output id=result></output></form>')}
render()
const byId=id=>document.getElementById(id)
function siteName(){return accountStore.town?accountStore.town+' · '+accountStore.pin:'Set site location'}
function refreshPlace(){byId('place').textContent=siteName();window.updatePuneDesigner?.()}
refreshPlace()
function locationFields(){return '<div>Village, town or city<input name="town" aria-label="Village, town or city" maxlength="65" placeholder="e.g. Nashik" required pattern=".*\\S.*">Site PIN code<input aria-label="Site PIN code" name="pin" inputmode="numeric" pattern="[1-9][0-9]{5}" maxlength="6" placeholder="6 digits" required></div>'}
function fillSite(f){
 f.elements.town.value=accountStore.town||''
 f.elements.pin.value=accountStore.pin||''
}
function saveSite(f){
 accountStore.town=f.elements.town.value.trim()
 accountStore.pin=f.elements.pin.value
 refreshPlace()
}
function locationForm(next){
 show('Where do you want to build?',searchForm)
 setupSearch((town,pin)=>{
 accountStore.town=town;accountStore.pin=pin;refreshPlace()
 if(typeof draft!=='undefined'&&draft)draft.city=town
 d.close();if(next)next()
 })
}
const roles=['Civil engineer','Interior designer','Skilled labour']
const tasks=[['Free initial consultation','Site visit','Building plan','Cost estimate','Construction supervision'],['Free initial consultation','Home consultation','Kitchen design','Room layout','Full home interior'],['Mason','Electrician','Plumber','Carpenter','Painter','General labourer']]
function service(i){
 if(window.astryxForms)return window.astryxForms.openService({title:roles[i],tasks:tasks[i],site:{town:accountStore.town,pin:accountStore.pin},isLabour:i===2,isInterior:i===1,onSubmit:v=>{accountStore.town=v.town;accountStore.pin=v.pin;refreshPlace();const message=[localized('Please confirm availability and any follow-up fees for')+' '+localized(roles[i])+'.',localized(v.task),v.workers?localized('Workers needed')+' '+v.workers:'',siteName(),localized('Preferred date')+' '+v.when,v.notes].filter(Boolean).join('\n');window.open('https://wa.me/?text='+encodeURIComponent(message),'_blank','noopener')}})
 show(roles[i],`<p>Request availability and confirm any fees for follow-up work. Choose your contact in WhatsApp.</p>
 <form id="job">Work required<select name="task" aria-label="Work required">${tasks[i].map(v=>'<option value="'+v+'">'+v+'</option>').join('')}</select>
 ${i===2?'Workers needed<input aria-label="Workers needed" name="workers" required type="number" min="1" max="500" value="1">':''}
 ${locationFields()}Preferred date<input type="date" name="when" aria-label="Preferred date" required>
 Project notes (optional)<input name="notes" aria-label="Project notes" maxlength="300" placeholder="Area, duration or other details">
 <button class="orange">Share request via WhatsApp ↗</button></form>`)
 const f=byId('job')
 fillSite(f)
 const today=new Date()
 f.elements.when.min=new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10)
 f.onsubmit=e=>{
 e.preventDefault();saveSite(f)
 const v=Object.fromEntries(new FormData(f))
 const message=[localized('Please confirm availability and any follow-up fees for')+' '+localized(roles[i])+'.',localized(v.task),v.workers?localized('Workers needed')+' '+v.workers:'',siteName(),localized('Preferred date')+' '+v.when,v.notes].filter(Boolean).join('\n')
 window.open('https://wa.me/?text='+encodeURIComponent(message),'_blank','noopener')
 }
}
function validLink(url){return /^https:\/\/(?:rzp\.io|rzp\.in)\/(?:i|l|rpl)\/[a-zA-Z0-9_-]+$/.test(url)}
const methods=[
 ['PhonePe','#5f259f','com.phonepe.app'],
 ['Google Pay','#4285f4','com.google.android.apps.nbu.paisa.user'],
 ['Paytm','#00a3da','net.one97.paytm'],
 ['Other UPI apps','#df5518',''],
 ['Cards & net banking','#27374c','']
]
function payment(){
 if(window.openAstryxPayment)return window.openAstryxPayment()
 show('Pay a quote',`<div id="payMethods" role="group" aria-label="Payment method">${methods.map(([title,color],i)=>`<button onclick="choosePay(${i})" aria-pressed="false"><i style="--ink:${color}"></i>${title}</button>`).join('')}</div>
 <div id="payBody"></div><p class="advice">Verify the recipient and amount before paying. Enter your PIN only in your UPI app. Keep your receipt as Nirmiti cannot confirm payment status.</p>`)
 choosePay(0)
 d.scrollTop=0
}
function choosePay(index){
 const body=byId('payBody')
 const old=body.querySelector('form')
 const saved=old?Object.fromEntries(new FormData(old)):{}
 Array.from(byId('payMethods').children).forEach((el,i)=>el.setAttribute('aria-pressed',String(index===i)))
 if(index===4){
 body.innerHTML=`<p>Use a trusted supplier’s Razorpay link. Choose debit card, credit card, net banking or another method enabled by the supplier at checkout.</p>
 <form id="invoice"><label>Razorpay payment link<input required type=url placeholder="https://rzp.io/i/…" name="link"></label>
 <button class=dark>Continue to Razorpay ↗</button></form>`
 const f=byId('invoice'),field=f.elements.link
 field.oninput=()=>field.setCustomValidity('')
 f.onsubmit=e=>{
 e.preventDefault()
 if(!validLink(field.value.trim())){field.setCustomValidity('Use a short Razorpay link from rzp.io or rzp.in with /i/, /l/ or /rpl/.');field.reportValidity();return}
 window.open(field.value.trim(),'_blank','noopener,noreferrer')
 }
 return
 }
 const app=index===3?'your UPI app':methods[index][0]
 const device=upiDevice(navigator)
 const mobile=device!=='desktop'
 const openLabel=['Open PhonePe','Open Google Pay','Open Paytm','Open a UPI app'][index]
 body.innerHTML=`<p>Pay the supplier directly with ${app}. Enter the details from your confirmed quote. These details stay on this device until you open a payment app.</p>
 <form id="upiForm" autocomplete="off">
 <label>Supplier name<input name="payee" required maxlength="60" placeholder="Name on the quote"></label>
 <label>Supplier UPI ID<input name="vpa" required maxlength="100" placeholder="supplier@bank" autocapitalize="none" spellcheck="false"></label>
 <label>Quoted amount (₹)<input name="amount" required inputmode="decimal" placeholder="0.00" maxlength="12"></label>
 ${mobile?`<p class="upiTip">Check the details above. Approve the payment only inside your UPI app.</p>
 <button type="submit" class="dark openUpi" value="app">${openLabel} ↗</button>
 <button type="submit" class="showQr" value="qr">Show QR code</button>`:
 '<button type="submit" class="dark" value="qr">Review &amp; show QR →</button>'}
 </form><div id="upiReview" hidden></div>`
 const f=byId('upiForm'),review=byId('upiReview')
 body.style.setProperty('--upi-accent',methods[index][1])
 for(const key of ['payee','vpa','amount']){
 const field=f.elements[key]
 field.value=saved[key]||''
 field.oninput=()=>field.setCustomValidity('')
 }
 f.onsubmit=e=>{
 e.preventDefault()
 const values=Object.fromEntries(new FormData(f))
 const result=upiDetails(values)
 if(result.error){const field=f.elements[result.key];field.setCustomValidity(localized(result.error));field.reportValidity();return}
 const launch=mobile&&e.submitter?.value==='app'
 const destination=appLink(result.uri,index,device,location.origin+location.pathname+'#upi-return')
 review.innerHTML=`<strong></strong><p id="recipient"></p><p>Check this UPI ID with the supplier. The name you entered is unverified.</p>
 <p class="upiTip" role=status ${launch?'':'hidden'}>Check your payment history before trying again.</p>
 <a class="launch openUpi">${openLabel} ↗</a>
 ${index!==3&&mobile?'<a class="anyUpi">Other UPI apps</a>':''}
 <p>Or scan with ${app} on another device.</p><div class="qrImage"></div>
 <p>If the app does not open, scan the QR code or use the supplier’s payment link. Your bank may restrict direct UPI payments.</p>
 <button type="button">Edit details</button>`
 review.querySelector('strong').textContent=result.amount.toLocaleString('en-IN',{style:'currency',currency:'INR'})
 byId('recipient').textContent=values.payee.trim()+' · '+values.vpa.trim()
 const link=review.querySelector('.launch')
 link.href=destination
 // Desktop users can scan the QR without invoking an unsupported URL scheme.
 link.hidden=!mobile
 const any=review.querySelector('.anyUpi')
 if(any)any.href=result.uri
 for(const a of review.querySelectorAll('a'))a.onclick=()=>{review.querySelector('.upiTip').hidden=false}
 review.querySelector('button').onclick=()=>{review.hidden=true;review.innerHTML='';f.hidden=false;f.elements.payee.focus()}
 f.hidden=true;review.hidden=false;d.scrollTop=0
 // Hand off during the original tap. Never initiate a second attempt automatically.
 if(launch)link.click()
 const qr=qrcode(0,'M')
 qr.addData(result.uri);qr.make()
 review.querySelector('.qrImage').innerHTML=qr.createSvgTag(4,16)
 }
}
function upiDetails({payee,vpa,amount}){
 payee=payee.trim();vpa=vpa.trim();amount=amount.trim().replace(/[०-९০-৯૦-૯௦-௯౦-౯]/g,c=>String((c.charCodeAt(0)-6)%16))
 if(!/^[\p{L}\p{M}\p{N} .&'()-]{2,60}$/u.test(payee)||!/[\p{L}]/u.test(payee))return {key:'payee',error:'Enter the supplier name from the quote.'}
 if(!/^[a-z0-9][a-z0-9._-]{1,79}@[a-z][a-z0-9.-]{1,39}$/i.test(vpa))return {key:'vpa',error:'Enter a UPI ID such as supplier@bank.'}
 if(!/^\d{1,9}(\.\d{1,2})?$/.test(amount)||Number(amount)<=0)return {key:'amount',error:'Enter a positive amount with up to two decimal places.'}
 return {amount:Number(amount),uri:'upi://pay?pa='+encodeURIComponent(vpa)+'&pn='+encodeURIComponent(payee)+'&am='+Number(amount).toFixed(2)+'&cu=INR'}
}
function upiDevice(nav){
 if(/Android/i.test(nav.userAgent)||nav.userAgentData?.platform==='Android')return 'Android'
 if(/iPhone|iPad|iPod/i.test(nav.userAgent)||(nav.platform==='MacIntel'&&nav.maxTouchPoints>1))return 'iOS'
 return 'desktop'
}
function appLink(uri,index,device,fallback){
 if(index===3)return uri
 const pkg=methods[index][2]
 if(pkg&&/Android/i.test(device)){
 const back=fallback?'S.browser_fallback_url='+encodeURIComponent(fallback)+';':''
 return uri.replace('upi://','intent://')+'#Intent;scheme=upi;package='+pkg+';'+back+'end'
 }
 if(/iOS|iPhone|iPad|iPod/i.test(device)){
 const scheme=['phonepe://pay','gpay://upi/pay','paytmmp://pay'][index]
 if(scheme)return uri.replace('upi://pay',scheme)
 }
 return uri
}
