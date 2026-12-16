const searchForm=`<form id=searchSite><label>Village, town, city or PIN code<input id=searchTerm type=search placeholder="Try Nashik or 422001" autocomplete=off></label>
<p style="font-size:14px">Search by name in English or enter a PIN code.</p><div id=results aria-live=polite></div><details id=manual><summary>Enter location manually</summary>
<label>Village, town or city<input required name=town maxlength=65 pattern=".*\\S.*"></label>
<label>PIN code<input required name=pin inputmode=numeric pattern="[1-9][0-9]{5}" maxlength=6></label>
<button class=primary>Use this location →</button></details></form>`
let places
function setupSearch(done){
 if(window.astryxForms)return window.astryxForms.mountLocation(document.getElementById('searchSite'),done)
 const f=document.getElementById('searchSite'),q=f.querySelector('#searchTerm'),out=f.querySelector('#results')
 const numerals=s=>s.replace(/[०-९০-৯૦-૯௦-௯౦-౯]/g,c=>String((c.charCodeAt(0)-6)%16))
 const norm=s=>numerals(s).toLowerCase().replace(/aurangabad/g,'chhatrapatisambhajinagar').replace(/osmanabad/g,'dharashiv').replace(/nasik/g,'nashik').replace(/\s/g,'')
 function update(){
 const key=norm(q.value)
 out.replaceChildren()
 if(!places){out.textContent='Loading locations…';return}
 const list=key?places.filter(([n,d,p])=>norm(n+d+p).includes(key)).sort((a,b)=>Number(norm(b[0]).startsWith(key))-Number(norm(a[0]).startsWith(key))).slice(0,40):[['Nashik', 'Nashik',422001],['Pune','Pune',411001],['Kolhapur','Kolhapur',416001],['Chhatrapati Sambhajinagar','Chhatrapati Sambhajinagar',431001]]
 if(!list.length)out.textContent='No match. Check the spelling or enter your site manually.'
 for(const [town,district,pin] of list){
 const b=document.createElement('button');b.type='button';b.textContent=town+' · '+district+' · '+pin;b.onclick=()=>done(town,String(pin));out.append(b)
 }
 }
 f.elements.pin.oninput=()=>{f.elements.pin.value=numerals(f.elements.pin.value)}
 q.oninput=update
 q.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();out.querySelector('button')?.click()}}
 f.onsubmit=e=>{e.preventDefault();done(f.elements.town.value.trim(),f.elements.pin.value)}
 update()
 if(!places)fetch('places.json').then(r=>r.json()).then(a=>{places=a;update()}).catch(()=>out.textContent='Directory unavailable. Enter your site manually.')
}
