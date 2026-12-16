import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Theme, TextInput, CheckboxInput, Button } from '@astryxdesign/core'
import { neutralTheme } from '@astryxdesign/theme-neutral'

let root
export function unmountLogin() { if (root) { root.unmount(); root = null } }
export function renderLogin(register = false) {
  unmountLogin()
  root = createRoot(document.getElementById('access'))
  root.render(<Theme theme={neutralTheme} mode="light"><Account initialRegister={register} /></Theme>)
}
const fields = [
  ['fullName', 'Full name', 'text', 'name', 90], ['town', 'Building location', 'text', 'address-level2', 80],
  ['pin', 'PIN code', 'text', 'postal-code', 6], ['phone', 'Contact number', 'tel', 'tel', 20], ['email', 'Email address', 'email', 'email', 254],
]
const empty = { fullName: '', town: '', pin: '', phone: '', email: '', user: '', pw: '', otp: '', whatsapp: false }
const valid = {
  fullName: value => /\p{L}/u.test(value.trim()) && value.trim().length <= 90,
  town: value => /[\p{L}\p{N}]/u.test(value.trim()) && value.trim().length <= 80,
  pin: value => /^[1-9]\d{5}$/.test(value.trim()),
  phone: value => /^(?:\+91|91|0)?[6-9]\d{9}$/.test(value.replace(/[ ()-]/g, '')),
  email: value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()) && value.trim().length <= 254,
}
const messages = { fullName: 'Enter your full name.', town: 'Enter your village, town or city.', pin: 'Enter a six-digit PIN code.', phone: 'Enter a valid 10-digit Indian mobile number.', email: 'Enter a valid email address.' }
const numerals = value => value.replace(/[०-९০-৯૦-૯௦-௯౦-౯]/g, c => String((c.charCodeAt(0) - 6) % 16))

function Account({ initialRegister }) {
  const [register, setRegister] = useState(initialRegister), [values, setValues] = useState(empty)
  const [enabled, setEnabled] = useState(false), [notice, setNotice] = useState('Checking SMS availability…')
  const [busy, setBusy] = useState(false), [error, setError] = useState(''), [errors, setErrors] = useState({})
  const [stage, setStage] = useState('form'), [code, setCode] = useState(''), [copied, setCopied] = useState(false), [waitUntil, setWaitUntil] = useState(0), [now, setNow] = useState(Date.now())
  const [places, setPlaces] = useState([]), [suggestions, setSuggestions] = useState([])
  const chosen = useRef('')
  useEffect(() => {
    if (!register) return
    let active = true
    window.mobileApi('sms-status').then(data => { if (active) { setEnabled(data.enabled); setNotice(data.enabled ? 'A mobile OTP is required to create your account.' : 'Registration is paused because SMS verification is unavailable. Please try again later or explore the demo.') } }).catch(() => { if (active) setNotice('Registration is paused because SMS verification is unavailable. Please try again later or explore the demo.') })
    fetch('places.json').then(r => r.json()).then(data => { if (active) setPlaces(data) }).catch(() => {})
    return () => { active = false }
  }, [register])
  useEffect(() => { if (stage !== 'otp' || now >= waitUntil) return; const timer = setTimeout(() => setNow(Date.now()), 1000); return () => clearTimeout(timer) }, [stage, waitUntil, now])
  function change(key, value) {
    if (key === 'pin' || key === 'phone' || key === 'otp') value = numerals(value)
    setValues(previous => ({ ...previous, [key]: value, ...(key === 'town' && chosen.current && value !== chosen.current ? { pin: '' } : {}) }))
    if (key === 'town') {
      if (chosen.current && value !== chosen.current) chosen.current = ''
      setSuggestions(value.trim().length < 2 ? [] : places.filter(([name]) => name.toLowerCase().startsWith(value.trim().toLowerCase())).slice(0, 6))
    }
    setErrors(previous => ({ ...previous, [key]: '' })); setError('')
  }
  function field(key, label, type, autoComplete, maxLength, placeholder = '') {
    return <div key={key}><TextInput label={label} type={type} htmlName={key} value={values[key]} onChange={value => change(key, value)} onBlur={() => { if (register && valid[key]) setErrors(old => ({ ...old, [key]: valid[key](values[key]) ? '' : messages[key] })) }} aria-invalid={errors[key] ? 'true' : undefined} aria-describedby={errors[key] ? key + 'Error' : undefined} autoComplete={autoComplete} maxLength={maxLength} placeholder={placeholder} isRequired width="100%" />{errors[key] && <span id={key + 'Error'} className="fieldHint" role="alert">{errors[key]}</span>}
      {key === 'town' && suggestions.length > 0 && <div id="results">{suggestions.map(([name,district,pin]) => <button type="button" key={name + pin} onClick={() => { chosen.current = name; setValues(old => ({ ...old, town: name, pin: String(pin) })); setSuggestions([]) }}>{name} · {district} · {pin}</button>)}</div>}
    </div>
  }
  function toggle() { setRegister(!register); setValues(empty); setErrors({}); setError(''); setStage('form'); setEnabled(false); setNotice('Checking SMS availability…') }
  async function submit(otp) {
    setBusy(true); setError('')
    try {
      const body = register ? { fullName: values.fullName, town: values.town, pin: values.pin, phone: values.phone, email: values.email, whatsapp: values.whatsapp, ...(otp ? { otp } : {}) } : { user: values.user, pw: values.pw }
      const data = await window.request(register ? 'register' : 'login', body)
      if (data.pending) { setStage('otp'); setWaitUntil(Date.now() + 60000); setNow(Date.now()); return }
      sessionStorage.token = data.token; sessionStorage.mode = 'user'; sessionStorage.workspace = JSON.stringify(data.profile); sessionStorage.revision = data.revision
      if (!register) { window.pickLocation('home', data.profile); return }
      setCode(data.code); setStage('code'); document.getElementById('tour').hidden = true
    } catch (err) { setError(err.message) } finally { setBusy(false) }
  }
  function handle(event) {
    event.preventDefault()
    if (register && stage === 'form') {
      const invalid = Object.fromEntries(Object.entries(valid).filter(([key, validate]) => !validate(values[key])).map(([key]) => [key, messages[key]]))
      if (Object.keys(invalid).length) { setErrors(invalid); event.currentTarget.elements.namedItem(Object.keys(invalid)[0])?.focus(); return }
    }
    submit(stage === 'otp' ? values.otp : undefined)
  }
  if (stage === 'code') return <div className="astryx-account"><h2>Your sign-in code</h2><p>Save this private code now. You will need it with your email to sign in again. It is shown only once and cannot be recovered.</p><code id="secret" data-original>{code}</code><Button variant="secondary" label={copied ? 'Copied' : 'Copy code'} onClick={async () => { try { await navigator.clipboard.writeText(code); setCopied(true) } catch { const range = document.createRange(); range.selectNodeContents(document.getElementById('secret')); window.getSelection().removeAllRanges(); window.getSelection().addRange(range) } }} /><Button variant="primary" label="Continue to my project →" onClick={() => location.replace('./home.html')} /></div>
  if (stage === 'otp') return <form className="astryx-account otpForm" onSubmit={handle}><h3>Verify mobile number</h3>{field('otp', 'Enter the one-time code sent by SMS.', 'text', 'one-time-code', 10)}{error && <p role="alert" className="error">{error}</p>}<Button type="submit" variant="primary" label="Verify and continue" isDisabled={busy} /><Button variant="secondary" label="Resend code" isDisabled={busy || now < waitUntil} onClick={() => submit()} /><Button variant="ghost" label="Back" onClick={() => { setStage('form'); setError('') }} /></form>
  return <div className="astryx-account"><span className="kicker">NIRMITI ACCOUNT</span><h2>{register ? 'Create your account' : 'Welcome back'}</h2><p>{register ? 'All five fields marked * are required.' : 'Sign in to continue planning your home.'}</p>
    <form id="auth" className={register ? 'registration' : ''} onSubmit={handle} noValidate={register}>
      {register && <p className="smsNotice" role="status">{notice}</p>}
      {register ? fields.map(([key,label,type,autoComplete,maxLength]) => field(key,label,type,autoComplete,maxLength)) : <>{field('user','Email or existing username','text','username',254)}{field('pw','Sign-in code or password','password','current-password',128)}</>}
      {register && <CheckboxInput label="I agree to receive WhatsApp updates from Nirmiti about my quotes, orders and consultations. Optional. I can withdraw consent in Settings." value={values.whatsapp} onChange={value => setValues(old => ({ ...old, whatsapp: value }))} />}
      {error && <p role="alert" className="error">{error}</p>}
      <Button className="account-submit" type="submit" variant="primary" label={register ? 'Send SMS code' : 'Sign in →'} isDisabled={busy || (register && !enabled)} />
    </form><Button variant="ghost" label={register ? 'Already registered? Sign in' : 'New to Nirmiti? Create account'} onClick={toggle} /><div className="divider">or</div><Button variant="secondary" label="Explore demo without signing in" onClick={() => { unmountLogin(); location.hash = 'demo' }} /></div>
}
