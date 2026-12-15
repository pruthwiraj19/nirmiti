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
let cart=JSON.parse(localStorage.nirmiti||'{}'),cat=0
const cats=['All','Cement','Steel','Electrical'],icons=['M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z','M6 3h12l-1 3q5 7 2 15H5Q2 13 7 6zM7 6h10M5 11h14M5 16h14','M3 4h18v4h-7v8h7v4H3v-4h7V8H3z','M14 2 4 14h7l-1 8 10-13h-7z']
function render(){
localStorage.nirmiti=JSON.stringify(cart)
count.textContent=Object.keys(cart).length
document.querySelector('nav').innerHTML=cats.map((c,i)=>`<button class="${cat===i?'active':''}" onclick="cat=${i};q.value='';render()"><svg viewBox="0 0 24 24"><path d="${icons[i]}"/></svg>${c}</button>`).join('')
grid.innerHTML=data.map(([brand,name,size,img],i)=>{
let type=img<3?1:img===3?2:3
if(cat&&type!==cat||!q.value.toLowerCase().trim().split(/\s+/).every(s=>[brand,name,size,cats[type],type===2?'TMT rebar':''].join(' ').toLowerCase().includes(s)))return ''
return `<div class=card><div class=pic><img src="p${img}.jpg" alt="${name}"></div><div class=info><strong>${brand}</strong><h3>${name}</h3><p>${size}</p><button onclick="add(${i})">${cart[i]?'✓ In basket':'＋ Add to basket'}</button></div></div>`
}).join('')||'<p>No matches. Try another brand or material.</p>'}
q.oninput=()=>{cat=0;render();if(q.value)window.scrollTo(0,products.offsetTop-document.querySelector("header").offsetHeight)}
function add(i){if(cart[i])return basket();cart[i]=1;render()}
function show(title,body){d.innerHTML=`<div class=row><h2>${title}</h2><button aria-label="Close" onclick="d.close()">✕</button></div>${body}`;if(!d.open)d.showModal()}
function basket(){
let ids=Object.keys(cart)
show('Your basket',ids.length?ids.map(i=>`<div class="row item"><div>${data[i][1]}<br><small style="margin-top:6px;letter-spacing:0">${data[i][2]}</small></div><input type=number aria-label="Quantity" min=1 max=99999 value="${cart[i]}" onchange="this.value=cart[${i}]=Math.min(99999,Math.max(1,Math.floor(+this.value)));render()"><button aria-label="Remove" onclick="delete cart[${i}];render();basket()">✕</button></div>`).join('')+'<p>Share your list with a supplier to request current prices and delivery charges.</p><button class=orange onclick="shareList()">Share via WhatsApp ↗</button><button onclick="downloadList()">Download list ↓</button>':'<p>Your basket is empty.</p><button class=orange onclick="d.close();products.scrollIntoView()">Browse materials →</button>')}
function list(){return 'Please quote these materials including delivery.\n'+Object.keys(cart).map(i=>cart[i]+' × '+data[i].slice(0,3).join(' · ')).join('\n')}
function shareList(){window.open('https://wa.me/?text='+encodeURIComponent(list()),'_blank','noopener')}
function downloadList(){let a=document.createElement('a');a.href='data:text/plain;charset=utf-8,'+encodeURIComponent(list());a.download='Nirmiti-quote.txt';a.click()}
function calc(){show('Concrete volume','<p>Estimate concrete for a rectangular slab using dimensions from your engineer.</p><form onsubmit="event.preventDefault();result.textContent=(lengthM.value*widthM.value*depthMM.value/1000).toFixed(3)+\' m³ of concrete before wastage\'">'+['Length (m)','Width (m)','Thickness (mm)'].map((s,i)=>s+'<input required type=number min=0.001 step=any aria-label="'+s+'" id="'+['lengthM','widthM','depthMM'][i]+'">').join('')+'<button class=dark>Calculate volume</button><br><output id=result></output></form>')}
render()
