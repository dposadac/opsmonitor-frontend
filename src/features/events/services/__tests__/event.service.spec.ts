import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { HttpClient } from '@/shared/api/http'
import { Paginated } from '@/shared/api/pagination'
import { createEventService } from '../event.service'
import { eventEndpoints } from '../../constants/endpoints'

// Cliente HTTP simulado: verificamos que el servicio compone
// método + endpoint + payload sobre el http compartido inyectado.
function fakeHttp() {
  return {
    get: vi.fn().mockResolvedValue({ data: [], meta: {} }),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  } as unknown as HttpClient
}

describe('eventService', () => {
  let http: HttpClient
  let service: ReturnType<typeof createEventService>

  beforeEach(() => {
    http = fakeHttp()
    service = createEventService(http)
  })

  it('lista eventos con GET sobre el endpoint de listado', () => {
    service.getAll()
    expect(http.get).toHaveBeenCalledWith(eventEndpoints.list, undefined)
  })

  it('envía el payload como query params al listar', () => {
    service.getAll({ page: 1, limit: 20, originApplication: 'api-gateway' })
    expect(http.get).toHaveBeenCalledWith(eventEndpoints.list, {
      page: 1,
      limit: 20,
      originApplication: 'api-gateway',
    })
  })

  it('envuelve la respuesta { data, meta } en el model Paginated mapeando el DTO al dominio', async () => {
    const meta = {
      total: 1,
      page: 1,
      limit: 20,
      totalPages: 1,
      hasNextPage: false,
      hasPreviousPage: false,
    }
    const payload = {
      data: [
        {
          id: '6a385ab56ac4fa41e43d11e7',
          traceId: 'EVENT-0001',
          originApplication: 'App1',
          eventType: 'http.5xx',
          description: 'http.5xx',
          severity: 'critical',
          occurredAt: '2026-06-22T10:00:00Z',
        },
      ],
      meta,
    }
    vi.mocked(http.get).mockResolvedValueOnce(payload)

    const result = await service.getAll()

    expect(result).toBeInstanceOf(Paginated)
    expect(result.meta).toEqual(meta)
    expect(result.total).toBe(1)
    expect(result.isEmpty).toBe(false)
    expect(result.data[0]).toEqual({
      id: '6a385ab56ac4fa41e43d11e7',
      traceId: 'EVENT-0001',
      sourceApp: 'App1',
      type: 'http.5xx',
      description: 'http.5xx',
      severity: 'critica',
      occurredAt: new Date('2026-06-22T10:00:00Z'),
    })
  })

  it('crea un evento con POST mapeando el payload de dominio al DTO de la API', () => {
    const payload = {
      sourceApp: 'App1',
      type: 'http.5xx',
      description: 'http.5xx',
      severity: 'critica' as const,
      occurredAt: new Date('2026-06-21T21:34:53.881Z'),
    }
    service.create(payload)
    expect(http.post).toHaveBeenCalledWith(eventEndpoints.create, {
      applicationOrigin: 'App1',
      eventType: 'http.5xx',
      severity: 'critical',
      description: 'http.5xx',
      ocurredDate: '2026-06-21T21:34:53.881Z',
    })
  })

  it('actualiza un evento con PATCH sobre su id y un payload parcial', () => {
    service.update('EVT-1', { description: 'editado' })
    expect(http.patch).toHaveBeenCalledWith(eventEndpoints.update('EVT-1'), { description: 'editado' })
  })
})
