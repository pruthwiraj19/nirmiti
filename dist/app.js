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
const normal=s=>s.toLowerCase().replace(/²/g,'2').replace(/[^a-z0-9.]/g,'')
function matches(b){
 const terms=q.value.trim().split(/\s+/).map(normal)
 return b.ids.filter(i=>{
 const label=normal([...data[i].slice(0,3),cats[b.type],b.type===2?'TMT rebar':''].join(' '))
 return terms.every(word=>label.includes(word))
 })
}
let cart=JSON.parse(localStorage.nirmiti||'{}'),cat=0
const cats=['All','Cement','Steel','Electrical'],icons=['M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z','M6 3h12l-1 3q5 7 2 15H5Q2 13 7 6zM7 6h10M5 11h14M5 16h14','M3 4h18v4h-7v8h7v4H3v-4h7V8H3z','M14 2 4 14h7l-1 8 10-13h-7z']
function render(){
localStorage.nirmiti=JSON.stringify(cart)
count.textContent=Object.keys(cart).length
document.querySelector('nav').innerHTML=cats.map((c,i)=>`<button class="${cat===i?'active':''}" onclick="cat=${i};q.value='';render()"><svg viewBox="0 0 24 24"><path d="${icons[i]}"/></svg>${c}</button>`).join('')
grid.innerHTML=brands.map(b=>{
 const ids=matches(b)
 if((cat&&cat!==b.type)||!ids.length)return ''
 const samples=[...new Set(ids.map(i=>data[i][1].replace(b.name+' ','')))].slice(0,3)
 const label=q.value.trim()?'match':'option'
 return `<button class="card brand" onclick="browse(${b.id})"><span class=pic><img src="p${b.img}.jpg" alt=""></span><span class=info><strong>${cats[b.type]}</strong><span class=brandname>${b.name}</span><span class=sample>${samples.join(' · ')}</span><span class=explore>View ${ids.length} ${label}${ids.length===1?'':label==='match'?'es':'s'} <span>→</span></span></span></button>`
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
 show(b.name,`<p>${cats[b.type]} · ${ids.length} of ${b.ids.length} options</p>
 ${ids.length<b.ids.length?'<button class=edit onclick="browse('+id+',true)">Show full range →</button>':''}
 ${Array.from(groups,([name,variants])=>`<div class=family><h3>${name}</h3>${variants.map(i=>`<div class="row variant"><span>${data[i][2]}</span><button class="${cart[i]?'dark':''}" onclick="pick(${i},this)">${cart[i]?'✓ In basket':'+ Add'}</button></div>`).join('')}</div>`).join('')}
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
function show(title,body){d.innerHTML=`<div class=row><h2>${title}</h2><button aria-label="Close" onclick="d.close()">✕</button></div>${body}`;if(!d.open)d.showModal()}
function basket(){
let ids=Object.keys(cart)
show('Your basket',ids.length?'<button class=edit id=siteEdit onclick="locationForm(basket)"></button>'+ids.map(i=>`<div class="row item"><div>${data[i][1].startsWith(data[i][0])?"":data[i][0]+" · "}${data[i][1]}<br><small style="margin-top:6px;letter-spacing:0">${data[i][2]}</small></div><input type=number aria-label="Quantity" min=1 max=99999 value="${cart[i]}" onchange="this.value=cart[${i}]=Math.min(99999,Math.max(1,Math.floor(+this.value)));render()"><button aria-label="Remove" onclick="delete cart[${i}];render();basket()">✕</button></div>`).join('')+'<p>Share your list with a supplier to request current prices and delivery charges.</p><button class=orange onclick="shareList()">Share via WhatsApp ↗</button><button onclick="downloadList()">Download list ↓</button><button class=dark onclick="payment()">Pay a quote</button>':'<p>Your basket is empty.</p><button class=orange onclick="d.close();products.scrollIntoView()">Browse materials →</button>');if(ids.length)document.getElementById('siteEdit').textContent=siteName()+' · Edit'}
function list(){return 'Please quote these materials including delivery.\n'+(localStorage.town?'Site: '+siteName()+'\n':'')+Object.keys(cart).map(i=>cart[i]+' × '+data[i].slice(0,3).join(' · ')).join('\n')}
function shareList(){if(!localStorage.town)return locationForm(basket);window.open('https://wa.me/?text='+encodeURIComponent(list()),'_blank','noopener')}
function downloadList(){let a=document.createElement('a');a.href='data:text/plain;charset=utf-8,'+encodeURIComponent(list());a.download='Nirmiti-quote.txt';a.click()}
function calc(){show('Concrete volume','<p>Estimate concrete for a rectangular slab using dimensions from your engineer.</p><form onsubmit="event.preventDefault();result.textContent=(lengthM.value*widthM.value*depthMM.value/1000).toFixed(3)+\' m³ of concrete before wastage\'">'+['Length (m)','Width (m)','Thickness (mm)'].map((s,i)=>s+'<input required type=number min=0.001 step=any aria-label="'+s+'" id="'+['lengthM','widthM','depthMM'][i]+'">').join('')+'<button class=dark>Calculate volume</button><br><output id=result></output></form>')}
render()
const byId=id=>document.getElementById(id)
function siteName(){return localStorage.town?localStorage.town+' · '+localStorage.pin:'Set site location'}
function refreshPlace(){byId('place').textContent=siteName()}
refreshPlace()
function locationFields(){return '<div>Village, town or city<input name="town" aria-label="Village, town or city" maxlength="65" placeholder="e.g. Nashik" required pattern=".*\\S.*">Site PIN code<input aria-label="Site PIN code" name="pin" inputmode="numeric" pattern="[1-9][0-9]{5}" maxlength="6" placeholder="6 digits" required></div>'}
function fillSite(f){
 f.elements.town.value=localStorage.town||''
 f.elements.pin.value=localStorage.pin||''
}
function saveSite(f){
 localStorage.town=f.elements.town.value.trim()
 localStorage.pin=f.elements.pin.value
 refreshPlace()
}
function locationForm(next){
 show('Site location','<p>Saved on this device and included in quote requests. Suppliers confirm service availability.</p><form id="siteForm">'+locationFields()+'<button class=dark>Save location</button></form><button id="clearSite">Clear location</button>')
 const f=byId('siteForm')
 fillSite(f)
 f.onsubmit=e=>{e.preventDefault();saveSite(f);d.close();if(next)next()}
 byId('clearSite').onclick=()=>{localStorage.removeItem('town');localStorage.removeItem('pin');refreshPlace();d.close();if(next)next()}
}
const roles=['Civil engineer','Interior designer','Skilled labour']
const tasks=[['Site visit','Building plan','Cost estimate','Construction supervision'],['Home consultation','Kitchen design','Room layout','Full home interior'],['Mason','Electrician','Plumber','Carpenter','Painter','General labourer']]
function service(i){
 show(roles[i],`<p>Prepare a request for rates and availability. Choose your contact in WhatsApp.</p>
 <form id="job">Work required<select name="task" aria-label="Work required">${tasks[i].map(v=>'<option>'+v+'</option>').join('')}</select>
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
 const message=['Please confirm rates and availability for '+roles[i]+'.',v.task,v.workers?'Workers needed: '+v.workers:'',siteName(),'Preferred date: '+v.when,v.notes].filter(Boolean).join('\n')
 window.open('https://wa.me/?text='+encodeURIComponent(message),'_blank','noopener')
 }
}
function validLink(url){return /^https:\/\/(?:rzp\.io|rzp\.in)\/(?:i|l|rpl)\/[a-zA-Z0-9_-]+$/.test(url)}
function payment(){
 show('Pay a quote',`<p>Paste the Razorpay payment link from your supplier’s confirmed quote. Only use a link from a supplier you trust.</p>
 <form id="invoice">Razorpay payment link<input required type=url aria-label="Razorpay payment link" placeholder="https://rzp.io/i/…" name="link">
 <button class=dark>Continue to Razorpay ↗</button></form>
 <p>Verify the merchant name and amount on Razorpay before paying. Keep the receipt for your supplier. Nirmiti does not track payment status.</p>`)
 const f=byId('invoice'),field=f.elements.link
 field.oninput=()=>field.setCustomValidity('')
 f.onsubmit=e=>{
 e.preventDefault()
 if(!validLink(field.value.trim())){field.setCustomValidity('Use a short Razorpay payment link from rzp.io or rzp.in with /i/, /l/ or /rpl/.');field.reportValidity();return}
 window.open(field.value.trim(),'_blank','noopener,noreferrer')
 }
}
