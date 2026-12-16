import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import vm from 'node:vm'

test('payment links validate recipients and preserve the confirmed amount', async () => {
  const source = await readFile(new URL('../web/app.js', import.meta.url), 'utf8')
  const linkValidation = source.slice(source.indexOf('function validLink('), source.indexOf('function payment()'))
  const details = source.slice(source.indexOf('function upiDetails('))
  const api = vm.runInNewContext(`${linkValidation}\n${details}\n({ validLink, upiDetails, upiDevice, appLink })`)
  assert.equal(api.validLink('https://rzp.io/i/Abc123'), true)
  assert.equal(api.validLink('https://rzp.io.evil.test/i/Abc123'), false)
  assert.equal(api.upiDetails({ payee: 'Supplier', vpa: 'invalid', amount: '10' }).key, 'vpa')
  assert.equal(api.upiDetails({ payee: 'Supplier', vpa: 'supplier@bank', amount: '0' }).key, 'amount')
  assert.equal(api.upiDetails({ payee: 'Supplier', vpa: 'supplier@bank', amount: '10.001' }).key, 'amount')
  const result = api.upiDetails({ payee: 'Test Supplier', vpa: 'supplier@bank', amount: '१२३.४५' })
  assert.equal(result.amount, 123.45)
  assert.equal(result.uri, 'upi://pay?pa=supplier%40bank&pn=Test%20Supplier&am=123.45&cu=INR')
  assert.match(api.appLink(result.uri, 0, 'Android', 'https://example.test/return'), /^intent:\/\/pay\?.*package=com\.phonepe\.app;/)
  assert.match(api.appLink(result.uri, 1, 'iOS'), /^gpay:\/\/upi\/pay\?/)
  assert.equal(api.appLink(result.uri, 3, 'desktop'), result.uri)
})
