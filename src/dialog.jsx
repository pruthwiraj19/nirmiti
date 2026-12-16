import React, { useState } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { Theme, Dialog } from '@astryxdesign/core'
import { neutralTheme } from '@astryxdesign/theme-neutral'

let root, sequence = 0
export function showDialog(title, body) {
  renderDialog(<Content key={++sequence} title={title} body={body} />)
}
export function renderDialog(content) {
  if (!root) {
    document.getElementById('d').remove()
    const container = document.createElement('div')
    document.body.append(container)
    root = createRoot(container)
  }
  flushSync(() => root.render(<Theme theme={neutralTheme} mode="light">{content}</Theme>))
}
function Content({ title, body }) {
  const [open, setOpen] = useState(true)
  return <Dialog id="d" isOpen={open} onOpenChange={setOpen} onClose={() => setOpen(false)} purpose="form" width={730} maxHeight="90dvh" aria-label={title}>
    <div dangerouslySetInnerHTML={{ __html: `<div class="row"><h2>${title}</h2><button aria-label="Close" onclick="d.close()">✕</button></div>${body}` }} />
  </Dialog>
}
