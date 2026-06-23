import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { http, HttpError } from '../http'

// Stub de `fetch` para probar el wrapper HTTP sin red real.
const fetchMock = vi.fn()

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  })
}

describe('http', () => {
  beforeEach(() => {
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('construye la URL con base /api, serializa los query params y devuelve el JSON parseado', async () => {
    fetchMock.mockResolvedValue(jsonResponse([{ id: 'EVT-1' }]))

    const data = await http.get('/events', { app: 'api-gateway', vacio: undefined })

    const calledUrl = fetchMock.mock.calls[0]![0] as string
    expect(calledUrl).toContain('/api/events')
    expect(calledUrl).toContain('app=api-gateway')
    // Los valores undefined no deben aparecer en el query string.
    expect(calledUrl).not.toContain('vacio')
    expect(data).toEqual([{ id: 'EVT-1' }])
  })

  it('lanza un HttpError con el status cuando la respuesta no es ok', async () => {
    fetchMock.mockResolvedValue(
      new Response('no existe', { status: 404, statusText: 'Not Found' }),
    )

    const error = await http.get('/events/zzz').catch((e: unknown) => e)
    expect(error).toBeInstanceOf(HttpError)
    expect((error as HttpError).status).toBe(404)
  })

  it('en POST envía el body como JSON y fija el header Content-Type', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ id: 'EVT-9' }, 201))

    await http.post('/events', { type: 'error' })

    const options = fetchMock.mock.calls[0]![1] as RequestInit
    expect(options.method).toBe('POST')
    expect((options.headers as Record<string, string>)['Content-Type']).toBe('application/json')
    expect(JSON.parse(options.body as string)).toEqual({ type: 'error' })
  })
})
