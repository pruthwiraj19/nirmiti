import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Theme, Button } from '@astryxdesign/core'
import { neutralTheme } from '@astryxdesign/theme-neutral'
import '@astryxdesign/theme-neutral/fonts.css'
import '@astryxdesign/core/astryx.css'
import '@astryxdesign/theme-neutral/theme.css'
import './redesign.css'
import { openPayment } from './payment.jsx'
import { renderLogin, unmountLogin } from './account.jsx'
import { showDialog } from './dialog.jsx'
import { openPlanner } from './planner.jsx'
import * as forms from './forms.jsx'

window.openAstryxPayment = openPayment
window.renderAstryxLogin = renderLogin
window.unmountAstryxLogin = unmountLogin
window.showAstryxDialog = showDialog
window.openAstryxPlanner = openPlanner
window.astryxForms = forms
window.dispatchEvent(new Event('nirmiti-ready'))
if (document.getElementById('auth')) window.login()

function House({ mode }) {
  const host = useRef(null)
  useEffect(() => {
    let dispose = () => {}, cancelled = false
    const load = mode === 'photo' ? import('./relief.js').then(module => module.mountRelief) : import('./scene.js').then(module => module.mountHouse)
    load.then(mount => {
      if (!cancelled) dispose = mount(host.current)
    }).catch(() => {})
    return () => { cancelled = true; dispose() }
  }, [mode])
  return <div className="house-scene" ref={host} />
}

const designs = [
  ['living.png', 'Living room with a sage green sofa', 'Living spaces'],
  ['dining.png', 'Dining area with timber furniture and artwork', 'Dining'],
  ['bedroom-green.png', 'Bedroom with botanical artwork and green accents', 'Bedrooms'],
  ['kitchen.png', 'Kitchen with sage green cabinets', 'Kitchens'],
  ['bedroom-peach.png', 'Bedroom with a peach upholstered headboard', 'Bedrooms'],
  ['living-detail.png', 'Living room media wall with timber detailing', 'Details'],
  ['kitchen-detail.png', 'Kitchen cabinetry and utility area', 'Kitchens'],
  ['bedroom-peach-front.png', 'Front view of the peach bedroom design', 'Bedrooms'],
  ['entry.png', 'Timber entry door and console', 'Entryways'],
]

function Portfolio() {
  return <section className="design-showcase" aria-labelledby="design-heading">
    <div className="design-heading"><div><span className="feature-kicker">DESIGNED FOR REAL LIFE</span>
      <h2 id="design-heading">Spaces with a story.</h2></div>
      <p>A closer look at the interiors and thoughtful details behind our designs.</p></div>
    <div className="design-grid">{designs.map(([file, alt, category], index) =>
      <figure className={index === 0 ? 'design-card design-card-featured' : 'design-card'} key={file}>
        <img src={'assets/designs/' + file} alt={alt} loading="lazy" />
        <figcaption><span>{category}</span><small>DESIGN VISUALISATION</small></figcaption>
      </figure>)}</div>
    <div className="tour-heading"><div><span className="feature-kicker">STEP INSIDE</span><h3>See the spaces in motion.</h3></div><p>Walk through interiors and discover the details that bring them to life.</p></div>
    <div className="design-tours">
      <figure><video controls preload="metadata" playsInline aria-label="Living and dining room video tour"><source src="assets/designs/living-tour.mp4?v=ambient-1" type="video/mp4" /></video><figcaption>Living &amp; dining <span>VIDEO TOUR</span></figcaption></figure>
      <figure><video controls preload="metadata" playsInline aria-label="Bedroom video tour"><source src="assets/designs/bedroom-tour.mp4?v=ambient-1" type="video/mp4" /></video><figcaption>A soft, considered bedroom <span>VIDEO TOUR</span></figcaption></figure>
    </div>
  </section>
}

function Feature() {
  const isEntry = !!document.getElementById('demo')
  const [houseMode, setHouseMode] = useState('photo')
  return <Theme theme={neutralTheme} mode="light"><div className="nirmiti-feature">
    <div className="feature-copy"><span className="feature-kicker">MADE FOR THE WAY YOU BUILD</span>
      <h2>A little planning.<br /><em>A place of your own.</em></h2>
      <p>From the first sketch to the final detail, make your next decision with confidence.</p>
      <Button variant="primary" label="Plan a home for free" onClick={() => isEntry ? window.startDemo('plan') : window.planner()} />
      <div className="feature-note"><span>01 / 03</span><span>YOUR HOME, YOUR JOURNEY</span></div>
    </div><div className="feature-visual"><House mode={houseMode} /><button className="scene-switch" onClick={() => setHouseMode(houseMode === 'photo' ? 'model' : 'photo')}>{houseMode === 'photo' ? 'View 3D concept' : 'View 3D photo'}</button><span className="scene-caption">{houseMode === 'photo' ? '3D PHOTO · DRAG TO EXPLORE' : '3D CONCEPT · DRAG TO ROTATE'} <b>↗</b></span></div>
  </div><Portfolio /></Theme>
}

const target = document.getElementById('nirmiti-feature')
if (target) createRoot(target).render(<Feature />)
