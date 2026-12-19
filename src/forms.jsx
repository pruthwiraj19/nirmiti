import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Theme, Dialog, Button, TextInput, NumberInput, Selector, DateInput, CheckboxInput, Slider } from '@astryxdesign/core'
import { neutralTheme } from '@astryxdesign/theme-neutral'
import { renderDialog } from './dialog.jsx'
import { isPuneArea } from './pune.js'

let sequence = 0
const digit = s => s.replace(/[०-९০-৯૦-૯௦-௯౦-౯]/g,c=>String((c.charCodeAt(0)-6)%16))
const today = () => { const d=new Date(); return new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10) }
const options = values => values.map((label,i)=>({label,value:String(i)}))
const text = (label,value,onChange,extra={}) => <TextInput label={label} value={value} onChange={onChange} width="100%" {...extra} />
const number = (label,value,onChange,extra={}) => <NumberInput label={label} value={value} onChange={onChange} width="100%" hasClear {...extra} />
const btn = (label,onClick,variant='secondary') => <Button label={label} variant={variant} onClick={onClick} />
function mount(element, content) {
  const holder=document.createElement('div'); element.replaceWith(holder)
  const root=createRoot(holder); root.render(<Theme theme={neutralTheme} mode="light">{content}</Theme>)
  const observer=new MutationObserver(()=>{ if(!holder.isConnected){ observer.disconnect(); root.unmount() } })
  observer.observe(document.body,{childList:true,subtree:true})
}
function modal(title, child) { renderDialog(<Modal key={++sequence} title={title}>{child}</Modal>) }
function Modal({title,children}) {
  const [open,setOpen]=useState(true)
  return <Dialog id="d" isOpen={open} onOpenChange={setOpen} purpose="form" width={730} maxHeight="90dvh" aria-label={title}>
    <div className="astryx-form"><div className="payment-heading"><h2>{title}</h2>{btn('Close',()=>setOpen(false),'ghost')}</div>{children}</div>
  </Dialog>
}

export function mountLocation(form, done) { mount(form,<Location done={done}/>) }
function Location({done}) {
  const [query,setQuery]=useState(''),[town,setTown]=useState(''),[pin,setPin]=useState(''),[places,setPlaces]=useState(null),[error,setError]=useState('')
  useEffect(()=>{let active=true;fetch('places.json').then(r=>{if(!r.ok)throw Error();return r.json()}).then(p=>{if(active)setPlaces(p)}).catch(()=>{if(active){setPlaces([]);setError('Directory unavailable. Enter your site manually.')}});return()=>{active=false}},[])
  const norm=s=>digit(String(s)).toLowerCase().replace(/aurangabad/g,'chhatrapatisambhajinagar').replace(/osmanabad/g,'dharashiv').replace(/nasik/g,'nashik').replace(/\s/g,'')
  const key=norm(query), matches=!places?[]:key?places.filter(([n,d,p])=>norm(n+d+p).includes(key)).sort((a,b)=>Number(norm(b[0]).startsWith(key))-Number(norm(a[0]).startsWith(key))).slice(0,40):[['Nashik','Nashik',422001],['Pune','Pune',411001],['Kolhapur','Kolhapur',416001],['Chhatrapati Sambhajinagar','Chhatrapati Sambhajinagar',431001]]
  function manual(e){e.preventDefault();if(!town.trim()||!/^[1-9]\d{5}$/.test(pin)){setError('Enter your village or city and a six-digit PIN code.');return}done(town.trim(),pin)}
  return <div className="astryx-form" id="searchSite">{text('Village, town, city or PIN code',query,setQuery,{type:'search',placeholder:'Try Nashik or 422001',onKeyDown:e=>{if(e.key==='Enter'&&matches[0]){e.preventDefault();done(matches[0][0],String(matches[0][2]))}}})}<p>Search by name in English or enter a PIN code.</p><div id="results" aria-live="polite">{!places?'Loading locations…':matches.length?matches.map(([n,d,p])=><button type="button" key={n+d+p} onClick={()=>done(n,String(p))}>{n} · {d} · {p}</button>):'No match. Check the spelling or enter your site manually.'}</div>
    <details><summary>Enter location manually</summary><form onSubmit={manual}>{text('Village, town or city',town,setTown,{isRequired:true,maxLength:65})}{text('PIN code',pin,v=>setPin(digit(v)),{isRequired:true,inputMode:'numeric',maxLength:6})}{error&&<p role="alert">{error}</p>}<Button type="submit" variant="primary" label="Use this location →" /></form></details></div>
}

export function openBasket(props){modal('Your basket',<Basket {...props}/>)}
function Basket({items,site,onQuantity,onRemove,onEdit,onShare,onDownload,onPay,onBrowse}) {
  const [list,setList]=useState(items)
  function quantity(id,value){if(value==null)return;const n=Math.min(99999,Math.max(1,Math.floor(value)));onQuantity(id,n);setList(old=>old.map(item=>item.id===id?{...item,quantity:n}:item))}
  return <>{list.length?<><Button label={site+' · Edit'} onClick={onEdit} variant="ghost"/>{list.map(item=><div className="basket-item" key={item.id}><div>{item.name}<br/><small>{item.size}</small></div>{number('Quantity',item.quantity,v=>quantity(item.id,v),{min:1,max:99999,isIntegerOnly:true,isRequired:true})}{btn('Remove',()=>{onRemove(item.id);setList(old=>old.filter(x=>x.id!==item.id))},'ghost')}</div>)}<p>Share your list with a supplier to request current prices and delivery charges.</p>{btn('Share via WhatsApp ↗',onShare,'primary')}{btn('Download list ↓',onDownload)}{btn('Pay a quote',onPay)}</>:<><p>Your basket is empty.</p>{btn('Browse materials →',onBrowse,'primary')}</>}</>
}
export function openCalculator(){modal('Concrete volume',<Calculator/>)}
function Calculator(){const [values,setValues]=useState([null,null,null]),[result,setResult]=useState(null);return <><p>Estimate concrete for a rectangular slab using dimensions from your engineer.</p><form onSubmit={e=>{e.preventDefault();if(values.every(v=>v!=null&&v>=.001))setResult((values[0]*values[1]*values[2]/1000).toFixed(3))}}>{['Length (m)','Width (m)','Thickness (mm)'].map((label,i)=>number(label,values[i],v=>setValues(old=>old.map((x,j)=>i===j?v:x)),{key:label,min:.001,isRequired:true}))}<Button type="submit" variant="primary" label="Calculate volume"/>{result!==null&&<output>{result} m³ of concrete before wastage</output>}</form></>}

export function mountQuantity(form, props){mount(form,<Quantity {...props}/>)}
function Quantity({initial,inBasket,onAdd,onQuote}){const [qty,setQty]=useState(initial),[price,setPrice]=useState(null);return <form onSubmit={e=>{e.preventDefault();if(qty>=1&&qty<=99999)onAdd(qty)}}><div className="duo">{number('Quantity',qty,setQty,{min:1,max:99999,isIntegerOnly:true,isRequired:true})}{number('Supplier price per unit (₹)',price,setPrice,{min:.01,max:9999999,step:.01,isOptional:true})}</div><p>{price>0&&qty>0?'Estimated subtotal '+(qty*price).toLocaleString('en-IN',{style:'currency',currency:'INR'}):'Enter a quoted unit price to calculate your subtotal.'}</p><Button type="submit" variant="primary" label={inBasket?'Update basket':'Add to basket'}/>{btn('Request bulk quote ↗',()=>{if(qty>=1&&qty<=99999)onQuote(qty)})}</form>}
export function mountFeedback(form,onSubmit){mount(form,<Feedback onSubmit={onSubmit}/>)}
function Feedback({onSubmit}){const [value,setValue]=useState('');return <form onSubmit={e=>{e.preventDefault();if(value.trim())onSubmit(value)}}>{text('What helped with your project?',value,setValue,{isRequired:true,maxLength:500})}<p>Choose your contact on WhatsApp. Sending feedback does not publish it.</p><Button type="submit" variant="primary" label="Share on WhatsApp ↗"/></form>}
export function mountCompare(form,labels,update){mount(form,<Compare labels={labels} update={update}/>)}
function Compare({labels,update}){const [values,setValues]=useState(['0','1']);return <div className="duo">{values.map((value,i)=><Selector key={i} label={'Product '+(i+1)} options={options(labels)} value={value} onChange={v=>{const next=values.map((x,j)=>i===j?v:x);setValues(next);update(next)}} width="100%" />)}</div>}
export function mountRecord(form,labels,submit){mount(form,<Record labels={labels} submit={submit}/>)}
function Record({labels,submit}){const [kind,setKind]=useState('0'),[day,setDay]=useState(today()),[detail,setDetail]=useState(''),[cost,setCost]=useState(null);return <form onSubmit={e=>{e.preventDefault();if(!day||!detail.trim()||(kind==='0'&&!(cost>0)))return;submit({kind,day,text:detail,cost:kind==='0'?String(cost):''})}}><div className="duo"><Selector label="Record type" options={options(labels)} value={kind} onChange={setKind}/><DateInput label="Date" value={day} onChange={setDay} isRequired/></div>{text('Details',detail,setDetail,{isRequired:true,maxLength:140})}{kind==='0'&&number('Expense (₹)',cost,setCost,{isRequired:true,min:.01,max:999999999,step:.01})}<Button type="submit" variant="primary" label="Add record"/></form>}
export function mountProgress(element,value,update){mount(element,<Progress initial={value} update={update}/>)}
function Progress({initial,update}){const [value,setValue]=useState(initial);return <Slider label="Construction progress" min={0} max={100} value={value} onChange={v=>{setValue(v);update(v)}} formatValue={v=>v+'%'} />}

export function openService(props){modal(props.title,<Service {...props}/>)}
function Service({title,tasks,site,isLabour,isInterior,onSubmit}) {
  const [task,setTask]=useState('0'),[workers,setWorkers]=useState(1),[town,setTown]=useState(site.town||''),[pin,setPin]=useState(site.pin||''),[when,setWhen]=useState(undefined),[notes,setNotes]=useState(''),[error,setError]=useState('')
  const [choosing,setChoosing]=useState(isInterior),[places,setPlaces]=useState([])
  useEffect(()=>{if(!isInterior)return;let active=true;fetch('places.json').then(r=>{if(!r.ok)throw Error();return r.json()}).then(p=>{if(active)setPlaces(p)}).catch(()=>{});return()=>{active=false}},[isInterior])
  return <>
    {isInterior&&<div className="service-area"><h3>Find an interior designer in your area</h3>{choosing?<Location done={(name,code)=>{setTown(name);setPin(code);setChoosing(false)}}/>:<p>Selected area: {town} · {pin} {btn('Change area',()=>setChoosing(true),'ghost')}</p>}
      {isPuneArea(town,pin,places)&&<div className="designer-feature"><div><small>Interior designer · Pune</small><h3>Pranav</h3><p>Explore an interior design project in this 55-second video.</p><p>Contact: <a href="tel:+918669480560">+91 86694 80560</a></p><a className="designer-contact" href="https://wa.me/918669480560?text=Hello%20Pranav%2C%20I%20found%20your%20profile%20on%20Nirmiti%20and%20would%20like%20to%20discuss%20an%20interior%20design%20project%20in%20Pune." target="_blank" rel="noopener noreferrer">Message Pranav on WhatsApp →</a></div><video controls playsInline preload="metadata" aria-label="Interior design project video for Pranav"><source src="assets/designs/pranav-pune-tour.mp4?v=ambient-1" type="video/mp4"/>Your browser does not support video playback.</video></div>}
    </div>}
    <p>Request availability and confirm any fees for follow-up work. Choose your contact in WhatsApp.</p><form onSubmit={e=>{e.preventDefault();if(!town.trim()||!/^[1-9]\d{5}$/.test(pin)||!when||when<today()||(isLabour&&!(workers>=1&&workers<=500))){setError('Check the site, PIN code, date and number of workers.');return}onSubmit({task:tasks[Number(task)],workers:isLabour?workers:'',town:town.trim(),pin,when,notes})}}><Selector label="Work required" options={options(tasks)} value={task} onChange={setTask}/>{isLabour&&number('Workers needed',workers,setWorkers,{min:1,max:500,isIntegerOnly:true,isRequired:true})}{text('Village, town or city',town,setTown,{isRequired:true,maxLength:65})}{text('Site PIN code',pin,v=>setPin(digit(v)),{isRequired:true,inputMode:'numeric',maxLength:6})}<DateInput label="Preferred date" value={when} onChange={setWhen} min={today()} isRequired/>{text('Project notes (optional)',notes,setNotes,{maxLength:300})}{error&&<p role="alert">{error}</p>}<Button type="submit" variant="primary" label="Share request via WhatsApp ↗"/></form>
  </>
}

export function openSettings(props){modal('Settings',<Settings {...props}/>)}
function Settings({profile,call,onSaved}){const [consent,setConsent]=useState(profile.whatsappConsent===true),[status,setStatus]=useState(''),[stage,setStage]=useState('settings'),[otp,setOtp]=useState(''),[busy,setBusy]=useState(false),[wait,setWait]=useState(0),[now,setNow]=useState(Date.now()),[enabled,setEnabled]=useState(false)
  useEffect(()=>{if(profile.phone&&!profile.verifiedAt)Promise.resolve().then(()=>call('sms-status',{})).then(r=>setEnabled(r.enabled)).catch(()=>setEnabled(false))},[])
  useEffect(()=>{if(stage!=='otp'||now>=wait)return;const timer=setTimeout(()=>setNow(Date.now()),1000);return()=>clearTimeout(timer)},[stage,wait,now])
  async function send(path,body){setBusy(true);setStatus('');try{const data=await call(path,body);if(data.pending){setStage('otp');setWait(Date.now()+60000);setNow(Date.now());return}onSaved(data);setStage('settings');setStatus(path==='verify'?'Mobile verified':'Preference saved')}catch(e){setStatus(e.message)}finally{setBusy(false)}}
  return <>{stage==='settings'?<><p>{profile.verifiedAt?'Mobile verified':'Mobile unverified'}</p>{profile.phone&&!profile.verifiedAt&&(enabled?btn('Send SMS code',()=>send('verify',{}),'primary'):<p>SMS verification is unavailable. Your number will remain unverified.</p>)}<form onSubmit={e=>{e.preventDefault();send('preference',{whatsapp:consent})}}><CheckboxInput label="I agree to receive WhatsApp updates from Nirmiti about my quotes, orders and consultations. Optional. I can withdraw consent in Settings." value={consent} onChange={setConsent}/><Button type="submit" variant="primary" label="Save preference" isDisabled={busy}/></form></>:<form onSubmit={e=>{e.preventDefault();send('verify',{otp})}}><h3>Verify mobile number</h3>{text('Enter the one-time code sent by SMS.',otp,v=>setOtp(digit(v)),{isRequired:true,maxLength:10,inputMode:'numeric',autoComplete:'one-time-code'})}<Button type="submit" variant="primary" label="Verify and continue" isDisabled={busy}/><Button variant="secondary" label="Resend code" isDisabled={busy||now<wait} onClick={()=>send('verify',{})}/>{btn('Back',()=>setStage('settings'),'ghost')}</form>}{status&&<p role="status">{status}</p>}</>
}
