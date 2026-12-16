// Local test server: all account data stays in memory and Twilio is simulated.
import { createServer } from 'node:http'
import { DatabaseSync } from 'node:sqlite'
import worker from '../build/worker/server/index.js'

const sqlite = new DatabaseSync(':memory:')
const DB = { prepare(sql) {
  const statement = sqlite.prepare(sql)
  let args = []
  return { bind(...values) { args = values; return this }, async first() { return statement.get(...args) ?? null }, async run() { return { meta: { changes: Number(statement.run(...args).changes) } } } }
} }
const env = { DB, TWILIO_ACCOUNT_SID: 'test', TWILIO_AUTH_TOKEN: 'test', TWILIO_VERIFY_SERVICE_SID: 'test' }
globalThis.fetch = async (url, options) => {
  if (!String(url).startsWith('https://verify.twilio.com/')) throw new Error('External network disabled in test server')
  const body = new URLSearchParams(options.body), code = body.get('Code')
  return Response.json(code ? { to: body.get('To'), status: code === '123456' ? 'approved' : 'pending', valid: code === '123456' } : { to: body.get('To'), status: 'pending' })
}
createServer(async (incoming, outgoing) => {
  try {
    const chunks = []; for await (const chunk of incoming) chunks.push(chunk)
    const request = new Request('http://127.0.0.1:4175' + incoming.url, { method: incoming.method, headers: incoming.headers, ...(['GET', 'HEAD'].includes(incoming.method) ? {} : { body: Buffer.concat(chunks) }) })
    const response = await worker.fetch(request, env)
    outgoing.writeHead(response.status, Object.fromEntries(response.headers)); outgoing.end(Buffer.from(await response.arrayBuffer()))
  } catch (error) { console.error(error); outgoing.writeHead(500); outgoing.end('Test server error') }
}).listen(4175, '127.0.0.1', () => console.log('Test server: http://127.0.0.1:4175'))
