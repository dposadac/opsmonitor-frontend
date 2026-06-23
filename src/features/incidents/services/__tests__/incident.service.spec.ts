import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { HttpClient } from '@/shared/api/http'
import { createIncidentService } from '../incident.service'
import { incidentEndpoints } from '../../constants/endpoints'

// Cliente HTTP simulado: aislamos la responsabilidad del servicio
// (componer método + endpoint + payload sobre el http inyectado).
function fakeHttp() {
  return {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  } as unknown as HttpClient
}

describe('incidentService', () => {
  let http: HttpClient
  let service: ReturnType<typeof createIncidentService>

  beforeEach(() => {
    http = fakeHttp()
    service = createIncidentService(http)
  })

  it('lista incidentes con GET sobre el endpoint de listado', () => {
    service.getAll()
    expect(http.get).toHaveBeenCalledWith(incidentEndpoints.list, undefined)
  })

  it('obtiene incidentes por id de evento incluyéndolo en la ruta', () => {
    service.getByEvent('EVT-1')
    expect(http.get).toHaveBeenCalledWith(incidentEndpoints.byEvent('EVT-1'))
  })

  it('crea un incidente con POST sobre el endpoint de creación enviando el payload', () => {
    const payload = {
      title: 'caída',
      description: 'cayó',
      affectedApp: 'api-gateway',
      severity: 'critica' as const,
      status: 'abierto' as const,
      assignee: 'ana',
    }
    service.create(payload)
    expect(http.post).toHaveBeenCalledWith(incidentEndpoints.create, payload)
  })

  it('genera un incidente desde un evento con POST enviando el payload con idEvent', () => {
    const payload = {
      title: 'Caída del checkout',
      description: 'string',
      affected_app: 'checkout-api',
      assignee: 'jdoe',
      severity: 'low',
      status: 'open',
      idEvent: '6a3a12a5e566ed7f3b8187ae',
    }
    service.createFromEvent(payload)
    expect(http.post).toHaveBeenCalledWith(incidentEndpoints.create, payload)
  })

  it('actualiza un incidente con PATCH sobre su id y un payload parcial', () => {
    service.update('INC-1', { status: 'resuelto' })
    expect(http.patch).toHaveBeenCalledWith(incidentEndpoints.update('INC-1'), { status: 'resuelto' })
  })
})
