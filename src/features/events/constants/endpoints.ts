/**
 * Configuración de la API de Eventos: base URL (solo host, vía variable de
 * entorno) y endpoints centralizados —con su path /api/events— que consume
 * `event.service`.
 */

/** Base URL (host) del microservicio de eventos. */
export const EVENTS_API_URL = import.meta.env.VITE_EVENTS_API_URL ?? 'http://localhost:3001/'

/** Endpoints de eventos relativos a {@link EVENTS_API_URL}. */
export const eventEndpoints = {
  /** Listado de eventos. */
  list: '/api/events/list',
  /** Creación de un evento. */
  create: '/api/events',
  /** Actualización de un evento por id. */
  update: (id: string) => `/api/events/${id}`,
} as const
