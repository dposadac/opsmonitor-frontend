/** Tipos de dominio transversales, compartidos entre features. */

/** Severidad visual de PrimeVue (color de Tag/Badge). */
export type Severity = 'success' | 'info' | 'warn' | 'danger' | 'secondary'

/** Severidad de negocio. */
export type BusinessSeverity = 'baja' | 'media' | 'alta' | 'critica'

/** Estado de un incidente. */
export type IncidentStatus = 'abierto' | 'en_progreso' | 'resuelto'

/** Evento operativo reportado por una aplicación. */
export interface OpsEvent {
  id: string
  /** Id legible de trazabilidad asignado por el backend (p. ej. `EVENT-0001`). */
  traceId: string
  sourceApp: string
  type: string
  description: string
  severity: BusinessSeverity
  occurredAt: Date
}

/** Incidente abierto a partir de uno o varios eventos. */
export interface Incident {
  id: string
  title: string
  description: string
  affectedApp: string
  severity: BusinessSeverity
  status: IncidentStatus
  assignee: string
}
