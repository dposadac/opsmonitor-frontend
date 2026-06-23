import { describe, it, expect } from 'vitest'
import {
  eventToIncidentDraft,
  eventsToIncidentDrafts,
  eventToIncidentFromEventDraft,
} from '../eventToIncident'
import type { OpsEvent } from '@/shared/types'

const baseEvent: OpsEvent = {
  id: 'EVT-1',
  traceId: 'EVENT-0001',
  sourceApp: 'api-gateway',
  type: 'caida',
  description: 'El gateway dejó de responder',
  severity: 'critica',
  occurredAt: new Date('2026-06-22T10:00:00Z'),
}

describe('eventToIncidentDraft', () => {
  it('hereda la severidad y la app afectada desde el evento', () => {
    const draft = eventToIncidentDraft(baseEvent)
    expect(draft.affectedApp).toBe('api-gateway')
    expect(draft.severity).toBe('critica')
  })

  it('arranca el incidente abierto y sin responsable', () => {
    const draft = eventToIncidentDraft(baseEvent)
    expect(draft.status).toBe('abierto')
    expect(draft.assignee).toBe('')
  })

  it('genera un título legible con tipo y aplicación traducidos', () => {
    const draft = eventToIncidentDraft(baseEvent)
    expect(draft.title).toBe('Caída en API Gateway')
  })

  it('arrastra la descripción del evento y referencia su id como trazabilidad', () => {
    const draft = eventToIncidentDraft(baseEvent)
    expect(draft.description).toContain('El gateway dejó de responder')
    expect(draft.description).toContain('EVT-1')
  })
})

describe('eventsToIncidentDrafts', () => {
  it('genera un borrador por cada evento seleccionado, en orden', () => {
    const second: OpsEvent = { ...baseEvent, id: 'EVT-2', sourceApp: 'portal-web', type: 'error' }
    const drafts = eventsToIncidentDrafts([baseEvent, second])

    expect(drafts).toHaveLength(2)
    expect(drafts[0]?.description).toContain('EVT-1')
    expect(drafts[1]?.description).toContain('EVT-2')
    expect(drafts[1]?.title).toBe('Error en Portal Web')
  })

  it('devuelve una lista vacía cuando no hay eventos seleccionados', () => {
    expect(eventsToIncidentDrafts([])).toEqual([])
  })
})

describe('eventToIncidentFromEventDraft', () => {
  it('mapea el payload del backend (snake_case, enums en inglés)', () => {
    const draft = eventToIncidentFromEventDraft(baseEvent)
    expect(draft.affected_app).toBe('api-gateway')
    expect(draft.severity).toBe('critical')
    expect(draft.status).toBe('open')
  })

  it('pasa el id del evento seleccionado como idEvent', () => {
    const draft = eventToIncidentFromEventDraft(baseEvent)
    expect(draft.idEvent).toBe('EVT-1')
  })

  it('genera título legible, hereda la descripción y arranca sin responsable', () => {
    const draft = eventToIncidentFromEventDraft(baseEvent)
    expect(draft.title).toBe('Caída en API Gateway')
    expect(draft.description).toBe('El gateway dejó de responder')
    expect(draft.assignee).toBe('')
  })
})
