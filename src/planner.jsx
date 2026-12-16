import React, { useState } from 'react'
import { Dialog, NumberInput, Selector, TextInput, Button } from '@astryxdesign/core'
import { renderDialog } from './dialog.jsx'

const units = ['Cement · 50 kg bags', 'Reinforcement · kg', 'Bricks · pieces', 'Sand · ft³', 'Aggregate · ft³']
const factors = [.4, 4, 8, 1.8, 1.35], rates = [1550, 1900, 2450]
let sequence = 0
export function openPlanner(initial, boq, onSubmit) { renderDialog(<Planner key={'planner-' + ++sequence} initial={initial} boq={boq} onSubmit={onSubmit} />) }
function Planner({ initial, boq, onSubmit }) {
  const [open, setOpen] = useState(true)
  const [values, setValues] = useState(() => ({ ...initial, area:Number(initial.area), floors:Number(initial.floors), rate:Number(initial.rate), budget:initial.budget ? Number(initial.budget) : null, tier:String(initial.tier), ...Object.fromEntries(factors.map((v,i)=>['factor'+i, Number(initial['factor'+i] ?? v)])) }))
  const set = (key, value) => setValues(old => ({ ...old, [key]: value }))
  function number(key, label, min, max, step = 1, optional = false) {
    return <NumberInput key={key} label={label} htmlName={key} value={values[key]} hasClear isRequired={!optional} isOptional={optional} min={min} max={max} step={step} isIntegerOnly={step===1} onChange={value => set(key,value)} width="100%" />
  }
  function submit(event) {
    event.preventDefault()
    if (['area','floors','rate',...factors.map((_,i)=>'factor'+i)].some(key => values[key] == null)) return
    setOpen(false); onSubmit(values)
  }
  return <Dialog id="d" isOpen={open} onOpenChange={setOpen} purpose="form" width={730} maxHeight="90dvh" aria-label={boq ? 'Bill of quantities' : 'Plan my home'}>
    <div className="astryx-planner"><div className="payment-heading"><h2>{boq ? 'Bill of quantities' : 'Plan my home'}</h2><Button label="Close" variant="ghost" onClick={() => setOpen(false)} /></div>
      <form id="planForm" onSubmit={submit}><div className="duo">
        {number('area','Built-up area per floor (sq ft)',1,100000)}{number('floors','Number of equal floors',1,10)}
        <Selector label="Finish package" htmlName="tier" options={['Economy','Standard','Premium'].map((label,i)=>({ label, value:String(i) }))} value={values.tier} onChange={tier => setValues(old => ({ ...old, tier, rate:rates[Number(tier)] }))} width="100%" />
        {number('rate','Rate per sq ft (₹)',1,100000)}{number('budget','Budget (₹, optional)',1,99999999999,1,true)}
        <TextInput label="Village or city" value={values.city} htmlName="city" maxLength={70} onChange={value => set('city',value)} width="100%" />
      </div><p className="advice">Sample rates include materials and labour. Land, permissions, professional fees and taxes are excluded. Use your local quote.</p>
      <details open={boq || undefined}><summary>Material assumptions per sq ft</summary><p>Edit these rough allowances with your engineer. Quantities are included in the cost estimate.</p><div className="duo">{units.map((unit,i)=>number('factor'+i,unit,0,500,.001))}</div></details>
      <Button type="submit" variant="primary" className="planner-submit" label="Calculate estimate →" />
      </form>
    </div>
  </Dialog>
}
