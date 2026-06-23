import { createHttp, type HttpClient, type QueryParams } from '@/shared/api/http'
import type { Incident } from '@/shared/types'
import { INCIDENTS_API_URL, incidentEndpoints } from '../constants/endpoints'

/** Payload de creación (el id lo asigna el backend). */
export type CreateIncidentPayload = Omit<Incident, 'id'>

/**
 * Payload para generar un incidente a partir de un evento concreto.
 * Coincide con el contrato del backend de incidentes (snake_case, enums en
 * inglés) e incluye `idEvent` para trazar el evento de origen.
 */
export interface CreateIncidentFromEventPayload {
  title: string
  description: string
  affected_app: string
  assignee: string
  severity: string
  status: string
  idEvent: string
}

/**
 * Servicio de la feature de incidentes. Inyecta el cliente HTTP compartido
 * (`http.ts`) configurado con la base URL del microservicio de incidentes.
 */
export function createIncidentService(http: HttpClient = createHttp(INCIDENTS_API_URL)) {
  return {
    /** Lista incidentes; el payload se envía como query params. */
    getAll: (payload?: QueryParams) => http.get<Incident[]>(incidentEndpoints.list, payload),
    /** Obtiene los incidentes asociados a un evento. */
    getByEvent: (eventId: string) => http.get<Incident[]>(incidentEndpoints.byEvent(eventId)),
    /** Crea un incidente. */
    create: (payload: CreateIncidentPayload) =>
      http.post<Incident>(incidentEndpoints.create, payload),
    /** Genera un incidente a partir de un evento (contrato con `idEvent`). */
    createFromEvent: (payload: CreateIncidentFromEventPayload) =>
      http.post<Incident>(incidentEndpoints.create, [payload]),
    /** Actualiza un incidente por id. */
    update: (id: string, payload: Partial<CreateIncidentPayload>) =>
      http.patch<Incident>(incidentEndpoints.update(id), payload),
  }
}

export const incidentService = createIncidentService()
