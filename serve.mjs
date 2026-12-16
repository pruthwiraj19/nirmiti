import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'

const bundle = readFileSync(new URL('./build/worker/server/index.js', import.meta.url))
const worker = (await import(`data:text/javascript;base64,${bundle.toString('base64')}`)).default
const port = Number(process.env.PORT || 4173)

createServer(async (incoming, outgoing) => {
  try {
    const body = []
    for await (const chunk of incoming) body.push(chunk)
    const request = new Request(`http://127.0.0.1:${port}${incoming.url}`, {
      method: incoming.method,
      headers: incoming.headers,
      ...(['GET', 'HEAD'].includes(incoming.method) ? {} : { body: Buffer.concat(body) }),
    })
    const response = await worker.fetch(request, {})
    outgoing.writeHead(response.status, Object.fromEntries(response.headers))
    outgoing.end(Buffer.from(await response.arrayBuffer()))
  } catch (error) {
    console.error(error)
    outgoing.writeHead(500)
    outgoing.end('Internal server error')
  }
}).listen(port, '127.0.0.1', () => console.log(`Nirmiti running at http://127.0.0.1:${port}`))
