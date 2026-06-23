import type { BusinessSeverity, OpsEvent } from '@/shared/types'
import type {
  CreateIncidentPayload,
  CreateIncidentFromEventPayload,
} from '@/features/incidents/services/incident.service'
import { applicationOptions, eventTypeOptions, labelOf } from '@/shared/constants/options'

/** Severidad de negocio (es) → severidad del contrato del backend (en). */
export const severityToApi: Record<BusinessSeverity, string> = {
  baja: 'low',
  media: 'medium',
  alta: 'high',
  critica: 'critical',
}

/**
 * Convierte un evento operativo en el borrador de un incidente.
 * Hereda app y severidad, arranca el incidente abierto/sin responsable y
 * deja el id del evento como referencia de trazabilidad en la descripción.
 */
export function eventToIncidentDraft(event: OpsEvent): CreateIncidentPayload {
  const typeLabel = labelOf(eventTypeOptions, event.type)
  const appLabel = labelOf(applicationOptions, event.sourceApp)

  return {
    title: `${typeLabel} en ${appLabel}`,
    description: `${event.description}\n\nGenerado desde el evento ${event.id}.`,
    affectedApp: event.sourceApp,
    severity: event.severity,
    status: 'abierto',
    assignee: '',
  }
}

/** Borradores de incidente para un lote de eventos (acción "Generar incidentes"). */
export function eventsToIncidentDrafts(events: OpsEvent[]): CreateIncidentPayload[] {
  return events.map(eventToIncidentDraft)
}

/**
 * Borrador del payload para generar un incidente desde un evento puntual.
 * Sigue el contrato del backend (snake_case, enums en inglés) e incluye
 * `idEvent` con el id del evento seleccionado.
 */
export function eventToIncidentFromEventDraft(event: OpsEvent): CreateIncidentFromEventPayload {
  const typeLabel = labelOf(eventTypeOptions, event.type)
  const appLabel = labelOf(applicationOptions, event.sourceApp)

  return {
    title: `${typeLabel} en ${appLabel}`,
    description: event.description,
    affected_app: event.sourceApp,
    assignee: '',
    severity: severityToApi[event.severity],
    status: 'open',
    idEvent: event.id,
  }
}
