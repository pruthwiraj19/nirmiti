import { test } from 'node:test'
import assert from 'node:assert/strict'
import { DatabaseSync } from 'node:sqlite'
import worker from '../worker.mjs'

test('account registration, sign in, project save and logout', async () => {
  const sqlite = new DatabaseSync(':memory:')
  const DB = { prepare(sql) {
    const statement = sqlite.prepare(sql)
    let args = []
    return {
      bind(...values) { args = values; return this },
      async first() { return statement.get(...args) ?? null },
      async run() { return { meta: { changes: Number(statement.run(...args).changes) } } },
    }
  } }
  const env = { DB, TWILIO_ACCOUNT_SID: 'test', TWILIO_AUTH_TOKEN: 'test', TWILIO_VERIFY_SERVICE_SID: 'test' }
  const fetchBefore = globalThis.fetch
  globalThis.fetch = async (url, options) => {
    assert.match(String(url), /^https:\/\/verify\.twilio\.com\//)
    const code = new URLSearchParams(options.body).get('Code')
    return Response.json(code ? { to: '+919876543210', status: code === '123456' ? 'approved' : 'pending', valid: code === '123456' } : { to: '+919876543210', status: 'pending' })
  }
  async function request(path, body, token = '') {
    const response = await worker.fetch(new Request('http://localhost/api/' + path, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token, 'CF-Connecting-IP': '127.0.0.1' }, body: JSON.stringify(body) }), env)
    return { status: response.status, body: await response.json() }
  }
  try {
    const registration = { fullName: 'Test User', town: 'Nashik', pin: '422001', phone: '9876543210', email: 'test@example.test', whatsapp: true }
    assert.equal((await request('register', registration)).body.pending, true)
    assert.equal((await request('register', { ...registration, otp: '000000' })).status, 400)
    const created = await request('register', { ...registration, otp: '123456' })
    assert.equal(created.status, 200)
    assert.equal(created.body.profile.whatsappConsent, true)
    assert.equal((await request('register', registration)).status, 409)
    assert.equal((await request('login', { user: registration.email, pw: 'wrong' })).status, 401)
    const loggedIn = await request('login', { user: registration.email, pw: created.body.code })
    assert.equal(loggedIn.status, 200)
    const token = loggedIn.body.token
    const saved = await request('save', { profile: { ...loggedIn.body.profile, nirmitiProject: '{"entries":[]}', email: 'changed@example.test' }, revision: 0 }, token)
    assert.deepEqual(saved.body, { revision: 1 })
    assert.equal((await request('save', { profile: loggedIn.body.profile, revision: 0 }, token)).status, 409)
    const preference = await request('preference', { whatsapp: false }, token)
    assert.equal(preference.body.profile.email, registration.email)
    assert.equal(preference.body.profile.whatsappConsent, false)
    assert.equal((await request('logout', {}, token)).status, 200)
    assert.equal((await request('save', { profile: loggedIn.body.profile, revision: 1 }, token)).status, 401)
  } finally { globalThis.fetch = fetchBefore; sqlite.close() }
})
