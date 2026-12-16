import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Theme, Dialog, Button, TextInput } from '@astryxdesign/core'
import { neutralTheme } from '@astryxdesign/theme-neutral'

const methods = ['PhonePe', 'Google Pay', 'Paytm', 'Other UPI apps', 'Cards & net banking']
const labels = ['Open PhonePe', 'Open Google Pay', 'Open Paytm', 'Open a UPI app']
let root

export function openPayment() {
  const previous = document.getElementById('d')
  if (previous?.open) previous.close()
  if (!root) {
    const container = document.createElement('div')
    document.body.append(container)
    root = createRoot(container)
  }
  root.render(<Theme theme={neutralTheme} mode="light"><Payment key={Date.now()} /></Theme>)
}

function Payment() {
  const [open, setOpen] = useState(true)
  const [method, setMethod] = useState(0)
  const [values, setValues] = useState({ payee: '', vpa: '', amount: '', link: '' })
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const mobile = window.upiDevice(navigator) !== 'desktop'
  const field = (key, label, placeholder, type = 'text') => <TextInput label={label} htmlName={key} type={type} value={values[key]} placeholder={placeholder} maxLength={{ payee: 60, vpa: 100, amount: 12 }[key]} inputMode={key === 'amount' ? 'decimal' : undefined} autoCapitalize={key === 'vpa' ? 'none' : undefined} hasSpellCheck={key === 'vpa' ? false : undefined} isRequired width="100%" onChange={value => { setValues({ ...values, [key]: value }); setError('') }} />
  function changeMethod(index) { setMethod(index); setResult(null); setError('') }
  function submit(event) {
    event.preventDefault()
    if (method === 4) {
      const link = values.link.trim()
      if (!window.validLink(link)) { setError('Use a short Razorpay link from rzp.io or rzp.in with /i/, /l/ or /rpl/.'); return }
      window.open(link, '_blank', 'noopener,noreferrer')
      return
    }
    const details = window.upiDetails(values)
    if (details.error) { setError(details.error); return }
    const destination = window.appLink(details.uri, method, window.upiDevice(navigator), location.origin + location.pathname + '#upi-return')
    const qr = window.qrcode(0, 'M'); qr.addData(details.uri); qr.make()
    setResult({ ...details, destination, svg: qr.createSvgTag(4, 16) })
    if (mobile && event.nativeEvent.submitter?.value === 'app') location.href = destination
  }
  return <Dialog isOpen={open} onOpenChange={setOpen} purpose="form" width={560} maxHeight="90dvh" aria-label="Pay a quote">
    <div className="payment-dialog"><div className="payment-heading"><h2>Pay a quote</h2><Button variant="ghost" label="Close" onClick={() => setOpen(false)} /></div>
      <div className="payment-methods" role="group" aria-label="Payment method">{methods.map((name, index) => <Button key={name} variant={method === index ? 'primary' : 'secondary'} label={name} aria-pressed={method === index} onClick={() => changeMethod(index)} />)}</div>
      {result ? <div className="payment-review"><strong>{result.amount.toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}</strong><p>{values.payee.trim()} · {values.vpa.trim()}</p><p>Check this UPI ID with the supplier. The name you entered is unverified.</p>
        {mobile && <a className="payment-launch" href={result.destination}>{labels[method]} ↗</a>}
        {mobile && method !== 3 && <a href={result.uri}>Other UPI apps</a>}
        <p>Or scan with {method === 3 ? 'your UPI app' : methods[method]} on another device.</p><div className="payment-qr" dangerouslySetInnerHTML={{ __html: result.svg }} />
        <p>Check your payment history before trying again. Nirmiti cannot confirm payment status.</p><Button variant="secondary" label="Edit details" onClick={() => setResult(null)} />
      </div> : <form onSubmit={submit} className="payment-form">
        {method === 4 ? <><p>Use a trusted supplier’s Razorpay payment link.</p>{field('link', 'Razorpay payment link', 'https://rzp.io/i/…', 'url')}</> : <><p>Enter the details from your confirmed quote. These details stay on this device until you open a payment app.</p>{field('payee', 'Supplier name', 'Name on the quote')}{field('vpa', 'Supplier UPI ID', 'supplier@bank')}{field('amount', 'Quoted amount (₹)', '0.00')}</>}
        {error && <p role="alert" className="error">{error}</p>}
        {method === 4 ? <Button type="submit" variant="primary" label="Continue to Razorpay ↗" /> : mobile ? <><button type="submit" value="app" className="dark">{labels[method]} ↗</button><button type="submit" value="qr">Show QR code</button></> : <Button type="submit" variant="primary" label="Review & show QR →" />}
      </form>}
      <p className="advice">Verify the recipient and amount before paying. Enter your PIN only in your UPI app. Keep your receipt as Nirmiti cannot confirm payment status.</p>
    </div>
  </Dialog>
}
