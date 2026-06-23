/**
 * Configuración de la API de Incidentes: base URL (solo host, vía variable de
 * entorno) y endpoints centralizados —con su path /api/incidents— que consume
 * `incident.service`.
 */

/** Base URL (host) del microservicio de incidentes. */
export const INCIDENTS_API_URL = import.meta.env.VITE_INCIDENTS_API_URL ?? 'http://localhost:3002/'

/** Endpoints de incidentes relativos a {@link INCIDENTS_API_URL}. */
export const incidentEndpoints = {
  /** Listado de incidentes. */
  list: '/api/incidents',
  /** Creación de un incidente. */
  create: '/api/incidents',
  /** Incidentes asociados a un evento. */
  byEvent: (eventId: string) => `/api/incidents/${eventId}`,
  /** Actualización de un incidente por id. */
  update: (id: string) => `/api/incidents/${id}`,
} as const
