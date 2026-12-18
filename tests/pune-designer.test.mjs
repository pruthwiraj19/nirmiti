import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'
import { isPuneArea } from '../src/pune.js'

test('the interior designer form matches Pune city and district PIN codes', async () => {
  const locations = JSON.parse(await readFile(new URL('../web/places.json', import.meta.url), 'utf8'))
  assert.equal(isPuneArea('Pune', '411001', locations), true)
  assert.equal(isPuneArea('Baramati', '413102', locations), true)
  assert.equal(isPuneArea('Nashik', '422001', locations), false)
})

test('Pranav appears for Pune locations and disappears when the site changes', async () => {
  const html = await readFile(new URL('../web/home.html', import.meta.url), 'utf8')
  assert.match(html, /href="tel:\+918669480560"/)
  assert.match(html, /href="https:\/\/wa\.me\/918669480560\?/)
  const source = await readFile(new URL('../web/home.js', import.meta.url), 'utf8')
  const locations = JSON.parse(await readFile(new URL('../web/places.json', import.meta.url), 'utf8'))
  const panel = { hidden: true, querySelector: () => ({ pause() {} }) }
  const accountStore = { town: 'Pune', pin: '411001' }
  const context = { window: {}, accountStore, byId: () => panel, fetch: async () => ({ ok: true, json: async () => locations }) }
  vm.runInNewContext(source.slice(source.indexOf('let punePins='), source.indexOf('function filterShop')), context)
  assert.equal(panel.hidden, false)
  await new Promise(resolve => setImmediate(resolve))
  accountStore.town = 'Baramati'
  accountStore.pin = '413102'
  context.window.updatePuneDesigner()
  assert.equal(panel.hidden, false)
  accountStore.town = 'Nashik'
  accountStore.pin = '422001'
  context.window.updatePuneDesigner()
  assert.equal(panel.hidden, true)
})
