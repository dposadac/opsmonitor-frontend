import { describe, it, expect, vi, beforeEach } from 'vitest'
import type { Incident } from '@/shared/types'

// Mockeamos el servicio HTTP para probar solo la lógica del composable.
const getAll = vi.fn()
vi.mock('../../services/incident.service', () => ({
  incidentService: {
    getAll: () => getAll(),
  },
}))

import { useIncidents } from '../useIncidents'

function incident(partial: Partial<Incident>): Incident {
  return {
    id: 'INC-1',
    title: 'x',
    description: '',
    affectedApp: 'api-gateway',
    severity: 'alta',
    status: 'abierto',
    assignee: '',
    ...partial,
  }
}

describe('useIncidents', () => {
  beforeEach(() => {
    getAll.mockReset()
  })

  it('cuenta como abiertos los incidentes que no están resueltos', async () => {
    getAll.mockResolvedValue([
      incident({ id: 'A', status: 'abierto' }),
      incident({ id: 'B', status: 'en_progreso' }),
      incident({ id: 'C', status: 'resuelto' }),
    ])

    const { fetchIncidents, openCount, resolvedCount } = useIncidents()
    await fetchIncidents()

    expect(openCount.value).toBe(2)
    expect(resolvedCount.value).toBe(1)
  })

  it('expone el mensaje de error y deja loading en false cuando el servicio falla', async () => {
    getAll.mockRejectedValue(new Error('boom'))

    const { fetchIncidents, error, loading, incidents } = useIncidents()
    await fetchIncidents()

    expect(error.value).toBe('boom')
    expect(loading.value).toBe(false)
    expect(incidents.value).toEqual([])
  })
})
