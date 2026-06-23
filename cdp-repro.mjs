// Driver CDP sin dependencias: reproduce el error al navegar a "Crear evento".
// Intercepta /api/events para devolver un array real de eventos.
const BASE = 'http://localhost:5199'

const target = await (await fetch('http://localhost:9222/json/new?' + encodeURIComponent('about:blank'), { method: 'PUT' })).json()
const ws = new WebSocket(target.webSocketDebuggerUrl)

let id = 0
const pending = new Map()
const send = (method, params = {}) =>
  new Promise((res) => {
    const mid = ++id
    pending.set(mid, res)
    ws.send(JSON.stringify({ id: mid, method, params }))
  })

const logs = []
const EVENTS = JSON.stringify([
  { id: 'EVT-1', sourceApp: 'api-gateway', type: 'error', description: 'x', severity: 'alta', occurredAt: '2026-06-20T10:00:00Z' },
  { id: 'EVT-2', sourceApp: 'portal-web', type: 'latencia', description: 'y', severity: 'media', occurredAt: '2026-06-21T11:00:00Z' },
  { id: 'EVT-3', sourceApp: 'app-movil', type: 'caida', description: 'z', severity: 'critica', occurredAt: '2026-06-22T12:00:00Z' },
])

ws.addEventListener('message', async (ev) => {
  const msg = JSON.parse(ev.data)
  if (msg.id && pending.has(msg.id)) {
    pending.get(msg.id)(msg.result)
    pending.delete(msg.id)
    return
  }
  if (msg.method === 'Fetch.requestPaused') {
    const { requestId, request } = msg.params
    if (request.url.includes('/api/events')) {
      const body = Buffer.from(EVENTS).toString('base64')
      await send('Fetch.fulfillRequest', {
        requestId,
        responseCode: 200,
        responseHeaders: [{ name: 'Content-Type', value: 'application/json' }],
        body,
      })
    } else {
      await send('Fetch.continueRequest', { requestId })
    }
  }
  if (msg.method === 'Runtime.exceptionThrown') {
    const d = msg.params.exceptionDetails
    logs.push('>>> EXCEPTION: ' + (d.exception?.description || d.text))
  }
  if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
    logs.push('>>> CONSOLE.ERROR: ' + msg.params.args.map((a) => a.description || a.value).join(' ').slice(0, 400))
  }
})

await new Promise((r) => (ws.onopen = r))
await send('Runtime.enable')
await send('Page.enable')
await send('Fetch.enable', { patterns: [{ urlPattern: '*' }] })

await send('Page.navigate', { url: BASE + '/eventos' })
await new Promise((r) => setTimeout(r, 3000))
logs.push('--- loaded /eventos, row count = ' + JSON.stringify(
  (await send('Runtime.evaluate', { expression: 'document.querySelectorAll("tbody tr").length', returnByValue: true })).result?.value,
))

await send('Runtime.evaluate', {
  expression: `(() => {
    const b = [...document.querySelectorAll('button')].find(x => /Crear evento/i.test(x.textContent));
    if (!b) return 'NO_BUTTON';
    b.click(); return 'CLICKED';
  })()`,
  returnByValue: true,
}).then((r) => logs.push('click: ' + JSON.stringify(r.result?.value)))

await new Promise((r) => setTimeout(r, 3000))
logs.push('--- after click, pathname = ' + (await send('Runtime.evaluate', { expression: 'location.pathname', returnByValue: true })).result?.value)

console.log(logs.join('\n'))
ws.close()
process.exit(0)
