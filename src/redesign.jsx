import React, { useEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { Theme, Button } from '@astryxdesign/core'
import { neutralTheme } from '@astryxdesign/theme-neutral'
import '@astryxdesign/theme-neutral/fonts.css'
import '@astryxdesign/core/astryx.css'
import '@astryxdesign/theme-neutral/theme.css'
import './redesign.css'

function House() {
  const host = useRef(null)
  useEffect(() => {
    let dispose = () => {}, cancelled = false
    import('./scene.js').then(({ mountHouse }) => {
      if (!cancelled) dispose = mountHouse(host.current)
    }).catch(() => {})
    return () => { cancelled = true; dispose() }
  }, [])
  return <div className="house-scene" ref={host} />
}

function Feature() {
  const isEntry = !!document.getElementById('demo')
  return <Theme theme={neutralTheme} mode="light"><div className="nirmiti-feature">
    <div className="feature-copy"><span className="feature-kicker">MADE FOR THE WAY YOU BUILD</span>
      <h2>A little planning.<br /><em>A place of your own.</em></h2>
      <p>From the first sketch to the final detail, make your next decision with confidence.</p>
      <Button variant="primary" label="Plan a home for free" onClick={() => isEntry ? window.startDemo('plan') : window.planner()} />
      <div className="feature-note"><span>01 / 03</span><span>YOUR HOME, YOUR JOURNEY</span></div>
    </div><div className="feature-visual"><House /><span className="scene-caption">A HOME BEGINS WITH AN IDEA <b>↗</b></span></div>
  </div></Theme>
}

const target = document.getElementById('nirmiti-feature')
if (target) createRoot(target).render(<Feature />)
