import type { BusinessSeverity, IncidentStatus, Severity } from '@/shared/types'

/** Opción genérica para selects de PrimeVue (optionLabel / optionValue). */
export interface Option<T = string> {
  label: string
  value: T
}

/** Aplicaciones monitoreadas (origen de eventos / afectadas por incidentes). */
export const applicationOptions: Option[] = [
  { label: 'API Gateway', value: 'api-gateway' },
  { label: 'Portal Web', value: 'portal-web' },
  { label: 'App Móvil', value: 'app-movil' },
  { label: 'Base de datos', value: 'base-datos' },
  { label: 'Cola de eventos', value: 'cola-eventos' },
]

/** Tipos de evento operativo. */
export const eventTypeOptions: Option[] = [
  { label: 'Error', value: 'error' },
  { label: 'Latencia', value: 'latencia' },
  { label: 'Caída', value: 'caida' },
  { label: 'Advertencia', value: 'advertencia' },
  { label: 'Seguridad', value: 'seguridad' },
]

export const severityOptions: Option<BusinessSeverity>[] = [
  { label: 'Baja', value: 'baja' },
  { label: 'Media', value: 'media' },
  { label: 'Alta', value: 'alta' },
  { label: 'Crítica', value: 'critica' },
]

export const statusOptions: Option<IncidentStatus>[] = [
  { label: 'Abierto', value: 'abierto' },
  { label: 'En progreso', value: 'en_progreso' },
  { label: 'Resuelto', value: 'resuelto' },
]

/** Mapea severidad de negocio a severidad visual de PrimeVue. */
export const severityTag: Record<BusinessSeverity, Severity> = {
  baja: 'success',
  media: 'info',
  alta: 'warn',
  critica: 'danger',
}

/** Mapea estado de incidente a severidad visual de PrimeVue. */
export const statusTag: Record<IncidentStatus, Severity> = {
  abierto: 'danger',
  en_progreso: 'warn',
  resuelto: 'success',
}

/** Helper para mostrar el label a partir del value. */
export function labelOf(options: Option[], value: string): string {
  return options.find((o) => o.value === value)?.label ?? value
}
